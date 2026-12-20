/**
 * js/engine/repas.js — the spaced review of the mastered levels (ARCHITECTURE.md §5.2; David's decisions). When a level
 * comes back (`INTERVALS_REPAS`, `repasDe`, `repasPendent`), what has been done today (`repasFetAvui`, `opcionsAvui`) and
 * which resource a review uses, operacions or the multiple-choice questions by turns (`recursRepas`, `plaRepas`,
 * `OPCIONS_SESSIO`). Imports only dies.js and base.js; temporada.js re-exports every public name, so the rest of the
 * code keeps taking them from there.
 * Pure: no DOM, no storage, no clock; the day comes from outside ("YYYY-MM-DD").
 */
import { entre } from "./dies.js?v=129";
import { nivellPartida, totsFets } from "./base.js?v=129";

// Days between two "YYYY-MM-DD", by the civil calendar (dies.js: the engine never uses the clock's objects).
const dies = entre;

/**
 * The spaced review of mastered levels (ARCHITECTURE §5.2; pedagogy step 4, with David's
 * decisions). A level mastered by sets comes back INTERVALS_REPAS days (calendar) after its last review or "ok":
 * +2, +7, +21, +60, and then every 60 days for good (the review never closes). k = the "ok" days since the last
 * "gap", minus the two that made it mastered, picks the interval. A review is 3 equations of the level, and only a
 * first attempt counts; it has three outcomes: 3 of 3 is "ok" (the next interval), 2 of 3 is "hold" (still
 * mastered, the same interval again from today), ≤ 1 is "gap" (the level of the day again from the next session).
 * Levels only assumed from the start (≤ nivellPartida) and the prerequisites of a detour have no review.
 */
export const INTERVALS_REPAS = [2, 7, 21, 60];

/** A mastered skill's review: { darrer (its last "ok" or "hold" day), interval (days) }, or null (not mastered). */
export function repasDe(s) {
  if (!s || s.st !== "mastered") return null;
  const ev = s.ev || [];
  const despres = ev.slice(ev.findLastIndex((e) => e.r === "gap") + 1);
  const okDies = new Set(despres.filter((e) => e.r === "ok").map((e) => e.day));
  const vistos = despres.filter((e) => e.r === "ok" || e.r === "hold").map((e) => e.day);
  if (!vistos.length) return null;
  const k = Math.min(Math.max(0, okDies.size - 2), INTERVALS_REPAS.length - 1);
  return { darrer: vistos.sort().at(-1), interval: INTERVALS_REPAS[k] };
}

/**
 * The level due for review on `day`: { nivell, recurs, skills, retard } (the most overdue; the lowest level on a tie),
 * among the levels above the start that have a `repas` activity (content/temes.json).
 */
export function repasPendent(model, escala, day, totsElsDominats = false) {
  let millor = null;
  const des = nivellPartida(model.temporada);
  // the levels above the start, and the skill that goes with them (`acompanya`: its review too)
  const llista = [
    ...escala.nivells.filter((l) => l.n > des),
    ...(escala.acompanya ? [{ ...escala.acompanya, n: null }] : []),
  ];
  for (const l of llista) {
    if (!l.repas || !l.skills.length) continue;
    const rs = l.skills.map((s) => repasDe(model.skills[s]));
    if (rs.some((r) => r === null)) continue;
    const retard = Math.max(...rs.map((r) => dies(r.darrer, day) - r.interval));
    // totsElsDominats («Un repàs»): any mastered level, due or not, the one closest to its review
    if ((retard >= 0 || totsElsDominats) && (!millor || retard > millor.retard))
      millor = { nivell: l.n, recurs: l.repas, skills: l.skills, retard };
  }
  if (millor) return millor;
  // a level the level test only assumed (≤ the start) and no set ever showed: checked with the same short review,
  // the lowest first, when no review is due (audit E2; a weak result corrects the start, conversation.efectesDe)
  for (const l of escala.nivells.filter((x) => x.n >= 1 && x.n <= des))
    if (l.repas && l.skills.length && l.skills.every((s) => !((model.skills[s] && model.skills[s].ev) || []).length))
      return { nivell: l.n, recurs: l.repas, skills: l.skills, retard: -1, suposat: true };
  return null;
}

/**
 * Multiple-choice questions of repas (David's review «Encaix de repas», 2026-12-18: E3–E6, E8, E10). A level may list
 * `opcions` { repas, escalfa } in content/temes.json: two resources of repas/preguntes.html with `opcions: true`
 * (3 and 2 of the level's questions, one attempt each, the four options in view). They never make a level mastered:
 * all well done is "hold" (still mastered, the same interval again), anything else "learn" (no effect on mastery);
 * never "ok", never "gap" (conversation.efectesDe). With four options a guess is right 25 % of the time.
 *   · the spaced review alternates (E6): operacions, then the questions, then operacions… The first review after a
 *     level is mastered is operacions; one wrong question leaves the level due, so the next review (operacions, by
 *     the alternation) comes the next session.
 *   · the warm-up (E5): 2 questions of a mastered level that is not due, before the day's plan; at most once every
 *     DIES_ESCALFA days, never the season's first day. No evidence at all: recall practice only, so that it never
 *     puts off a review (and with it the operacions sets where the steps are seen).
 *   · at most one moment of questions a session (E10: ≤ OPCIONS_SESSIO): no warm-up on a day a review is due (the
 *     review is that day's recall); a review is operacions when there were questions today already.
 */
export const OPCIONS_SESSIO = 3;

/** A spaced review done today (the warm-up is no review: it never takes today's review away). */
export function repasFetAvui(model, R) {
  return ((model.avui && model.avui.done) || []).some((d) => {
    const r = R.get(d.resource);
    return r && r.repas && !r.escalfa;
  });
}

/** The multiple-choice questions that came back today. */
export function opcionsAvui(model, R) {
  return ((model.avui && model.avui.done) || [])
    .filter((d) => R.get(d.resource) && R.get(d.resource).opcions)
    .reduce((k, d) => k + (Array.isArray(d.preguntes) ? d.preguntes.length : 0), 0);
}

/** The resource of a level's review due (repasPendent's): operacions or its questions, by turns (E6, E10). */
export function recursRepas(model, escala, rev, R) {
  const l = escala.nivells.find((x) => x.n === rev.nivell);
  const q = l && l.opcions && l.opcions.repas;
  if (!q || !R.get(q) || opcionsAvui(model, R)) return rev.recurs;
  const darrer = totsFets(model)
    .filter((d) => (d.resource === rev.recurs || d.resource === q) && Array.isArray(d.preguntes) && !d.parcial)
    .at(-1);
  return darrer && darrer.resource === rev.recurs ? q : rev.recurs;
}
export function plaRepas(model, escala, rev, pla, R) {
  return pla(recursRepas(model, escala, rev, R), rev.nivell, rev.skills);
}
