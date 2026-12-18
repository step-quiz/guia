/**
 * js/ui/menu.js — the menu: «Color», «Avatar», the «Sèries» switch (☰ in the header).
 * `connecta(vocab)` gives it how to read the student's current words (the model stays in js/app.js).
 */
import { T } from "../voice/templates.ca.js?v=86";
import { COLORS, MODES, llegeixColor, aplicaColor, llegeixMode, aplicaMode } from "./colors.js?v=86";
import { ESTETIQUES, llegeixEstetica } from "./estetiques.js?v=86";
import { posaVars } from "../voice/narrator.js?v=86";
import { DURADES } from "../engine/temporada.js?v=86";

let vocab = () => null;
let temporada = () => null;
let titolTema = () => null;
let potCanviar = () => false;
export const connecta = (f, g, h, k) => {
  vocab = f;
  if (g) temporada = g;
  if (h) titolTema = h;
  if (k) potCanviar = k;
};

/** «Canviar de tema» (E1): there only while another topic could be chosen (conversation.altreTema). */
export function pintaTema() {
  const b = document.querySelector("[data-acc=canviaTema]");
  if (b) b.hidden = !potCanviar();
}

/**
 * «Sessions de la temporada» (David's decision): the season's length, 6 by default; one of temporada.js DURADES (the only
 * list: its buttons are drawn from it), never fewer than the chapters already done. Before chapter 0's test there is
 * nothing to choose.
 */
export function pintaSessions() {
  const t = temporada();
  // its name follows «Sèries» and the season's topic (David's decision): «Nombre d'episodis de la temporada
  // «Equacions»» / «Nombre de sessions per millorar «Equacions»»; with no topic yet, without it
  const nom = document.getElementById("g-sessions");
  const tema = titolTema();
  const k = (vocab() === "simple" ? "sessionsSimple" : "sessionsSerie") + (tema ? "" : "Sense");
  if (nom) nom.textContent = posaVars(T[k], { tema });
  const fila = document.querySelector(".tria-sessions");
  if (fila && fila.children.length !== DURADES.length)
    fila.innerHTML = DURADES.map(
      (n, i) =>
        `<button type="button" class="enllac" data-acc="sessions" data-i="${i}" aria-pressed="false">${n}</button>`
    ).join("");
  for (const b of document.querySelectorAll("[data-acc=sessions]")) {
    const n = DURADES[Number(b.dataset.i)];
    b.setAttribute("aria-pressed", String(!!(t && t.capitols === n)));
    b.disabled = !t || !t.capitols || n < t.fets.length;
  }
}

export const VOCABS = ["serie", "simple"];
/** «Sèries»: a switch, on for the series' words (temporada, capítol), off for the plain ones. */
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

// ---- Light, dark or the system's (js/ui/colors.js, review UX/UI v81, E6): «Mode» Auto · Clar · Fosc ----
const ICONES_MODE = {
  auto: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
  clar: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  fosc: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg>',
};
export function pintaMode() {
  const fila = document.getElementById("mode");
  if (!fila) return;
  const actual = llegeixMode(LS);
  // the usual icons (David's decision): half a circle (the system's), a sun, a moon; the words stay for screen readers
  fila.innerHTML =
    `<span class="tria-sessions">` +
    MODES.map(
      (m, i) =>
        `<button type="button" class="enllac icona-mode" data-acc="mode" data-i="${i}" aria-pressed="${m === actual}" ` +
        `aria-label="${T.modeNom}: ${T["mode_" + m]}" title="${T["mode_" + m]}">${ICONES_MODE[m] || T["mode_" + m]}</button>`
    ).join("") +
    "</span>";
  fila.setAttribute("aria-label", T.modeNom);
}
export function triaMode(i) {
  aplicaMode(MODES[i], document.documentElement, LS);
  pintaMode();
  const b = document.querySelector(`#mode [data-i="${i}"]`);
  if (b) b.focus();
}

// ---- The student's colour (js/ui/colors.js) ----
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

// ---- The menu: ☰ (in the header) unfolds the two groups and folds everything again; «Color» and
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
  pintaTema();
  pintaSeries();
  pintaSessions();
  pintaMode();
  document.getElementById("menu").hidden = false;
  document.querySelector(".peu").classList.add("obert");
  document.querySelector("[data-acc=menu]").setAttribute("aria-expanded", "true");
}
/** The two golden buttons: each shows its line below them; the same one again hides it. */
export function triaPremi(i) {
  const text = document.getElementById("premi-text");
  const botons = [...document.querySelectorAll("[data-acc=premi]")];
  const obre = botons[i] && botons[i].getAttribute("aria-expanded") !== "true";
  botons.forEach((b, k) => b.setAttribute("aria-expanded", String(obre && k === i)));
  text.textContent = obre ? (i === 0 ? T.premiKanjiText : T.premiMaryamText) : "";
  text.hidden = !obre;
}
export function plegaMenu({ focus = true } = {}) {
  const menu = document.getElementById("menu");
  if (menu.hidden) return;
  desplega(null);
  menu.hidden = true;
  const premi = document.getElementById("premi-text");
  if (premi && !premi.hidden) triaPremi(-1);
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
