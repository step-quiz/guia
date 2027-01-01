/**
 * js/analisi/evolucio.js — a student week by week, for the teacher's table: what they did, the step they were on and each
 * slip, counted as in the row of the week. Pure.
 */
import { compta, historia, repeteix } from "./errades.js?v=170";
import { vocabulari } from "./informe.js?v=170";
import { feina } from "./setmanes.js?v=170";

export const SETMANES = 4; // what fits on a phone
const ERRADES = 4;

/** Whether a slip ever repeated in these facts, even if it is overcome now. */
const haRepetit = (fets) => fets.some((_, k) => repeteix(fets.slice(0, k + 1)));

/**
 * The last SETMANES weeks of the class up to `w`, from the student's first one on: { setmanes: [{ w, feina, pas, errades }], noms }.
 * `noms`: the slips shown, [{ tag, curt }]: first the ones that repeat now (`ara`, errades.js encallades), then the ones that
 * did in these weeks; `errades[k]`: { falla, de } of slip k that week, or null when it could not come. `pasAl(dia)`: the
 * step the student was on at the end of a day.
 */
export function evolucio(sessions, ctx, { w, setmanes, ara, pasAl }) {
  const primer = sessions
    .map((s) => s.day)
    .filter(Boolean)
    .sort()[0];
  const ws = setmanes.filter((x) => x.des <= w.des && primer && x.fins >= primer).slice(-SETMANES);
  const seves = ws.map((x) => sessions.filter((s) => s.day && s.day >= x.des && s.day <= x.fins));
  const fets = seves.map((ss) => historia(ss, ctx));
  const V = vocabulari(ctx.passos);
  const tots = (tag) => fets.flatMap((h) => h.get(tag) || []);
  const abans = [...new Set(fets.flatMap((h) => [...h.keys()]))]
    .filter((tag) => !ara.some((e) => e.tag === tag) && haRepetit(tots(tag)))
    .sort((a, b) => tots(b).filter((x) => x.falla).length - tots(a).filter((x) => x.falla).length);
  const noms = [
    ...ara.filter((e) => e.pas).map((e) => ({ tag: e.tag, curt: e.curt })),
    ...abans.map((tag) => ({ tag, curt: V.curt[tag] || V.nomPas[tag] })),
  ].slice(0, ERRADES);
  return {
    noms,
    setmanes: ws.map((x, k) => ({
      w: x,
      feina: feina(sessions, x, ctx),
      pas: pasAl(x.fins),
      errades: noms.map(({ tag }) => (fets[k].has(tag) ? compta(fets[k].get(tag)) : null)),
    })),
  };
}
