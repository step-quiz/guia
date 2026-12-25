/**
 * js/engine/tanca.js — registering and closing a session, the chapters, the season's stop and its end (ARCHITECTURE.md
 * §4.1, David's decision). Imports only model.js, dies.js and base.js; temporada.js re-exports its names. Pure.
 */
import { copia } from "./model.js?v=158";
import { entre as dies } from "./dies.js?v=158";
import { feta, nivellConegut, nivellGuany, nivellPartida } from "./base.js?v=158";

export const MINUTS_CAPITOL = 15; // David's decision: at least 15 minutes

export const DIES_ATURADA = 14;

export const compta = (minuts, activitats) => minuts >= MINUTS_CAPITOL && activitats >= 1;

/**
 * A set answered at random (David's decision): median under SEGONS_MIN seconds a question AND at most BONES_ATZAR well
 * done (time alone caught quick good students). It does not make today's plan done. Thresholds from simulated times.
 */
export const SEGONS_MIN = 10;

export const BONES_ATZAR = 0.4;

export function aLAtzar(preguntes, durTanda) {
  if (!Array.isArray(preguntes) || !preguntes.length) return false;
  const segons = preguntes
    .map((p) => p.segons)
    .filter(Number.isInteger)
    .sort((x, y) => x - y);
  if (!segons.length && !(durTanda > 0)) return false; // no time at all: Maryam does not judge
  const mediana = segons.length ? segons[Math.floor(segons.length / 2)] : durTanda / preguntes.length;
  return mediana < SEGONS_MIN && preguntes.filter((p) => p.bona).length / preguntes.length <= BONES_ATZAR;
}

/**
 * Today's plan done (David's decision): at least one set finished, not at random, and the plan not left by the student
 * (`plantat`). So a quick student who does what Maryam proposed makes a chapter without 15 active minutes.
 */
export function planFet(sessio, R) {
  if (!sessio || sessio.plantat || !R || !R.get) return false;
  let abans = 0;
  return (sessio.done || []).some((d) => {
    const r = R.get(d.resource);
    const n = Array.isArray(d.preguntes) ? d.preguntes.length : 0;
    if (d.parcial) {
      abans = n;
      return false;
    }
    const total = n + abans;
    abans = 0;
    // a spaced review (`repas`) is not today's plan: it comes after it
    return (
      n > 0 && r && r.returns && !r.repas && total >= (r.minim || 1) && !d.atzar && !aLAtzar(d.preguntes, d.durada)
    );
  });
}

/** A finished session: the day's chapter if there is one (director's cut), else a new one if it counts (compta or planFet). */
export function registra(model, sessio, minuts, provaFeta = false, pla = false) {
  const t = model.temporada;
  // the first day counts too: the level test and, at once, chapter 1's plan (David's decision)
  if (!t || !t.capitols || !t.zero) return model;
  const m = copia(model);
  const fets = m.temporada.fets;
  const ja = fets.find((c) => c.day === sessio.day);
  const activitats = (sessio.done || []).filter(feta).length;
  if (ja) {
    ja.minuts += minuts;
    ja.talls = (ja.talls || 0) + 1;
  } else if (fets.length < t.capitols && (provaFeta || pla || compta(minuts, activitats))) {
    // provaFeta: the season's final test done this session makes the chapter count, whatever its minutes (and the last chapter would be lost, David's decision)
    fets.push({ day: sessio.day, minuts, talls: 0 });
  }
  return m;
}

/**
 * A season without progress grows once (David's decision): ALLARGA_CAPITOLS more chapters when the next would be the
 * last and nothing was mastered since the start, if younger than ALLARGA_DIES days. → whether it grew (changes `model`).
 */
export const ALLARGA_CAPITOLS = 3;

export const ALLARGA_DIES = 28;

const potAllargar = (m, t, escala, day) =>
  !!t.inici &&
  !t.provaFinal &&
  !t.allargada &&
  nivellConegut(m, escala, nivellPartida(t)) <= nivellPartida(t) &&
  dies(t.inici, day) < ALLARGA_DIES;

/** Whether, today's session counted, only the season's last one (the final test) is left: Maryam promises nothing else then. */
export function ultimaProxima(model, escala) {
  const t = model.temporada;
  const day = model.avui && model.avui.day;
  if (!escala || !escala.prova || !t || !t.capitols || !t.zero || !day || t.provaFinal) return false;
  if (model.avui.capitol && model.avui.capitol.estat === "no") return false; // too short: the same session comes again
  return capitolDe(t, day).n === t.capitols - 1 && !potAllargar(model, t, escala, day);
}

function allarga(m, escala, day) {
  const t = m.temporada;
  if (!escala || !t || !t.capitols || t.fets.length !== t.capitols - 1) return false;
  if (!potAllargar(m, t, escala, day)) return false;
  t.capitols += ALLARGA_CAPITOLS;
  t.allargada = ALLARGA_CAPITOLS;
  return true;
}

/** A session just finished: its chapter (the day's sessions together), left in model.avui.capitol for the end screen. */
export function tancaSessio(model, sessio, minuts, R, escala) {
  const t = model.temporada;
  if (!t || !t.capitols || !t.zero) return model;
  const ja = t.fets.findIndex((c) => c.day === sessio.day);
  let m;
  if (ja >= 0) m = registra(model, sessio, minuts);
  else {
    if (t.fets.length >= t.capitols) return model; // the season's chapters are all done: its end is step 5
    const abans = model.sessions.slice(0, -1).filter((s) => s.day === sessio.day);
    const done = abans.flatMap((s) => s.done || []).concat(sessio.done || []);
    const previs = abans.reduce((s, x) => s + (x.minutsActius || 0), 0);
    m = registra(model, { day: sessio.day, done }, minuts + previs, t.provaFinal === sessio.day, planFet(sessio, R));
  }
  const fets = m.temporada.fets;
  const i = fets.findIndex((c) => c.day === sessio.day);
  const capitol =
    ja >= 0
      ? { estat: "tall", n: ja + 1, de: t.capitols }
      : i >= 0
        ? { estat: "nou", n: i + 1, de: t.capitols }
        : { estat: "no", n: fets.length + 1, de: t.capitols };
  if (m === model) m = copia(model);
  // The next chapter would be the last one and nothing new was mastered: more chapters
  if (capitol.estat === "nou" && allarga(m, escala, sessio.day)) {
    capitol.allargada = ALLARGA_CAPITOLS;
    capitol.de = m.temporada.capitols;
  }
  if (m.avui) m.avui.capitol = capitol;
  // the session's record keeps it too (the analyser's detailed CSV, step 6)
  const s = m.sessions[m.sessions.length - 1];
  if (s && s.day === sessio.day) s.capitol = { estat: capitol.estat, n: capitol.n };
  return m;
}

/** The chapter of a day: the day's own if it counted, else the next one; 0 before the level test (the first day is
 * chapter 1 when its session counts). */
export function capitolDe(t, day) {
  if (!t) return null;
  if (!t.capitols || !t.zero) return { n: 0, de: t.capitols };
  const i = t.fets.findIndex((c) => c.day === day);
  return { n: i >= 0 ? i + 1 : Math.min(t.fets.length + 1, t.capitols), de: t.capitols };
}

export function repren(model, day) {
  if (!model.temporada) return model;
  const m = copia(model);
  m.temporada.represa = day;
  return m;
}

export function aturada(t, day, sessions) {
  if (!t) return false;
  let darrer = t.fets.length ? t.fets[t.fets.length - 1].day : (t.zero && t.zero.day) || t.inici;
  // the last day the student worked on it, whether the session counted or not
  for (const s of sessions || [])
    if (s.day > darrer && s.temporada === t.n && (s.resum || (s.done || []).some(feta))) darrer = s.day;
  if (t.represa && t.represa > darrer) darrer = t.represa; // «Continuem» after a stop: the days count from then
  return dies(darrer, day) >= DIES_ATURADA;
}

export function fixaFinal(model, nivell) {
  const m = copia(model);
  m.temporada.nivellFinal = nivell;
  return m;
}

export function guany(inicial, final, max) {
  if (![inicial, final, max].every(Number.isInteger) || max <= inicial) return null;
  return (final - inicial) / (max - inicial);
}

export function tanca(model, estat, day) {
  const t = model.temporada;
  if (!t) return model;
  const m = copia(model);
  const minuts = t.fets.reduce((s, c) => s + c.minuts, 0);
  m.historial = [
    ...(m.historial || []),
    {
      n: t.n,
      tema: t.tema,
      inici: t.inici,
      fi: day,
      estat,
      capitols: t.capitols,
      fets: t.fets.length,
      talls: t.fets.reduce((s, c) => s + (c.talls || 0), 0),
      minuts,
      nivellInicial: t.nivellInicial,
      ...(Number.isInteger(t.partida) ? { partida: t.partida } : {}), // a flexible first activity: where it started
      ...(t.zero && t.zero.explicacions ? { explicacions: t.zero.explicacions } : {}), // … and what was said of it
      ...(Number.isInteger(t.corregit) ? { corregit: t.corregit } : {}), // «baixa» corrected the start
      nivellFinal: t.nivellFinal,
      maxim: t.maxim,
      guany: guany(nivellGuany(t), t.nivellFinal, t.maxim),
      ...(t.novetats ? { novetats: t.novetats } : {}), // what the student saw at the end (step 5)
      ...(t.perEncarrec ? { encarrec: true } : {}), // the start came from the teacher's link, not from a test
    },
  ];
  m.temporada = null;
  // the teacher's link holds the student to its topic until that topic's season ends
  const e = m.encarrec;
  if (e && !e.lliure && e.tema === t.tema && (estat === "acabada" || estat === "curs-nou"))
    m.encarrec = { ...e, lliure: true };
  return m;
}
