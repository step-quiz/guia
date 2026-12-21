/** Draws the effort strip (js/engine/franja.js); its motif per avatar is in css/guia.css. */
import { T } from "../voice/templates.ca.js?v=139";

export function pintaFranja(fraccio) {
  let el = document.getElementById("franja");
  if (!el) {
    el = document.createElement("div");
    el.id = "franja";
    el.className = "franja";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", T.franjaNom);
    el.append(document.createElement("div"));
    document.body.append(el);
  }
  el.hidden = !fraccio;
  el.style.setProperty("--ple", `${Math.round(fraccio * 1000) / 10}%`);
}
