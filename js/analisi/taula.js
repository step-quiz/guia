/**
 * js/analisi/taula.js — the teacher's table: one row per student with what is needed to decide (David's decisions): this week
 * against the last one, the step they are on, where they get stuck and with which real answer, and what Maryam would open
 * next if he says nothing. Pure: the facts (`filaDe`) and the lines of each cell (`linies`); js/analisi/vista-taula.js draws it.
 */
import { entre } from "../engine/dies.js?v=168";
import { estat } from "../engine/mastery.js?v=168";
import { maxim, nivellActual, nivellSabut } from "../engine/temporada.js?v=168";
import { encallades } from "./errades.js?v=168";
import { DIES_ON, sessionsDe } from "./informe.js?v=168";
import { seguent } from "./seguent.js?v=168";
import { abans, diaCurt, diesDe, exercicis, feina, nomDia, salt } from "./setmanes.js?v=168";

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

export const MOLT_BE = { preguntes: 10, bones: 0.85 };
/**
 * What is seen at a glance beside the name: [{ text, be }]. `enviat`, `trencat`: of js/analisi/full.js, when they are known.
 * Without work in the week, whether the student did not come in (a code sent in the week says so) or it is not known.
 */
function senyals(f, inf, w, { enviat, trencat }) {
  const { setmana } = f;
  if (!setmana.dies) {
    const ull = (text) => [{ text, be: false }];
    if (f.sap) return ull("No hi ha entrat");
    if (trencat) return ull("El codi no es pot llegir");
    if (enviat) return ull("No ha enviat el codi");
    return ull(f.darrer ? `Codi del ${diaCurt(f.darrer)}` : "Codi sense cap sessió");
  }
  const llista = [];
  if (setmana.atzar) llista.push("Ha respost a l'atzar");
  if (f.salt) llista.push("Salt sobtat");
  // (the report's, which are about the student's last sessions, not about an older week)
  if (f.darrer <= w.fins && (inf.encallatNivell || inf.deixem || inf.encallat)) llista.push("S'ha encallat");
  if (llista.length) return llista.map((text) => ({ text, be: false }));
  const be = setmana.preguntes >= MOLT_BE.preguntes && setmana.bones / setmana.preguntes >= MOLT_BE.bones;
  return be && !f.encallades.length ? [{ text: "Va molt bé", be: true }] : [];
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

/**
 * The facts of a student's row. `inf`: their report (informe.js); `w`: the week of the table; `dema`: the day «what Maryam
 * would open» is worked out for; `enviat`, `trencat`: see senyals.
 */
export function filaDe(model, inf, ctx, { w, dema, enviat = null, trencat = null }) {
  const sessions = sessionsDe(model);
  const recents = sessions.filter((s) => s.day && s.day <= w.fins && entre(s.day, w.fins) < DIES_ON);
  const setmana = feina(sessions, w, ctx);
  const f = {
    darrer: diesDe(model).at(-1) || null,
    setmana,
    // whether the code says anything of the week: there is work of it, or it was sent during the week or later
    sap: setmana.dies > 0 || (!!enviat && enviat >= w.des),
    passada: feina(sessions, abans(w), ctx),
    recents: feina(recents, { des: "", fins: w.fins }, ctx),
    pas: pasDe(model, ctx.temes, w),
    encallades: encallades(sessions, ctx, w.fins),
    muts: muts(recents, ctx.R),
    salt: salt(sessions, w, ctx.R),
    noHaPogut: inf.rebutjades ? inf.rebutjades.n : 0,
    seguent: obrira(model, ctx, dema),
  };
  return { ...f, senyals: senyals(f, inf, w, { enviat, trencat }) };
}

// ------------------------------------------------------------------------------------------- the lines of each cell
const gran = (t) => t[0].toLocaleUpperCase("ca") + t.slice(1);
const quants = (n, un, molts) => `${n} ${n === 1 ? un : molts}`;
const temps = (s) => (s.dies ? `${quants(s.dies, "dia", "dies")}, ${s.minuts} min` : null);
const vegades = (e) => (e.de ? `${e.falla} de ${e.de} vegades` : quants(e.falla, "vegada", "vegades"));
const mut = (text) => ({ text, mut: true });
const linia = (text) => ({ text });

/** «De 5x = 20 va passar a x = 15.», each equation in one line. */
function queVaFer({ de, escrit, bo, sol }) {
  const junta = (eq) => eq.replace(/ /g, "\u00a0");
  return sol ? `A ${de} va escriure ${escrit} (era ${bo}).` : `De ${junta(de)} va passar a ${junta(escrit)}.`;
}

const POCS = 15; // with fewer exercises in two weeks, «no slip repeats» would say too much
/** Without a slip that repeats: how the exercises went, and only what is known of it. */
function senseErrades({ recents, muts: senseMotiu }) {
  const { preguntes, bones } = recents;
  if (!preguntes) return [linia("Encara no ha fet cap exercici")];
  if (preguntes < POCS) return [linia(`Encara no se sap: només ha fet ${quants(preguntes, "exercici", "exercicis")}`)];
  const ben = `${Math.round((100 * bones) / preguntes)} % dels exercicis, ben fets`;
  if (!senseMotiu) return [linia("Cap errada que es repeteixi"), mut(ben)];
  return bones / preguntes >= MOLT_BE.bones ? [linia(ben)] : [linia(ben), mut("El codi no diu en què falla")];
}

function liniesEncalla(f) {
  const [e, ...altres] = f.encallades;
  const llista = e ? [linia(`${gran(e.nom)}: ${vegades(e)}.`)] : senseErrades(f);
  if (e && e.exemple) llista.push(linia(queVaFer(e.exemple)));
  if (altres.length) llista.push(mut(`També: ${altres.map((x) => `${x.nom} (${vegades(x)})`).join("; ")}.`));
  if (f.salt) {
    const dia = ({ dia: d, bones, preguntes }) => `${nomDia(d)}, ${bones} de ${preguntes} ben fetes`;
    llista.push(mut(`${gran(dia(f.salt.abans))}; ${dia(f.salt.ara)}, i molt més de pressa.`));
  }
  const { atzar } = f.setmana;
  if (atzar)
    llista.push(mut(`${quants(atzar, "tanda", "tandes")} a l'atzar, que no hi compt${atzar === 1 ? "a" : "en"}.`));
  if (f.noHaPogut) llista.push(mut(`Ha dit «No l'he pogut fer» ${quants(f.noHaPogut, "vegada", "vegades")}.`));
  return llista;
}

function liniesPas(pas, unTema) {
  if (!pas) return [linia("Encara no ha començat")];
  const tema = unTema ? [] : [mut(pas.tema)];
  if (pas.acabat) return [linia("Ha acabat el tema"), ...tema];
  const fins = (n) => (n > pas.max ? `els ${pas.max}, dominats` : `pas ${n}`);
  if (pas.n === null) return [linia("Encara no ha acabat la primera activitat"), ...tema];
  return [
    linia(pas.n > pas.max ? `Ja domina els ${pas.max} passos` : `Pas ${pas.n} de ${pas.max}`),
    ...(pas.abans === null ? [] : [mut(`La passada: ${fins(pas.abans)}`)]),
    ...(pas.fi ? [mut("Ha acabat la temporada")] : []),
    ...tema,
  ];
}

function liniesSeguent(s) {
  if (!s) return [linia("—")];
  if (s.que === "res") return [linia("Res: ha acabat el tema")];
  if (s.que === "tria") return [linia(`Ho triarà: ${s.entre}`)];
  return [
    linia(s.nom),
    ...(s.pas ? [mut(`Pas ${s.pas}`)] : []),
    ...(s.reforc ? [mut(`Reforç per al pas ${s.reforc}`)] : []),
  ];
}

export const COLUMNES = ["Alumne", "Aquesta setmana", "On és", "On s'encalla", "Si no dius res, obrirà"];
/** The lines of the cells after the name: one list a column, each line { text, mut? }. `unTema`: the whole class is on one topic. */
export const linies = (f, { unTema = true } = {}) => [
  [
    linia(temps(f.setmana) || (f.sap ? "Cap dia" : "No se sap")),
    ...(f.darrer ? [mut(`Última sessió: ${nomDia(f.darrer)}`)] : []),
    mut(`La passada: ${temps(f.passada) || "cap dia"}`),
  ],
  liniesPas(f.pas, unTema),
  liniesEncalla(f),
  liniesSeguent(f.seguent),
];

/** The latest session first (David's decision); then by name. */
export const perUltimaSessio = (a, b) =>
  (b.fila.darrer || "").localeCompare(a.fila.darrer || "") || a.nom.localeCompare(b.nom, "ca");
