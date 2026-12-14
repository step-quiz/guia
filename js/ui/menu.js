/**
 * js/ui/menu.js — the menu: «Color», «Avatar», the «Sèries» switch (☰ in the header since page version 50).
 * `connecta(vocab)` gives it how to read the student's current words (the model stays in js/app.js).
 */
import { T } from "../voice/templates.ca.js?v=56";
import { COLORS, llegeixColor, aplicaColor } from "./colors.js?v=56";
import { ESTETIQUES, llegeixEstetica } from "./estetiques.js?v=56";
import { posaVars } from "../voice/narrator.js?v=56";

let vocab = () => null;
let temporada = () => null;
let titolTema = () => null;
export const connecta = (f, g, h) => {
  vocab = f;
  if (g) temporada = g;
  if (h) titolTema = h;
};

/**
 * «Sessions de la temporada» (page version 52, David's S1): the season's length, 6 by default; 6, 9 or 12, never
 * fewer than the chapters already done. Before chapter 0's test there is nothing to choose.
 */
export const SESSIONS = [6, 9, 12];
export function pintaSessions() {
  const t = temporada();
  // its name follows «Sèries» and the season's topic (page version 53, David): «Nombre d'episodis de la temporada
  // «Equacions»» / «Nombre de sessions per millorar «Equacions»»; with no topic yet, without it
  const nom = document.getElementById("g-sessions");
  const tema = titolTema();
  const k = (vocab() === "simple" ? "sessionsSimple" : "sessionsSerie") + (tema ? "" : "Sense");
  if (nom) nom.textContent = posaVars(T[k], { tema });
  for (const b of document.querySelectorAll("[data-acc=sessions]")) {
    const n = SESSIONS[Number(b.dataset.i)];
    b.setAttribute("aria-pressed", String(!!(t && t.capitols === n)));
    b.disabled = !t || !t.capitols || n < t.fets.length;
  }
}

export const VOCABS = ["serie", "simple"];
/** «Sèries» (page version 50): a switch, on for the series' words (temporada, capítol), off for the plain ones. */
export function pintaSeries() {
  const b = document.querySelector("[data-acc=series]");
  if (b) b.setAttribute("aria-checked", String(vocab() !== "simple"));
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

// ---- The menu: ☰ (in the header since page version 50) unfolds the two groups and folds everything again; «Color» and
// «Estil» each open their choices below, one at a time (a second click on the same one folds it). Escape folds all.
export function desplega(quin) {
  for (const k of ["colors", "estils"]) {
    const caixa = document.getElementById(k);
    const boto = document.querySelector(`.peu [data-acc=${k}]`);
    const obre = k === quin && caixa.hidden;
    if (obre) ({ colors: pintaColors, estils: pintaEstils })[k]();
    caixa.hidden = !obre;
    boto.setAttribute("aria-expanded", String(obre));
  }
}
export function obreMenu() {
  pintaSeries();
  pintaSessions();
  document.getElementById("menu").hidden = false;
  document.querySelector(".peu").classList.add("obert");
  document.querySelector("[data-acc=menu]").setAttribute("aria-expanded", "true");
}
export function plegaMenu({ focus = true } = {}) {
  const menu = document.getElementById("menu");
  if (menu.hidden) return;
  desplega(null);
  menu.hidden = true;
  document.querySelector(".peu").classList.remove("obert");
  const boto = document.querySelector("[data-acc=menu]");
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
