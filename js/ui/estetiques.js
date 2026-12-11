/**
 * js/ui/estetiques.js — the six looks of «La meva evolució» (the achievements), chosen by the student next to «Color»
 * (David, 2026-12-11; design artifact https://claude.ai/artifact/1qj5ENNe4b3t5co4np7Aa7, all six kept).
 * Only the look changes: the facts and the words are the same in all six. Original looks: no real character,
 * logo or brand typeface. The choice lives in this browser only (localStorage "guia:estetica").
 *
 * Each look: [id, css class, icons by kind (forca, victoria, superacio, esforc, objectiu)]. Its name and subtitle are
 * T["est_" + id] and T["sub_" + id] (templates.ca.js). Sports icons are only for sports (David).
 */
export const CLAU = "guia:estetica";
export const ESTETIQUES = [
  ["escenari", "kp", ["★", "✓", "↺", "◷", "♪"]],
  ["cinema", "ci", ["I", "II", "III", "IV", "V"]],
  ["magia", "ma", ["✦", "✓", "↺", "◷", "✦"]],
  ["esports", "es", ["💪", "🏆", "↺", "⏱️", "📅"]],
  ["manga", "mg", ["★", "✓", "↺", "◷", "…"]],
  ["videojocs", "vj", ["★", "✓", "↺", "◷", "?"]],
];
export const PER_DEFECTE = "escenari";

export function llegeixEstetica(ls) {
  let id = null;
  try {
    id = ls.getItem(CLAU);
  } catch (e) {
    return PER_DEFECTE;
  }
  return ESTETIQUES.some(([e]) => e === id) ? id : PER_DEFECTE;
}

export function desaEstetica(id, ls) {
  if (!ESTETIQUES.some(([e]) => e === id)) id = PER_DEFECTE;
  try {
    ls.setItem(CLAU, id);
  } catch (e) {
    /* no storage: the look lasts until the page closes */
  }
  return id;
}
