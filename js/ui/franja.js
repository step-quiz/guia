/** Draws the effort strip (js/engine/franja.js); its motif per avatar is in css/guia.css. The screen reader hears the
 * percentage (David's decision). */
import { T } from "../voice/templates.ca.js?v=160";
import { posaVars } from "../voice/narrator.js?v=160";

export function pintaFranja(fraccio) {
  let el = document.getElementById("franja");
  if (!el) {
    el = document.createElement("div");
    el.id = "franja";
    el.className = "franja";
    el.setAttribute("role", "img");
    el.append(document.createElement("div"));
    document.body.append(el);
  }
  el.hidden = !fraccio;
  el.setAttribute("aria-label", posaVars(T.franjaNom, { pct: Math.round(Math.min(Math.max(fraccio, 0), 1) * 100) }));
  el.style.setProperty("--ple", `${Math.round(fraccio * 1000) / 10}%`);
}
