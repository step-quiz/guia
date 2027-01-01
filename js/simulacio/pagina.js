/**
 * js/simulacio/pagina.js — simulador.html: the teacher watches the five Aran (js/simulacio/persones.js) live, each
 * walking Maryam's real engine (js/simulacio/aran.js), on the same school days (David's decision):
 *   · first the topic; then the five start together on the first day, and the days go on until each one has finished
 *     the first season (or the 18th of June);
 *   · five columns, each a phone with the very screen the student sees (js/ui/screen.js vistaHTML), the answer they
 *     press marked; an activity of step-quiz.net shows each exercise, one after another, with its real statement;
 *   · above each phone, what only the teacher sees: the season and chapter, the level Maryam believes and the level the
 *     simulated student really has, today's minutes and questions.
 * Controls: pause, step by step, next day, to the end, speed; the days already lived can be watched again. On a phone,
 * one student at a time (tabs). The address keeps the topic and the seed (?tema=…&llavor=…): the same simulation again.
 * The page writes nothing anywhere (no storage: a teacher who also uses Maryam in this browser keeps their own work).
 */
import { VERSIO } from "../versio.js?v=169";
import { index } from "../io/retorn.js?v=169";
import { vistaHTML } from "../ui/screen.js?v=169";
import { esc } from "../voice/narrator.js?v=169";
import { postits } from "../ui/postit.js?v=169";
import { festa } from "../ui/festa.js?v=169";
import { codificaRic } from "../io/codiric.js?v=169";
import { PERSONES } from "./persones.js?v=169";
import { FI, INICI, creaAran, diesDelCurs } from "./aran.js?v=169";

const arrel = document.getElementById("sim");
const NOMS = Object.keys(PERSONES).filter((n) => !PERSONES[n].eines);

// ---- What the page knows: the content, set once; the simulation under way ----
let K = null; // { DS, R, temes, idx, pausaConversa }
let DIES = []; // the school days simulated
let origen = ""; // vendor/operacions/ORIGEN.txt: where the statements come from
const S = {
  tema: null,
  llavor: 1,
  carrils: [], // one per student: { nom, c, el, dies: Map(day → frames), cua, k, fase, prox, buit, gen }
  idia: -1, // the day being lived (index in DIES)
  revisio: null, // a day already lived, watched again (index), or null
  desat: null, // the live state while a past day is watched
  juga: false,
  vel: 1,
  fi: false,
  focus: 0, // the student shown on a phone
  timer: null,
};

// ------------------------------------------------------------------------------------------------- words
const DIES_SETMANA = ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"];
const CURTS = ["dg", "dl", "dt", "dc", "dj", "dv", "ds"];
const MESOS = [
  "gener",
  "febrer",
  "març",
  "abril",
  "maig",
  "juny",
  "juliol",
  "agost",
  "setembre",
  "octubre",
  "novembre",
  "desembre",
];
const dataDe = (day) => {
  const [y, m, d] = day.split("-").map(Number);
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const mes = MESOS[m - 1];
  return `${DIES_SETMANA[w]} ${d} ${/^[aeiou]/.test(mes) ? "d'" : "de "}${mes} de ${y}`;
};
const curta = (day) => {
  const [y, m, d] = day.split("-").map(Number);
  return `${CURTS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d}/${m}`;
};
const hora = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
};
const ordinal = (n) => (n === 1 ? "1r" : n === 2 ? "2n" : `${n}`);

// ------------------------------------------------------------------------------------------------ timings
// How long each thing stays on screen at speed ×1 (ms): long enough to read it.
/** Every time on screen, slower than ×1's first version (David's decision). */
const LENT = 2; // David's decision: the standard (×1) speed
const LLEGIR = (v) => Math.min(3500, 1100 + 25 * String(v.text || v.label || "").length);
function durades(f) {
  switch (f.t) {
    case "pantalla":
      return [LLEGIR(f.v), f.prem.length ? 900 : 0];
    case "exercici":
      return [1300, 900];
    case "web":
      return [f.fase === "exemple" ? 2600 : f.fase === "torna" ? 1300 : 1200, 0];
    case "absent":
      return [700, 0];
    case "fi":
      return [900, 0];
    default:
      return [1500, 0];
  }
}

// -------------------------------------------------------------------------------------------- one column
function estatHTML(e) {
  if (!e) return "";
  const cap = e.acabat
    ? "Temporada acabada"
    : !e.temporada
      ? "Encara no ha començat"
      : e.capitol && e.capitol.de && e.zero
        ? `Temporada ${e.temporada} · capítol ${e.capitol.n} de ${e.capitol.de}`
        : `Temporada ${e.temporada} · capítol 0 (per on ha de començar)`;
  const nivell =
    e.nivellMaryam === null
      ? `De debò: nivell ${e.nivellReal} de ${e.maxim}`
      : `La Maryam creu: nivell ${e.nivellMaryam} · de debò: ${e.nivellReal} (de ${e.maxim})`;
  const avui =
    e.minuts === null
      ? ""
      : `<li>Avui: ${e.minuts} min actius${e.total ? ` · ${e.bones} de ${e.total} ben fetes` : ""} · ${hora(e.ara)}</li>`;
  return `<ul class="xifres"><li>${esc(cap)}</li><li>${esc(nivell)}</li>${avui}</ul>`;
}

function columna(nom, k) {
  const P = PERSONES[nom];
  const dies = P.dies.map((w) => CURTS[w]).join(", ");
  const minuts = P.minuts.map(([m]) => m).join(" o ");
  return (
    `<section class="carril${k === S.focus ? " actiu" : ""}" data-k="${k}" aria-label="${esc(nom)}">` +
    `<header class="carril-cap"><p class="nom"><span class="insignia">${k + 1}</span><span>${esc(nom)} · <strong>${esc(P.nom)}</strong></span></p>` +
    `<p class="desc">${esc(P.descripcio)} <span class="habit">Ve ${esc(dies)}${P.assist < 0.6 ? " (poques vegades)" : ""}; ${esc(minuts)} min.</span></p>` +
    `<div class="situacio"></div></header>` +
    `<div class="mobil"><div class="pantalla"></div></div></section>`
  );
}

/** An exercise on step-quiz.net's tab: its statement, then (fase 1) how it went. */
function exercici(f, fase) {
  const a = f.act;
  const compte = `${a.nom || (a.prova ? "Pregunta" : "Exercici")} ${f.k} de ${a.n || f.n}`;
  let cos = `<p class="web-compte">${compte}${f.nivell && (a.prova || a.nom) ? ` · ${f.mitges ? "a mitges, " : ""}nivell ${f.nivell}` : ""}</p>`;
  cos += f.enunciat
    ? enunciatHTML(f.enunciat)
    : `<p class="enunciat buit">Un exercici del full de repàs (els seus enunciats són a repas.step-quiz.net)</p>`;
  if (fase < 1) return cos;
  const r = f.res;
  const com = f.atzar
    ? "Respon a l'atzar, per acabar"
    : r.encert
      ? a.unIntent
        ? "Bé"
        : `Bé, al ${ordinal(r.intents)} intent`
      : r.signe
        ? "No encerta el signe (un sol intent): li diem quin és, i no compta"
        : `No li surt (${a.unIntent ? "un intent" : "dos intents"})`;
  return (
    cos +
    `<p class="resultat ${f.bona ? "ok" : "mal"}"><span class="marca-res" aria-hidden="true">${f.bona ? "✓" : "✗"}</span>${esc(com)} · ${r.segons} s</p>` +
    (f.enunciat && f.enunciat.solucio ? `<p class="solucio">Solució: ${esc(f.enunciat.solucio)}</p>` : "") +
    (f.atura ? `<p class="atura">La prova s'atura aquí.</p>` : "")
  );
}

/** What the student says at the flexible first activity, its own words (operacions js/primera/textos.js). */
const DIU = {
  facil: "Això em surt fàcilment",
  costava: "Això recordo que em costava",
  clar: "Ara ho veig clar",
  recordo: "Sí, ara millor",
  encaraNo: "Encara no ho veig clar",
  despistat: "M'havia despistat",
  res: "Res a dir",
};
/** The exercise's statement: equations in handwriting, as on the board. */
const enunciatHTML = (e) => `<p class="enunciat${e.mates ? " quad" : ""}">${esc(e.text)}</p>`;

/** What the tab shows at the other moments: opened, a worked example, calc, closed, «Torna a la Maryam». */
function moment(f) {
  const a = f.act;
  if (f.fase === "obre")
    return `<p class="web-compte">${a.n ? `${a.prova || a.nom ? "Com a màxim, " : ""}${a.n} ${a.prova ? "preguntes" : "exercicis"}` : "S'obre l'activitat"}</p>`;
  if (f.fase === "diu")
    return (
      `<p class="web-compte">${f.diu === "facil" || f.diu === "costava" ? "Abans de fer-ho, diu" : "Al final de l'explicació, diu"}</p>` +
      enunciatHTML(f.enunciat) +
      `<p><span class="torna triada">${esc(f.diu === "altra" ? `Vull veure'n ${a.unaAltra}` : DIU[f.diu])}</span></p>`
    );
  if (f.fase === "exemple")
    return (
      `<p class="web-compte">Un exemple resolt pas a pas</p>` +
      (f.enunciat ? enunciatHTML(f.enunciat) : "") +
      (f.enunciat && f.enunciat.solucio ? `<p class="solucio">Solució: ${esc(f.enunciat.solucio)}</p>` : "") +
      `<p class="resultat ${f.mirat ? "ok" : "mal"}">${f.mirat ? `El mira pas a pas (${String(Math.round(f.segons / 6) / 10).replace(".", ",")} min)` : a.nom ? "Passa els passos sense mirar-los" : "Hi torna sense mirar-lo"}</p>`
    );
  if (f.fase === "calc")
    return `<p class="resultat ${f.fet ? "ok" : "mal"}">${f.fet ? "Fa la fitxa amb la calculadora" : "No la fa"}</p>`;
  if (f.fase === "tanca") return `<p class="resultat mal">Tanca la pestanya sense fer-la.</p>`;
  return (
    (f.n ? `<p class="web-compte">${f.bones} de ${f.n} ben fetes</p>` : "") +
    `<p><span class="torna triada">Torna a la Maryam</span></p>`
  );
}

/** The step-quiz.net tab: what the page shows of an activity (a frame «web» or «exercici»). */
function web(f, fase) {
  const cap = `<div class="web-barra"><span class="llums" aria-hidden="true"><i></i><i></i><i></i></span>${esc(f.act.host)}</div>`;
  const cos = `<p class="web-titol">${esc(f.act.titol)}</p>` + (f.t === "exercici" ? exercici(f, fase) : moment(f));
  return `<div class="web">${cap}<div class="web-cos">${cos}</div>${fets(f)}</div>`;
}

/** The questions of the activity so far, one square each, with its number on the page. */
function fets(f) {
  const ll = f.fets || [];
  if (!ll.length) return "";
  return `<ol class="fets" aria-label="Exercicis fets">${ll.map((x) => `<li class="${x.bona ? "ok" : "mal"}">${x.k}</li>`).join("")}</ol>`;
}

const PREM = (p) =>
  p.acc === "tria" || p.acc === "anat" ? `[data-acc="${p.acc}"][data-i="${p.i}"]` : `[data-acc="${p.acc}"]`;

/** One frame on a column's phone; fase 1: what the student presses (or the exercise's result). */
function pinta(car, f, fase) {
  const pant = car.el.querySelector(".pantalla");
  const mobil = car.el.querySelector(".mobil");
  mobil.dataset.t = f.t;
  car.el.querySelector(".situacio").innerHTML = estatHTML(f.estat);
  if (f.t === "pantalla") {
    // the student's very screen, drawn by js/ui/screen.js; nothing in it can be clicked here
    pant.innerHTML = vistaHTML(f.v)
      .replace(/ id="[^"]*"/g, "")
      .replace(/ tabindex="-1"/g, "");
    pant.inert = true;
    if (fase >= 1)
      for (const p of f.prem) {
        const b = pant.querySelector(PREM(p));
        if (b) b.classList.add("triada");
      }
    if (fase === 0 && f.v.festa && !car.festes.has(f.v.festa)) {
      car.festes.add(f.v.festa);
      const capa = document.createElement("div");
      capa.className = "festa";
      mobil.appendChild(capa);
      if (festa(capa, "escenari")) setTimeout(() => capa.remove(), 4000);
      else capa.remove();
    }
    return;
  }
  pant.inert = true;
  if (f.t === "web" || f.t === "exercici") pant.innerHTML = web(f, fase);
  else if (f.t === "absent") pant.innerHTML = `<div class="rotul fora"><p>Avui no ve.</p></div>`;
  else if (f.t === "abandona")
    pant.innerHTML = `<div class="rotul fora"><p>Tanca la pestanya de la Maryam i se'n va.</p></div>`;
  else if (f.t === "fi") pant.insertAdjacentHTML("beforeend", `<p class="cinta">Fins a la propera sessió</p>`);
  else if (f.t === "acabada") pant.innerHTML = acabada(car, f.estat);
}

/** The frame a column is at (car.k, car.fase): «fi» is drawn over the screen before it. */
function pintaK(car) {
  const f = car.cua[car.k];
  if (!f) {
    // a day after the column's season ended: live, its end; watched again, nothing happened that day
    if (car.fiFrame && S.revisio === null) pinta(car, car.fiFrame, 1);
    else if (car.c.acabat)
      car.el.querySelector(".pantalla").innerHTML = `<div class="rotul fora"><p>Ja ha acabat la temporada.</p></div>`;
    return;
  }
  if (f.t === "fi" && car.k > 0) pinta(car, car.cua[car.k - 1], 1);
  pinta(car, f, car.fase);
}

function acabada(car, e) {
  const h = (car.c.m.historial || []).filter((x) => x.estat === "acabada").at(-1) || {};
  const dies = [...car.dies.values()].filter((fs) => fs.length && fs[0].t !== "absent").length;
  return (
    `<div class="rotul acabat"><p class="gran">✓ Temporada acabada</p>` +
    `<p>${esc(dataDe(e.dia))}, després de ${dies} ${dies === 1 ? "dia" : "dies"} amb la Maryam.</p>` +
    `<p>Nivell al principi: ${h.nivellInicial ?? "—"} · al final: ${h.nivellFinal ?? "sense mesura"} (de ${e.maxim}).</p>` +
    `<p>De debò, ara: nivell ${e.nivellReal}.</p></div>`
  );
}

// --------------------------------------------------------------------------------------------- the clock
/** The next frame of a column: from what is stored (a day watched again) or, live, from the student's walk. */
function seguent(car) {
  if (car.k + 1 < car.cua.length) return car.cua[car.k + 1];
  if (!car.gen) return null;
  const r = car.gen.next();
  if (r.done) {
    car.gen = null;
    return null;
  }
  // the exercises done so far in this activity go with each frame (the squares under the tab)
  const f = r.value;
  const ant = car.cua[car.cua.length - 1];
  if (f.act && f.fase !== "obre") {
    const abans = (ant && ant.act && ant.act.resource === f.act.resource && ant.fets) || [];
    f.fets = f.t === "exercici" ? abans.concat([{ k: f.k, bona: f.bona }]) : abans;
  }
  if (f.t === "acabada") car.fiFrame = f;
  car.cua.push(f);
  return f;
}

/** One step of a column: the second phase of its frame, or the next frame. → false when its day is over. */
function avanca(car, ara) {
  const f = car.cua[car.k];
  if (f && car.fase === 0 && durades(f)[1] > 0) {
    car.fase = 1;
    pinta(car, f, 1);
    car.prox = ara + (LENT * durades(f)[1]) / S.vel;
    return true;
  }
  const g = seguent(car);
  if (!g) {
    car.buit = true;
    return false;
  }
  car.k++;
  car.fase = 0;
  pinta(car, g, 0);
  car.prox = ara + (LENT * durades(g)[0]) / S.vel;
  return true;
}

function tic() {
  S.timer = null;
  if (!S.juga) return;
  const ara = performance.now();
  for (const car of S.carrils) if (!car.buit && ara >= car.prox) avanca(car, ara);
  if (S.carrils.every((c) => c.buit && ara >= c.prox)) {
    if (S.revisio !== null) {
      atura();
      return;
    }
    if (!nouDia()) return;
  }
  S.timer = setTimeout(tic, 40);
}

function juga() {
  if (S.fi && S.revisio === null) return;
  S.juga = true;
  pintaControls();
  if (!S.timer) S.timer = setTimeout(tic, 0);
}
function atura() {
  S.juga = false;
  if (S.timer) clearTimeout(S.timer);
  S.timer = null;
  pintaControls();
}

/** The next school day: every student starts it (or stays finished). → false at the end of the simulation. */
function nouDia() {
  if (S.carrils.every((c) => c.c.acabat) || S.idia + 1 >= DIES.length) {
    desaCodis(DIES[S.idia], true);
    S.fi = true;
    atura();
    pintaDia();
    return false;
  }
  desaCodis(DIES[S.idia]);
  S.idia++;
  const day = DIES[S.idia];
  for (const car of S.carrils) {
    const frames = [];
    car.dies.set(day, frames);
    car.cua = frames;
    car.k = -1;
    car.fase = 1;
    car.prox = performance.now() + (LENT * 500) / S.vel; // a breath between two days
    car.gen = car.c.acabat ? null : car.c.dia(day);
    car.buit = !car.gen;
  }
  pintaDia();
  return true;
}

// ---- The codes for the analyser (David's decision): each Friday, as the class routine asks, and at the end ----
/** What each student would send on `day` (a Friday, or the end): their model then, if they have worked at all. */
function desaCodis(day, final = false) {
  if (!day) return;
  const [y, m, d] = day.split("-").map(Number);
  if (!final && new Date(Date.UTC(y, m - 1, d)).getUTCDay() !== 5) return;
  for (const car of S.carrils) {
    if (!(car.c.m.nSessions > 0)) continue;
    const darrer = car.codis.at(-1);
    if (darrer && darrer.n === car.c.m.nSessions) continue; // nothing new since the last code
    car.codis.push({ day, n: car.c.m.nSessions, model: structuredClone(car.c.m), final });
  }
}

/** Every code, as a Google Form would collect them: [{ day, nom, codi }], by day. */
async function codis(nomesFinals) {
  const files = [];
  for (const car of S.carrils) {
    const ll = nomesFinals ? car.codis.slice(-1) : car.codis;
    for (const x of ll) files.push({ day: x.day, nom: car.nom, codi: await codificaRic(x.model) });
  }
  return files.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
}

const marca = (day) => `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)} 18:00:00`;
async function copiaCodis(nomesFinals, el) {
  const text = (await codis(nomesFinals)).map((f) => `${f.nom}\n${f.codi}`).join("\n\n");
  try {
    await navigator.clipboard.writeText(text);
    el.textContent = "Copiats ✓";
  } catch {
    el.textContent = "No s'han pogut copiar";
  }
}
async function baixaCSV() {
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const files = await codis(false);
  const csv = [["Marca de temps", "Nom", "Codi"], ...files.map((f) => [marca(f.day), f.nom, f.codi])]
    .map((r) => r.map(q).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = `codis-aran-${S.tema}-${S.llavor}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** The panel of the codes, once the simulation is over. */
function pintaCodis() {
  const el = document.querySelector(".codis-aran");
  if (!el) return;
  el.hidden = !S.fi;
  if (!S.fi) return;
  const n = S.carrils.reduce((x, c) => x + c.codis.length, 0);
  el.innerHTML =
    `<p><strong>Els codis dels cinc Aran</strong> per a <a href="analitzador.html" target="_blank" rel="noopener">l'analitzador</a>: ` +
    `el de cada divendres (la rutina de classe) i el del final, ${n} en total, com si els haguessin enviat amb un formulari de Google fictici.</p>` +
    `<p class="controls-codis"><button type="button" class="boto" data-acc="copiaFinals">Copia els 5 codis finals</button>` +
    `<button type="button" class="boto" data-acc="copiaTots">Copia tots els codis</button>` +
    `<button type="button" class="boto" data-acc="csv">Baixa el full de càlcul (CSV, com Google Forms)</button></p>`;
}

/** The rest of today at once (every column's last frame on screen). */
function acabaDia() {
  for (const car of S.carrils) {
    while (seguent(car)) car.k++;
    car.buit = true;
    car.fase = 1;
    if (car.cua.length) pintaK(car);
  }
}

// -------------------------------------------------------------------------------------- watching a day again
function revisa(i) {
  if (i === S.idia && S.revisio !== null) return tornaAViu();
  if (i >= S.idia && S.revisio === null) return;
  // the live state, and what each phone shows now (given back as it was by tornaAViu)
  if (S.revisio === null)
    S.desat = S.carrils.map((c) => ({
      cua: c.cua,
      k: c.k,
      fase: c.fase,
      gen: c.gen,
      buit: c.buit,
      html: c.el.querySelector(".carril-cap .situacio").innerHTML,
      pantalla: c.el.querySelector(".pantalla").innerHTML,
      t: c.el.querySelector(".mobil").dataset.t,
    }));
  S.revisio = i;
  const day = DIES[i];
  for (const car of S.carrils) {
    car.cua = car.dies.get(day) || [];
    car.k = -1;
    car.fase = 1;
    car.prox = 0;
    car.gen = null;
    car.buit = false;
    if (!car.cua.length) pintaK(car);
  }
  pintaDia();
  juga();
}

function tornaAViu() {
  if (S.revisio === null) return;
  S.revisio = null;
  S.carrils.forEach((car, k) => {
    const { html, pantalla, t, ...viu } = S.desat[k];
    Object.assign(car, viu, { prox: 0 });
    car.el.querySelector(".carril-cap .situacio").innerHTML = html;
    car.el.querySelector(".pantalla").innerHTML = pantalla;
    car.el.querySelector(".mobil").dataset.t = t || "";
  });
  S.desat = null;
  pintaDia();
  pintaControls();
}

// ---------------------------------------------------------------------------------------------- the frame
function pintaDia() {
  const i = S.revisio !== null ? S.revisio : S.idia;
  const day = DIES[Math.max(0, i)];
  const cap = document.querySelector(".dia");
  if (cap)
    cap.innerHTML =
      (S.revisio !== null ? `<span class="revisio">Tornes a veure</span> ` : "") +
      `<span class="dia-n">Dia ${i + 1}</span> <span class="dia-data">${esc(dataDe(day))}</span>` +
      (S.fi && S.revisio === null ? ` <span class="fet">· Fi del simulador</span>` : "");
  pintaCodis();
  const xips = document.querySelector(".dies");
  if (!xips) return;
  const estatDia = (car, d) => {
    const fs = car.dies.get(d) || [];
    if (!fs.length) return "res";
    if (fs.some((f) => f.t === "acabada")) return "acabat";
    return fs[0].t === "absent" ? "fora" : "ve";
  };
  xips.innerHTML = DIES.slice(0, S.idia + 1)
    .map(
      (d, k) =>
        `<button type="button" class="xip${k === i ? " actual" : ""}" data-acc="dia" data-i="${k}" title="${esc(dataDe(d))}">` +
        `<span class="xip-dia">${esc(curta(d))}</span><span class="punts">${S.carrils.map((c) => `<i class="${estatDia(c, d)}"></i>`).join("")}</span></button>`
    )
    .join("");
  const act = xips.querySelector(".actual");
  if (act) act.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function pintaControls() {
  const b = document.querySelector("[data-acc=juga]");
  if (!b) return;
  b.textContent = S.juga ? "⏸ Pausa" : "▶ Continua";
  b.disabled = S.fi && S.revisio === null;
  for (const id of ["pas", "seguent", "final"]) {
    const x = document.querySelector(`[data-acc=${id}]`);
    if (x) x.disabled = S.revisio !== null || S.fi;
  }
  for (const v of document.querySelectorAll("[data-acc=vel]"))
    v.setAttribute("aria-pressed", String(Number(v.dataset.v) === S.vel));
  const t = document.querySelector("[data-acc=viu]");
  if (t) t.hidden = S.revisio === null;
}

/** The address keeps the topic and the seed: a reload, or the link, gives the same simulation. */
function adreca() {
  const u = new URL(location.href);
  if (S.tema) {
    u.searchParams.set("tema", S.tema);
    u.searchParams.set("llavor", String(S.llavor));
  } else {
    u.searchParams.delete("tema");
    u.searchParams.delete("llavor");
  }
  history.replaceState(null, "", u.pathname + u.search);
}

function pintaTria() {
  atura();
  S.tema = null;
  adreca();
  const temes = [...K.temes.values()];
  const req = temes.filter((t) => t.requereix);
  arrel.innerHTML =
    `<section class="tria-tema"><h1>Cinc alumnes amb la Maryam</h1>` +
    `<p class="intro">Tria un tema. Cinc alumnes simulats, els cinc Aran, el començaran el mateix dia amb la Maryam de debò: ` +
    `les seves pantalles, el seu pla i les activitats d'step-quiz.net, exercici a exercici. La simulació dura fins que cadascun acaba la primera temporada.</p>` +
    postits(
      temes.map((t) => ({ text: t.titol, exemple: t.exemple })),
      INICI
    ) +
    (req.length
      ? `<p class="nota">${req
          .map((t) => {
            const r = K.temes.get(t.requereix.tema);
            return `${esc(t.titol)}: els cinc Aran ja dominen ${esc(r.paraules.elTema)} fins al nivell ${t.requereix.nivell}.`;
          })
          .join(" ")}</p>`
      : "") +
    `<h2>Els cinc Aran</h2><ol class="arans">${NOMS.map((n, k) => {
      const P = PERSONES[n];
      return `<li><span class="insignia">${k + 1}</span><span><strong>${esc(n)} · ${esc(P.nom)}</strong><br>${esc(P.descripcio)}</span></li>`;
    }).join("")}</ol>` +
    `<p class="nota">Són alumnes inventats: el que fan i quant aprenen ho decideixen uns nombres inventats. Serveixen per veure quins camins fa cadascú amb la Maryam, no per saber quant aprendria un alumne de debò.</p></section>`;
}

function comenca(tema, llavor) {
  atura();
  S.tema = tema;
  S.llavor = llavor;
  S.idia = -1;
  S.revisio = null;
  S.desat = null;
  S.fi = false;
  adreca();
  const t = K.temes.get(tema);
  arrel.innerHTML =
    `<div class="sim-barra">` +
    `<p class="tema-actual"><strong>${esc(t.titol)}</strong> · <button type="button" class="boto petit" data-acc="canvia">Canvia de tema</button>` +
    ` <button type="button" class="boto petit" data-acc="altra" title="Llavor ${S.llavor}">Una altra simulació</button></p>` +
    `<p class="dia"></p>` +
    `<div class="controls"><button type="button" class="boto primari" data-acc="juga"></button>` +
    `<button type="button" class="boto" data-acc="pas">Pas a pas</button>` +
    `<button type="button" class="boto" data-acc="seguent">Dia següent</button>` +
    `<button type="button" class="boto" data-acc="final">Fins al final</button>` +
    `<button type="button" class="boto" data-acc="viu" hidden>Torna al dia d'ara</button>` +
    `<span class="velocitat" role="group" aria-label="Velocitat">${[0.5, 1, 3, 5, 20].map((v) => `<button type="button" class="boto petit" data-acc="vel" data-v="${v}">x${String(v).replace(".", ",")}</button>`).join("")}</span></div>` +
    `</div><nav class="dies" aria-label="Dies"></nav>` +
    `<div class="pestanyes" role="tablist">${NOMS.map((n, k) => `<button type="button" class="boto petit" role="tab" data-acc="focus" data-i="${k}" aria-selected="${k === S.focus}">${esc(n)}</button>`).join("")}</div>` +
    `<section class="codis-aran" hidden></section>` +
    `<div class="carrils">${NOMS.map(columna).join("")}</div>`;
  S.carrils = NOMS.map((nom, k) => ({
    nom,
    // each student its own seed, from the simulation's
    c: creaAran(nom, tema, (S.llavor * 1009 + k * 7919) >>> 0, K),
    el: arrel.querySelector(`.carril[data-k="${k}"]`),
    dies: new Map(),
    cua: [],
    k: -1,
    fase: 1,
    prox: 0,
    buit: true,
    gen: null,
    festes: new Set(),
    codis: [], // what the student would have sent: [{ day, n, model, final }]
  }));
  nouDia();
  juga();
}

// ------------------------------------------------------------------------------------------------- actions
const ACCIONS = {
  tria: (i) => comenca([...K.temes.keys()][i], S.llavor),
  juga: () => (S.juga ? atura() : juga()),
  pas: () => {
    atura();
    const ara = performance.now();
    let algun = false;
    for (const car of S.carrils) if (!car.buit) algun = avanca(car, ara) || algun;
    if (!algun && nouDia()) for (const car of S.carrils) if (!car.buit) avanca(car, ara);
  },
  seguent: () => {
    acabaDia();
    if (nouDia() && !S.juga) for (const car of S.carrils) if (!car.buit) avanca(car, performance.now());
    pintaControls();
  },
  final: () => {
    atura();
    do acabaDia();
    while (nouDia());
    pintaDia();
  },
  viu: tornaAViu,
  vel: (i, el) => {
    S.vel = Number(el.dataset.v) || 1;
    pintaControls();
  },
  dia: (i) => revisa(i),
  focus: (i) => {
    S.focus = i;
    for (const b of document.querySelectorAll("[data-acc=focus]"))
      b.setAttribute("aria-selected", String(Number(b.dataset.i) === i));
    S.carrils.forEach((c, k) => c.el.classList.toggle("actiu", k === i));
  },
  canvia: pintaTria,
  copiaFinals: (i, el) => copiaCodis(true, el),
  copiaTots: (i, el) => copiaCodis(false, el),
  csv: () => baixaCSV(),
  altra: () => comenca(S.tema, 1 + Math.floor(Math.random() * 999999)),
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-acc]");
  if (!el || !K || el.closest(".pantalla")) return;
  const acc = ACCIONS[el.dataset.acc];
  if (!acc) return;
  e.preventDefault();
  acc(el.dataset.i === undefined ? undefined : Number(el.dataset.i), el);
});

async function json(nom) {
  const r = await fetch(nom, { cache: "no-cache" });
  if (!r.ok) throw new Error(`${nom}: ${r.status}`);
  return r.json();
}

async function arrenca() {
  try {
    const [dlg, dcap, dman, res, er, tm, cal] = await Promise.all([
      json("content/dialogs/primer-dia.json"),
      json("content/dialogs/capitol.json"),
      json("content/dialogs/manteniment.json"),
      json("content/resources.json"),
      json("content/errors.json"),
      json("content/temes.json"),
      json("content/calendari.json"),
    ]);
    K = {
      DS: { [dlg.id]: dlg, [dcap.id]: dcap, [dman.id]: dman },
      R: new Map(res.resources.map((r) => [r.id, r])),
      temes: new Map(tm.temes.map((t) => [t.id, t])),
      idx: index(er.errors),
      pausaConversa: res.pausaConversa,
    };
    DIES = diesDelCurs(cal);
    origen = await fetch("vendor/operacions/ORIGEN.txt", { cache: "no-cache" })
      .then((r) => (r.ok ? r.text() : ""))
      .catch(() => "");
  } catch (e) {
    arrel.innerHTML = `<p class="avis">No s'ha pogut carregar el contingut de la Maryam (${esc(e.message || e)}).</p>`;
    return;
  }
  const peu = document.querySelector(".sim-peu");
  if (peu) {
    const [, h, d] = /^\S+ (\S+) (\S+)/.exec(origen.replace("step-quiz/operacions ", "x ")) || [];
    peu.textContent =
      `Versió ${VERSIO} · ${dataDe(INICI)} – ${dataDe(FI)} · ` +
      (h
        ? `Els enunciats els fan els generadors d'step-quiz.net (còpia del ${d}, ${h}).`
        : "Els enunciats els fan els generadors d'step-quiz.net.");
  }
  const u = new URL(location.href);
  const tema = u.searchParams.get("tema");
  const llavor = Number(u.searchParams.get("llavor"));
  if (Number.isInteger(llavor) && llavor > 0) S.llavor = llavor;
  else S.llavor = 1 + Math.floor(Math.random() * 999999);
  if (tema && K.temes.has(tema)) comenca(tema, S.llavor);
  else pintaTria();
  document.documentElement.setAttribute("data-llest", "1");
}

arrenca();
