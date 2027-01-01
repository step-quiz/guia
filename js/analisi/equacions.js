/**
 * js/analisi/equacions.js — the equations behind a student's code, for the teacher's analyser. Pure: no DOM.
 * - `equacionsDe`: every equation of a set, also the ones done right (which send no sample), written again from the token
 *   the code keeps: step-quiz.net seeds each question with it (operacions js/fixed-sessions.js).
 * - `oportunitats`: the steps and the slips an equation lets a student make. With both, «falla 6 de 9 vegades».
 * - `queVaEscriure`: what a wrong box meant, as the student would write it on paper: «4x = 38».
 */
import { MathEngine } from "../../vendor/operacions/js/equacions/math-engine.js";
import { Renderer } from "../../vendor/operacions/js/equacions/renderer.js";
import { ambAtzar, atzar } from "../simulacio/alumne.js?v=173";

const costats = (q) => (q.swapInitial ? [q.dispRight, q.dispLeft] : [q.dispLeft, q.dispRight]);
/** An equation as step-quiz.net writes it in a sample («3(x − 2) + 4 = 10»), and as HTML. */
export const textDe = (q) => costats(q).map(Renderer.textTerms).join(" = ");
export const htmlDe = (q) => costats(q).map(Renderer.renderTerms).join(" = ");

/** A seed from a text (FNV-1a, 32 bits), lent to step-quiz.net's generators while `fer` runs. */
const llavor = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);
export const ambLlavor = (text, fer) => ambAtzar(atzar(llavor(text)), fer);

// ------------------------------------------------------------------------------------------- a set, from its token
/** The equations of a set: the address of its activity and the token Maryam opened it with. */
export function refes(tk, adreca, curtes = false) {
  const u = new URL(adreca).searchParams;
  const totalOperations = Number(u.get("totaloperations"));
  return Array.from({ length: totalOperations }, (_, k) =>
    ambLlavor(`G${tk}|equacions|s0-q${k}`, () =>
      MathEngine.generateEquation(k, {
        nivell: Number(u.get("nivell")),
        formes: u.get("formes"),
        totalOperations,
        pur: k % 2 === 0,
        graduada: true,
        curtes,
      })
    )
  );
}

/** Whether what was rebuilt is what the student did: the step of every question and the text of every sample agree. */
function coincideix(eqs, preguntes) {
  let proves = 0;
  for (const [k, p] of preguntes.entries()) {
    if (!eqs[k]) return false;
    if (Number.isInteger(p.nivell)) {
      if (MathEngine.nivellEscala(eqs[k]) !== p.nivell) return false;
      proves++;
    }
    for (const m of p.mostres || []) {
      if (m.eq !== textDe(eqs[k])) return false;
      proves++;
    }
  }
  return proves > 0;
}

/**
 * The equations of a set the student did (`d`, a `done` of a session), one per question; null when they cannot be known: not
 * a set of equations, a level test, the first activity, or a generator that has changed since. Maryam opens the brackets' sets
 * with short equations until one goes well (`curtes`), and the code does not say so: both are tried.
 */
export function equacionsDe(d, R) {
  const r = R && R.get && R.get(d.resource);
  if (!r || r.act !== "equacions" || !d.tk || !(d.preguntes || []).length) return null;
  const u = new URL(r.url).searchParams;
  if (!u.get("nivell") || u.get("prova") || u.get("primera")) return null;
  for (const curtes of r.curtes ? [false, true] : [false]) {
    const eqs = refes(d.tk, r.url, curtes);
    if (coincideix(eqs, d.preguntes)) return eqs.slice(0, d.preguntes.length);
  }
  return null;
}

// ---------------------------------------------------------------------------------------- what can go wrong in each
/** The tag of a step («PAS_AILLAR»), as step-quiz.net sends it. */
const pasDe = (s) => MathEngine.etiquetesError(s, NaN)[0];
const valor = (ts, k) => ts.filter((t) => t.k === k).reduce((n, t) => n + (k === "x" ? t.c : t.v), 0);

/** A sign can only be lost where there is a minus: 3x = 12 has the step, not the slip. */
function hiHaMenys(s) {
  if (s.type === "solve") return valor(s.dispLeftBefore, "x") < 0 || valor(s.dispRightBefore, "n") < 0;
  return s.distOuter < 0 || s.distInner < 0;
}
const NOMES_AMB_MENYS = new Set(["DIVIDIR_SIGNE", "PARENTESI_SIGNE"]);

/** The slips known in the step of a denominator (math-engine `etiquetesError` names them by the value written). */
function erradesDenominador(s) {
  const d = s.denominador;
  const v = s.answer / d;
  return [v, v + d, v % d === 0 ? v / d : NaN, v < 0 ? -v * d : NaN].flatMap((x) =>
    MathEngine.etiquetesError(s, x).slice(1)
  );
}

/**
 * A slip step-quiz.net does not name, only its step: the coefficient passed to the other side as if it were a term, «5x = 20,
 * x = 15». It is seen in the value written.
 */
export const RESTA = "DIVIDIR_RESTA";
const restant = (s) => (s.type === "solve" ? valor(s.dispRightBefore, "n") - valor(s.dispLeftBefore, "x") : NaN);
/** Whether in a wrong answer the term that changes side is one with x: «6x + 4 = 2x + 28 → 8x + 4 = 28». */
export function passaX({ eq, bo }) {
  const q = equacioDe(eq);
  return !!q && MathEngine.determineSteps(q).some((s) => s.type === "group_x" && s.answer === bo);
}
/** Whether a sample of a wrong answer is that slip (RESTA). */
export function esResta({ eq, etiqueta, escrit }) {
  const q = etiqueta === "PAS_AILLAR" && equacioDe(eq);
  return !!q && MathEngine.determineSteps(q).some((s) => restant(s) === escrit);
}

/** What a step of an equation lets a student miss: its tag (PAS_…) and the slips with a name that can come in it. */
function erradesDe(s) {
  const tags = (s.errors || []).map((e) => e[2]).filter((tag) => tag && (!NOMES_AMB_MENYS.has(tag) || hiHaMenys(s)));
  if (s.type === "clear_den") tags.push(...erradesDenominador(s));
  if (s.type === "solve" && restant(s) !== s.answer) tags.push(RESTA);
  return [pasDe(s), ...tags];
}
/** The steps (PAS_…) and the slips with a name that solving an equation lets a student make. */
export const oportunitats = (q) => new Set(MathEngine.determineSteps(q).flatMap(erradesDe));
/** The first step of an equation where `tag`, a step or a slip, can come; or undefined. */
export const pasAmb = (q, tag) => MathEngine.determineSteps(q).find((s) => erradesDe(s).includes(tag));

// ------------------------------------------------------------------------------------------------ what was written
const TERME = /([+-]?)(?:\((-?)(\d*)x([+-]\d+)?\)\/(\d+)|(\d*)\(x([+-]\d+)\)|(\d*)x(?:\/(\d+))?|(\d+))/y;
const coef = (t) => (t ? Number(t) : 1);
/** One side of an equation written as text, as the generator's terms; null if it is anything else. */
function termes(text) {
  const ts = [];
  TERME.lastIndex = 0;
  while (TERME.lastIndex < text.length) {
    const m = TERME.exec(text);
    if (!m) return null;
    const s = m[1] === "-" ? -1 : 1;
    if (m[5]) ts.push({ k: "f", s, a: (m[2] ? -1 : 1) * coef(m[3]), b: Number(m[4] || 0), d: Number(m[5]) });
    else if (m[7]) ts.push({ k: "p", c: s * coef(m[6]), n: Number(m[7]) });
    else if (m[9]) ts.push({ k: "f", s, a: coef(m[8]), b: 0, d: Number(m[9]) });
    else if (m[10]) ts.push({ k: "n", v: s * Number(m[10]) });
    else ts.push({ k: "x", c: s * coef(m[8]) });
  }
  return ts.length ? ts : null;
}

/** The equation of a sample (its text, which a code can carry written by hand), as the generator keeps it; or null. */
export function equacioDe(text) {
  const parts = String(text).replace(/−/g, "-").replace(/\s/g, "").split("=");
  const [e, d] = parts.map(termes);
  if (parts.length !== 2 || !e || !d) return null;
  // the letter is always on the left in the generator: it swaps the two sides to show «12 = 3x»
  const swapInitial = !e.some((t) => t.k !== "n");
  const [dispLeft, dispRight] = swapInitial ? [d, e] : [e, d];
  const den = [...new Set([...dispLeft, ...dispRight].filter((t) => t.k === "f").map((t) => t.d))];
  if (den.length > 1 || dispRight.some((t) => t.k === "f")) return null;
  const q = den[0] || 1;
  const suma = (ts) =>
    ts.reduce(
      ([a, b], t) => {
        if (t.k === "x") return [a + q * t.c, b];
        if (t.k === "n") return [a, b + q * t.v];
        if (t.k === "p") return [a + q * t.c, b + q * t.c * t.n];
        return [a + t.s * t.a, b + t.s * t.b];
      },
      [0, 0]
    );
  const [leftA, leftB] = suma(dispLeft);
  const [rightC, rightD] = suma(dispRight);
  const xSol = (rightD - leftB) / (leftA - rightC);
  return Number.isInteger(xSol) ? { leftA, leftB, rightC, rightD, xSol, dispLeft, dispRight, swapInitial } : null;
}

/** A number as it is written here: «−6», «1,5». */
const nombre = (v) => String(v).replace("-", "−").replace(".", ",");

/** One side after a step with `v` instead of the right answer; null when the box was not on this side. */
function costatAmb(abans, despres, { k: mena, camp, bo }, v) {
  const i = despres.findIndex(
    (t, k) => t.k === mena && t[camp] === bo && JSON.stringify(t) !== JSON.stringify(abans[k])
  );
  return i < 0 ? null : despres.map((t, k) => (k === i ? { ...t, [camp]: v } : t));
}

/** The whole equation after step `s` with `v` in its box, as the page writes it: «8 − x + 4 = x − 2»; or null. */
function liniaAmb(s, v) {
  const text = (e, d) => [e, d].map((ts) => Renderer.textTerms(ts).replace(/(\d)\.(\d)/g, "$1,$2")).join(" = ");
  if (s.hintLeft) {
    const amb = (ts) => ts.map((t) => (t.k === "_in" ? MathEngine.nT(v) : t));
    return text(amb(s.hintLeft), amb(s.hintRight));
  }
  const casella = { bo: s.answer, ...(s.label === "Coeficient de x" ? { k: "x", camp: "c" } : { k: "n", camp: "v" }) };
  const e = costatAmb(s.dispLeftBefore, s.dispLeftAfter, casella, v);
  if (e) return text(e, s.dispRightAfter);
  const d = costatAmb(s.dispRightBefore, s.dispRightAfter, casella, v);
  return d && text(s.dispLeftAfter, d);
}

/**
 * A wrong answer as the student would have written it on paper: { de: "5x = 20", escrit: "x = 15", bo: "x = 4" }, the
 * equation they had, the one they wrote and the right one. With an equation that cannot be read, or a step that is not
 * found in it, the equation of the sample and only the numbers, with `sol: true`.
 */
export function queVaEscriure({ eq, etiqueta, escrit, bo }) {
  const q = equacioDe(eq);
  const passos = q ? MathEngine.determineSteps(q) : [];
  const k = passos.findIndex(
    (s) =>
      s.answer === bo &&
      [...MathEngine.etiquetesError(s, escrit), ...(s.errors || []).map((e) => e[2])].includes(etiqueta)
  );
  const linies = k >= 0 && [liniaAmb(passos[k], escrit), liniaAmb(passos[k], bo)];
  if (!linies || !linies[0] || !linies[1]) return { de: eq, escrit: nombre(escrit), bo: nombre(bo), sol: true };
  // the denominators go all at once: what the student had is the equation with them, whichever box went wrong
  const abans = passos[k].type === "clear_den" ? passos.findIndex((s) => s.type === "clear_den") : k;
  const { dispLeftBefore, dispRightBefore } = passos[abans];
  // (only the first line of the page shows the two sides the other way round: «24 = −6x»)
  const de = abans ? [dispLeftBefore, dispRightBefore].map(Renderer.textTerms).join(" = ") : textDe(q);
  return { de, escrit: linies[0], bo: linies[1] };
}
