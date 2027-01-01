/**
 * js/analisi/taula.js — the teacher's table: one row per student with what is needed to decide (David's decisions): this week
 * against the last one, the step they are on, where they get stuck and with which real answer, and what Maryam would open
 * next if he says nothing. Pure: the facts (`filaDe`), the cells with their colours (`celles`) and what is behind a row
 * (`detall`); js/analisi/vista-taula.js draws it.
 */
import { entre } from "../engine/dies.js?v=169";
import { estat } from "../engine/mastery.js?v=169";
import { maxim, nivellActual, nivellSabut } from "../engine/temporada.js?v=169";
import { encallades } from "./errades.js?v=169";
import { DIES_ON, DIES_PER_SETMANA, MINUTS_SETMANA, sessionsDe } from "./informe.js?v=169";
import { seguent } from "./seguent.js?v=169";
import { abans, diaCurt, diesDe, exercicis, feina, nomDia, salt } from "./setmanes.js?v=169";

/** The student's memory as it was at the end of `dia`: the evidence of later days taken out. */
function memoriaFins(model, dia) {
  const calib = model.calib || { total: 0, agree: 0 };
  const skills = Object.fromEntries(
    Object.entries(model.skills || {}).map(([id, s]) => {
      const ev = (s.ev || []).filter((e) => e.day <= dia);
      return [id, ev.length === (s.ev || []).length ? s : { ...s, ev, st: estat({ ...s, ev }, calib) }];
    })
  );
  return { ...model, skills };
}

/**
 * The step of the ladder the student was on at the end of week `w`, and a week before: { tema, n, max, abans, fi }. `n` is
 * max + 1 when every step is mastered, null before the first activity of the topic is done; `abans`, null when the topic had
 * not started; `fi`: the season is over and the next one has not begun. { tema, acabat: true }: the whole topic is finished.
 * null: nothing yet.
 */
function pasDe(model, temes, w) {
  const t = model.temporada;
  const historial = model.historial || [];
  if (!t && model.acabat && temes.get(model.acabat.tema))
    return { tema: temes.get(model.acabat.tema).titol, acabat: true };
  const escala = temes.get((t || historial.at(-1) || {}).tema);
  if (!escala) return null;
  const anteriors = historial.filter((h) => h.tema === escala.id);
  const conegut = (t && t.zero) || anteriors.length > 0; // (a topic taken up again is known from the first day)
  const inici = [...anteriors, ...(t ? [t] : [])]
    .map((x) => x.inici)
    .filter(Boolean)
    .sort()[0];
  const n = (dia) => {
    const m = memoriaFins(model, dia);
    return t && t.zero ? nivellActual(m, escala) : nivellSabut(m, escala) + 1;
  };
  const passada = abans(w).fins;
  return {
    tema: escala.titol,
    id: escala.id,
    n: conegut ? n(w.fins) : null,
    max: maxim(escala),
    abans: conegut && inici && inici <= passada ? n(passada) : null,
    fi: !t,
  };
}

/** Whether the codes say nothing of most of what went wrong: the activities of some topics do not send it yet. */
function muts(sessions, R) {
  const malament = exercicis(sessions, R).filter((p) => !p.bona);
  return 2 * malament.filter((p) => !(p.errors || []).length && !(p.codis || []).length).length > malament.length;
}

/** What Maryam would open, or null: a memory the engine cannot go on from costs this column, never the whole row. */
function obrira(model, ctx, dema) {
  try {
    return seguent(model, ctx, dema);
  } catch {
    return null;
  }
}

export const MOLT_BE = { preguntes: 10, bones: 0.85 };
/**
 * The facts of a student's row. `inf`: their report (informe.js); `w`: the week of the table; `dema`: the day «what Maryam
 * would open» is worked out for; `enviat`, `trencat`, `avisos`: of js/analisi/full.js, when they are known.
 */
export function filaDe(model, inf, ctx, { w, dema, enviat = null, trencat = null, avisos = [] }) {
  const sessions = sessionsDe(model);
  const recents = sessions.filter((s) => s.day && s.day <= w.fins && entre(s.day, w.fins) < DIES_ON);
  const darrer = diesDe(model).at(-1) || null;
  const setmana = feina(sessions, w, ctx);
  const repetides = encallades(sessions, ctx, w.fins);
  return {
    darrer,
    setmana,
    // whether the code says anything of the week: there is work of it, or it was sent during the week or later
    sap: setmana.dies > 0 || (!!enviat && enviat >= w.des),
    enviat,
    trencat,
    avisos,
    passada: feina(sessions, abans(w), ctx),
    recents: feina(recents, { des: "", fins: w.fins }, ctx),
    pas: pasDe(model, ctx.temes, w),
    // (the report's, which is about the student's last sessions, not about an older week)
    encallat: setmana.dies > 0 && darrer <= w.fins && !!(inf.encallatNivell || inf.deixem || inf.encallat),
    encallades: repetides,
    muts: muts(recents, ctx.R),
    salt: salt(sessions, w, ctx.R),
    moltBe:
      setmana.preguntes >= MOLT_BE.preguntes && setmana.bones / setmana.preguntes >= MOLT_BE.bones && !repetides.length,
    noHaPogut: inf.rebutjades ? inf.rebutjades.n : 0,
    seguent: obrira(model, ctx, dema),
  };
}

// ------------------------------------------------------------------------------------------- the cells, and their colours
/**
 * David's code of colours, the same in every column: red, do something; orange, watch it; white (""), normal; green, it goes
 * well; lilac, it is not known.
 */
export const COLORS = { vermell: "Actua", taronja: "Vigila", "": "Normal", verd: "Va bé", lila: "No se sap" };
/** Where orange, white and green begin: the days and the minutes of a week, and the % well done. Under the first, red. */
export const TALLS = { dies: [1, 2, DIES_PER_SETMANA], minuts: [1, 20, MINUTS_SETMANA], be: [40, 60, 80] };
export const POQUES = { setmana: 5, recents: 15 }; // with fewer exercises, a % or «nothing repeats» would say too much
export const MEITAT = 0.5; // a slip made at least this part of the times is red

const cella = (text, color = "") => ({ text: String(text), color });
function perTalls(v, [taronja, blanc, verd]) {
  if (v >= verd) return cella(v, "verd");
  if (v >= blanc) return cella(v);
  return cella(v, v >= taronja ? "taronja" : "vermell");
}
const NO_SE_SAP = cella("?", "lila");
/** A step of the ladder; «✓», all of them. */
const nomPas = (pas, n) => (pas.acabat || n > pas.max ? "✓" : String(n));

function cellaPas({ pas, sap, encallat }) {
  if (!pas || pas.n === null) return cella("—", sap ? "" : "lila");
  const ara = nomPas(pas, pas.n);
  if (!sap) return cella(ara, "lila");
  if (pas.acabat) return cella(ara, "verd");
  const mou = pas.abans === null ? 0 : pas.n - pas.abans;
  const text = mou ? `${nomPas(pas, pas.abans)} → ${ara}` : ara;
  if (encallat) return cella(ara, "vermell"); // (an arrow up in red would say two things at once)
  if (mou < 0) return cella(text, "taronja");
  return cella(text, mou > 0 || pas.n > pas.max ? "verd" : "");
}

const percentatge = ({ preguntes, bones }) => Math.round((100 * bones) / preguntes);
function cellaBe({ sap, setmana }) {
  if (!sap) return NO_SE_SAP;
  if (!setmana.preguntes) return cella("—");
  const x = perTalls(percentatge(setmana), TALLS.be);
  return setmana.preguntes < POQUES.setmana ? cella(x.text, "lila") : x;
}

/** The one thing to know of the student, in two or three words: the first that holds, and nothing orange hides a red. */
function quePassa(f) {
  const [e] = f.encallades;
  const greu = e && e.de && e.falla / e.de >= MEITAT;
  if (!f.sap && f.trencat) return cella("Codi il·legible", "lila");
  if (!f.sap) return cella(f.enviat ? "Sense codi" : "Codi antic", "lila");
  if (!f.setmana.dies) return cella("No hi ha entrat", "vermell");
  if (f.setmana.atzar) return cella("A l'atzar", "taronja"); // (and then its slips say nothing)
  if (f.salt && !greu) return cella("Salt sobtat", "taronja");
  if (e)
    return {
      ...cella(e.curt, greu ? "vermell" : "taronja"),
      xifra: e.de ? `${e.falla}/${e.de}` : `${e.falla}×`,
    };
  if (f.moltBe) return cella("Va molt bé", "verd");
  if (f.recents.preguntes < POQUES.recents) return cella("Poques dades", "lila");
  // most of what went wrong came without a reason, and it is not little
  if (f.muts && 100 * f.setmana.bones < TALLS.be[2] * f.setmana.preguntes) return cella("No se sap en què", "lila");
  return cella("—");
}

function obre(s) {
  if (!s) return "—";
  if (s.que === "res") return "Res: ha acabat el tema";
  return s.que === "tria" ? `Tria: ${s.entre}` : s.nom;
}
/** «5x = 20 → x = 15», each equation in one line. */
const vaEscriure = ({ de, escrit, bo, sol }) =>
  sol ? `${de}: ${escrit} (era ${bo})` : [de, escrit].map((eq) => eq.replace(/ /g, "\u00a0")).join(" → ");

/** The columns. `ample`: only where there is room; a phone has them behind the row. */
export const COLUMNES = [
  { id: "qui", nom: "Alumne" },
  { id: "dies", nom: "Dies" },
  { id: "minuts", nom: "Min" },
  { id: "pas", nom: "Pas" },
  { id: "be", nom: "% bé" },
  { id: "passa", nom: "Què passa" },
  { id: "escriu", nom: "Va escriure", ample: true },
  { id: "obrira", nom: "Si no dius res, obrirà", ample: true },
];
/** The cells after the name, one a column: { text, color, xifra? }. */
export const celles = (f) => [
  f.sap ? perTalls(f.setmana.dies, TALLS.dies) : NO_SE_SAP,
  f.sap ? perTalls(f.setmana.minuts, TALLS.minuts) : NO_SE_SAP,
  cellaPas(f),
  cellaBe(f),
  quePassa(f),
  cella(f.encallades[0] && f.encallades[0].exemple ? vaEscriure(f.encallades[0].exemple) : ""),
  cella(obre(f.seguent)),
];
/** The figures of the week before, in the same columns. */
export const cellesPassada = ({ passada, pas }) => [
  String(passada.dies),
  String(passada.minuts),
  pas && !pas.acabat && pas.abans !== null ? nomPas(pas, pas.abans) : "—",
  passada.preguntes ? String(percentatge(passada)) : "—",
];

const PER_QUE = {
  cap: "Cap codi",
  buit: "Formulari buit",
  illegible: "Codi il·legible",
  versio: "Codi més nou",
};
/** The row of a student without a readable code (`sense`, js/analisi/full.js). */
export const cellesSense = ({ motiu }) => [
  ...Array(4).fill(NO_SE_SAP),
  cella(PER_QUE[motiu], "lila"),
  cella(""),
  cella(""),
];

const gran = (t) => t[0].toLocaleUpperCase("ca") + t.slice(1);
/** What is behind the row, for who touches it: [what, text]. `unTema`: the whole class is on one topic, and it goes without saying. */
export function detall(f, { unTema = true } = {}) {
  const files = f.avisos.map((a) => ["Avís", a]);
  const posa = (hiEs, que, text) => hiEs && files.push([que, text()]);
  posa(!f.sap && f.trencat, "Avís", () => `El codi del ${diaCurt(f.trencat)} no es pot llegir.`);
  posa(!f.sap && f.enviat, "Últim codi", () => nomDia(f.enviat));
  posa(f.pas && !unTema, "Tema", () => f.pas.tema);
  posa(f.darrer, "Última sessió", () => nomDia(f.darrer));
  posa(f.pas && (f.pas.acabat || f.pas.fi), "Ha acabat", () => (f.pas.acabat ? "el tema" : "la temporada"));
  for (const e of f.encallades) {
    posa(true, "Errada", () => `${gran(e.nom)}: ${e.falla}${e.de ? ` de ${e.de}` : ""} vegades`);
    posa(e.exemple, "Va escriure", () => vaEscriure(e.exemple));
  }
  const dia = (x) => `${x.bones} de ${x.preguntes} bé, ${nomDia(x.dia)}`;
  posa(f.salt, "Salt sobtat", () => `${dia(f.salt.abans)}; ${dia(f.salt.ara)}, i molt més de pressa`);
  const { atzar } = f.setmana;
  posa(atzar, "A l'atzar", () => (atzar === 1 ? "1 tanda, que no compta" : `${atzar} tandes, que no compten`));
  posa(f.noHaPogut, "No ha pogut", () => `${f.noHaPogut} ${f.noHaPogut === 1 ? "activitat" : "activitats"}`);
  const { pas, reforc } = f.seguent || {};
  const per = pas ? ` (pas ${pas})` : reforc ? ` (reforç per al pas ${reforc})` : "";
  posa(true, "Obrirà", () => obre(f.seguent) + per);
  return files;
}

/** The latest session first (David's decision); then by name. */
export const perUltimaSessio = (a, b) =>
  (b.fila.darrer || "").localeCompare(a.fila.darrer || "") || a.nom.localeCompare(b.nom, "ca");
