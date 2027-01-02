/**
 * js/engine/indicacio.js — the teacher's instruction for one student (David's decisions, PLAN.md §0): one a week, chosen
 * in the analyser's table and read from the class's link (js/io/enllac.js). Pure.
 *   cap · parla · exemple:<slip> · base:<activity> · pas:<step> · reptes
 * The day's session starts with it, right after the minutes (content/dialogs/capitol.json, the nodes `ind…`), and then
 * goes on with Maryam's plan. The model keeps the last ones as `indicacions`, the newest last: { id, que, dia, feta?,
 * sabuda?, fora? }: `id` is its link, `dia` the day it was opened, `feta` the day it was done; `sabuda`, that the slip of the
 * example no longer repeated when it came, so it was skipped; and `fora`, that the link had nothing for this student (the
 * teacher did not have their code), and it asks for nothing. They travel in the code: the teacher sees what came of each,
 * and who has not opened the link. With `sola`, an example that Maryam showed by herself (js/engine/exemple.js).
 */
import { copia } from "./model.js?v=174";
import { maxim, mouAlPas, nivellActual, totsFets } from "./base.js?v=174";

/** The last instructions the model keeps. */
export const MAX_INDICACIONS = 12;

/** An instruction's two parts: «exemple:DEN_SUMA» → { mena: "exemple", valor: "DEN_SUMA" }. */
export function parteix(que) {
  const [mena, ...valor] = String(que).split(":");
  return { mena, valor: valor.join(":") };
}

/** Whether Maryam can do an instruction with topic `escala`: its example, its base or its step exist. */
export function esPotFer(que, escala, R) {
  const { mena, valor } = parteix(que);
  if (["cap", "parla", "reptes"].includes(mena)) return !valor;
  if (!escala) return false;
  if (mena === "exemple") return Object.hasOwn(escala.exemples || {}, valor);
  if (mena === "base") return Object.hasOwn(escala.prerequisits || {}, valor) && !!(R && R.get(valor));
  return mena === "pas" && /^\d+$/.test(valor) && +valor >= 1 && +valor <= maxim(escala);
}

/** The link's instruction, kept. The same link again changes nothing. → { model, nova } */
export function rep(model, { id, que, sabuda = false, fora = false }, day) {
  const abans = model.indicacions || [];
  if (abans.some((x) => x.id === id)) return { model, nova: false };
  const m = copia(model);
  const nova = { id, que, dia: day, ...(sabuda ? { sabuda: true } : {}), ...(fora ? { fora: true } : {}) };
  m.indicacions = [...abans, nova].slice(-MAX_INDICACIONS);
  return { model: m, nova: true };
}

const darrera = (model) => (model.indicacions || []).findLast((x) => !x.fora && !x.sola) || null;
/**
 * The instruction still to be done, in its parts; or null. Only the newest: a new link takes the place of the last one, unless
 * it had nothing for this student.
 */
export function pendent(model) {
  const x = darrera(model);
  return x && !x.feta && !x.sabuda && parteix(x.que).mena !== "cap" ? parteix(x.que) : null;
}

/** The instruction just done: noted, and the step moved when that is what it asks. */
export function fes(model, escala, day) {
  const p = pendent(model);
  if (!p) return model;
  let m = model;
  if (model.temporada && escala && p.mena === "pas") m = mouAlPas(model, +p.valor, day);
  // harder ones: the step after today's, if there is one
  if (model.temporada && escala && p.mena === "reptes")
    m = mouAlPas(model, Math.min(nivellActual(model, escala) + 1, maxim(escala)), day);
  m = copia(m);
  darrera(m).feta = day;
  return m;
}

/** The sentences of the example to show, Maryam's own (`convo.exemple`) or the instruction's; or null. */
export function exemple(model, escala) {
  const seva = model.convo && model.convo.exemple;
  const x = darrera(model);
  const { mena, valor } = seva ? { mena: "exemple", valor: seva } : x ? parteix(x.que) : {};
  return (mena === "exemple" && escala && (escala.exemples || {})[valor]) || null;
}

/** Its expressions marked as formulas (the dialogs' \\m…\\m), so that none breaks in two lines: «o sigui: \\mx + 12 = 18\\m.» */
const FORMULA = /[−\dx(][\dx +−·:/()=]*[=+−·:/(][\dx +−·:/()=]*[\dx)]/g;
export const ambFormules = (frase) => frase.replace(FORMULA, "\\m$&\\m");

/** The step an instruction is about, in the student's words: the one it asks for, or the next one («reptes»). */
export function pasDemanat(model, escala) {
  const p = pendent(model);
  if (!p || !escala || !model.temporada) return null;
  const n = p.mena === "pas" ? +p.valor : Math.min(nivellActual(model, escala) + 1, maxim(escala));
  return escala.nivells.find((l) => l.n === n) || null;
}

/** Each slip's step, for the samples that only say the step. */
const PAS_DE = {
  DIVIDIR: "PAS_AILLAR",
  AILLAR: "PAS_TRANSPOSAR",
  REDUIR: "PAS_REDUIR",
  PARENTESI: "PAS_PARENTESI",
  DEN: "PAS_DENOMINADOR",
};
/**
 * What is practised with an instruction: the base it names, or, after an example, the activity of the topic where that
 * slip came last; if none is left in the memory, the one of today's step. → { recurs, nivell, nom? } or null.
 */
export function perPracticar(model, escala) {
  const x = darrera(model);
  if (!x || !escala || !model.temporada) return null;
  const { mena, valor } = parteix(x.que);
  const ara = nivellActual(model, escala);
  if (mena === "base") return { recurs: valor, nivell: ara, nom: (escala.prerequisits || {})[valor] || "" };
  if (mena !== "exemple") return null;
  const tag = valor.split(":")[0];
  const pas = PAS_DE[tag.split("_")[0]];
  const te = (t) => (d) => (d.preguntes || []).some((p) => (p.errors || []).includes(t));
  const fets = totsFets(model).filter((d) => escala.nivells.some((l) => l.practica === d.resource));
  const d = fets.filter(te(tag)).at(-1) || fets.filter(te(pas)).at(-1);
  const l = (d && escala.nivells.find((y) => y.practica === d.resource)) || escala.nivells.find((y) => y.n === ara);
  return l && l.practica ? { recurs: l.practica, nivell: l.n } : null;
}
