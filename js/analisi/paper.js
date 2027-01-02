/**
 * js/analisi/paper.js — the class exercise on paper (David's decision): two equations for each student to solve by hand,
 * one the same for everybody and one like the one that student gets wrong, with other numbers, and a question to ask them
 * about it (oral.js). They come from step-quiz.net's own generator (vendor/operacions/), with no AI; the same codes give the
 * same papers. Pure: no DOM.
 */
import { MathEngine } from "../../vendor/operacions/js/equacions/math-engine.js";
import { entre } from "../engine/dies.js?v=174";
import { RESTA, esResta } from "../engine/equacio.js?v=174";
import { ambLlavor, htmlDe, oportunitats, queVaEscriure, textDe } from "./equacions.js?v=174";
import { DIES_ON, vocabulari } from "./informe.js?v=174";
import { preguntaOral } from "./oral.js?v=174";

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

const acabada = (eq, pas) => ({ eq, text: textDe(eq), html: htmlDe(eq), solucio: eq.xSol, pas });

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
 * The same kind of equation as `model` with other numbers, where `tag` (a slip, or a step) can come; if that kind is too
 * rare, one of the same terms with other signs. Of the first few, the one with the fewest numbers in common.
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
      if (igual(forma(text)) !== vol || vetades.has(text) || !oportunitats(eq).has(tag)) continue;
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

/**
 * What a student's own equation is about: { tag, curt, falla?, de?, mostra, exemple }. First, the slip that repeats, the same
 * one as in the teacher's table (`ara`, the facts of its newest week). If nothing repeats, the step they got wrong most in the
 * last DIES_ON days with their newest real answer in it; on a tie, the later step, which is the more basic one (David's
 * decision).
 */
function queFalla({ inf, ara }, V) {
  const repetida = ara && ara.encallades.find((e) => e.mostra);
  if (repetida) return repetida;
  const vegades = new Map(((inf.onSEquivoca && inf.onSEquivoca.passos) || []).map((p) => [p.tag, p.n]));
  const per = new Map();
  for (const m of inf.mostres || []) {
    const pas = V.pasDe[m.etiqueta] || m.etiqueta;
    if (V.nomPas[pas] && !per.has(pas) && entre(m.dia, inf.darrer) < DIES_ON) per.set(pas, m); // (the newest first)
  }
  const [mostra] = [...per]
    .sort(([a], [b]) => (vegades.get(b) || 1) - (vegades.get(a) || 1) || V.ordre.indexOf(b) - V.ordre.indexOf(a))
    .map(([, m]) => m);
  if (!mostra) return null;
  const tag = esResta(mostra) ? RESTA : mostra.etiqueta;
  return { tag, curt: V.curt[tag], mostra, exemple: queVaEscriure(mostra) };
}

/** The furthest step a student has worked on these days, or else the one they are on; null when neither is known. */
const onTreballa = ({ inf, ara }) => {
  const nivells = ((inf.onSEquivoca && inf.onSEquivoca.perNivell) || []).map((l) => l.nivell);
  const n = Math.max(...nivells.filter((x) => x >= 1 && x <= PASSOS));
  if (Number.isFinite(n)) return n;
  return ara && ara.pas && ara.pas.id === "equacions" && ara.pas.n ? Math.min(ara.pas.n, PASSOS) : null;
};

/** The step of the equation for everybody: the one where the class is (the median; 3 when nobody has done equations). */
export function pasComu(files) {
  const xs = files
    .map(onTreballa)
    .filter(Boolean)
    .sort((a, b) => a - b);
  return xs.length ? xs[(xs.length - 1) >> 1] : 3;
}

/**
 * { comuna, alumnes: [{ nom, seva, falla, pregunta }] }: the equation for everybody (number `k` of step `pas`) and each
 * student's own, with what it is about (`queFalla`, or null: then it is one of the step they work on) and what to ask them, by
 * name; and `senseNom` papers more for who has sent no code. An equation: { eq, text, html, solucio, pas }. `orals`: the
 * texts of content/indicacions.json.
 */
export function papers(files, { passos, orals, pas, k = 0, senseNom = 0 }) {
  const V = vocabulari(passos);
  const comuna = ambLlavor(`comuna ${pas} ${k}`, () => senzilla(pas));
  const amb = (nom, seva, falla) => ({ nom, seva, falla, pregunta: preguntaOral(seva.eq, falla && falla.tag, orals) });
  const un = (f) => {
    const falla = queFalla(f, V);
    const vetades = new Set([comuna.text, ...(f.inf.mostres || []).map((m) => m.eq)]);
    return ambLlavor(`${f.nom} ${falla ? falla.mostra.eq : f.inf.darrer}`, () => {
      // (an equation written by hand in a code may be of no kind the page has)
      const seva = falla && bessona(falla.mostra.eq, falla.tag, vetades);
      return seva ? amb(f.nom, seva, falla) : amb(f.nom, senzilla(onTreballa(f) || pas, vetades), null);
    });
  };
  const ordenats = files.slice().sort((a, b) => a.nom.localeCompare(b.nom, "ca"));
  const altres = Array.from({ length: senseNom }, (_, i) =>
    amb(
      "",
      ambLlavor(`sense nom ${pas} ${k} ${i}`, () => senzilla(pas, new Set([comuna.text]))),
      null
    )
  );
  return { comuna, alumnes: [...ordenats.map(un), ...altres] };
}
