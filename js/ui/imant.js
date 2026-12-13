/**
 * js/ui/imant.js — the answers' widths.
 *   grups(amples, llindar) → the width each answer takes (pure)
 *   imant(arrel)           → applies it to every list of answers in the turn
 *   vigila(arrel)          → and again whenever the window changes size
 */
// The answers' widths: each answer is as wide as its text; but answers of similar length
// «attract» each other and take the same width (the widest of them), so a list of similar answers lines up.
// Similar: within IMANT of the widest of the group (greedy, from the widest down). Measured, so redone on resize.
const IMANT = 0.78;
export function grups(amples, llindar = IMANT) {
  const ordre = amples.map((w, i) => [w, i]).sort((a, b) => b[0] - a[0]);
  const res = new Array(amples.length);
  let cap = null;
  for (const [w, i] of ordre) {
    if (!cap || w < cap * llindar) cap = w;
    res[i] = cap;
  }
  return res;
}
export function imant(arrel) {
  for (const llista of arrel.querySelectorAll(".opcions")) {
    const botons = [...llista.children].filter((b) => b.classList.contains("opcio"));
    if (botons.length < 2) continue;
    for (const b of botons) b.style.width = "";
    const amples = botons.map((b) => b.getBoundingClientRect().width);
    grups(amples).forEach((w, k) => {
      if (w > amples[k] + 0.5) botons[k].style.width = Math.ceil(w) + "px";
    });
  }
}
/** Redone when the window changes size (the widths are measured). */
export function vigila(arrel) {
  let reimant = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(reimant);
    reimant = requestAnimationFrame(() => imant(arrel));
  });
}
