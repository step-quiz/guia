/**
 * js/engine/temporada.js — the series, its seasons and their chapters (ARCHITECTURE.md §4.1; David's decisions of
 * 2026-12-11, review artifact https://claude.ai/artifact/3jozCKHyEnw9LwuBZdWFaG). Pure: no DOM, no storage, no clock;
 * the day comes from outside ("YYYY-MM-DD").
 *
 *   The series   = the student: profile and every skill's evidence. It never ends and nothing in it is erased (A2).
 *   A season     = one topic (content/temes.json) of 6, 9 or 12 chapters. Only one at a time (A3). It starts with
 *                  chapter 0 (the level test, «el capítol promo»: it is not one of the 6/9/12, A7) and ends with the
 *                  level test again inside its last chapter (B2).
 *   A chapter    = a day's session that counts: ≥ MINUTS_CAPITOL active minutes and ≥ 1 activity finished (A4), or
 *                  today's plan done (planFet: a set finished, the plan not left; David 2026-12-13). Only
 *                  one per day; another session the same day is «the director's cut» of that chapter: its minutes
 *                  count as effort, not as a new chapter (A5).
 *
 *   comenca(model, tema, day)              → model   new season, chapter 0 pending
 *   nivellConegut(model, escala, desDe?)   → n       the highest level whose skills (and those below) are mastered;
 *                                                    with desDe, the levels up to it count as known (the start)
 *   fixaInicial(model, nivell, escala)     → model   chapter 0 done: the starting level, never below what Maryam
 *                                                    already knew (B5)
 *   nivellDeProva(preguntes)              → n       the level reached in step-quiz.net's level test (chapter 0, B2):
 *                                                    the last level of the ladder whose questions are all well done
 *                                                    (bona), every level below too; 0 if none
 *   recomana(nivell, maxim)                → 6|9|12|null   chapters for the levels still missing (A7); null = none left
 *   durada(model, n)                       → model   the student chose 6, 9 or 12
 *   registra(model, sessio, minuts)        → model   a finished session: a new chapter, a director's cut, or nothing
 *                                                    (the day of chapter 0 is chapter 0, never one of the 6/9/12, A7)
 *   minutsSessio(sessio, R, pausaConversa) → number  the active minutes of a session: Maryam's page and every
 *                                                    activity, each with its pause scale (temps.js)
 *   planFet(sessio, R)                     → bool    today's plan done: ≥ 1 set of questions finished, not answered
 *                                                    at random (aLAtzar), and the plan not left by the student
 *   aLAtzar(preguntes, durada)             → bool    a set answered at random: quick (SEGONS_MIN), ≤ BONES_ATZAR well done
 *   tancaSessio(model, sessio, minuts, R)  → model   registra, and what it meant in model.avui.capitol:
 *                                                    { estat: "nou" | "tall" | "no", n, de } (null: nothing to say)
 *   capitolDe(temporada, day)              → { n, de } | null   the chapter of a day, for the screen (n 0: chapter 0)
 *   novetats(temporada, escala)            → [noms]  the levels gained in the season, by their plain names (`nom` in
 *                                                    content/temes.json): what the student sees at its end (B1, B4)
 *   repren(model, day)                     → model   after a stop (A6) the student goes on: the 14 days count again
 *   nivellActual(model, escala)            → n       the level a chapter works on: the first one not yet known
 *                                                    (above the starting level and every level mastered); > maxim: all
 *   planifica(model, pas, escala, R)       → plan | null   the activity of a step of the chapter's plan (David's
 *                                                    review «Pla del capítol»): { resource, nivell, skills,
 *                                                    label, minutes, returns }; null when that step has nothing to offer
 *   quedenTandes(model, R)                 → bool    whether today's minutes allow another set (P5)
 *   compta(minuts, activitats)             → bool    a chapter by its minutes (the other way: planFet)
 *   aturada(temporada, day)                → bool    ≥ DIES_ATURADA days without a chapter (A6: Maryam asks)
 *   cursEscolarDe(day)                     → "2026-27"
 *   fixaFinal(model, nivell)               → model
 *   tanca(model, estat, day)               → model   the season, in short, goes to the history (estat: "acabada",
 *                                                    "no-acabada" when the student changes topic or stops, "curs-nou")
 *   guany(inicial, final, maxim)           → number | null   the normalized gain, (final − inicial) / (maxim − inicial) (B3)
 *
 * Levels are internal: the teacher sees them (absolute figures); the student only sees relative signs of
 * improvement (David, B1 and B4). Wording is the screen's job, in either vocabulary (model.vocab).
 */
import { copia } from "./model.js?v=47";
import { entre } from "./dies.js?v=47";
// re-exported: the engine and the page took them from here before js/engine/dies.js and temps.js held them (C2)
export { cursEscolarDe } from "./dies.js?v=47";
export { minutsSessio } from "./temps.js?v=47";

export const MINUTS_CAPITOL = 15; // David, A4: «com a mínim 15 minuts»
export const DIES_ATURADA = 14;
export const DURADES = [6, 9, 12];

/**
 * The highest level n such that every skill of levels 1..n is mastered (0: none). With `desDe`, the levels up to it
 * count as known (the season's starting level: the level test placed the student there, and those levels are never
 * practised), so the result is `desDe` plus the levels above it mastered one after another. Without it, a student who
 * started at level ≥ 1 never got past the level just above the start (levels 1..start are never mastered; found by
 * simulation, 2026-12-13; P1 says «the first level above the starting level and every mastered level»).
 */
export function nivellConegut(model, escala, desDe = 0) {
  let n = desDe;
  for (const nivell of escala.nivells) {
    if (nivell.n <= desDe) continue;
    const totes = nivell.skills.every((id) => model.skills[id] && model.skills[id].st === "mastered");
    if (!totes) break;
    n = nivell.n;
  }
  return n;
}

export const maxim = (escala) => Math.max(...escala.nivells.map((l) => l.n));

export function comenca(model, tema, day) {
  const m = copia(model);
  const anteriors = m.historial || [];
  m.temporada = {
    n: anteriors.length ? anteriors[anteriors.length - 1].n + 1 : 1,
    tema,
    inici: day,
    zero: null, // chapter 0: { day } once the level test is done
    capitols: null, // 6 | 9 | 12, chosen after chapter 0
    nivellInicial: null,
    nivellFinal: null,
    maxim: null,
    fets: [], // the chapters: [{ day, minuts, talls }] (talls: director's cuts that day)
  };
  return m;
}

export function fixaInicial(model, nivell, escala, day) {
  const m = copia(model);
  const t = m.temporada;
  t.zero = { day };
  t.maxim = maxim(escala);
  t.nivellInicial = Math.max(nivell, nivellConegut(model, escala));
  return m;
}

export function nivellDeProva(preguntes) {
  const per = new Map();
  for (const p of preguntes || []) {
    if (!Number.isInteger(p.nivell)) continue;
    if (!per.has(p.nivell)) per.set(p.nivell, []);
    per.get(p.nivell).push(p);
  }
  let n = 0;
  // a level passes with its (≈ 2) questions all well done; one question alone says too little
  for (let l = 1; per.has(l); l++) {
    if (per.get(l).length < 2 || !per.get(l).every((p) => p.bona)) break;
    n = l;
  }
  return n;
}

export function recomana(nivell, max) {
  const falten = max - nivell;
  if (falten <= 0) return null;
  return falten <= 2 ? 6 : falten <= 4 ? 9 : 12;
}

export function durada(model, n) {
  if (!DURADES.includes(n)) throw new Error(`temporada: ${n} capítols no és una durada`);
  const m = copia(model);
  m.temporada.capitols = n;
  return m;
}

export const compta = (minuts, activitats) => minuts >= MINUTS_CAPITOL && activitats >= 1;

/** An activity really done: «No ho he pogut veure» (answer "no") is not one. */
const feta = (d) => d && d.answer !== "no";

/**
 * A set answered at random (David, 2026-12-13): a median under SEGONS_MIN seconds a question (`segons`; without them,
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
 * Today's plan done (David, 2026-12-13): the student finished at least one set of questions (a resource that returns,
 * with at least its `minim` questions, counting those of a first visit with too few just before it) not answered at
 * random, and did not leave the plan by their own choice (`plantat`: «Ara no», «Ho deixem aquí»…). The day's sets are
 * already limited by the minutes chosen (one per 15, P5), so a quick student who does what Maryam proposed makes a
 * chapter without 15 active minutes; a slow one still makes it by the minutes (compta). Before page version 47 only
 * the minutes counted: with 15 minutes chosen (one set) a chapter needed ≈ 3 minutes a question.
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
    return n > 0 && r && r.returns && total >= (r.minim || 1) && !aLAtzar(d.preguntes, d.durada);
  });
}

/**
 * A finished session of the season (after chapter 0 and the choice of length). The session's chapter is the one of
 * its day if there is one already (director's cut: more minutes, one more cut); otherwise a new chapter if it counts:
 * by its minutes (compta), or because today's plan was done (`pla`, planFet).
 */
export function registra(model, sessio, minuts, provaFeta = false, pla = false) {
  const t = model.temporada;
  if (!t || !t.capitols || (t.zero && t.zero.day === sessio.day)) return model;
  const m = copia(model);
  const fets = m.temporada.fets;
  const ja = fets.find((c) => c.day === sessio.day);
  const activitats = (sessio.done || []).filter(feta).length;
  if (ja) {
    ja.minuts += minuts;
    ja.talls = (ja.talls || 0) + 1;
  } else if (fets.length < t.capitols && (provaFeta || pla || compta(minuts, activitats))) {
    // provaFeta: the season's final test done this session makes the chapter count, whatever its minutes (David,
    // 2026-12-12: the test alone is ~8 minutes, and the last chapter used to be lost)
    fets.push({ day: sessio.day, minuts, talls: 0 });
  }
  return m;
}

/**
 * A session has just finished (model.sessions ends with it). Its chapter: the day's, if there is one already (the
 * director's cut); otherwise every session of that day together, so 10 + 10 minutes the same day make a chapter, or
 * this session's plan done (planFet; R is the resource catalog). What happened is left in model.avui.capitol, for
 * the end screen.
 */
export function tancaSessio(model, sessio, minuts, R) {
  const t = model.temporada;
  if (!t || !t.capitols || (t.zero && t.zero.day === sessio.day)) return model;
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
  if (m.avui) m.avui.capitol = capitol;
  // the session's record keeps it too (the analyser's detailed CSV, step 6)
  const s = m.sessions[m.sessions.length - 1];
  if (s && s.day === sessio.day) s.capitol = { estat: capitol.estat, n: capitol.n };
  return m;
}

/** The chapter of a day: the day's own if it counted, else the next one; 0 on the day of chapter 0 or before. */
export function capitolDe(t, day) {
  if (!t) return null;
  if (!t.capitols || !t.zero || t.zero.day === day) return { n: 0, de: t.capitols };
  const i = t.fets.findIndex((c) => c.day === day);
  return { n: i >= 0 ? i + 1 : Math.min(t.fets.length + 1, t.capitols), de: t.capitols };
}

export function nivellActual(model, escala) {
  const t = model.temporada;
  return Math.max(nivellConegut(model, escala), nivellConegut(model, escala, (t && t.nivellInicial) || 0)) + 1;
}

/** Whether a resource was done in this season (since its first day), today included. */
function fet(model, resource) {
  const des = (model.temporada && model.temporada.inici) || "";
  const totes = (model.sessions || []).filter((s) => s.day >= des).flatMap((s) => s.done || []);
  if (model.avui && !model.avui.fi) totes.push(...(model.avui.done || []));
  // «No ho he pogut veure» does not count as seen
  for (let i = totes.length - 1; i >= 0; i--) if (!feta(totes[i])) totes.splice(i, 1);
  return totes.some((d) => d.resource === resource);
}

/**
 * The sets of questions done today (resources that return): 15 minutes → 1, 30 → 2, 45 → 3 (P5). A visit that brought
 * too few questions (`parcial`: «Amb tan pocs exercicis…») is not a set: its questions join the next visit.
 */
function tandesAvui(model, R) {
  return ((model.avui && model.avui.done) || []).filter(
    (d) => !d.parcial && R && R.get(d.resource) && R.get(d.resource).returns
  ).length;
}
const limitTandes = (model) => Math.max(1, Math.floor(((model.avui && model.avui.minutes) || 15) / 15));

/** Whether today's minutes still allow another set of questions (P5). */
export const quedenTandes = (model, R) => tandesAvui(model, R) < limitTandes(model);

/**
 * The steps of a chapter (content/dialogs/capitol.json, nodes of type "pla"):
 *   resolucio  «Mira com es resol» of the level, only the first time the level is worked on (P3)
 *   reveure    «Mira com es resol» of the level, again (after a set that went badly, P4)
 *   practica   a set of the level (P1)
 *   seguent    a set of the next level (after a set that went well, P4)
 *   consolida  the topic's review worksheet, once a season, from level `desDe` on, in sessions of `minuts` (P8)
 *   final      the level test of the topic (`prova`) in the season's last chapter, or once every level is mastered:
 *              the end of the season (step 5)
 * Sets of questions are limited by the minutes chosen today: one per 15 minutes (P5).
 */
// What each step of the chapters' plan offers (a table, one function per step). Each gets
// { model, t, escala, n, nivell, tanda, pla } and gives a plan, or null (nothing to offer at this step).
const PASSOS = {
  resolucio: ({ model, n, nivell, pla }) => {
    if (!nivell || !nivell.resolucio) return null;
    if (fet(model, nivell.resolucio) || nivell.skills.some((s) => model.skills[s] && (model.skills[s].ev || []).length))
      return null;
    return pla(nivell.resolucio, n, nivell.skills);
  },
  reveure: ({ n, nivell, pla }) => (nivell && nivell.resolucio ? pla(nivell.resolucio, n, nivell.skills) : null),
  practica: ({ n, nivell, tanda, pla }) =>
    nivell && nivell.practica && tanda() ? pla(nivell.practica, n, nivell.skills) : null,
  seguent: ({ escala, n, tanda, pla }) => {
    const l2 = escala.nivells.find((l) => l.n === n + 1);
    return l2 && l2.practica && tanda() ? pla(l2.practica, n + 1, l2.skills) : null;
  },
  // the season's last chapter, or every level already mastered (P11): the level test again (B2), once
  final: ({ model, t, escala, n, pla }) => {
    const c = capitolDe(t, (model.avui && model.avui.day) || t.inici);
    const darrer = t.capitols && c && c.n >= t.capitols && t.fets.length >= t.capitols - 1;
    if (t.provaFinal || !escala.prova || !(darrer || n > maxim(escala))) return null;
    // no skills: the test measures the level (nivellFinal), as in chapter 0, and is no set of the levels. Before page
    // version 47 its overall score became ok/gap on all five levels' skills (conversation.efectesDe), so a test of 3/4
    // (level 1 passed, level 2 failed) wiped the mastery of levels 3 and 4 just before the final level was set.
    return pla(escala.prova, n, []);
  },
  consolida: ({ model, escala, n, tanda, pla }) => {
    const c = escala.consolida;
    if (!c || n < c.desDe || ((model.avui && model.avui.minutes) || 0) < c.minuts || fet(model, c.recurs) || !tanda())
      return null;
    return pla(c.recurs, n);
  },
};

export function planifica(model, pas, escala, R) {
  const t = model.temporada;
  if (!t || !escala || !R) return null;
  if (!Object.hasOwn(PASSOS, pas)) throw new Error(`temporada: pas desconegut ${pas}`);
  const n = nivellActual(model, escala);
  const pla = (id, nv, skills) => {
    const r = R.get(id);
    if (!r) return null;
    return {
      resource: id,
      nivell: nv,
      skills: skills || r.skills,
      label: r.label || id,
      minutes: r.minutes,
      returns: !!r.returns,
      purpose: r.returns ? "practice" : "explain",
    };
  };
  return PASSOS[pas]({
    model,
    t,
    escala,
    n,
    nivell: escala.nivells.find((l) => l.n === n),
    tanda: () => quedenTandes(model, R),
    pla,
  });
}

export function novetats(t, escala) {
  if (!t || !escala || !Number.isInteger(t.nivellFinal)) return [];
  const des = t.nivellInicial || 0;
  return escala.nivells.filter((l) => l.n > des && l.n <= t.nivellFinal && l.nom).map((l) => l.nom);
}

export function repren(model, day) {
  if (!model.temporada) return model;
  const m = copia(model);
  m.temporada.represa = day;
  return m;
}

// Days between two "YYYY-MM-DD", by the civil calendar of exits.js (the engine never uses the clock's objects).
const dies = entre;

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
      nivellFinal: t.nivellFinal,
      maxim: t.maxim,
      guany: guany(t.nivellInicial, t.nivellFinal, t.maxim),
      ...(t.novetats ? { novetats: t.novetats } : {}), // what the student saw at the end (step 5)
    },
  ];
  m.temporada = null;
  return m;
}
