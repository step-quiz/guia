/**
 * js/ui/dosPantalla.js — the shell of the «MS-DOS 1988» look (docs/estil-dos.md): everything about it that touches the
 * page. js/ui/dos.js (pure) draws the rows; this module measures the window, builds the menu bar, the day's line and
 * the status bar around #torn, keeps the drop-down and the golden dialogs, draws the block cursor, and shows
 * «Obrint l'activitat…» before an activity opens. js/app.js calls it from a few commented places.
 *
 * Only while html[data-estil="dos"]; `atura()` removes everything it made, so the modern look is as it was.
 */
import { barraHTML, dosHTML, liniaHTML, mesuraGrid, obrintHTML, peuHTML, premiHTML } from "./dos.js?v=145";

const arrel = document.documentElement;
let ganxos = { potCanviar: () => false, redibuixa: () => {}, vista: () => null };
let grid = null; // { s, cols, rows }
let barra = null;
let linia = null;
let peu = null;
let cursor = null;
let obert = null; // the open drop-down group of the menu bar (0, 1, 2) or null
let resposta = ""; // the student's last answer, for the status bar
let premiDe = null; // the menu item that opened the golden dialog
let engegat = false;
let temporitzador = 0;

export const actiu = () => arrel.getAttribute("data-estil") === "dos";
const mou = () => !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/** js/app.js gives the shell what it cannot know: if «Canviar de tema» is offered, and how to redraw the view. */
export const connecta = (g) => (ganxos = { ...ganxos, ...g });

function mesura() {
  const g = mesuraGrid(window.innerWidth, window.innerHeight);
  arrel.style.setProperty("--dos-s", String(g.s));
  arrel.style.setProperty("--dos-cols", String(g.cols));
  return g;
}

function pintaBarra() {
  if (barra) barra.innerHTML = barraHTML({ cols: grid.cols, obert, potCanviar: ganxos.potCanviar(), estil: "dos" });
}
function pintaPeu() {
  if (peu) peu.innerHTML = peuHTML({ cols: grid.cols, resposta });
}

/** The day's line (row 1): what js/ui/progres.js has just put in the modern one (#tema-ara, #progres). */
export function linies() {
  if (!linia) return;
  const p = document.getElementById("progres");
  const t = document.getElementById("tema-ara");
  const mostraTema = t && !t.hidden;
  const dades = {
    cols: grid.cols,
    tema: mostraTema ? t.children[0].textContent : "",
    num: mostraTema ? t.children[1].textContent : "",
  };
  if (p && !p.hidden) {
    dades.n = Number(p.getAttribute("aria-valuenow")) || 0;
    dades.de = Number(p.getAttribute("aria-valuemax")) || 0;
  }
  linia.innerHTML = liniaHTML(dades);
}

/** The window region of a view (what #torn holds); the status bar learns the student's last answer. */
export function html(v) {
  resposta = (v.anterior && v.anterior.resposta) || "";
  pintaPeu();
  return dosHTML(v, { cols: grid.cols, rows: grid.rows });
}

/** The answer chosen (js/app.js `clic`): its words, and Maryam's last bubble, for «Tu: …» and the modern look's history. */
export const anterior = (el) => ({
  text: escapa(el.dataset.ult || ""),
  resposta: el.dataset.text || el.textContent.trim(),
});
const escapa = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** A button's label after a change (the copied code): keeps the `< … >` look. */
export const etiquetaBoto = (t) => `< ${t} >`;

// ---- The menu bar ----
export function alternaMenu(i) {
  obert = obert === i ? null : i;
  pintaBarra();
  const b = barra.querySelector(`[data-acc="dosMenu"][data-i="${i}"]`);
  if (b) b.focus();
}
export function tancaMenu({ focus = true } = {}) {
  if (obert === null) return;
  const k = obert;
  obert = null;
  pintaBarra();
  if (focus) {
    const b = barra.querySelector(`[data-acc="dosMenu"][data-i="${k}"]`);
    if (b) b.focus();
  }
}

// ---- The golden dialogs («力 Què vol dir?», «Maryam Mirzakhani»): a window drawn with characters in a <dialog> ----
export function premi(i) {
  let d = document.getElementById("dos-premi");
  if (!d) {
    d = document.createElement("dialog");
    d.id = "dos-premi";
    d.setAttribute("aria-labelledby", "dos-titol-premi");
    document.body.appendChild(d);
    d.addEventListener("click", (e) => {
      if (e.target === d) tancaPremi();
    });
    d.addEventListener("close", () => {
      const k = premiDe;
      premiDe = null;
      const b = (k !== null && barra && barra.querySelector(`[data-acc="dosMenu"][data-i="2"]`)) || null;
      if (b) b.focus();
    });
  }
  premiDe = i;
  d.innerHTML = premiHTML(i, grid.cols);
  tancaMenu({ focus: false });
  if (!d.open) {
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
  }
  const t = d.querySelector('[data-acc="tancaPremi"]');
  if (t) t.focus();
}
export function tancaPremi() {
  const d = document.getElementById("dos-premi");
  if (!d || !d.open) return;
  if (typeof d.close === "function") d.close();
  else d.removeAttribute("open");
}
export const premiObert = () => {
  const d = document.getElementById("dos-premi");
  return !!(d && d.open);
};

// ---- «Obrint l'activitat…» (no wait with reduced motion, David's decision); one at a time ----
let obrintT = null;
let obrintFi = null;
export function obrint(fi) {
  if (obrintT) return;
  if (!mou()) return void fi();
  const el = document.createElement("div");
  el.id = "dos-obrint";
  document.body.appendChild(el);
  let k = 0;
  el.innerHTML = obrintHTML(grid.cols, k);
  obrintFi = fi;
  obrintT = setInterval(() => {
    k++;
    el.innerHTML = obrintHTML(grid.cols, Math.min(k, 10));
    if (k >= 10) acabaObrint();
  }, 55);
}
/** Ends «Obrint» now (its time is up, or the look is switched off): the activity the student asked for opens. */
function acabaObrint() {
  if (!obrintT) return;
  clearInterval(obrintT);
  const fi = obrintFi;
  obrintT = obrintFi = null;
  const el = document.getElementById("dos-obrint");
  if (el) el.remove();
  fi();
}

// ---- The block cursor, snapped to the cell under the mouse ----
function mouCursor(e) {
  if (!cursor) return;
  if (e.pointerType && e.pointerType !== "mouse") return void (cursor.hidden = true);
  if (e.target.closest && e.target.closest(".capa")) return void (cursor.hidden = true);
  const torn = document.getElementById("torn");
  const r = torn.getBoundingClientRect();
  const cw = r.width / grid.cols;
  const ch = 16 * grid.s;
  const c = Math.floor((e.clientX - r.left) / cw);
  const f = Math.floor((e.clientY + window.scrollY) / ch);
  if (c < 0 || c >= grid.cols) return void (cursor.hidden = true);
  if (cursor.hidden) cursor.hidden = false;
  if (cursor.dataset.c !== `${c},${f}`) {
    cursor.dataset.c = `${c},${f}`;
    cursor.style.left = `${r.left + window.scrollX + c * cw}px`;
    cursor.style.top = `${f * ch}px`;
  }
}

// ---- Hover, focus and click across the rows of one wrapped answer (data-g) ----
const mateixos = (g) => document.querySelectorAll(`.dos-k[data-g="${window.CSS.escape(g)}"]`);
function marca(e, on) {
  const k = e.target.closest && e.target.closest(".dos-k[data-g]");
  if (!k || (on && e.type === "focusin" && !k.matches(":focus-visible"))) return;
  for (const x of mateixos(k.dataset.g)) x.classList.toggle("dos-sel", on);
}
const marcaSi = (e) => marca(e, true);
const marcaNo = (e) => marca(e, false);
function clicContinuacio(e) {
  const c = e.target.closest && e.target.closest(".dos-c");
  if (!c) return;
  const real = document.querySelector(`.dos-k[data-g="${window.CSS.escape(c.dataset.g)}"]:not(.dos-c)`);
  if (real) real.click();
}
// a click outside the bar closes the drop-down; one on an item closes it after the action has run
function clicMenu(e) {
  if (obert === null) return;
  if (e.target.closest && e.target.closest(".dos-baixa [data-acc]"))
    return void setTimeout(() => tancaMenu({ focus: false }), 0);
  if (!(e.target.closest && e.target.closest("#dos-barra"))) tancaMenu({ focus: false });
}
function tecla(e) {
  if (e.key === "Escape" && obert !== null && !premiObert()) tancaMenu();
}
function alRedimensionar() {
  clearTimeout(temporitzador);
  temporitzador = setTimeout(() => {
    if (!actiu() || !engegat) return;
    const g = mesura();
    if (g.cols === grid.cols && g.s === grid.s) return void (grid = g);
    grid = g;
    pintaBarra();
    pintaPeu();
    linies();
    ganxos.redibuixa(); // only the layout again: the same view, no step of the conversation
  }, 150);
}
const ocultaCursor = () => cursor && (cursor.hidden = true);

/** Turns the look on: builds the bar, the day's line, the status bar and the cursor around #torn. */
export function engega() {
  if (engegat) return;
  engegat = true;
  grid = mesura();
  const torn = document.getElementById("torn");
  barra = document.createElement("div");
  barra.id = "dos-barra";
  linia = document.createElement("div");
  linia.id = "dos-linia";
  peu = document.createElement("div");
  peu.id = "dos-peu";
  cursor = document.createElement("div");
  cursor.id = "dos-cursor";
  cursor.hidden = true;
  cursor.setAttribute("aria-hidden", "true");
  document.body.insertBefore(barra, document.body.firstChild);
  torn.before(linia);
  torn.after(peu);
  document.body.appendChild(cursor);
  pintaBarra();
  pintaPeu();
  linies();
  document.addEventListener("pointermove", mouCursor, { passive: true });
  document.documentElement.addEventListener("pointerleave", ocultaCursor);
  document.addEventListener("pointerover", marcaSi);
  document.addEventListener("pointerout", marcaNo);
  document.addEventListener("focusin", marcaSi);
  document.addEventListener("focusout", marcaNo);
  document.addEventListener("click", clicContinuacio);
  document.addEventListener("click", clicMenu, true);
  document.addEventListener("keydown", tecla);
  window.addEventListener("resize", alRedimensionar);
}

/** Turns it off: everything this module made goes; the modern look is as before. */
export function atura() {
  if (!engegat) return;
  engegat = false;
  tancaPremi();
  for (const e of [
    barra,
    linia,
    peu,
    cursor,
    document.getElementById("dos-premi"),
    document.getElementById("dos-obrint"),
  ])
    e && e.remove();
  barra = linia = peu = cursor = null;
  obert = null;
  document.removeEventListener("pointermove", mouCursor);
  document.documentElement.removeEventListener("pointerleave", ocultaCursor);
  document.removeEventListener("pointerover", marcaSi);
  document.removeEventListener("pointerout", marcaNo);
  document.removeEventListener("focusin", marcaSi);
  document.removeEventListener("focusout", marcaNo);
  document.removeEventListener("click", clicContinuacio);
  document.removeEventListener("click", clicMenu, true);
  document.removeEventListener("keydown", tecla);
  window.removeEventListener("resize", alRedimensionar);
  arrel.style.removeProperty("--dos-s");
  arrel.style.removeProperty("--dos-cols");
  acabaObrint();
}

/** The «Aparença» group of the menu bar, focused: where the student lands after choosing the style there. */
export const focusEstil = () => {
  const b = barra && barra.querySelector('[data-acc="dosMenu"][data-i="1"]');
  if (b) b.focus();
};
