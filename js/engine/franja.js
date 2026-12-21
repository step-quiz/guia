/**
 * The effort strip at the right edge of the page: how much of the season the student has worked, as a fraction. It
 * measures constancy, never correctness (David's decision): active minutes of the finished sessions of the season, at
 * most MINUTS_DIA a day, so that many days beat one long day. Full at META minutes: six chapters of 15, a fixed figure
 * so that a season that grows (`allarga`) never empties the strip. Pure, and it only grows within a season.
 */
import { deLaTemporada } from "./base.js?v=142";

const MINUTS_DIA = 30;
const META = 90;
/** The least shown once anything was done, so that the first session is visible. */
const MINIM = 0.05;

export function franja(model) {
  const t = model && (model.temporada || (model.historial || []).at(-1));
  if (!t || !t.inici) return 0;
  const dies = new Map();
  for (const s of model.sessions || [])
    if (deLaTemporada(s, t)) dies.set(s.day, (dies.get(s.day) || 0) + (s.minutsActius || 0));
  let total = 0;
  for (const m of dies.values()) total += Math.min(m, MINUTS_DIA);
  return total > 0 ? Math.min(1, Math.max(MINIM, total / META)) : 0;
}
