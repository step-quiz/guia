/**
 * js/analisi/taula.js — the teacher's table: one row per student with what is needed to decide (David's decisions): the week,
 * the step they are on, where they get stuck and with which real answer, what Maryam would open next if he says nothing, and
 * the instruction proposed (indicacio.js). Pure: the facts (`filaDe`), the cells with their colours (`celles`) and what is
 * behind a row, week by week (`cellesEvolucio`) and in words (`detall`); js/analisi/vista-taula.js draws it.
 */
import { entre } from "../engine/dies.js?v=174";
import { estat } from "../engine/mastery.js?v=174";
import { maxim, nivellActual, nivellSabut } from "../engine/temporada.js?v=174";
import { encallades, greu, vegades } from "./errades.js?v=174";
import { evolucio } from "./evolucio.js?v=174";
import { efectes, explicacio, provat } from "./efecte.js?v=174";
import {
  POQUES,
  TALLS_BE,
  colorDe,
  motiuBase,
  nomIndicacio,
  percentatge,
  situacio,
  urgent,
} from "./indicacio.js?v=174";
import { DIES_ON, DIES_PER_SETMANA, MINUTS_SETMANA, sessionsDe } from "./informe.js?v=174";
import { seguent } from "./seguent.js?v=174";
import { abans, diaCurt, diesDe, exercicis, feina, nomDia, salt } from "./setmanes.js?v=174";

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
 * The ladder the student is on: { tema, id, max, al, bases, fi }. `al(dia)`: the step at the end of a day, max + 1 when every
 * step is mastered, null before the first activity of the topic is done or when the topic had not started; `bases`: the
 * activities that reinforce what it rests on, [{ recurs, nom }], and `base(n)` the one of a step; `fi`: the season is over and
 * the next one has not begun. { tema, acabat: true }: the whole topic is finished. null: nothing yet.
 */
function escalaDe(model, { temes, indicacions }) {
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
  return {
    tema: escala.titol,
    id: escala.id,
    max: maxim(escala),
    al(dia) {
      if (!conegut || (inici && inici > dia)) return null;
      const m = memoriaFins(model, dia);
      return t && t.zero ? nivellActual(m, escala) : nivellSabut(m, escala) + 1;
    },
    bases: Object.keys(escala.prerequisits || {}).map((recurs) => ({ recurs, nom: indicacions.bases[recurs] })),
    base: (n) => (escala.nivells.find((l) => l.n === n) || {}).prerequisit || null,
    fi: !t,
  };
}

/**
 * The base behind what the student fails: the one of the step of their slip, or of the step they fail most, or else the one of
 * the step of the ladder they are on → { recurs, nom, feta } or null. `feta`: practised these days, or mastered.
 */
function baseDe({ model, recents, e, mesFalla, escala, n }, { R, indicacions: { bases, basePerPas } }) {
  const recurs = basePerPas[e ? e.pas : mesFalla] || (escala && escala.base && escala.base(n));
  const r = recurs && R.get(recurs);
  if (!r) return null;
  const feta =
    recents.some((s) => (s.resum ? [] : s.done || []).some((d) => d.resource === recurs && !d.atzar)) ||
    r.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
  return { recurs, nom: bases[recurs], feta };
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

/** Whether a code sent on a day says something of week `w`, even with no work in it. */
const sabut = (enviat, w) => !!enviat && enviat >= w.des;

export const MOLT_BE = { preguntes: 10, bones: 0.85 };
/**
 * The facts of a student's row. `inf`: their report (informe.js); `w`: the week of the table, and `setmanes` the class's;
 * `dema`: the day «what Maryam would open» is worked out for; `enviat`, `trencat`, `avisos`: of js/analisi/full.js, when known;
 * `enllac`: the class's last link (efecte.js darrerEnllac).
 */
export function filaDe(
  model,
  inf,
  ctx,
  { w, setmanes = [w], dema, enviat = null, trencat = null, avisos = [], enllac = null }
) {
  const sessions = sessionsDe(model);
  const recents = sessions.filter((s) => s.day && s.day <= w.fins && entre(s.day, w.fins) < DIES_ON);
  const darrer = diesDe(model).at(-1) || null;
  const setmana = feina(sessions, w, ctx);
  const fetes = efectes(model, sessions, ctx, w.fins);
  const repetides = encallades(sessions, ctx, w.fins)
    .map((e) => ({ ...e, provat: provat(fetes, e.tag, sessions, ctx, w.fins) }))
    .sort((a, b) => urgent(b) - urgent(a));
  // they have worked since the class's last link, and have not opened it
  const senseObrir = enllac && darrer >= enllac.dia && !(model.indicacions || []).some((x) => x.id === enllac.id);
  const escala = escalaDe(model, ctx);
  const al = (escala && escala.al) || (() => null);
  const n = al(w.fins);
  const evo = evolucio(sessions, ctx, { w, setmanes, ara: repetides, pasAl: al });
  const des = (evo.setmanes[0] || { w }).w.des;
  const mesFalla = inf.onSEquivoca && inf.onSEquivoca.passos.length ? inf.onSEquivoca.passos[0].tag : null;
  return {
    darrer,
    setmana,
    // whether the code says anything of the week: there is work of it, or it was sent during the week or later
    sap: setmana.dies > 0 || sabut(enviat, w),
    enviat,
    trencat,
    avisos: senseObrir ? [...avisos, `No ha obert l'enllaç del ${diaCurt(enllac.dia)}.`] : avisos,
    recents: feina(recents, { des: "", fins: w.fins }, ctx),
    pas: escala && { ...escala, n, abans: al(abans(w).fins) },
    // (the report's, which is about the student's last sessions, not about an older week)
    encallat: setmana.dies > 0 && darrer <= w.fins && !!(inf.encallatNivell || inf.deixem || inf.encallat),
    encallades: repetides,
    indicacions: fetes.filter((x) => x.dia >= des), // (the ones of the weeks behind the row)
    ajuda: explicacio(sessions, w, ctx),
    base: baseDe({ model, recents, e: repetides[0], mesFalla, escala, n }, ctx),
    evolucio: evo,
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
export const TALLS = { dies: [1, 2, DIES_PER_SETMANA], minuts: [1, 20, MINUTS_SETMANA], be: TALLS_BE };

const cella = (text, color = "") => ({ text: String(text), color });
function perTalls(v, [taronja, blanc, verd]) {
  if (v >= verd) return cella(v, "verd");
  if (v >= blanc) return cella(v);
  return cella(v, v >= taronja ? "taronja" : "vermell");
}
const NO_SE_SAP = cella("?", "lila");
/** A step of the ladder; «✓», all of them. */
const nomPas = (pas, n) => (pas.acabat || n > pas.max ? "✓" : String(n));

function cellaPas({ pas, sap, encallat }, fletxa = true) {
  if (!pas || (!pas.acabat && pas.n === null)) return cella("—", sap ? "" : "lila");
  const ara = nomPas(pas, pas.n);
  if (!sap) return cella(ara, "lila");
  if (pas.acabat) return cella(ara, "verd");
  if (encallat) return cella(ara, "vermell"); // (an arrow up in red would say two things at once)
  const mou = pas.abans === null ? 0 : pas.n - pas.abans;
  const text = fletxa && mou ? `${nomPas(pas, pas.abans)} → ${ara}` : ara;
  if (mou < 0) return cella(text, "taronja");
  return cella(text, mou > 0 || pas.n > pas.max ? "verd" : "");
}

function cellaBe({ sap, setmana }) {
  if (!sap) return NO_SE_SAP;
  if (!setmana.preguntes) return cella("—");
  const x = perTalls(percentatge(setmana), TALLS.be);
  return setmana.preguntes < POQUES.setmana ? cella(x.text, "lila") : x;
}
const cellesFeina = (f, fletxa) => [
  f.sap ? perTalls(f.setmana.dies, TALLS.dies) : NO_SE_SAP,
  f.sap ? perTalls(f.setmana.minuts, TALLS.minuts) : NO_SE_SAP,
  cellaPas(f, fletxa),
  cellaBe(f),
];

function obre(s) {
  if (!s) return "—";
  if (s.que === "res") return "Res: ha acabat el tema";
  return s.que === "tria" ? `Tria: ${s.entre}` : s.nom;
}
/** «5x = 20 → x = 15», each equation in one line. */
export const vaEscriure = ({ de, escrit, bo, sol }) =>
  sol ? `${de}: ${escrit} (era ${bo})` : [de, escrit].map((eq) => eq.replace(/ /g, "\u00a0")).join(" → ");

/**
 * The columns. Where there is no room for all (`vista`), a phone shows them in two: how it goes ("va") and the instructions
 * ("ind"); `ample`: only a wide screen has it, and a phone has it behind the row.
 */
export const COLUMNES = [
  { id: "qui", nom: "Alumne" },
  { id: "dies", nom: "Dies", vista: "va" },
  { id: "minuts", nom: "Min", vista: "va" },
  { id: "pas", nom: "Pas", vista: "va" },
  { id: "be", nom: "% bé", vista: "va" },
  { id: "passa", nom: "Què passa" },
  { id: "escriu", nom: "Va escriure", ample: true },
  { id: "obrira", nom: "Si no dius res, obrirà", ample: true },
  { id: "indicacio", nom: "Indicació", vista: "ind" },
];
/** The cells after the name, one a column: { text, color, xifra? }. `tria`: the instruction the teacher chose, if it is not the proposed one. */
export function celles(f, tria = null) {
  const { text, color, xifra, proposta } = situacio(f);
  const que = tria || proposta;
  return [
    ...cellesFeina(f),
    { text, color, ...(xifra ? { xifra } : {}) },
    cella(f.encallades[0] && f.encallades[0].exemple ? vaEscriure(f.encallades[0].exemple) : ""),
    cella(obre(f.seguent)),
    cella(nomIndicacio(que, f), colorDe(que)),
  ];
}

/** A slip in a week: how many times, out of how many; white when it could not come, or came right only once. */
function cellaErrada(x) {
  if (!x) return cella("—");
  if (!x.falla) return cella(`0/${x.de}`, x.de > 1 ? "verd" : "");
  return cella(vegades(x), greu(x) ? "vermell" : "taronja");
}
/** The student week by week, with the same figures and colours: { caps: ["18/01"…], files: [[name, [cell…]]…] }. */
const NOM_CURT = { exemple: "L'exemple", base: "Base", reptes: "Més difícils", parla: "Parlar" };
const COLOR_EFECTE = { be: "verd", sabia: "verd", mig: "taronja", mal: "vermell", pendent: "lila" };
/** The examples that Maryam showed by herself (js/engine/exemple.js), and the teacher's instructions: two rows apart. */
const SOLES = [
  ["Exemple", (x) => x.sola, () => "llegit"],
  ["Indicació", (x) => !x.sola, ([mena, quina]) => NOM_CURT[mena] || `Pas ${quina}`],
];
/** The last one of a week, in the colour of what has come of it since (efecte.js). */
function cellaIndicacio(indicacions, w, diu) {
  const x = indicacions.filter(({ dia }) => dia >= w.des && dia <= w.fins).at(-1);
  return x ? cella(diu(x.que.split(":")), COLOR_EFECTE[x.estat] || "") : cella("");
}

export function cellesEvolucio({ evolucio: e, pas, enviat, encallat, indicacions = [] }) {
  const mes = SOLES.map(([nom, es, diu]) => ({ nom, seves: indicacions.filter(es), diu })).filter(
    (x) => x.seves.length
  );
  const cols = e.setmanes.map(({ w, feina: setmana, pas: n, errades }, k) => {
    const ultima = k === e.setmanes.length - 1;
    const f = {
      sap: setmana.dies > 0 || sabut(enviat, w),
      setmana,
      pas: pas && { ...pas, acabat: pas.acabat && ultima, n, abans: k ? e.setmanes[k - 1].pas : null },
      encallat: encallat && ultima,
    };
    return [
      ...cellesFeina(f, false),
      ...errades.map(cellaErrada),
      ...mes.map(({ seves, diu }) => cellaIndicacio(seves, w, diu)),
    ];
  });
  const noms = [...COLUMNES.slice(1, 5).map((c) => c.nom), ...e.noms.map((x) => x.curt), ...mes.map((x) => x.nom)];
  return { caps: e.setmanes.map(({ w }) => diaCurt(w.des)), files: noms.map((nom, i) => [nom, cols.map((c) => c[i])]) };
}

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
  cella(nomIndicacio("codi"), colorDe("codi")),
];

const gran = (t) => t[0].toLocaleUpperCase("ca") + t.slice(1);
const PENDENT = { exemple: "encara no l'ha llegit", base: "encara no l'ha feta", parla: "encara no ho ha vist" };
/** «3 errades de 8», or «3 errades» when the times it could come are not known. */
const quantes = ({ falla, de }) => `${falla} ${falla === 1 ? "errada" : "errades"}${de ? ` de ${de}` : ""}`;
/** What has come of an instruction, in words: «L'exemple (signe en passar), llegit el 26/01. Després, 3 errades de 8». */
function comHaAnat({ que, nom, feta, estat: com, compte, bones, total }) {
  const mena = que.split(":")[0];
  if (com === "pendent") return `${nom}: ${PENDENT[mena] || "encara no l'ha començat"}`;
  if (com === "sabia") return `${nom}: no ha calgut, ja li sortia bé`;
  const quan = `${{ exemple: "llegit", base: "feta", parla: "vist" }[mena] || "des"} ${mena === "pas" || mena === "reptes" ? "del" : "el"} ${diaCurt(feta)}`;
  if (com === "dit") return `${nom}, ${quan}`;
  if (mena === "exemple")
    return `${nom}, ${quan}. ${com === "poc" ? "Encara no se sap si li ha servit" : `Després, ${quantes(compte)}`}`;
  return `${nom}, ${quan}${total ? `: ${bones} de ${total} bé` : ""}`;
}

/** What is behind the row in words, under its weeks: [what, text]. `unTema`: the whole class is on one topic, and it goes without saying. */
export function detall(f, { unTema = true } = {}) {
  const files = f.avisos.map((a) => ["Avís", a]);
  const posa = (hiEs, que, text) => hiEs && files.push([que, text()]);
  posa(!f.sap && f.trencat, "Avís", () => `El codi del ${diaCurt(f.trencat)} no es pot llegir.`);
  posa(!f.sap && f.enviat, "Últim codi", () => nomDia(f.enviat));
  posa(f.pas && !unTema, "Tema", () => f.pas.tema);
  posa(f.darrer, "Última sessió", () => nomDia(f.darrer));
  posa(f.pas && (f.pas.acabat || f.pas.fi), "Ha acabat", () => (f.pas.acabat ? "el tema" : "la temporada"));
  posa(f.ajuda, "Vol que li expliquis", () => f.ajuda.que);
  // the examples by Maryam herself: the ones of the slips that repeat, or else the last one
  const soles = f.indicacions.filter((x) => x.sola);
  const seves = f.encallades.map((e) => soles.findLast((x) => x.que.split(":")[1] === e.tag)).filter(Boolean);
  for (const x of seves.length ? seves : soles.slice(-1)) files.push(["La Maryam", comHaAnat(x)]);
  const darrera = f.indicacions.findLast((x) => !x.sola);
  posa(darrera, "Indicació", () => comHaAnat(darrera));
  for (const e of f.encallades) {
    posa(e.exemple, e.curt, () => vaEscriure(e.exemple));
    posa(!e.pas, "Errada", () => `${gran(e.nom)}: ${e.falla} vegades`); // (the weeks above only count the equations')
  }
  posa(motiuBase(f), "Base", () => motiuBase(f));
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
