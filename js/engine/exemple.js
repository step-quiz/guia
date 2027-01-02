/**
 * js/engine/exemple.js — the example of a slip, by Maryam herself (David's decision, PLAN.md §0): at the end of a set,
 * when a slip has come for the second time. Pure. The examples are the topic's (`exemples`, his sentences), the most basic
 * slip first: when two of them repeat, that is the one shown. Once read it is kept among the teacher's instructions
 * (js/engine/indicacio.js) with `sola`, so that it travels in the code and he knows it was tried.
 */
import { totsFets } from "./base.js?v=174";
import { entre } from "./dies.js?v=174";
import { RESTA, esResta, passaX } from "./equacio.js?v=174";
import { MAX_INDICACIONS, parteix } from "./indicacio.js?v=174";
import { copia } from "./model.js?v=174";

/** «Twice»: in VEGADES equations of the last TANDES sets of the topic (a step's, or its review), one of them in the set just done. */
const TANDES = 3;
const VEGADES = 2;
/** An example is not shown again in these days: a slip that is back before is for the teacher (js/analisi/efecte.js). */
export const DIES_EXEMPLE = 42;

/** The slips with a name in a question: the sibling's tags, and the one that only the value written tells. */
function errades(p) {
  const tags = new Set(p.errors || []);
  if ((p.mostres || []).some(esResta)) tags.add(RESTA);
  return tags;
}

/** The example to show now, by its key in the topic's `exemples` («AILLAR_SIGNE», «AILLAR_SIGNE:x»); or null. */
export function exempleQueToca(model, escala) {
  const avui = model.avui;
  const exemples = (escala && escala.exemples) || {};
  const delTema = (id) => escala.nivells.some((l) => l.practica === id || l.repas === id);
  const tanda = (d) => !d.atzar && !d.parcial && (d.preguntes || []).length > 0 && delTema(d.resource);
  const ara = avui && (avui.done || []).at(-1);
  if (!ara || !Object.keys(exemples).length || !tanda(ara)) return null;
  const llegits = (model.indicacions || [])
    .filter((x) => x.feta && entre(x.feta, avui.day) < DIES_EXEMPLE)
    .map((x) => ({ ...parteix(x.que), feta: x.feta }))
    .filter((x) => x.mena === "exemple");
  if (llegits.some((x) => x.feta === avui.day)) return null; // one a day
  const tandes = totsFets(model).filter(tanda).slice(-TANDES);
  const vegades = (ds, tag) => ds.flatMap((d) => d.preguntes).filter((p) => errades(p).has(tag)).length;
  const tag = Object.keys(exemples).find(
    (t) =>
      !t.includes(":") &&
      !llegits.some((x) => x.valor.split(":")[0] === t) &&
      vegades([ara], t) > 0 &&
      vegades(tandes, t) >= VEGADES
  );
  if (!tag) return null;
  // the term that changes side may be one with x: it has an example of its own
  const mostra = ara.preguntes.flatMap((p) => p.mostres || []).findLast((s) => s.etiqueta === tag);
  return exemples[`${tag}:x`] && mostra && passaX(mostra) ? `${tag}:x` : tag;
}

/** The example just read, kept. */
export function llegit(model, valor, day) {
  const m = copia(model);
  const nova = { id: "sola", que: `exemple:${valor}`, dia: day, feta: day, sola: true };
  m.indicacions = [...(m.indicacions || []), nova].slice(-MAX_INDICACIONS);
  return m;
}
