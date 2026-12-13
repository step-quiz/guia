/**
 * js/ui/menu.js — the footer menu: «Color», «Estil», «Paraules».
 * `connecta(vocab)` gives it how to read the student's current words (the model stays in js/app.js).
 */
import { T } from "../voice/templates.ca.js?v=48";
import { COLORS, llegeixColor, aplicaColor } from "./colors.js?v=48";
import { ESTETIQUES, llegeixEstetica } from "./estetiques.js?v=48";

let vocab = () => null;
export const connecta = (f) => {
  vocab = f;
};

export const VOCABS = ["serie", "simple"];
export function pintaParaules() {
  const caixa = document.getElementById("paraules");
  caixa.setAttribute("aria-label", T.triaParaules);
  caixa.innerHTML = VOCABS.map(
    (v, i) =>
      `<button type="button" class="estil paraula" data-acc="paraula" data-i="${i}" aria-pressed="${vocab() === v}">${T["paraules_" + v]}</button>`
  ).join("");
}

export function pintaEstils() {
  const caixa = document.getElementById("estils");
  const actual = llegeixEstetica(LS);
  caixa.setAttribute("aria-label", T.triaEstil);
  caixa.innerHTML = ESTETIQUES.map(
    ([id, cls, icones], i) =>
      `<button type="button" class="estil" data-acc="estil" data-i="${i}" aria-pressed="${id === actual}">` +
      `<span class="mini ${cls}" aria-hidden="true">${icones[0]}</span>${T["est_" + id]}</button>`
  ).join("");
}

// ---- The student's colour (TODO B; js/ui/colors.js) ----
export const LS = (() => {
  try {
    return window.localStorage;
  } catch {
    return null; // storage forbidden: the colour lasts until the page closes
  }
})();
export function pintaColors() {
  const caixa = document.getElementById("colors");
  const actual = llegeixColor(LS);
  caixa.setAttribute("aria-label", T.triaColor);
  caixa.innerHTML = COLORS.map(
    ([id, hex], i) =>
      `<button type="button" class="mostra" data-acc="color" data-i="${i}" style="--c:${hex}" ` +
      `aria-label="${T["color_" + id]}" aria-pressed="${hex === actual}"></button>`
  ).join("");
}

// ---- The footer menu: ☰ unfolds the two groups and folds everything again; «Color» and
// «Estil» each open their choices below, one at a time (a second click on the same one folds it). Escape folds all.
export function desplega(quin) {
  for (const k of ["colors", "estils", "paraules"]) {
    const caixa = document.getElementById(k);
    const boto = document.querySelector(`.peu [data-acc=${k}]`);
    const obre = k === quin && caixa.hidden;
    if (obre) ({ colors: pintaColors, estils: pintaEstils, paraules: pintaParaules })[k]();
    caixa.hidden = !obre;
    boto.setAttribute("aria-expanded", String(obre));
  }
}
export function obreMenu() {
  document.getElementById("menu").hidden = false;
  document.querySelector(".peu").classList.add("obert");
  document.querySelector(".peu [data-acc=menu]").setAttribute("aria-expanded", "true");
}
export function plegaMenu({ focus = true } = {}) {
  const menu = document.getElementById("menu");
  if (menu.hidden) return;
  desplega(null);
  menu.hidden = true;
  document.querySelector(".peu").classList.remove("obert");
  const boto = document.querySelector(".peu [data-acc=menu]");
  boto.setAttribute("aria-expanded", "false");
  if (focus && menu.contains(document.activeElement)) boto.focus();
}

/** A colour chosen: applied, remembered, and the swatches redrawn with the focus kept. */
export function triaColor(i) {
  aplicaColor(COLORS[i][1], document.documentElement, LS);
  pintaColors();
  const b = document.querySelector(`#colors [data-i="${i}"]`);
  if (b) b.focus();
}
