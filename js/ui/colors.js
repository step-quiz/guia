/**
 * js/ui/colors.js — the student's colour: the accent of the whole page (--v in css/guia.css).
 * Violet by default; 16 in all, each with white text at ≥ 4.5:1 on it (checked by tests/ui.js),
 * because the accent is only ever a filled shape with white on it. No blue: it is the sibling sites' colour.
 * The choice lives in this browser only (localStorage "guia:color", the hex value): not in the student's code.
 * index.html applies it before the first paint (a short inline script) so the page never flashes violet.
 */
export const CLAU = "guia:color";

/**
 * Light or dark (review UX/UI v81, E6): «Auto» follows the system (the school's Chromebooks are managed, usually light,
 * and the student cannot change them), «Clar» and «Fosc» set html[data-theme] (css/guia.css has both). localStorage
 * "guia:mode"; index.html applies it before the first paint, as the colour.
 */
export const CLAU_MODE = "guia:mode";
export const MODES = ["auto", "clar", "fosc"];
export function llegeixMode(ls) {
  try {
    const m = ls.getItem(CLAU_MODE);
    return MODES.includes(m) ? m : "auto";
  } catch {
    return "auto";
  }
}
export function aplicaMode(mode, arrel, ls) {
  if (!MODES.includes(mode)) mode = "auto";
  if (mode === "auto") arrel.removeAttribute("data-theme");
  else arrel.setAttribute("data-theme", mode === "fosc" ? "dark" : "light");
  try {
    if (mode === "auto") ls.removeItem(CLAU_MODE);
    else ls.setItem(CLAU_MODE, mode);
  } catch {
    /* no storage: the mode lasts until the page closes */
  }
  return mode;
}

// [id, hex]: the name the student hears is T["color_" + id] (js/voice/templates.ca.js).
export const COLORS = [
  ["violeta", "#6D28D9"],
  ["lila", "#7E22CE"],
  ["fucsia", "#A21CAF"],
  ["rosa", "#BE185D"],
  ["vermell", "#B91C1C"],
  ["granat", "#9F1239"],
  ["taronja", "#C2410C"],
  ["marro", "#92400E"],
  ["mostassa", "#A16207"],
  ["oliva", "#4D7C0F"],
  ["verd", "#15803D"],
  ["maragda", "#047857"],
  ["turquesa", "#0F766E"],
  ["cian", "#0E7490"],
  ["indi", "#4338CA"],
  ["pissarra", "#334155"],
];
export const PER_DEFECTE = "#6D28D9";

/** The stored colour if it is one of the 16, else the default. */
export function llegeixColor(ls) {
  let c = null;
  try {
    c = ls.getItem(CLAU);
  } catch {
    return PER_DEFECTE;
  }
  return COLORS.some(([, hex]) => hex === c) ? c : PER_DEFECTE;
}

/** Applies and stores a colour. The default removes the override, so the dark mode keeps its own violet. */
export function aplicaColor(hex, arrel, ls) {
  if (!COLORS.some(([, h]) => h === hex)) hex = PER_DEFECTE;
  if (hex === PER_DEFECTE) arrel.style.removeProperty("--v");
  else arrel.style.setProperty("--v", hex);
  try {
    if (hex === PER_DEFECTE) ls.removeItem(CLAU);
    else ls.setItem(CLAU, hex);
  } catch {
    /* no storage: the colour lasts until the page closes */
  }
  return hex;
}
