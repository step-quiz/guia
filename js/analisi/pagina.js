/**
 * js/analisi/pagina.js — the analyser's screen (analitzador.html). Reads what the teacher pastes, the answers' sheet of his
 * Google Form or loose codes (js/analisi/lectura.js), decodes every code in this browser (nothing is sent
 * anywhere), and shows the table of the week (js/analisi/taula.js, drawn by vista-taula.js), where he chooses the instruction
 * of each student and copies it all to his spreadsheet. Under it, folded: the class
 * exercise on paper, what to do on Monday, a paragraph for each student, the errors, every figure (and its CSV) and one
 * report a student. The facts come from those files; this one only lays them out. With several codes of the same student,
 * only the one with the newest work counts, and the teacher can copy it to give it back.
 */
import { diaDe } from "../io/rellotge.js?v=174";
import { descodificaRic } from "../io/codiric.js?v=174";
import { nouModel } from "../engine/model.js?v=174";
import {
  NOMS_ESTAT_TEMPORADA,
  detallCsv,
  errorsDeClasse,
  explicacionsDeClasse,
  informe,
  perADilluns,
  perReconeixer,
  MINUTS_SETMANA,
  netNom,
  perComentar,
  resumCsv,
  retorn,
} from "./informe.js?v=174";
import { vegades } from "./errades.js?v=174";
import { llegeixEnganxat } from "./lectura.js?v=174";
import { diesDe, properLectiu, setmanaInicial, setmanesDe } from "./setmanes.js?v=174";
import { perAlFull } from "./copia.js?v=174";
import { darrerEnllac } from "./efecte.js?v=174";
import { colorDe, indicacionsDe, perAlLink } from "./indicacio.js?v=174";
import { MAX_ENLLAC, fesEnllac } from "../io/enllac.js?v=174";
import { filaDe, vaEscriure } from "./taula.js?v=174";
import { totesLesPreguntes } from "./oral.js?v=174";
import { vistaTaula } from "./vista-taula.js?v=174";
import { nivellGuany } from "../engine/temporada.js?v=174";
import { PASSOS, papers, pasComu } from "./paper.js?v=174";
import { esc } from "../voice/narrator.js?v=174";
import { ENCARREC_PARAM, codificaEncarrec } from "../engine/encarrec.js?v=174";

const $ = (id) => document.getElementById(id);
const json = (f) => fetch(f).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f + ": " + r.status))));
let ctx = null; // { cal, R, errors, passos, skills, pausaConversa, temes, DS, indicacions }
// [{ nom, correu, codi, de, enviat, trencat, model, inf, ara, fila, indicacio }]. `fila`: the facts of the week on the
// table (taula.js), and `ara` the ones of the newest week, which the paper is made from; `indicacio`: the one the teacher
// chose for the week on the table, or null (the proposed one)
let files = [];
let tries = {}; // the instructions he chose, by student and week: the sheet can be read again with one more code
let grup = null; // { sense, avisos, w, setmanes, dema, vista, exemple }: the week of the table and who has sent no code
let ordre = { camp: "nom", amunt: true };
let paper = { pas: 3, k: 0, senseNom: 0 }; // the class exercise: the step and number of the equation for everybody, spare papers

const avui = () => diaDe(Date.now());
// Every value printed here comes from a student's code, which anyone can write by hand: numbers are escaped too
// (a crafted code put markup in `capitols` and it ran in the teacher's browser).
const num = (v, suf = "") => (v === null || v === undefined ? "—" : esc(`${v}${suf}`));
const coma = (v) => (Number.isFinite(v) ? String(v).replace(".", ",") : v);
/** A season's start: the first day's figure, and the corrected one when «baixa» corrected it. */
const corregit = (t) =>
  Number.isInteger(t.partida) ? nivellGuany(t) !== t.nivellInicial : Number.isInteger(t.corregit);
const inici = (t) =>
  (corregit(t)
    ? `${Number.isInteger(t.partida) ? "inicial" : "prova"} ${num(t.nivellInicial)}, corregit ${num(t.corregit)}`
    : num(t.nivellInicial)) +
  (t.encarrec ? " (enllaç)" : "") +
  (t.saltades ? ` (${num(t.saltades)} «No recordo res»)` : "");
/** How a topic starts without a level from the teacher. */
const comenca = (t) => (t && t.primera ? "amb la primera activitat" : "amb la prova de nivell");
/** The teacher's link the student opened, one line at the top of the card. */
const encarrecLinia = (e) =>
  e
    ? `<p class="mut">Enllaç del professor (${dataCurta(e.dia)}): ${esc(e.tema)}` +
      (Number.isInteger(e.nivell) ? `, comença al pas ${num(e.nivell)}` : `, ${comenca(e)}`) +
      (e.missatge ? ` · «${esc(e.missatge)}»` : "") +
      (!e.lliure
        ? ""
        : e.assolit >= e.maxim
          ? " · ja l'ha acabat"
          : ` · sessions acabades (nivell ${num(e.assolit)} de ${num(e.maxim)})`) +
      `</p>`
    : "";
const dataCurta = (d) => (typeof d === "string" && d.length >= 10 ? esc(d.slice(8, 10) + "/" + d.slice(5, 7)) : "—");
const NOMS_SENTIMENT = { be: "bé", facil: "fàcil", dificil: "difícil", encallat: "bastant bé, amb algun bloqueig" };
const NOMS_ESTAT = { unknown: "sense dades", gap: "li falta una base", learning: "aprenent", mastered: "domina" };

async function carregaContext() {
  if (ctx) return ctx;
  const [res, er, sk, cal, tm, indicacions, ...dialegs] = await Promise.all([
    json("content/resources.json"),
    json("content/errors.json"),
    json("content/skills.json"),
    json("content/calendari.json").catch(() => null),
    json("content/temes.json"),
    json("content/indicacions.json"),
    json("content/dialogs/primer-dia.json"),
    json("content/dialogs/capitol.json"),
    json("content/dialogs/manteniment.json"),
  ]);
  ctx = {
    R: new Map(res.resources.map((r) => [r.id, r])),
    errors: er.errors,
    passos: er.passos,
    skills: sk.skills,
    cal,
    pausaConversa: res.pausaConversa,
    temes: new Map(tm.temes.map((t) => [t.id, t])),
    DS: Object.fromEntries(dialegs.map((d) => [d.id, d])),
    indicacions,
  };
  return ctx;
}

let enMarxa = false;
async function analitza(exemple = false) {
  // one reading at a time: otherwise a double click fills the table twice
  if (enMarxa) return;
  enMarxa = true;
  $("analitza").disabled = true;
  try {
    await llegeixText(exemple);
  } finally {
    enMarxa = false;
    $("analitza").disabled = false;
  }
}

async function llegeixText(exemple) {
  const text = $("codis").value;
  const n = (text.match(/TM2\./gi) || []).length;
  $("estat").textContent = `Llegint ${n} ${n === 1 ? "codi" : "codis"}…`;
  const llegit = await llegeixEnganxat(text, (codi) => descodificaRic(codi, nouModel));
  if (!llegit) {
    $("estat").textContent = "No hi he trobat cap codi (han de començar per TM2.).";
    $("resultat").hidden = true;
    return;
  }
  let c;
  try {
    c = await carregaContext();
  } catch (e) {
    $("estat").textContent = "No he pogut carregar les dades de la Maryam: " + e.message;
    return;
  }
  const { alumnes, sense, avisos, dolents } = llegit;
  const models = alumnes.map((a) => a.model);
  const darrer = models.flatMap(diesDe).sort().at(-1);
  // an invented class always shows the day it was made for; a code may be newer than this computer's date
  const dia = darrer && (exemple || darrer > avui()) ? darrer : avui();
  grup = {
    sense,
    avisos,
    exemple,
    w: setmanaInicial(models, dia),
    setmanes: setmanesDe(models),
    dema: properLectiu(c.cal, dia),
    vista: "va",
  };
  files = [];
  for (const a of alumnes) {
    // one code the report cannot take is that student's problem, never the whole class's
    try {
      const inf = informe(a.model, { ...c, avui: dia });
      const filaAl = (w) => w && filaDe(a.model, inf, c, { ...grup, ...a, w, enllac: darrerEnllac(models, w.fins) });
      const f = { ...a, inf, ara: filaAl(grup.setmanes.at(-1)), fila: filaAl(grup.w) };
      files.push({ ...f, indicacio: f.fila ? triada(f) : null });
    } catch (e) {
      console.error("Analitzador:", a.nom, e);
      dolents.push({ nom: a.nom, error: "illegible" });
    }
  }
  paper = { pas: pasComu(files), k: 0, senseNom: 0 };
  $("estat").textContent =
    `${files.length} ${files.length === 1 ? "alumne" : "alumnes"}` +
    (dolents.length ? ` · ${dolents.length} codi(s) que no es poden llegir` : "") +
    ".";
  pinta(dolents);
}

/** What is behind a student's row, shown or hidden: the weeks and the detail. */
function obreFila(boto, oberta) {
  boto.setAttribute("aria-expanded", String(oberta));
  for (const tr of boto.closest("tbody").querySelectorAll(".darrere")) tr.hidden = !oberta;
}

/** Another week of the same class: only the table changes. */
function canviaSetmana(pas, id) {
  const k = grup.setmanes.findIndex((s) => s.des === grup.w.des) + pas;
  if (!grup.setmanes[k]) return;
  grup.w = grup.setmanes[k];
  const enllac = darrerEnllac(
    files.map((f) => f.model),
    grup.w.fins
  );
  for (const f of files) {
    f.fila = filaDe(f.model, f.inf, ctx, { ...grup, ...f, enllac });
    f.indicacio = triada(f);
  }
  $("classe").innerHTML = vistaTaula({ files, temes: ctx.temes, ...grup });
  // the button just pressed may be off now: the focus goes to the title, which says the week
  ($(id).disabled ? $("taula-titol") : $(id)).focus();
}

const clauTria = (f) => `${f.correu || f.nom} ${grup.w.des}`;
/** The instruction he had chosen for a student this week, if it still makes sense; or null: the proposed one. */
function triada(f) {
  const que = tries[clauTria(f)];
  return indicacionsDe(f.fila).altres.includes(que) ? que : null;
}
/** The teacher chooses another instruction for a student, or goes back to the proposed one. */
function triaIndicacio(select) {
  const f = files[Number(select.dataset.indicacio)];
  const { proposta } = indicacionsDe(f.fila);
  f.indicacio = select.value === proposta ? null : select.value;
  tries[clauTria(f)] = f.indicacio;
  select.classList.toggle("canviada", !!f.indicacio);
  select.classList.toggle("cap", select.value === "cap");
  const cella = select.closest("td");
  cella.classList.remove("vermell", "lila");
  if (colorDe(select.value)) cella.classList.add(colorDe(select.value));
}

/** What a phone shows of the table: how it goes, or the instructions. */
function mostra(vista) {
  grup.vista = vista;
  $("taula").classList.toggle("v-va", vista === "va");
  $("taula").classList.toggle("v-ind", vista === "ind");
  for (const b of document.querySelectorAll("[data-vista]"))
    b.setAttribute("aria-pressed", String(b.dataset.vista === vista));
}

/** HTML and its plain text to the clipboard; the second way is for a browser that only knows the old one. */
async function copiaRic({ html, text }) {
  try {
    const blob = (t, type) => new Blob([t], { type });
    await navigator.clipboard.write([
      new window.ClipboardItem({ "text/html": blob(html, "text/html"), "text/plain": blob(text, "text/plain") }),
    ]);
    return true;
  } catch {
    const posa = (e) => {
      e.clipboardData.setData("text/html", html);
      e.clipboardData.setData("text/plain", text);
      e.preventDefault();
    };
    document.addEventListener("copy", posa, { once: true });
    const be = document.execCommand("copy");
    document.removeEventListener("copy", posa);
    return be;
  }
}
async function copiaTaula() {
  const be = await copiaRic(perAlFull({ files, ...grup }));
  $("copiada").textContent = be ? "Copiada. Al full de Google, enganxa-la amb Ctrl + V." : "No s'ha pogut copiar.";
}

/** What each student's Maryam will do: the instruction he has chosen, or the proposal. */
const laSeva = (f) => perAlLink(f.indicacio || indicacionsDe(f.fila).proposta, f.fila);
const maryam = () => new URL("./", location.href).href;
/** The class's link (js/io/enllac.js), to hang it in his Classroom. */
async function copiaEnllac() {
  const diu = (text) => ($("copiada").textContent = text);
  if (grup.exemple)
    return diu(
      "Aquesta classe és inventada. Per veure què farà la Maryam, toca un nom i prem «Com ho veurà l'alumne»."
    );
  const parts = files.filter((f) => f.fila && laSeva(f)).map((f) => ({ model: f.model, que: laSeva(f) }));
  const enllac = `${maryam()}#${await fesEnllac(parts)}`;
  try {
    await navigator.clipboard.writeText(enllac);
  } catch {
    return diu("No s'ha pogut copiar.");
  }
  const n = parts.filter((p) => p.que !== "cap").length;
  const llarg =
    enllac.length > MAX_ENLLAC ? ` Compte: fa ${enllac.length} caràcters, i el Classroom n'admet ${MAX_ENLLAC}.` : "";
  diu(`Enllaç copiat, amb ${n} ${n === 1 ? "indicació" : "indicacions"}. Enganxa'l al Classroom.${llarg}`);
}
/** Maryam as this student will see her on the day of «Què farà la Maryam», with the instruction chosen: nothing is saved. */
const miraCom = (f) =>
  window.open(
    `${maryam()}?mira=${grup.dema}#${f.codi}~${encodeURIComponent(laSeva(f) || "cap")}`,
    "_blank",
    "noopener"
  );

const COLS = [
  ["nom", "Alumne", (f) => f.nom, false],
  ["sessions", "Sessions", (f) => f.inf.sessions, true],
  ["regularitat", "Dies per setmana", (f) => f.inf.regularitat.perSetmana, true],
  ["ratxa", "Dies seguits", (f) => f.inf.regularitat.ratxa, true],
  ["minuts", "Minuts", (f) => f.inf.temps.total, true],
  // The active minutes of the last 7 days, against the evidence review's dose (MINUTS_SETMANA)
  ["setmana", "Minuts 7 dies", (f) => f.inf.temps.setmana, true],
  ["preguntes", "Preguntes", (f) => f.inf.preguntes.total, true],
  ["bones", "Ben fetes", (f) => f.inf.preguntes.bones, true],
  ["ajuda", "Amb ajuda", (f) => f.inf.preguntes.ajuda, true],
  ["error", "Error més freqüent", (f) => (f.inf.errors[0] ? f.inf.errors[0].nom : ""), false],
  [
    "temporada",
    "Temporada",
    (f) => (f.inf.temporada ? f.inf.temporada.n * 100 + (f.inf.temporada.fets || 0) : null),
    true,
  ],
  ["nivell", "Nivell", (f) => (f.inf.temporada ? f.inf.temporada.nivell : null), true],
  ["guany", "Guany", (f) => (f.inf.temporada ? f.inf.temporada.guany : null), true],
  ["arano", "«No l'he pogut fer»", (f) => (f.inf.rebutjades ? f.inf.rebutjades.n : 0), true],
  ["darrer", "Darrer dia", (f) => f.inf.darrer || "", false],
  // Stuck, an old code (days behind the newest code pasted), «tema acabat»
  ["avis", "Avís", (f) => avis(f), false],
];

/** What needs the teacher: stuck, a code days older than the newest one pasted, «tema acabat». */
function avis(f) {
  const nou = files
    .map((x) => x.inf.darrer)
    .filter(Boolean)
    .sort()
    .at(-1);
  const enrere = nou && f.inf.darrer ? Math.round((Date.parse(nou) - Date.parse(f.inf.darrer)) / 864e5) : 0;
  return [
    f.inf.encallatNivell
      ? `encallat al nivell ${f.inf.encallatNivell.nivell}`
      : f.inf.deixem
        ? `dues vegades sense cap tanda bona a ${f.inf.deixem.nom}`
        : f.inf.encallat
          ? "encallat"
          : "",
    enrere >= 7 ? `codi de fa ${enrere} dies` : "",
    f.inf.acabat ? "tema acabat" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

function ordena() {
  const col = COLS.find((x) => x[0] === ordre.camp);
  const v = col[2];
  return files.slice().sort((a, b) => {
    const x = v(a),
      y = v(b);
    const r =
      x === y
        ? 0
        : x === null || x === undefined
          ? 1
          : y === null || y === undefined
            ? -1
            : typeof x === "string"
              ? x.localeCompare(y, "ca")
              : x - y;
    return ordre.amunt ? r : -r;
  });
}

const classe = (v, baix, alt) => (v === null ? "" : v < baix ? "baix" : v >= alt ? "alt" : "");

/** The minutes of the last 7 days, with a small bar up to MINUTS_SETMANA·2 and its mark at MINUTS_SETMANA. */
function setmana(v) {
  if (!Number.isFinite(v)) return `<td class="n">—</td>`;
  const ple = Math.min(100, Math.round((50 * v) / MINUTS_SETMANA));
  return (
    `<td class="n ${v < MINUTS_SETMANA ? "baix" : ""}" title="${v} minuts actius els darrers 7 dies (fan falta uns ${MINUTS_SETMANA})">` +
    `${num(v)}<span class="dosi" aria-hidden="true"><i style="width:${ple}%"></i></span></td>`
  );
}

function taula() {
  const cap = COLS.map(
    ([k, t, , n]) =>
      `<th class="${n ? "n" : ""}" aria-sort="${ordre.camp === k ? (ordre.amunt ? "ascending" : "descending") : "none"}"><button type="button" data-ordre="${k}">${t}${ordre.camp === k ? (ordre.amunt ? " ↑" : " ↓") : ""}</button></th>`
  ).join("");
  const files_ = ordena()
    .map((f) => {
      const i = f.inf;
      const t = i.temporada;
      return (
        `<tr><td><a href="#a-${files.indexOf(f)}">${esc(f.nom)}</a></td><td class="n">${num(i.sessions)}</td>` +
        `<td class="n ${classe(i.regularitat.pct, 40, 75)}">${num(coma(i.regularitat.perSetmana))}</td><td class="n">${num(i.regularitat.ratxa)}</td>` +
        `<td class="n">${num(i.temps.total)}</td>${setmana(i.temps.setmana)}<td class="n">${num(i.preguntes.total)}</td>` +
        `<td class="n ${classe(i.preguntes.bones, 40, 75)}">${num(i.preguntes.bones, "%")}</td><td class="n">${num(i.preguntes.ajuda, "%")}</td>` +
        `<td>${esc(i.errors[0] ? i.errors[0].nom + " (" + i.errors[0].n + ")" : "—")}</td>` +
        `<td class="n">${t ? `T${num(t.n)} · ${num(t.fets)}/${num(t.capitols || null)}${t.estat === "en-marxa" || t.estat === "en-pausa" ? "" : " ✓"}` : "—"}</td>` +
        `<td class="n">${t && Number.isInteger(t.nivellInicial) ? `${inici(t)} → ${num(t.nivell)} <span class="mut">/ ${num(t.maxim)}</span>` : "—"}</td>` +
        `<td class="n ${t ? classe(t.guany, 20, 50) : ""}">${t ? num(t.guany, "%") : "—"}</td>` +
        `<td class="n">${num(i.rebutjades ? i.rebutjades.n : 0)}</td><td>${dataCurta(i.darrer)}</td>` +
        `<td>${esc(avis(f) || "—")}</td></tr>`
      );
    })
    .join("");
  return `<div class="taula-wrap" id="taula-classe"><table><thead><tr>${cap}</tr></thead><tbody>${files_}</tbody></table></div>`;
}

// The class's errors in the last two weeks: each code by its name, with the students who had it
function errorsClasse() {
  const llista = errorsDeClasse(files, ctx && ctx.errors, ctx && ctx.passos);
  if (!llista.length) return `<p class="mut">Cap error registrat en els darrers 14 dies.</p>`;
  return (
    `<div class="taula-wrap"><table><thead><tr><th>Error</th><th class="n">Alumnes</th><th>Qui</th></tr></thead><tbody>` +
    llista
      .map(
        (e) =>
          `<tr><td>${esc(e.nom)}</td><td class="n">${num(e.alumnes.length)}</td><td>${esc(e.alumnes.join(", "))}</td></tr>`
      )
      .join("") +
    `</tbody></table></div>` +
    `<p class="mut">Els 14 dies abans de la sessió més recent de tots els codis enganxats. El pas de les equacions on falla cada alumne és a la seva fitxa («On s'equivoca»).</p>`
  );
}

// What the students said at the end of the first activity's worked examples: which ones are not understood
function explicacionsClasse() {
  const llista = explicacionsDeClasse(files);
  if (!llista.length) return "";
  const temes = new Set(llista.map((e) => e.tema));
  return (
    `<h3>Explicacions de la primera activitat</h3>` +
    `<div class="taula-wrap"><table><thead><tr><th>Explicació</th><th class="n">Alumnes</th><th class="n">Ho veuen clar</th><th class="n">En volen una altra</th><th class="n">Encara no ho veuen clar</th><th>Qui</th></tr></thead><tbody>` +
    llista
      .map(
        (e) =>
          `<tr><td>${temes.size > 1 ? esc(e.tema) + ": " : ""}${esc(e.nom)}</td><td class="n">${num(e.alumnes)}</td><td class="n">${num(e.clar)}</td>` +
          `<td class="n">${num(e.altra)}</td><td class="n">${num(e.encaraNo.length)}</td><td>${esc(e.encaraNo.join(", ")) || "—"}</td></tr>`
      )
      .join("") +
    `</tbody></table></div>` +
    `<p class="mut">El que han dit al final de cada explicació del primer dia. Els que no han volgut dir res, o que s'havien despistat, no hi surten.</p>`
  );
}

// The class's most repeated slips in the equations, each with one real example and no names, to project
const signe = (v) => String(v).replace("-", "−");
function comentar() {
  const llista = perComentar(files, ctx && ctx.passos);
  if (!llista.length)
    return `<p class="mut">Encara no hi ha exemples d'errades: arriben de les equacions obertes per la Maryam.</p>`;
  return (
    `<div class="taula-wrap"><table><thead><tr><th>Errada</th><th class="n">Alumnes</th><th class="n">Vegades</th><th>Exemple</th></tr></thead><tbody>` +
    llista
      .map(
        (e) =>
          `<tr><td>${esc(e.nom)}</td><td class="n">${num(e.alumnes)}</td><td class="n">${num(e.vegades)}</td>` +
          `<td>${esc(e.exemple.eq)}: hi ha escrit ${esc(signe(e.exemple.escrit))} (era ${esc(signe(e.exemple.bo))})</td></tr>`
      )
      .join("") +
    `</tbody></table></div>` +
    `<p class="mut">Les errades més repetides dels darrers 14 dies, sense noms, per projectar-les i comentar-les a classe.</p>`
  );
}

// Who needs the teacher this week, with the reason and one thing to do
function dilluns() {
  const llista = perADilluns(files);
  if (!llista.length) return `<p class="mut">Ningú no necessita res especial aquesta setmana.</p>`;
  return (
    `<div class="taula-wrap"><table><thead><tr><th>Alumne</th><th>Què passa</th><th>Què pots fer</th></tr></thead><tbody>` +
    llista
      .map(
        (a) =>
          `<tr><td><a href="#a-${a.index}">${esc(a.nom)}</a></td><td>${esc(a.motiu)}</td><td>${esc(a.accio)}</td></tr>`
      )
      .join("") +
    `</tbody></table></div>`
  );
}

// Who worked a lot this week and got better: a separate list, never crowded out by «Per a dilluns» (David's decision)
function reconeixer() {
  const llista = perReconeixer(files);
  if (!llista.length) return "";
  return (
    `<h3>Per reconèixer</h3><div class="taula-wrap"><table><thead><tr><th>Alumne</th><th>Què ha fet</th><th>Què pots fer</th></tr></thead><tbody>` +
    llista
      .map(
        (a) =>
          `<tr><td><a href="#a-${a.index}">${esc(a.nom)}</a></td><td>${esc(a.motiu)}</td><td>${esc(a.accio)}</td></tr>`
      )
      .join("") +
    `</tbody></table></div>`
  );
}

// ---- The class exercise on paper (js/analisi/paper.js) ----
const MAX_SENSE_NOM = 30;
const papersDeClasse = () => papers(files, { passos: ctx.passos, orals: ctx.indicacions.orals, ...paper });
const queLiFallava = ({ nom, falla }) =>
  falla
    ? `<td>${esc(falla.curt)}${falla.falla ? ` <b>${esc(vegades(falla))}</b>` : ""}<br><span class="mut">${esc(vaEscriure(falla.exemple).replace(/\u00a0/g, " "))}</span></td>`
    : `<td class="mut">${nom ? "cap que es repeteixi" : "—"}</td>`;
const solucions = ({ comuna, alumnes }) =>
  `<p>La 1, per a tothom: <span class="eq">${comuna.html}</span> · x = ${esc(signe(comuna.solucio))}</p>` +
  `<div class="taula-wrap"><table><thead><tr><th>Alumne</th><th>La 2</th><th class="n">Solució</th><th>Errada</th><th>Pregunta-li</th></tr></thead><tbody>` +
  alumnes
    .map(
      (a, i) =>
        `<tr><td>${esc(a.nom) || `sense nom ${i + 1 - files.length}`}</td><td class="eq">${a.seva.html}</td><td class="n">x = ${esc(signe(a.seva.solucio))}</td>${queLiFallava(a)}<td>${esc(a.pregunta) || "—"}</td></tr>`
    )
    .join("") +
  `</tbody></table></div>`;

/** What changes with the step, the equation and the spare papers. */
const paperTria = () => {
  const r = papersDeClasse();
  return (
    `<p class="tria">La 1 serà <span class="eq">${r.comuna.html}</span> <button type="button" id="pap-altra">Una altra</button></p>` +
    `<details><summary>Les solucions</summary>${solucions(r)}</details>`
  );
};
function paperClasse() {
  const escala = ctx.temes.get("equacions");
  const passos = ((escala && escala.nivells) || []).filter((l) => l.n >= 1 && l.n <= PASSOS);
  return (
    `<div class="paper-classe">` +
    `<div class="entrada paper-tria"><p class="ajuda">Un paper per alumne, amb dues equacions per resoldre a mà. La 1 és la mateixa per a tothom, i així pots comparar. La 2 és com la que aquell alumne falla, amb uns altres nombres. Surten dos papers per full i, al final, les solucions, amb una pregunta oral sobre el que falla cadascú.</p>` +
    `<div class="camps"><label>La 1, del pas <select id="pap-pas">${passos
      .map(
        (l) => `<option value="${l.n}"${l.n === paper.pas ? " selected" : ""}>${l.n}: ${esc(netNom(l.nom))}</option>`
      )
      .join("")}</select></label>` +
    `<label>Papers de més, sense nom <input id="pap-sense" type="number" min="0" max="${MAX_SENSE_NOM}" value="${paper.senseNom}"></label></div>` +
    `<div id="pap-que">${paperTria()}</div>` +
    `<div class="botons"><button type="button" class="pri" id="pap-imprimeix">Imprimeix els papers</button></div></div></div>`
  );
}
function repintaPaper() {
  const obert = !!document.querySelector("#pap-que details[open]");
  $("pap-que").innerHTML = paperTria();
  if (obert) $("pap-que").querySelector("details").open = true;
}

/** One paper: what the student reads (David's texts). */
const unPaper = (comuna, a) =>
  `<section class="paper"><p class="nom"><span>Nom: <b>${esc(a.nom)}</b></span><span>Data:</span></p>` +
  `<p>Resol aquestes dues equacions. Escriu tots els passos.</p>` +
  `<div class="dues"><p><b>1</b> <span class="eq">${comuna.html}</span></p><p><b>2</b> <span class="eq">${a.seva.html}</span></p></div></section>`;
/** Only the papers go to the printer: body.nomes-papers (css/analitzador.css). */
function imprimeixPapers() {
  const r = papersDeClasse();
  const lloc = $("papers");
  lloc.innerHTML =
    r.alumnes.map((a) => unPaper(r.comuna, a)).join("") +
    `<section class="solucions"><h2>Solucions (només per a tu)</h2>${solucions(r)}</section>`;
  document.body.classList.add("nomes-papers");
  window.print();
}
window.addEventListener("afterprint", () => document.body.classList.remove("nomes-papers"));

// The «No l'he pogut fer» of the last two weeks, by activity
function noHaPogut(i) {
  const r = i.rebutjades;
  if (!r) return "";
  return (
    `<p>«No l'he pogut fer» en els darrers ${num(r.dies)} dies: <b>${num(r.n)}</b>` +
    (r.activitats.length ? ` · ${r.activitats.map((a) => `${esc(a.nom)} <b>${num(a.n)}</b>`).join(" · ")}` : "") +
    `</p>`
  );
}

// David's decision: the multiple-choice questions of repas, apart from every other figure
function opcions(i) {
  const o = i.opcions;
  if (!o) return "";
  const t = o.tandes;
  const tanda = (x) => (x.n ? `<b>${num(x.bones, "%")}</b> ben fetes (${num(x.n)} preguntes)` : "—");
  return (
    `<div class="bloc ample"><h3>Preguntes d'opcions</h3>` +
    `<p><b>${num(o.preguntes)}</b> preguntes · encertades ${num(o.encert, "%")} · ${num(o.escalfaments)} escalfaments · ${num(o.repassos)} repassos</p>` +
    (o.errors.length
      ? `<p>Errors de l'opció triada: ${o.errors.map((e) => `${esc(e.nom)} <b>${num(e.n)}</b>`).join(" · ")}</p>`
      : "") +
    `<p>Tandes d'operacions del dia, després de preguntes d'opcions: ${tanda(t.despres)} · sense: ${tanda(t.sense)}</p>` +
    `<p class="mut">Un sol intent entre quatre opcions: a l'atzar se n'encerta una de cada quatre. No compten a les altres xifres de l'informe.</p></div>`
  );
}

// The equations' steps that fail, the equations of each level, and repas's hints (last two weeks)
function onSEquivoca(i) {
  const o = i.onSEquivoca;
  if (!o) return "";
  const parts = [];
  if (o.passos.length)
    parts.push(
      `<p>Pas de les equacions on falla: ${o.passos.map((p) => `${esc(p.nom)} <b>${num(p.n)}</b>`).join(" · ")}</p>`
    );
  // one line per step with known slips, as the approved «En treure denominadors:» line
  for (const g of o.errades)
    parts.push(`<p>En ${esc(g.nomPas)}: ${g.llista.map((p) => `${esc(p.nom)} <b>${num(p.n)}</b>`).join(" · ")}</p>`);
  if (o.perNivell.length)
    parts.push(
      `<p>Equacions ben fetes per nivell: ${o.perNivell.map((n) => `nivell ${num(n.nivell)}: <b>${num(n.bones)}</b> de ${num(n.fetes)}`).join(" · ")}</p>`
    );
  if (o.repas)
    parts.push(
      `<p>Repàs: ${num(o.repas.preguntes)} preguntes · ${num(o.repas.pistes)} pistes en ${num(o.repas.ambPistes)} preguntes · ` +
        `${num(o.repas.opcions)} amb les opcions · ${num(o.repas.resolucio)} amb la resolució</p>`
    );
  return (
    `<div class="bloc ample"><h3>On s'equivoca</h3>${parts.join("")}` +
    `<p class="mut">Els ${num(o.dies)} dies fins a la seva darrera sessió. Ben feta: a la primera o a la segona, sense ajuda.</p></div>`
  );
}

/** How far the student's word can be trusted: what they said they knew, against what came out. */
function paraula(p) {
  if (!p) return "";
  const be = p.certes + p.mitges;
  return (
    `<p>Ha dit ${p.dites === 1 ? "1 vegada" : `${num(p.dites)} vegades`} que en sabia («Això em surt fàcilment» o «M'havia despistat»); ` +
    `${be === 1 ? "1 li ha sortit" : `${num(be)} li han sortit`}` +
    (p.mitges ? ` (${num(p.mitges)}, a la segona)` : "") +
    `.</p>`
  );
}

/** The student's own words at the end of a worked example of the first activity (operacions js/primera/textos.js). */
const NOMS_FINAL = {
  clar: "Ara ho veig clar",
  recordo: "Sí, ara millor",
  encaraNo: "Encara no ho veig clar",
  despistat: "M'havia despistat",
};
const nomFinal = (x) =>
  x.diu === "altra" ? `Vull veure'n ${esc(x.unaAltra || "una altra")}` : NOMS_FINAL[x.diu] || esc(x.diu);
function explicacions(xs) {
  if (!xs) return "";
  const per = new Map();
  for (const x of xs) per.set(x.nom, (per.get(x.nom) || []).concat(`«${nomFinal(x)}»`));
  return (
    `<p>Al final de cada explicació de la primera activitat ha dit: ` +
    [...per].map(([nom, dits]) => `${dits.join(" i ")} (${esc(nom)})`).join(" · ") +
    `.</p>`
  );
}

const NOMS_ORIGEN = {
  prova: "suposat per la prova",
  surt: "li va sortir el primer dia",
  recuperat: "recuperat el primer dia, amb una explicació",
  diu: "ho va dir el primer dia, encara no l'ha fet",
  enllac: "suposat pel teu enllaç",
  tandes: "dominat amb tandes",
  repas: "confirmat en un repàs",
  repte: "via ràpida (repte)",
  no: "encara no",
};

/** Where each level of the season under way comes from, and how long without evidence. */
function nivells(i) {
  return (
    `<div class="taula-wrap"><table><thead><tr><th class="n">Nivell</th><th>Què és</th><th>D'on surt</th><th>Sense evidència</th></tr></thead><tbody>` +
    i.nivells
      .map(
        (l) =>
          `<tr><td class="n">${num(l.n)}</td><td>${esc(l.nom)}</td><td>${esc(NOMS_ORIGEN[l.origen] || l.origen)}</td><td>${l.dies ? `fa ${num(l.dies)} dies` : "—"}</td></tr>`
      )
      .join("") +
    `</tbody></table></div>`
  );
}

function fitxa(f, k) {
  const i = f.inf;
  const r = i.regularitat;
  const act = i.activitats.length
    ? `<div class="taula-wrap"><table><thead><tr><th>Activitat</th><th class="n">Dies</th><th class="n">Preg.</th><th class="n">Ben fetes</th><th class="n">1a meitat → 2a</th></tr></thead><tbody>` +
      i.activitats
        .map(
          (a) =>
            `<tr><td>${esc(a.clau)}</td><td class="n">${num(a.dies)}</td><td class="n">${num(a.preguntes)}</td><td class="n">${num(a.bones, "%")}</td>` +
            `<td class="n">${a.abans === null ? "—" : `${num(a.abans, "%")} → <span class="${a.despres > a.abans ? "alt" : a.despres < a.abans ? "baix" : ""}">${num(a.despres, "%")}</span>`}</td></tr>`
        )
        .join("") +
      `</tbody></table></div>`
    : `<p class="mut">Encara cap activitat amb preguntes.</p>`;
  const errs = i.errors.length
    ? `<div class="taula-wrap"><table><thead><tr><th>Error</th><th class="n">Vegades</th><th>Ara</th></tr></thead><tbody>` +
      i.errors
        .slice(0, 10)
        .map(
          (e) =>
            `<tr><td>${esc(e.nom)}</td><td class="n">${num(e.n)}</td><td>${e.superat ? `<span class="alt">superat</span> <span class="mut">(${num(e.despres)} preguntes sense)</span>` : `<span class="mut">fa ${num(e.despres)} preguntes</span>`}</td></tr>`
        )
        .join("") +
      `</tbody></table></div>`
    : `<p class="mut">Cap error registrat.</p>`;
  const dest = i.destreses.length
    ? `<div class="taula-wrap"><table><thead><tr><th>Destresa</th><th>Estat</th><th class="n">Proves (bé)</th></tr></thead><tbody>` +
      i.destreses
        .map(
          (d) =>
            `<tr><td>${esc(d.titol)}</td><td>${esc(NOMS_ESTAT[d.estat] || d.estat)}</td><td class="n">${num(d.proves)} (${num(d.ok)})</td></tr>`
        )
        .join("") +
      `</tbody></table></div>`
    : `<p class="mut">Encara sense dades de destreses.</p>`;
  const temps_ = i.temporades.length
    ? `<div class="taula-wrap"><table><thead><tr><th>Temporada</th><th>Estat</th><th class="n">Capítols</th><th class="n">Nivell</th><th class="n">Guany</th><th class="n">Minuts</th><th class="n">Preg. (ben fetes)</th><th>Dates</th></tr></thead><tbody>` +
      i.temporades
        .map(
          (t) =>
            `<tr><td>${num(t.n)} · ${esc(t.tema)}</td><td>${esc(NOMS_ESTAT_TEMPORADA[t.estat] || t.estat)}</td>` +
            `<td class="n">${num(t.fets)} de ${num(t.capitols || null)}${t.talls ? ` <span class="mut">(+${num(t.talls)} director's cut)</span>` : ""}</td>` +
            `<td class="n">${Number.isInteger(t.nivellInicial) ? `${inici(t)} → ${num(t.nivell)} <span class="mut">/ ${num(t.maxim)}</span>` : "capítol 0 pendent"}</td>` +
            `<td class="n ${classe(t.guany, 20, 50)}">${num(t.guany, "%")}</td><td class="n">${num(t.minuts)}</td><td class="n">${num(t.preguntes)} (${num(t.bones, "%")})</td>` +
            `<td>${dataCurta(t.inici)} – ${t.fi ? dataCurta(t.fi) : "ara"}</td></tr>`
        )
        .join("") +
      `</tbody></table></div>` +
      `<p class="mut">Nivell: el de l'escala del tema (0 = els prerequisits). Guany = (nivell ara − inicial) / (màxim − inicial). En un tema que comença amb la primera activitat, l'inicial és el que ja li sortia abans de cap explicació. L'alumne no veu mai aquestes xifres.</p>`
    : `<p class="mut">Encara no ha començat cap temporada.</p>`;
  const sent =
    Object.entries(i.sentiments)
      .map(([s, n]) => `${esc(NOMS_SENTIMENT[s] || s)}: ${num(n)}`)
      .join(" · ") || "—";
  const ex =
    i.exits.aconseguits
      .map((a) => ({ forca: "Força", victoria: "Victòria", superacio: "Superació", esforc: "Esforç" })[a.tipus])
      .join(" · ") || "cap encara";
  return (
    `<details class="fitxa" id="a-${k}"><summary>${esc(f.nom)} <span>${num(i.sessions)} sessions · ${num(i.dies)} dies · ${num(i.preguntes.bones, "%")} ben fetes</span></summary><div class="cos">` +
    `<p class="torna"><a href="#f-${k}">↑ Torna a la taula</a></p>` +
    encarrecLinia(i.encarrec) +
    `<div class="bloc"><h3>Regularitat</h3><p>Hi ha treballat ${num(coma(r.perSetmana))} ${r.perSetmana === 1 ? "dia" : "dies"} per setmana: ${num(r.dies)} en ${num(coma(r.setmanes))} setmanes de classe des del ${dataCurta(i.primer)}.</p>` +
    `<p>Dies seguits ara: <b>${num(r.ratxa)}</b> · rècord: ${num(r.record)}</p><p class="mut">Primer dia ${dataCurta(i.primer)} · darrer ${dataCurta(i.darrer)}</p></div>` +
    `<div class="bloc"><h3>Temps de feina</h3><p><b>${num(i.temps.total)}</b> minuts en total · ${num(i.temps.mitjana)} per sessió · ${num(i.temps.perSetmana)} per setmana · ${num(i.temps.setmana)} els darrers 7 dies (fan falta uns ${MINUTS_SETMANA})</p>` +
    `<p class="mut">Temps que triava: ${i.temps.triat ? num(Math.round(i.temps.triat)) + " min de mitjana" : "—"} · Com se sentia: ${sent}</p></div>` +
    `<div class="bloc"><h3>Preguntes</h3><p><b>${num(i.preguntes.total)}</b> preguntes · encertades ${num(i.preguntes.encert, "%")} · ben fetes (a la primera o a la segona, sense ajuda) ${num(i.preguntes.bones, "%")} · amb ajuda ${num(i.preguntes.ajuda, "%")}</p>` +
    (i.preguntes.dites
      ? `<p class="mut">${num(i.preguntes.dites)} activitats sense preguntes (ho va dir l'alumne).</p>`
      : "") +
    (i.preguntes.mirades
      ? `<p class="mut">${num(i.preguntes.mirades)} ${i.preguntes.mirades === 1 ? "pissarra o full mirat" : "pissarres o fulls mirats"}.</p>`
      : "") +
    (i.calibracio
      ? `<p class="mut">Quan deia que ho sabia fer, l'encertava ${num(i.calibracio.encerta)} de ${num(i.calibracio.de)} vegades.</p>`
      : "") +
    paraula(i.paraula) +
    explicacions(i.explicacions) +
    // what the student said at the close against what they did
    (i.calibratge && i.calibratge.perSota.length
      ? `<p>Es valora per sota: deia «Massa difícil» amb un 80 % o més ben fet (${esc(i.calibratge.perSota.map(dataCurta).join(", "))}).</p>`
      : "") +
    `<p class="mut">Èxits: ${esc(ex)} · Pla de la Maryam: ${esc(i.dema || "—")}</p></div>` +
    `<div class="bloc ample"><h3>Temporades</h3>${temps_}</div>` +
    (i.nivells && i.nivells.length
      ? `<div class="bloc ample"><h3>Nivells de la temporada en marxa</h3>${nivells(i)}</div>`
      : "") +
    `<div class="bloc ample"><h3>Per activitat</h3>${act}${noHaPogut(i)}</div>` +
    onSEquivoca(i) +
    opcions(i) +
    `<div class="bloc ample"><h3>Errors</h3>${errs}</div>` +
    `<div class="bloc ample"><h3>Destreses</h3>${dest}</div>` +
    `<div class="bloc ample"><h3>El seu codi</h3><p>${f.de > 1 ? `N'has enganxat ${num(f.de)}; aquest informe és el del més recent. ` : ""}Si l'alumne perd les dades del navegador, dona-li aquest codi i que l'enganxi a ☰ → «Carregar un codi».</p>` +
    `<div class="botons"><button type="button" data-copia-codi="${k}">Copia el darrer codi</button><span class="copiat" id="copiat-${k}" role="status"></span></div></div>` +
    `</div></details>`
  );
}

/** Everything under the table is folded, each part with its title. */
const seccio = (id, titol, cos) =>
  `<details class="seccio" id="sec-${id}"><summary><h2>${titol}</h2></summary>${cos}</details>`;

const retorns = () =>
  `<p class="mut">Un paràgraf per alumne, fet amb les seves dades: canvia'l si cal i copia'l. Els detalls són a «Fitxes», a sota.</p>` +
  files
    .map(
      (f, k) =>
        `<div class="retorn"><p><strong>${esc(f.nom)}</strong> <button type="button" data-copia="${k}">Copia</button></p><textarea id="ret-${k}" rows="4">${esc(retorn(f.inf, f.nom))}</textarea></div>`
    )
    .join("");

function pinta(dolents) {
  const res = $("resultat");
  res.hidden = false;
  const illegibles = dolents.length
    ? `<p class="illegibles">No es poden llegir: ${dolents.map((d) => esc(d.nom) + (d.error === "versio" ? " (d'una versió més nova de la Maryam)" : " (tallat o modificat)")).join(", ")}.</p>`
    : "";
  if (!files.length || !grup.w) {
    res.innerHTML = `<p class="mut">Cap codi llegible.</p>` + illegibles;
    return;
  }
  const baixades = `<div class="botons"><button type="button" id="csv">Descarrega el resum (CSV)</button><button type="button" id="csv-detall">Descarrega el detall per sessió (CSV)</button></div>`;
  const obre = `<div class="botons"><button type="button" id="obre">Obre totes les fitxes</button></div>`;
  res.innerHTML =
    `<div id="classe">${vistaTaula({ files, temes: ctx.temes, ...grup })}</div>` +
    illegibles +
    seccio("paper", "Paper per a classe", paperClasse()) +
    seccio("comentar", "Per comentar a classe", comentar()) +
    seccio("dilluns", "Per a dilluns", dilluns() + reconeixer()) +
    seccio("retorn", "Retorn a cada alumne", retorns()) +
    seccio("errors", "Errors de la classe", errorsClasse() + explicacionsClasse()) +
    seccio("xifres", "Totes les xifres", taula() + baixades) +
    seccio("fitxes", "Fitxes", obre + files.map(fitxa).join(""));
  res.scrollIntoView({ block: "start" });
}

$("analitza").addEventListener("click", () => analitza());
$("prova").addEventListener("click", async () => {
  try {
    const r = await fetch("content/classe-inventada.tsv");
    if (!r.ok) throw new Error(r.status);
    $("codis").value = await r.text();
  } catch (e) {
    $("estat").textContent = "No he pogut carregar la classe inventada: " + e.message;
    return;
  }
  analitza(true);
});
$("esborra").addEventListener("click", () => {
  $("codis").value = "";
  $("estat").textContent = "";
  $("resultat").hidden = true;
  files = [];
  grup = null;
  tries = {};
  $("codis").focus();
});
$("resultat").addEventListener("click", (e) => {
  const cr = e.target.closest("[data-copia]");
  if (cr) {
    const t = $(`ret-${cr.dataset.copia}`).value;
    navigator.clipboard.writeText(t).then(
      () => (cr.textContent = "Copiat ✓"),
      () => (cr.textContent = "No s'ha pogut copiar")
    );
    return;
  }
  const o = e.target.closest("[data-ordre]");
  if (o) {
    const camp = o.dataset.ordre;
    ordre = { camp, amunt: ordre.camp === camp ? !ordre.amunt : camp === "nom" || camp === "error" };
    // the table of all the figures, not the one of the week
    const wrap = $("taula-classe");
    wrap.outerHTML = taula();
    $("resultat").querySelector(`[data-ordre="${camp}"]`).focus();
    return;
  }
  const baixa = (text, nom) => {
    const blob = new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nom;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  if (e.target.id === "csv") baixa(resumCsv(ordena()), `Mates-PRO-resum-${avui()}.csv`);
  if (e.target.id === "csv-detall") baixa(detallCsv(ordena()), `Mates-PRO-detall-${avui()}.csv`);
  const cp = e.target.closest("[data-copia-codi]");
  if (cp) {
    const k = Number(cp.dataset.copiaCodi);
    const diu = (t) => {
      const s = $("copiat-" + k);
      if (s) s.textContent = t;
    };
    try {
      navigator.clipboard.writeText(files[k].codi).then(
        () => diu("Copiat"),
        () => diu("No s'ha pogut copiar")
      );
    } catch {
      diu("No s'ha pogut copiar");
    }
  }
  if (e.target.id === "set-abans") canviaSetmana(-1, "set-abans");
  if (e.target.id === "set-despres") canviaSetmana(1, "set-despres");
  if (e.target.id === "obre") for (const d of document.querySelectorAll(".fitxa")) d.open = true;
  if (e.target.id === "pap-altra") {
    paper.k++;
    repintaPaper();
    $("pap-altra").focus();
  }
  if (e.target.id === "pap-imprimeix") imprimeixPapers();
  if (e.target.id === "copia-taula") copiaTaula();
  if (e.target.id === "copia-enllac") copiaEnllac();
  if (e.target.dataset.mira) miraCom(files[Number(e.target.dataset.mira)]);
  if (e.target.dataset.vista) mostra(e.target.dataset.vista);
  const resum = !e.target.closest("select") && e.target.closest("tr.resum");
  const boto = resum && resum.querySelector("[data-fila]");
  if (boto) obreFila(boto, boto.getAttribute("aria-expanded") !== "true");
  const enllac = e.target.closest('a[href^="#a-"]');
  if (enllac) {
    const d = document.querySelector(enllac.getAttribute("href"));
    $("sec-fitxes").open = true;
    if (d) d.open = true;
  }
});

$("resultat").addEventListener("change", (e) => {
  if (e.target.dataset.indicacio) return triaIndicacio(e.target);
  if (e.target.id === "pap-pas") paper = { ...paper, pas: Number(e.target.value), k: 0 };
  else if (e.target.id === "pap-sense") {
    paper.senseNom = Math.min(MAX_SENSE_NOM, Math.max(0, Math.trunc(Number(e.target.value)) || 0));
    e.target.value = paper.senseNom;
  } else return;
  repintaPaper();
});

// The teacher's link (js/engine/encarrec.js): a topic, where it starts, a message → a link to Maryam (this same site)
async function preparaEnllac() {
  const { temes } = await carregaContext();
  const tema = $("enc-tema");
  const nivell = $("enc-nivell");
  tema.innerHTML = [...temes.values()].map((t) => `<option value="${esc(t.id)}">${esc(t.titol)}</option>`).join("");
  const nivells = () => {
    const t = temes.get(tema.value);
    nivell.innerHTML =
      `<option value="">${comenca(t)}</option>` +
      ((t && t.nivells) || [])
        .filter((l) => l.n >= 1)
        // (`\m…\m` marks the maths of a level's name: an <option> is only text)
        .map((l) => `<option value="${l.n}">al pas ${l.n}${l.nom ? ": " + esc(netNom(l.nom)) : ""}</option>`)
        .join("");
  };
  nivells();
  const esborra = () => {
    $("enc-enllac").hidden = true;
    $("enc-estat").textContent = "";
  };
  tema.addEventListener("change", () => {
    nivells();
    esborra();
  });
  nivell.addEventListener("change", esborra);
  $("enc-missatge").addEventListener("input", esborra);
  $("enc-copia").addEventListener("click", () => {
    const codi = codificaEncarrec({
      tema: tema.value,
      nivell: nivell.value ? Number(nivell.value) : null,
      missatge: $("enc-missatge").value,
    });
    const url = new URL("./", location.href);
    url.searchParams.set(ENCARREC_PARAM, codi);
    const camp = $("enc-enllac");
    camp.value = url.href;
    camp.hidden = false;
    navigator.clipboard.writeText(url.href).then(
      () => ($("enc-estat").textContent = "Enllaç copiat. Envia'l a l'alumne (per exemple, per l'aula virtual)."),
      () => {
        camp.select();
        $("enc-estat").textContent = "No l'he pogut copiar sol: és aquí sobre, ja seleccionat.";
      }
    );
  });
}
preparaEnllac().catch(() => ($("enllac").hidden = true));

// On paper every report is open; on the screen, afterwards, each as it was (CSS cannot open a <details>).
let tancats = [];
window.addEventListener("beforeprint", () => {
  tancats = [...document.querySelectorAll("details.fitxa:not([open]), details.fitxa details:not([open])")];
  for (const d of tancats) d.open = true;
});
window.addEventListener("afterprint", () => {
  for (const d of tancats) d.open = false;
  tancats = [];
});

/** What Maryam says with his instructions, when it comes up: the turns of capitol.json and the notices of templates.ca.js. */
const AMB_INDICACIO = [
  ["dialeg-indParla", "Que parli amb tu"],
  ["dialeg-indExemple", "L'exemple: abans"],
  ["dialeg-indPractica", "L'exemple: després"],
  ["dialeg-indBase", "Una base"],
  ["dialeg-indPas", "Un pas"],
  ["dialeg-indReptes", "Més difícils"],
  ["avis-indicacioNova", "Quan obre l'enllaç"],
  ["avis-indicacioDespres", "Si ja havia començat la sessió"],
  ["avis-indicacioCap", "Si no en té cap"],
  ["avis-indicacioSabuda", "Si l'errada ja no li surt"],
  ["avis-indicacioFora", "Si no has rebut el seu codi"],
  ["avis-indicacioSenseFeina", "Si l'obre en un altre ordinador"],
];
/** The example of a slip that comes twice, by Maryam herself (js/engine/exemple.js). */
const EXEMPLE_SOL = [["dialeg-exempleErrada", "En acabar la tanda, i a sota l'exemple"]];
/** The button for the teacher to explain something in class, and the turn after it. */
const PER_EXPLICAR = [
  ["avis-anatExplica", "El botó, quan deixa una activitat"],
  ["dialeg-explica", "Quan l'ha premut"],
];
/** «?frases=1»: the texts for students that come from here, each with an example, for the sentence review (js/frases.js). */
async function revisaTextos() {
  const { indicacions, DS, temes } = await carregaContext();
  const [{ engega }, { VERSIO }, { T }] = await Promise.all([
    import("../frases.js?v=174"),
    import("../versio.js?v=174"),
    import("../voice/templates.ca.js?v=174"),
  ]);
  const eq = temes.get("equacions");
  const paraules = {
    docent: "el teu professor",
    Docent: "El teu professor",
    meuDocent: "el meu professor",
    qui: "El teu professor",
    exemple: "",
    millora: "",
    pasDemanat: eq.nivells.find((l) => l.n === 4).nom,
    prerequisit: Object.values(eq.prerequisits)[0],
    unesQuantes: eq.paraules.unesQuantes,
  };
  const ple = (text) => text.replace(/\{(\w+)\}/g, (_, x) => paraules[x]).trim();
  const text = (id) => ple(id.startsWith("avis-") ? T[id.slice(5)] : DS.capitol.nodes[id.slice(7)].text);
  const nom = (tag) => ctx.passos.pagines.equacions.map((p) => p.curts[tag]).find(Boolean);
  const un = (id, que, frase) =>
    `<div class="pregunta" id="${esc(id)}"><p class="mut">${esc(que)}</p><p>${esc(frase)}</p></div>`;
  const totes = (llista) => llista.map(([id, que]) => un(id, que, text(id))).join("");
  document.body.classList.add("nomes-preguntes");
  $("resultat").hidden = false;
  $("resultat").innerHTML =
    `<h2>Quan una errada surt dues vegades</h2>` +
    totes(EXEMPLE_SOL) +
    `<h2>Quan vol que li expliquis una cosa</h2>` +
    totes(PER_EXPLICAR) +
    `<h2>Què diu la Maryam amb les teves indicacions</h2>` +
    totes(AMB_INDICACIO) +
    `<h2>Les preguntes orals del paper</h2>` +
    totesLesPreguntes(indicacions.orals)
      .map(({ tag, eq: exemple, pregunta }) => un(`oral-${tag}`, `${nom(tag)} · ${exemple}`, pregunta))
      .join("");
  engega({ web: "guia", versio: VERSIO, lloc: () => "analitzador", fora: ".mut, h1, h2" });
}
if (new URLSearchParams(location.search).get("frases") === "1") revisaTextos();
