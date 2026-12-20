/**
 * js/engine/reptes.js — what the student is asked or may ask for (ARCHITECTURE.md §4.1; David's decisions). The warm-up's
 * questions (`escalfament`, `DIES_ESCALFA`), «Necessito uns altres reptes» (`repte`, `demanaRepte`), the day's choice
 * between a review and a new step (`triaToca`, `triat`), which goes first, the ladder or the skill that goes with it
 * (`prioritatToca`, `prioritzat`, `acompanyant`) and the question that starts a level (`preguntaToca`, `preguntat`,
 * `enPausa`). Imports model.js, mastery.js, dies.js, base.js and repas.js; temporada.js re-exports every public name, so
 * the rest of the code keeps taking them from there.
 * Pure: no DOM, no storage, no clock; the day comes from outside ("YYYY-MM-DD").
 */
import { copia } from "./model.js?v=122";
import { estat as estatDe } from "./mastery.js?v=122";
import { entre } from "./dies.js?v=122";
import { nivellActual, nivellPartida, totsFets } from "./base.js?v=122";
import { opcionsAvui, repasDe, repasPendent } from "./repas.js?v=122";

// Days between two "YYYY-MM-DD", by the civil calendar (dies.js: the engine never uses the clock's objects).
const dies = entre;

/** At most one warm-up every DIES_ESCALFA days (the rules of the multiple-choice questions: repas.js, OPCIONS_SESSIO). */
export const DIES_ESCALFA = 7;

/** The warm-up's level today: { nivell, recurs } or null (E5). */
export function escalfament(model, escala, R, day) {
  const t = model.temporada;
  if (!t || !escala || day === t.inici || opcionsAvui(model, R)) return null;
  const escalfes = new Set(escala.nivells.map((l) => l.opcions && l.opcions.escalfa).filter(Boolean));
  if (totsFets(model).some((d) => escalfes.has(d.resource) && d.day && dies(d.day, day) < DIES_ESCALFA)) return null;
  // a review due today is the day's recall already (E10: one moment of questions at most): no warm-up
  if (repasPendent(model, escala, day)) return null;
  // nor on a day of the day's choice («Un repàs o un pas nou?»): the student chooses the recall then
  if (triaToca(model, escala, R)) return null;
  let millor = null;
  for (const l of escala.nivells.filter((x) => x.n > nivellPartida(t))) {
    const q = l.opcions && l.opcions.escalfa;
    if (!q || !R.get(q) || !l.skills.length) continue;
    const rs = l.skills.map((s) => repasDe(model.skills[s]));
    if (rs.some((r) => r === null)) continue;
    // none is due: the mastered level closest to its review (the most likely to have faded), the lowest one on a tie
    const retard = Math.max(...rs.map((r) => dies(r.darrer, day) - r.interval));
    if (!millor || retard > millor.retard) millor = { nivell: l.n, recurs: q, retard };
  }
  return millor && { nivell: millor.nivell, recurs: millor.recurs };
}

/**
 * «Necessito uns altres reptes» (David's decision): when the student asks for it and every
 * skill of the level of the day had a set ≥ 80 % today (an "ok" today, the last evidence), the level counts as mastered
 * from this one day (`skill.repte` = the day; mastery.estat): the next session starts at the next level. Its first
 * spaced review, at +2 days, is the second day: 3 or 2 of 3 confirm it, ≤ 1 opens it again. One level each time.
 * model.avui.repte says it happened (the end text says so).
 */
export function repte(model, escala, day) {
  const t = model.temporada;
  if (!t || !t.capitols || !escala) return model;
  const nivell = escala.nivells.find((l) => l.n === nivellActual(model, escala));
  if (!nivell || !nivell.skills.length) return model;
  const avui = (s) => {
    const ev = (model.skills[s] && model.skills[s].ev) || [];
    return ev.length && ev[ev.length - 1].r === "ok" && ev[ev.length - 1].day === day;
  };
  if (!nivell.skills.every(avui)) return model;
  const m = copia(model);
  for (const s of nivell.skills) {
    m.skills[s].repte = day;
    m.skills[s].st = estatDe(m.skills[s], m.calib);
  }
  if (m.avui) m.avui.repte = nivell.n;
  return m;
}

/**
 * «Necessito uns altres reptes» on the end screen (David's decision: it left the weekly close): repte, then
 * noted in today's session (`challenge` "up", as the close's answer did) and in model.avui.repteDemanat (asked once).
 */
export function demanaRepte(model, escala, day) {
  const m = copia(repte(model, escala, day));
  if (m.avui) m.avui.repteDemanat = true;
  const s = (m.sessions || []).at(-1);
  if (s && m.avui && s.day === m.avui.day) s.challenge = "up";
  return m;
}

/**
 * The day's choice (David's decision): «Avui tries tu: comencem amb un repàs o amb un pas
 * nou?». Only when it is a real choice: the level of the day is new (nothing done on it yet) and some mastered level
 * can be reviewed; at most once every TRIA_CADA chapters, or TRIA_IGUAL after «M'és igual»; once a day.
 */
export const TRIA_CADA = 3;
export const TRIA_IGUAL = 6;
export function triaToca(model, escala, R) {
  const t = model.temporada;
  if (!t || !t.capitols || !escala || !R) return false;
  const dia = (model.avui && model.avui.day) || t.inici;
  if (t.prioritat && t.prioritat.day === dia) return false; // one question at the start of a chapter
  if (t.tria) {
    if (t.tria.day === dia) return false;
    const despres = t.fets.filter((c) => c.day > t.tria.day).length;
    if (despres < (t.tria.r === "igual" ? TRIA_IGUAL : TRIA_CADA)) return false;
  }
  const nivell = escala.nivells.find((l) => l.n === nivellActual(model, escala));
  if (!nivell || nivell.skills.some((s) => ((model.skills[s] && model.skills[s].ev) || []).length)) return false;
  if (enPausa(t, escala, nivell.n)) return false; // a level that waits for a yes is no «pas nou»
  // a level mastered to review (not one the level test only assumed: that check comes on its own, at the end)
  const r = repasPendent(model, escala, dia, true);
  return !!r && !r.suposat;
}
/** The student answered the day's choice: "repas" | "nou" | "igual". */
export function triat(model, r, day) {
  const m = copia(model);
  m.temporada.tria = { day, r };
  return m;
}

/**
 * The skill that goes with the ladder in the same season (`escala.acompanya`, David's decision): the
 * algebraic language with the equations. Its set, when not mastered, not done today and today's minutes allow a set.
 */
export function acompanyant(model, escala, tanda, pla) {
  const a = escala.acompanya;
  if (!a || !a.practica || a.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return null;
  if (((model.avui && model.avui.done) || []).some((d) => d.resource === a.practica) || !tanda()) return null;
  return pla(a.practica, null, a.skills);
}

/**
 * Which goes first, the ladder or `acompanya`: asked at the start of the second chapter and then every
 * PRIORITAT_CADA chapters, while `acompanya` is not mastered; never on the day of the other choice. The answer:
 * temporada.prioritat = { r: "tema" | "acompanya", day }.
 */
export const PRIORITAT_CADA = 4;
export function prioritatToca(model, escala) {
  const t = model.temporada;
  const a = escala && escala.acompanya;
  if (!t || !t.capitols || !a || !t.fets.length) return false;
  if (a.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return false;
  const dia = (model.avui && model.avui.day) || t.inici;
  if ((t.tria && t.tria.day === dia) || (t.prioritat && t.prioritat.day === dia)) return false;
  return !t.prioritat || t.fets.filter((c) => c.day > t.prioritat.day).length >= PRIORITAT_CADA;
}
export function prioritzat(model, r, day) {
  const m = copia(model);
  m.temporada.prioritat = { r, day };
  return m;
}

/**
 * A level with a `pregunta` («Ja resols equacions amb denominadors. Vols que fem problemes amb equacions?») is
 * started only with the student's yes. Asked when it becomes the level of the day; after «Encara no» the level below
 * is practised for PREGUNTA_PAUSA chapters and it is asked again. temporada.preguntats[n] = { r: "si" | "no", day }.
 */
export const PREGUNTA_PAUSA = 3;
export function enPausa(t, escala, n) {
  // until the yes, the level below: also within a chapter, before the question (it is asked at a chapter's start)
  const l = escala.nivells.find((x) => x.n === n);
  const p = t.preguntats && t.preguntats[n];
  return !!(l && l.pregunta && !(p && p.r === "si"));
}
export function preguntaToca(model, escala) {
  const t = model.temporada;
  if (!t || !t.capitols || !escala) return false;
  const n = nivellActual(model, escala);
  const l = escala.nivells.find((x) => x.n === n);
  if (!l || !l.pregunta) return false;
  const p = t.preguntats && t.preguntats[n];
  const dia = (model.avui && model.avui.day) || t.inici;
  return !p || (p.r === "no" && p.day !== dia && t.fets.filter((c) => c.day > p.day).length >= PREGUNTA_PAUSA);
}
export function preguntat(model, escala, r, day) {
  const m = copia(model);
  const n = nivellActual(m, escala);
  m.temporada.preguntats = { ...(m.temporada.preguntats || {}), [n]: { r, day } };
  return m;
}
