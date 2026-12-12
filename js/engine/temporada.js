/**
 * js/engine/temporada.js — the series, its seasons and their chapters (ARCHITECTURE.md §4.1; David's decisions of
 * 2026-12-11, review artifact https://claude.ai/artifact/3jozCKHyEnw9LwuBZdWFaG). Pure: no DOM, no storage, no clock;
 * the day comes from outside ("YYYY-MM-DD").
 *
 *   The series   = the student: profile and every skill's evidence. It never ends and nothing in it is erased (A2).
 *   A season     = one topic (content/temes.json) of 6, 9 or 12 chapters. Only one at a time (A3). It starts with
 *                  chapter 0 (the level test, «el capítol promo»: it is not one of the 6/9/12, A7) and ends with the
 *                  level test again inside its last chapter (B2).
 *   A chapter    = a day's session that counts: ≥ MINUTS_CAPITOL active minutes and ≥ 1 activity finished (A4). Only
 *                  one per day; another session the same day is «the director's cut» of that chapter: its minutes
 *                  count as effort, not as a new chapter (A5).
 *
 *   comenca(model, tema, day)              → model   new season, chapter 0 pending
 *   nivellConegut(model, escala)           → n       the highest level whose skills (and those below) are mastered
 *   fixaInicial(model, nivell, escala)     → model   chapter 0 done: the starting level, never below what Maryam
 *                                                    already knew (B5)
 *   nivellDeProva(preguntes)              → n       the level reached in step-quiz.net's level test (chapter 0, B2):
 *                                                    the last level of the ladder whose questions are all well done
 *                                                    (bona), every level below too; 0 if none
 *   recomana(nivell, maxim)                → 6|9|12|null   chapters for the levels still missing (A7); null = none left
 *   durada(model, n)                       → model   the student chose 6, 9 or 12
 *   registra(model, sessio, minuts)        → model   a finished session: a new chapter, a director's cut, or nothing
 *   compta(minuts, activitats)             → bool    whether a session is a chapter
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
import { copia } from "./model.js";
import { numero } from "./exits.js";

export const MINUTS_CAPITOL = 15; // David, A4: «com a mínim 15 minuts»
export const DIES_ATURADA = 14;
export const DURADES = [6, 9, 12];

/** The highest level n such that every skill of levels 1..n is mastered (0: none). */
export function nivellConegut(model, escala) {
  let n = 0;
  for (const nivell of escala.nivells) {
    if (nivell.n === 0) continue;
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
  for (const p of preguntes || []) if (Number.isInteger(p.nivell)) (per.get(p.nivell) || per.set(p.nivell, []).get(p.nivell)).push(p);
  let n = 0;
  for (let l = 1; per.has(l); l++) {
    if (!per.get(l).every((p) => p.bona)) break;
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

/**
 * A finished session of the season (after chapter 0 and the choice of length). The session's chapter is the one of
 * its day if there is one already (director's cut: more minutes, one more cut); otherwise a new chapter if it counts.
 */
export function registra(model, sessio, minuts) {
  const t = model.temporada;
  if (!t || !t.capitols) return model;
  const m = copia(model);
  const fets = m.temporada.fets;
  const ja = fets.find((c) => c.day === sessio.day);
  const activitats = (sessio.done || []).length;
  if (ja) {
    ja.minuts += minuts;
    ja.talls = (ja.talls || 0) + 1;
  } else if (fets.length < t.capitols && compta(minuts, activitats)) {
    fets.push({ day: sessio.day, minuts, talls: 0 });
  }
  return m;
}

// Days between two "YYYY-MM-DD", by the civil calendar of exits.js (the engine never uses the clock's objects).
const dies = (a, b) => numero(b) - numero(a);

export function aturada(t, day) {
  if (!t) return false;
  const darrer = t.fets.length ? t.fets[t.fets.length - 1].day : (t.zero && t.zero.day) || t.inici;
  return dies(darrer, day) >= DIES_ATURADA;
}

/** The school year of a day: from September on, the new one. */
export function cursEscolarDe(day) {
  const y = +day.slice(0, 4);
  const a = +day.slice(5, 7) >= 9 ? y : y - 1;
  return `${a}-${String((a + 1) % 100).padStart(2, "0")}`;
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
    },
  ];
  m.temporada = null;
  return m;
}
