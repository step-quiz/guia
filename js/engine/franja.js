/**
 * The effort strip at the right edge of the page: how constant the student has been lately, as a fraction (David's
 * decision): of the last DIES school days, those with at least MINUTS_DIA active minutes. It measures constancy, never
 * correctness, and it does not depend on the season (a new season no longer empties it). A day off school that was
 * worked counts too, at most DIES in all. Today counts as soon as it reaches MINUTS_DIA. Pure.
 */
import { desplaca } from "./dies.js?v=151";
import { lectiu } from "./exits.js?v=151";
import { minutsSessio } from "./temps.js?v=151";

const DIES = 10;
const MINUTS_DIA = 10;
/** The least shown once anything was done, so that the first session is visible. */
const MINIM = 0.05;

/** @param {object} model @param {{ avui?: string, cal?: object, R?: Map, pausaConversa?: number }} ctx */
export function franja(model, { avui, cal, R, pausaConversa } = {}) {
  if (!model || !avui) return 0;
  const minuts = new Map();
  const suma = (d, m) => minuts.set(d, (minuts.get(d) || 0) + (m || 0));
  for (const s of model.sessions || []) if (s && s.day) suma(s.day, s.minutsActius);
  const ara = model.avui;
  if (ara && ara.day && !ara.fi && !(model.sessions || []).includes(ara))
    suma(ara.day, minutsSessio(ara, R, pausaConversa));
  // the window: back from today until DIES school days are in it
  let lectius = 0;
  let fets = 0;
  let algun = false;
  for (let d = avui, k = 0; lectius < DIES && k < 120; d = desplaca(d, -1), k++) {
    const escola = lectiu(cal, d);
    if (escola) lectius++;
    const m = minuts.get(d) || 0;
    if (m > 0) algun = true;
    if (m >= MINUTS_DIA) fets++;
  }
  const f = Math.min(fets, DIES) / DIES;
  return f > 0 ? f : algun ? MINIM : 0;
}
