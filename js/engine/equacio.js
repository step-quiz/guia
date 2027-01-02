/**
 * js/engine/equacio.js — an equation read from its text, as a wrong answer's sample carries it (`mostres`, js/io/retorn.js),
 * and the two slips that only the value written tells. Pure, and light: Maryam's page loads it, not operacions' engine.
 */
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

/** «Resta per dividir»: 5x = 20 → x = 15. The only slip that operacions sends with no name of its own. */
export const RESTA = "DIVIDIR_RESTA";
/** Whether a sample of a wrong answer is that slip: at 5x = 20, 20 − 5. */
export function esResta({ eq, etiqueta, escrit }) {
  const q = etiqueta === "PAS_AILLAR" && equacioDe(eq);
  return !!q && escrit === q.rightD - q.leftB - (q.leftA - q.rightC);
}
/** Whether in a wrong answer the term that changes side is one with x: «6x + 4 = 2x + 28 → 8x + 4 = 28». */
export function passaX({ eq, bo }) {
  const q = equacioDe(eq);
  return !!q && q.rightC !== 0 && bo === q.leftA - q.rightC;
}
