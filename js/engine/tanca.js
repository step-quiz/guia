/**
 * js/engine/tanca.js — registering and closing a session, the chapters, the season's stop and its end
 * (ARCHITECTURE.md §4.1; David's decisions). What counts as a chapter (`compta`, `planFet`, `aLAtzar`), how a finished
 * session is recorded (`registra`, `tancaSessio`, `allarga`), the stop and the new school year (`aturada`, `repren`) and
 * the season going to the history (`fixaFinal`, `tanca`, `guany`). Imports only model.js, dies.js and base.js; temporada.js
 * re-exports every public name, so the rest of the code keeps taking them from there.
 * Pure: no DOM, no storage, no clock; the day comes from outside ("YYYY-MM-DD").
 */
import { copia } from "./model.js?v=110";
import { entre } from "./dies.js?v=110";
import { feta, nivellConegut, nivellPartida } from "./base.js?v=110";

// Days between two "YYYY-MM-DD", by the civil calendar (dies.js: the engine never uses the clock's objects).
const dies = entre;

export const MINUTS_CAPITOL = 15; // David: «com a mínim 15 minuts»

export const DIES_ATURADA = 14;

export const compta = (minuts, activitats) => minuts >= MINUTS_CAPITOL && activitats >= 1;

/**
 * A set answered at random (David's decision): a median under SEGONS_MIN seconds a question (`segons`; without them,
 * the set's clock time per question) AND at most BONES_ATZAR of it well done. Time alone also caught a good, very quick
 * student (simulated: 41 % of the sets of a student at ≈ 10 s an equation); with the score, nobody else (≤ 4 %).
 * Such a set does not make today's plan done (planFet). The 10 s rest on simulated times: to check with real data.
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
 * Today's plan done (David's decision): the student finished at least one set of questions (a resource that returns,
 * with at least its `minim` questions, counting those of a first visit with too few just before it) not answered at
 * random, and did not leave the plan by their own choice (`plantat`: «Ara no», «Ho deixem aquí»…). The day's sets are
 * already limited by the minutes chosen (one per 15), so a quick student who does what Maryam proposed makes a
 * chapter without 15 active minutes; a slow one still makes it by the minutes (compta). By the minutes alone, with
 * 15 minutes chosen (one set), a chapter would need ≈ 3 minutes a question.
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

/**
 * A finished session of the season (after chapter 0 and the choice of length). The session's chapter is the one of
 * its day if there is one already (director's cut: more minutes, one more cut); otherwise a new chapter if it counts:
 * by its minutes (compta), or because today's plan was done (`pla`, planFet).
 */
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
    // provaFeta: the season's final test done this session makes the chapter count, whatever its minutes (David's
    // decision: the test alone is ~8 minutes, and the last chapter would be lost)
    fets.push({ day: sessio.day, minuts, talls: 0 });
  }
  return m;
}

/**
 * A season without progress goes on (review «L'Aran i la coherència tutorial», A6, David 2026-12-19): when the next
 * chapter would be the last one (the final test) and no step was mastered since the start (nivellPartida), the season
 * gets ALLARGA_CAPITOLS more chapters, once, if it is younger than ALLARGA_DIES days: the final test comes when there
 * is something to show, or after about a month at most; a season that still gains nothing ends as before (and
 * «encallat» has told the teacher). → whether it grew (the model is changed in place: a copy).
 */
export const ALLARGA_CAPITOLS = 3;

export const ALLARGA_DIES = 28;

function allarga(m, escala, day) {
  const t = m.temporada;
  if (!escala || !t || !t.capitols || !t.inici || t.provaFinal || t.allargada) return false;
  if (t.fets.length !== t.capitols - 1) return false;
  if (nivellConegut(m, escala, nivellPartida(t)) > nivellPartida(t)) return false;
  if (dies(t.inici, day) >= ALLARGA_DIES) return false;
  t.capitols += ALLARGA_CAPITOLS;
  t.allargada = ALLARGA_CAPITOLS;
  return true;
}

/**
 * A session has just finished (model.sessions ends with it). Its chapter: the day's, if there is one already (the
 * director's cut); otherwise every session of that day together, so 10 + 10 minutes the same day make a chapter, or
 * this session's plan done (planFet; R is the resource catalog). What happened is left in model.avui.capitol, for
 * the end screen. `escala`: the topic, for a season without progress (allarga).
 */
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
  // A6: the next chapter would be the last one and nothing new was mastered: more chapters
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

export function aturada(t, day) {
  if (!t) return false;
  let darrer = t.fets.length ? t.fets[t.fets.length - 1].day : (t.zero && t.zero.day) || t.inici;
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
      ...(Number.isInteger(t.corregit) ? { corregit: t.corregit } : {}), // «baixa» corrected the start
      nivellFinal: t.nivellFinal,
      maxim: t.maxim,
      // from the corrected start when «baixa» corrected it (David, 2026-12-17: a test placed too high gave −300 %)
      guany: guany(Number.isInteger(t.corregit) ? t.corregit : t.nivellInicial, t.nivellFinal, t.maxim),
      ...(t.novetats ? { novetats: t.novetats } : {}), // what the student saw at the end (step 5)
    },
  ];
  m.temporada = null;
  return m;
}
