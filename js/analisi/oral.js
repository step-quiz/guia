/**
 * js/analisi/oral.js — the question to ask a student about the equation of their paper (David's decision): about the step
 * they fail, with the numbers of that equation. Pure. The texts are in content/indicacions.json `orals`.
 */
import { Renderer } from "../../vendor/operacions/js/equacions/renderer.js";
import { equacioDe } from "../engine/equacio.js?v=174";
import { pasAmb, textDe } from "./equacions.js?v=174";

const un = (t) => Renderer.textTerms([t]);
const linia = (esquerra, dreta) => [esquerra, dreta].map(Renderer.textTerms).join(" = ");
const nombre = (v) => String(v).replace("-", "−");
/** The terms a step puts together: «−6 + 4», «5x − x». */
function junts({ type, dispLeftBefore, dispRightBefore }) {
  const costat = type.startsWith("simplify_left") ? dispLeftBefore : dispRightBefore;
  return costat.filter((t) => t.k === (type.endsWith("_x") ? "x" : "n"));
}
/** And in euros: «et gastes 2 euros i després guanyes 5 euros» (David's words); «més», if the verb is the same again. */
function enEuros(s) {
  const fets = junts(s).map((t) => (t.k === "x" ? t.c : t.v));
  return fets
    .map((v, i) => {
      const quants = Math.abs(v) === 1 ? "1 euro" : `${Math.abs(v)} euros`;
      return `${v < 0 ? "et gastes" : "guanyes"} ${quants}${i && v < 0 === fets[i - 1] < 0 ? " més" : ""}`;
    })
    .join(" i després ");
}
/** The term that goes to the other side: the number beside the x, or the x beside the number. */
const passa = ({ type, dispLeftBefore, dispRightBefore }) =>
  type === "group_num" ? un(dispLeftBefore.find((t) => t.k === "n")) : un(dispRightBefore.find((t) => t.k === "x"));

/** What the braces of a question mean in step `s` of equation `q`. */
const FORATS = {
  // (the first line, as it is on the paper: with its two sides the other way round, if it has them so)
  eq(s, q) {
    const ara = linia(s.dispLeftBefore, s.dispRightBefore);
    return ara === linia(q.dispLeft, q.dispRight) ? textDe(q) : ara;
  },
  c: (s) => nombre(s.distOuter || s.dispLeftBefore.find((t) => t.k === "x").c),
  t: passa,
  s: (s) => Renderer.textTerms(junts(s)),
  g: enEuros,
  p: (s) => un({ k: "p", c: s.distOuter, n: s.distInner }),
  n: (s) => nombre(Math.abs(s.distInner)),
  d: (s) => nombre(s.denominador),
  v: (s) => nombre(s.answer / s.denominador),
};

/** The step of passing a term has no question of its own (David took it out): the one of its sign. */
const quinaPregunta = (tag, s) =>
  // (and a lone minus before the brackets makes no products to speak of)
  tag === "PAS_TRANSPOSAR" ? "AILLAR_SIGNE" : tag === "PAS_PARENTESI" && s.distOuter === -1 ? "PARENTESI_MENYS" : tag;

/** The question about `tag` (a slip, or a step) in an equation; "" when there is none, or it does not come in it. */
export function preguntaOral(q, tag, orals) {
  const s = tag && pasAmb(q, tag);
  const quina = s && quinaPregunta(tag, s);
  if (!quina || !orals[quina]) return "";
  return orals[quina].replace(/\{(\w+)\}/g, (_, x) => FORATS[x](s, q));
}

/** An equation where each slip and step comes, to read the questions without any student. */
const EXEMPLES = {
  DIVIDIR_SIGNE: "−6x = 24",
  DIVIDIR_RESTA: "5x = 20",
  PAS_AILLAR: "3x = 12",
  AILLAR_SIGNE: "5x + 8 = 33",
  REDUIR_SIGNES: "−2x + 5x + 3 = 12",
  PAS_REDUIR: "4x − 9 − 2x = 7",
  PARENTESI_UN_TERME: "3(x + 2) = 21",
  PARENTESI_SUMA: "4(x + 3) = 20",
  PARENTESI_SIGNE: "−2(x − 3) = 4x + 18",
  PARENTESI_MENYS: "8 − (x + 4) = x − 2",
  PAS_PARENTESI: "2(x + 5) = 16",
  DEN_UN_TERME: "(x + 5)/2 + 2 = 10",
  DEN_SUMA: "x/3 + 1 = 5",
  DEN_DIVIDEIX: "x/2 + 6 = 9",
  DEN_SIGNE: "x/4 − 7 = −5",
  PAS_DENOMINADOR: "(x + 1)/5 = 4",
};
/** Every question once, with an example: [{ tag, eq, pregunta }]. */
export const totesLesPreguntes = (orals) =>
  Object.keys(orals).map((tag) => ({
    tag,
    eq: EXEMPLES[tag],
    pregunta: preguntaOral(equacioDe(EXEMPLES[tag]), tag, orals),
  }));
