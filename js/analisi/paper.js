/**
 * js/analisi/paper.js — the class exercise on paper (David's decision): two equations for each student to solve by hand,
 * one the same for everybody and one like the one that student gets wrong most, with other numbers. They come from
 * step-quiz.net's own generator (vendor/operacions/), with no AI; the same codes give the same papers. Pure: no DOM.
 */
import { MathEngine } from "../../vendor/operacions/js/equacions/math-engine.js";
import { Renderer } from "../../vendor/operacions/js/equacions/renderer.js";
import { entre } from "../engine/dies.js?v=167";
import { ambAtzar, atzar } from "../simulacio/alumne.js?v=167";
import { DIES_ON, vocabulari } from "./informe.js?v=167";

/** The generator's options for each step of the ladder (content/temes/equacions.json, the addresses of its sets). */
const OPCIONS = [
  { nivell: 1, formes: "un-pas" },
  { nivell: 1, formes: "dos-passos" },
  { nivell: 2 },
  { nivell: 3 },
  { nivell: 4 },
  { nivell: 5 },
];
export const PASSOS = OPCIONS.length;
const INTENTS = 40000; // about 2 µs each; 99 of 100 equations have a twin within the first 20,000

const costats = (eq) => (eq.swapInitial ? [eq.dispRight, eq.dispLeft] : [eq.dispLeft, eq.dispRight]);
const textDe = (eq) => costats(eq).map(Renderer.textTerms).join(" = ");
const acabada = (eq, pas) => ({
  text: textDe(eq),
  html: costats(eq).map(Renderer.renderTerms).join(" = "),
  solucio: eq.xSol,
  pas,
});
/** The steps a student goes through to solve it, by their tag: a wrong value in each one says which it is. */
const etiquetes = (eq) => MathEngine.determineSteps(eq).flatMap((p) => MathEngine.etiquetesError(p, NaN));

/** An equation of a step as the sets have them: two simple ones, the longer ones of the step, and the rest in turns. */
const generada = (pas, i) =>
  MathEngine.generateEquation([1, 2, 3, 0][i % 4], {
    ...OPCIONS[pas - 1],
    totalOperations: 5,
    graduada: true,
    curtes: i % 4 === 0,
    pur: i % 4 === 1,
  });

/** «3(x − 2) + 4 = 10» → «N(x − N) + N = N»: two equations of the same kind differ only in their numbers. */
const forma = (text) => text.replace(/\d+/g, "N");
const numeros = (text) => text.match(/\d+/g) || [];

/** The step of an equation written as text (MathEngine.nivellEscala needs its terms). */
export function pasDe(text) {
  if (text.includes("/")) return /−\s?\([^)]*\)\//.test(text) ? 6 : 5;
  if (text.includes("(")) return 4;
  if ((text.match(/x/g) || []).length > 1) return 3;
  return /x [+−]/.test(text) ? 2 : 1;
}

/**
 * The same kind of equation as `model` with other numbers, and the step `tag` in it; if that kind is too rare, one of the
 * same terms with other signs. Of the first few, the one with the fewest numbers in common.
 */
function bessona(model, tag, vetades) {
  const pas = pasDe(model);
  const seus = numeros(model);
  for (const igual of [(f) => f, (f) => f.replace(/[+−]/g, "±")]) {
    const vol = igual(forma(model));
    let [millor, trobades] = [null, 0];
    for (let i = 0; i < INTENTS && trobades < 4; i++) {
      const eq = generada(pas, i);
      const text = textDe(eq);
      if (igual(forma(text)) !== vol || vetades.has(text) || !etiquetes(eq).includes(tag)) continue;
      trobades++;
      const repetits = numeros(text).filter((n, k) => n === seus[k]).length;
      if (!millor || repetits < millor.repetits) millor = { eq, repetits };
      if (!repetits) break;
    }
    if (millor) return acabada(millor.eq, pas);
  }
  return null;
}

/** A simple one of the step, as the first ones of a set. */
function senzilla(pas, vetades = new Set()) {
  let eq;
  for (let i = 0; i < 50; i++) {
    eq = MathEngine.generateEquation(1, { ...OPCIONS[pas - 1], totalOperations: 5, graduada: true, curtes: true });
    if (!vetades.has(textDe(eq))) break;
  }
  return acabada(eq, pas);
}

/** A seed from a text (FNV-1a). */
const llavor = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);
const ambLlavor = (text, fer) => ambAtzar(atzar(llavor(text)), fer);

/**
 * What a student got wrong most in the equations of the last DIES_ON days: the step, how many times, and their newest real
 * answer in it. On a tie, the later step, which is the more basic one (David's decision: the sign before the denominators).
 */
function queFalla(inf, V) {
  const vegades = new Map(((inf.onSEquivoca && inf.onSEquivoca.passos) || []).map((p) => [p.tag, p.n]));
  const per = new Map();
  for (const m of inf.mostres || []) {
    const tag = V.pasDe[m.etiqueta] || m.etiqueta;
    if (V.nomPas[tag] && !per.has(tag) && entre(m.dia, inf.darrer) < DIES_ON) per.set(tag, m); // (the newest first)
  }
  return [...per]
    .map(([tag, mostra]) => ({ tag, nom: V.nomPas[tag], n: vegades.get(tag) || 1, mostra }))
    .sort((a, b) => b.n - a.n || V.ordre.indexOf(b.tag) - V.ordre.indexOf(a.tag))[0];
}

/** The furthest step a student has worked on these days, or null. */
const onTreballa = (inf) => {
  const nivells = ((inf.onSEquivoca && inf.onSEquivoca.perNivell) || []).map((l) => l.nivell);
  const n = Math.max(...nivells.filter((x) => x >= 1 && x <= PASSOS));
  return Number.isFinite(n) ? n : null;
};

/** The step of the equation for everybody: the one where the class is (the median; 3 when nobody has done equations). */
export function pasComu(files) {
  const xs = files
    .map((f) => onTreballa(f.inf))
    .filter(Boolean)
    .sort((a, b) => a - b);
  return xs.length ? xs[(xs.length - 1) >> 1] : 3;
}

/**
 * { comuna, alumnes: [{ nom, seva, falla }] }: the equation for everybody (number `k` of step `pas`) and each student's own,
 * with what they got wrong (`falla`: { nom, n, mostra }, or null: then it is one of the step they work on), by name; and
 * `senseNom` papers more for who has sent no code. An equation: { text, html, solucio, pas }.
 */
export function papers(files, { passos, pas, k = 0, senseNom = 0 }) {
  const V = vocabulari(passos);
  const comuna = ambLlavor(`comuna ${pas} ${k}`, () => senzilla(pas));
  const un = (f) => {
    const falla = queFalla(f.inf, V);
    const vetades = new Set([comuna.text, ...(f.inf.mostres || []).map((m) => m.eq)]);
    return ambLlavor(`${f.nom} ${falla ? falla.mostra.eq + falla.mostra.dia : f.inf.darrer}`, () => {
      // (an equation written by hand in a code may be of no kind the page has)
      const seva = falla && bessona(falla.mostra.eq, falla.tag, vetades);
      return seva
        ? { nom: f.nom, seva, falla }
        : { nom: f.nom, seva: senzilla(onTreballa(f.inf) || pas, vetades), falla: null };
    });
  };
  const ordenats = files.slice().sort((a, b) => a.nom.localeCompare(b.nom, "ca"));
  const altres = Array.from({ length: senseNom }, (_, i) => ({
    nom: "",
    seva: ambLlavor(`sense nom ${pas} ${k} ${i}`, () => senzilla(pas, new Set([comuna.text]))),
    falla: null,
  }));
  return { comuna, alumnes: [...ordenats.map(un), ...altres] };
}
