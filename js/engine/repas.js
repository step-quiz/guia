/**
 * js/engine/repas.js — the spaced review of the mastered levels (ARCHITECTURE.md §5.2, David's decision). Imports only
 * dies.js and base.js; temporada.js re-exports its names. Pure.
 */
import { entre as dies } from "./dies.js?v=144";
import { nivellPartida, totsFets } from "./base.js?v=144";

/**
 * A level mastered by sets comes back INTERVALS_REPAS days after its last review or "ok" (+2, +7, +21, +60, then every
 * 60). A review is 3 equations, first attempts only: 3 → ok (next interval), 2 → hold (same interval), ≤ 1 → gap (the
 * level again). Assumed levels and detour prerequisites have no review.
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
  // the lowest first, when no review is due (a weak result corrects the start, conversation.efectesDe)
  for (const l of escala.nivells.filter((x) => x.n >= 1 && x.n <= des))
    if (l.repas && l.skills.length && l.skills.every((s) => !((model.skills[s] && model.skills[s].ev) || []).length))
      return { nivell: l.n, recurs: l.repas, skills: l.skills, retard: -1, suposat: true };
  return null;
}

/**
 * Multiple-choice questions of repas (David's decision): never ok nor gap (all right → hold, else learn); the spaced
 * review alternates operacions and questions; the warm-up (2 questions, every DIES_ESCALFA days) is recall only; at most
 * OPCIONS_SESSIO moments of questions a session.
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

/** The resource of a level's review due (repasPendent's): operacions or its questions, by turns. */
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
