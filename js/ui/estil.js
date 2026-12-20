/**
 * js/ui/estil.js — the student's «Estil»: the modern look (default) or the optional «MS-DOS 1988» one
 * (js/ui/dos.js draws it, css/dos.css dresses it, js/ui/dosPantalla.js is its shell).
 * Presentation only, in this browser only (localStorage "guia:estil"): never in the model nor in the continuation
 * code. index.html applies it before the first paint (html[data-estil="dos"]), as it does the colour.
 */
export const CLAU = "guia:estil";
export const ESTILS = ["modern", "dos"];
export const PER_DEFECTE = "modern";

/** The stored style if it is one of ESTILS, else the default; storage that throws or is missing is «modern». */
export function llegeixEstil(ls) {
  try {
    const e = ls.getItem(CLAU);
    return ESTILS.includes(e) ? e : PER_DEFECTE;
  } catch {
    return PER_DEFECTE;
  }
}

/** Applies a style to <html> and stores it. The default removes the key and the attribute. */
export function aplicaEstil(estil, arrel, ls) {
  if (!ESTILS.includes(estil)) estil = PER_DEFECTE;
  if (estil === "dos") arrel.setAttribute("data-estil", "dos");
  else arrel.removeAttribute("data-estil");
  try {
    if (estil === PER_DEFECTE) ls.removeItem(CLAU);
    else ls.setItem(CLAU, estil);
  } catch {
    /* no storage: the style lasts until the page closes */
  }
  return estil;
}
