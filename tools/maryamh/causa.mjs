/**
 * tools/maryamh/causa.mjs — how easily does a wrong rule «explain» slips that have no rule behind? (docs/MARYAMH.md, C1:
 * how many wrong answers must a cause explain). Real steps and numbers: step-quiz.net's generator (vendor/operacions/).
 * The slips are invented (`escapada`). Every formula with the step's two numbers, 1 and −1 is tried, up to two operations.
 *
 * ÚS: node tools/maryamh/causa.mjs [cases per row, default 4000]
 */
import { MathEngine as E } from "../../vendor/operacions/js/equacions/math-engine.js";

const N = Number(process.argv[2]) || 4000;
let s = 20270101;
// every draw of the generator and of this file comes from one seed (Mulberry32)
const rnd = () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Math.random = rnd;
const tria = (xs) => xs[Math.floor(rnd() * xs.length)];

/** What a step works with: its name, its two numbers and the right answer (null: a step of three terms). */
function variables(st) {
  const u = (t, a, b) => ({ t, a, b, bo: st.answer });
  const termes = (d, k) => d.filter((t) => t.k === k).map((t) => (k === "x" ? t.c : t.v));
  const suma = (d, k) => termes(d, k).reduce((p, c) => p + c, 0);
  const L = st.dispLeftBefore,
    D = st.dispRightBefore;
  if (/^distribute/.test(st.type)) return u("parèntesi a·b", st.distOuter, st.distInner);
  if (st.type === "clear_den") return u("denominador a·b", st.denominador, st.answer / st.denominador);
  if (/^simplify/.test(st.type)) {
    const v = termes(/left/.test(st.type) ? L : D, st.type.endsWith("x") ? "x" : "n");
    return v.length === 2 ? u("reduir a+b", v[0], v[1]) : null;
  }
  if (st.type === "group_x") return u("passar a−b", suma(L, "x"), suma(D, "x"));
  if (st.type === "group_num") return u("passar a−b", suma(D, "n"), suma(L, "n"));
  return st.type === "solve" ? u("aïllar b:a", suma(L, "x"), suma(D, "n")) : null;
}

/** Every different function of (a, b) with at most `maxOps` operations. */
function formules(maxOps) {
  const punts = Array.from({ length: 24 }, () => [
    tria([-9, -7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8]),
    tria([-9, -8, -6, -5, -3, -2, 2, 3, 4, 5, 7, 9]),
  ]);
  const ops = [(x, y) => x + y, (x, y) => x - y, (x, y) => x * y, (x, y) => (y ? x / y : NaN)];
  const clau = (f) => punts.map(([a, b]) => (Number.isFinite(f(a, b)) ? f(a, b).toFixed(6) : "-")).join();
  const nivells = [[(a) => a, (_, b) => b, () => 1, () => -1]];
  const vistes = new Map(nivells[0].slice(0, 2).map((f) => [clau(f), f]));
  const constants = new Set(nivells[0].slice(2).map(clau));
  for (let o = 1; o <= maxOps; o++) {
    nivells.push([]);
    for (let i = 0; i < o; i++)
      for (const f of nivells[i])
        for (const g of nivells[o - 1 - i])
          for (const op of ops) {
            const h = (a, b) => op(f(a, b), g(a, b));
            nivells[o].push(h);
            const c = clau(h);
            if (!vistes.has(c) && !constants.has(c)) vistes.set(c, h);
          }
  }
  return [...vistes.values()];
}

/** A wrong answer with no rule behind: a miscount, another number of the step, a lost sign, any number of that size. */
function escapada({ a, b, bo }) {
  const r = rnd();
  const x =
    r < 0.35
      ? bo + tria([-2, -1, 1, 2])
      : r < 0.5
        ? bo + tria([-10, 10])
        : r < 0.65
          ? bo + tria([a, b, -a, -b])
          : r < 0.75
            ? -bo
            : Math.round((rnd() * 2 - 1) * Math.max(12, Math.abs(bo) * 1.5));
  return x === bo ? bo + 1 : x;
}

// the rules a teacher would write down without looking at anybody's answers
const CONEGUDES = {
  "parèntesi a·b": [(a, b) => b, (a, b) => -a * b, (a, b) => a + b],
  "denominador a·b": [(a, b) => b, (a, b) => a + b, (a, b) => -a * b],
  "reduir a+b": [(a, b) => a - b, (a, b) => b - a, (a, b) => -a - b],
  "passar a−b": [(a, b) => a + b, (a, b) => b - a],
  "aïllar b:a": [(a, b) => -b / a, (a, b) => b - a, (a, b) => a * b],
};

const passos = {};
for (let k = 0; k < 60000; k++)
  for (const st of E.determineSteps(
    E.generateEquation(k % 5, { nivell: 1 + (k % 5), totalOperations: 5, graduada: true })
  )) {
    const v = variables(st);
    if (v && Number.isInteger(v.bo)) (passos[v.t] ||= []).push(v);
  }
const F = [formules(1), formules(2)];
console.log(`Fórmules diferents: ${F[0].length} amb una operació com a màxim, ${F[1].length} amb dues.`);
console.log("Una regla falsa explica TOTES les respostes errònies d'un pas, sense cap causa de debò (%):");
console.log("pas".padEnd(17), "respostes", "coneguda", "1 operació", "2 operacions");
for (const [t, ps] of Object.entries(passos))
  for (const n of [1, 2, 3]) {
    const k = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      const cas = Array.from({ length: n }, () => tria(ps)).map((v) => [v, escapada(v)]);
      [CONEGUDES[t], ...F].forEach((fs, j) => {
        if (fs.some((f) => cas.every(([v, e]) => Math.abs(f(v.a, v.b) - e) < 1e-9))) k[j]++;
      });
    }
    console.log(
      t.padEnd(17),
      String(n).padStart(9),
      ...k.map((x, j) => ((100 * x) / N).toFixed(1).padStart([8, 10, 12][j]))
    );
  }
