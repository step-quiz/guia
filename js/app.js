/**
 * js/app.js — wires the layers together (ARCHITECTURE.md §2: ui → voice → engine ← io). The only module with side
 * effects besides js/io/: it loads the content, keeps the model, saves it after every step and draws the screen.
 *
 * What the student sees:
 *   · first visit: the dialog from its first turn (with «Ja he parlat amb la Maryam en un altre ordinador»);
 *   · a conversation left halfway (even on another day): the same turn again; an opened activity: «Com t'ha anat?»;
 *   · today's conversation finished: its end and the continuation code;
 *   · a finished conversation from another day, or a code just typed: «Hola de nou!» and the plan.
 * An activity comes back by itself: «Torna a la Maryam» turns the activity's tab into Maryam, with the result in
 * the address (#r1…, js/io/retorn.js, ARCHITECTURE.md §7); it counts only for the activity Maryam opened with that
 * token, once. If the student comes back without the button, they say how it went («Com t'ha anat?»): the
 * conversation follows that, and the engine keeps it as a hypothesis, not as evidence (font: "alumne").
 * Two tabs: the last one opened or used is Maryam; the others say «Continuem a l'altra pestanya» and stop writing.
 * The conversation keeps its own clock (visible time and pauses, js/io/rellotge.js) in model.avui.rellotge.
 * #prova (or ?prova=1) adds, below, the violet box of the mock to choose what the activity returned.
 */
import { nouModel, queFerAmbCodi } from "./engine/model.js?v=45";
import * as C from "./engine/conversation.js?v=45";
import { creaStore } from "./io/store.js?v=45";
import { codificaRic, descodificaRic, esRic } from "./io/codiric.js?v=45";
import { adreca, token } from "./io/launch.js?v=45";
import { OFERTES_MAX, accepta, index, llegeix, tradueix } from "./io/retorn.js?v=45";
import { creaRellotge, suma } from "./io/rellotge.js?v=45";
import { vistaHTML } from "./ui/screen.js?v=45";
import { COLORS, aplicaColor, llegeixColor } from "./ui/colors.js?v=45";
import { ESTETIQUES, desaEstetica, llegeixEstetica } from "./ui/estetiques.js?v=45";
import { exits } from "./engine/exits.js?v=45";
import { capitolDe, minutsSessio, MINUTS_CAPITOL } from "./engine/temporada.js?v=45";
import { festa } from "./ui/festa.js?v=45";
import { T } from "./voice/templates.ca.js?v=45";
import { omple } from "./voice/narrator.js?v=45";
import { BETA, VERSIO } from "./versio.js?v=45";

const arrel = document.getElementById("torn");
const avis = document.getElementById("avis");
const PROVA = location.hash === "#prova" || new URLSearchParams(location.search).get("prova") === "1";

/** The day of a moment (ms; now by default), in the student's own time zone. */
function diaDe(ms = Date.now()) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** Today, in the student's own time zone. */
const avui = () => diaDe();
// R and the conversation's pause scale: a session that ends with a season under way may be a chapter (its active minutes)
const ctx = () => ({ day: avui(), ara: Date.now(), temes, R, pausaConversa });

/** How the student says an activity went, until the siblings send the result back (score as a fraction). */
const ANAT = [
  { text: T.anatTotes, res: { score: 1, font: "alumne" } },
  { text: T.anatMajoria, res: { score: 0.8, font: "alumne" } },
  { text: T.anatPoques, res: { score: 0.4, font: "alumne" } },
  { text: T.anatNoPogut, decline: true },
];
/** What a result's condition needs, to simulate it in the test box (as tests/engine.js does). */
// The level test (chapter 0): two questions per level, well done up to the level, then a level not passed.
const provaFins = (k) => Array.from({ length: 2 * Math.min(k + 1, 5) }, (_, i) => ({ bona: i < 2 * k, codis: [], nivell: Math.floor(i / 2) + 1 }));
const simula = (w) =>
  "answer" in w ? { answer: w.answer }
  : "font" in w ? { score: 0.5, font: w.font }
  : "nivell" in w ? { preguntes: provaFins(w.nivell.min) }
  : "score" in w ? { score: w.score.min }
  : { codes: { [w.code]: 2 } };

let cal = null; // content/calendari.json (js/engine/exits.js)
let errs = {}; // content/errors.json «errors» (names for «Superació»)
let pausaConversa = 3;
let temes = new Map(); // content/temes.json: id → topic, for the season's effects (js/engine/temporada.js)
let D, R, idx, store;
let DS = {}; // the dialogs by id: primer-dia (first day, chapter 0) and capitol (the chapters, page version 32)

/** D is the dialog of the conversation on screen (model.convo.dialog). */
function sinc() {
  if (model && model.convo && DS[model.convo.dialog]) D = DS[model.convo.dialog];
}
/** A new session: the dialog that fits it (C.triaDialeg), then its start. */
const nova = (m) => {
  D = C.triaDialeg(DS, m, avui());
  return C.inicia(D, m, ctx());
};
let model;
const PESTANYA = "guia:pestanya"; // which tab is Maryam now: { id, retorn }
const jo = token(); // this tab
let passiva = null; // another tab took over: { retorn }
let rel = null; // this tab's clock for today's session: { inici, base, r }
let hist = []; // earlier models of this visit, for «← Enrere» (not saved)
let vista = null; // the view on screen
let tornada = null; // the view to come back to from «El meu codi», the code form or «Començar de nou»
let tk = null; // the token of the activity on screen, before it is opened
let obrint = false; // «Som-hi» was just clicked: a second click must not note the activity twice
// the session (avui.inici) whose chapter animation has already played in this tab (kept for a reload of the tab)
let celebrat = (() => {
  try {
    return Number(sessionStorage.getItem("guia:festa")) || null;
  } catch (e) {
    return null;
  }
})();

/** A template's {variables}, plain (the text then goes through the narrator, which escapes it). */
const posaVars = (t, vars) => String(t).replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));

/**
 * The session's progress bar, top right (David, 2026-12-12, version 35): it fills with today's active minutes (Maryam's
 * page and every activity, each with its pause scale: temporada.minutsSessio) over the minutes the student chose; a
 * small mark at 15 minutes when the session can be a chapter (past it, the chapter counts, with an activity done);
 * a highlight on the bar where each activity finished (as a video's timeline: `minut` of each done item; version 36),
 * a stopwatch icon instead of words (David). Hidden until the minutes are chosen.
 */
function pintaProgres() {
  const p = document.getElementById("progres");
  if (!p) return;
  const a = model && model.avui;
  if (!a || !a.minutes || a.day !== avui() || passiva || !R) {
    p.hidden = true;
    return;
  }
  if (!a.fi) anotaTemps();
  const min = minutsSessio(a, R, pausaConversa);
  const n = Math.round(min);
  p.querySelector(".progres-ple").style.width = `${Math.min(100, (100 * min) / a.minutes).toFixed(1)}%`;
  const t = model.temporada;
  const c = t && capitolDe(t, a.day);
  const marca = p.querySelector(".progres-marca");
  marca.hidden = !(c && c.n > 0 && a.minutes > MINUTS_CAPITOL);
  if (!marca.hidden) marca.style.left = `${((100 * MINUTS_CAPITOL) / a.minutes).toFixed(1)}%`;
  marca.title = T.progresMarca;
  // the highlights: where each activity finished (older records without `minut`: spread over what is filled)
  const done = a.done || [];
  const caixa = p.querySelector(".progres-punts");
  if (caixa.childElementCount !== done.length) caixa.innerHTML = '<span class="pp"></span>'.repeat(done.length);
  done.forEach((d, k) => {
    const on = Number.isFinite(d.minut) ? d.minut : ((k + 1) * min) / (done.length + 1);
    caixa.children[k].style.left = `${Math.min(100, (100 * on) / a.minutes).toFixed(1)}%`;
  });
  p.setAttribute("aria-label", T.progresEtiqueta);
  p.setAttribute("aria-valuemax", String(a.minutes));
  p.setAttribute("aria-valuenow", String(Math.min(n, a.minutes)));
  p.setAttribute("aria-valuetext", posaVars(T.progres, { n, de: a.minutes }));
  p.hidden = false;
}

/** «Temporada 1 · Equacions · Capítol 4 de 9» above Maryam's words, in the student's vocabulary; none without a season. */
function pintaCapitol() {
  const p = document.getElementById("capitol");
  if (!p) return;
  const t = model && model.temporada;
  const c = t && capitolDe(t, avui());
  if (!c) {
    p.hidden = true;
    return;
  }
  const tema = (temes.get(t.tema) && temes.get(t.tema).titol) || t.tema;
  const k = (model.vocab === "simple" ? "capitolSimple" : "capitolSerie") + (c.n === 0 ? "Zero" : "");
  p.textContent = posaVars(T[k], { t: t.n, tema, n: c.n, de: c.de });
  p.hidden = false;
}

// The server's clock (the official time, David): every answer of our own server carries it (the Date header). Only
// the school year of «Esports» is taken from it («2026-27»); without it, this computer's clock.
let desfase = 0;
async function json(nom) {
  // A request that never answers must not leave the page at «Un moment…» for ever (index.html's watchdog).
  const ctl = typeof AbortController === "function" ? new AbortController() : null;
  const t = ctl && setTimeout(() => ctl.abort(), 10000);
  let r;
  try {
    r = await fetch(nom, { cache: "no-cache", signal: ctl ? ctl.signal : undefined });
    if (!r.ok) throw new Error(`${nom}: ${r.status}`);
    const d = Date.parse(r.headers.get("Date") || "");
    if (Number.isFinite(d)) desfase = d - Date.now();
    return await r.json(); // the body too within the 10 s (audit v39 B9)
  } catch (e) {
    throw new Error(`${nom}: ${ctl && ctl.signal.aborted ? "no ha arribat" : e.message}`);
  } finally {
    clearTimeout(t);
  }
}

/** The school year, «2026-27»: from September it is the new one. */
export function cursEscolar(ara = Date.now() + desfase) {
  const t = new Date(ara);
  const inici = t.getMonth() >= 8 ? t.getFullYear() : t.getFullYear() - 1;
  return `${inici}-${String((inici + 1) % 100).padStart(2, "0")}`;
}

function memoria() {
  try {
    return creaStore(window.localStorage);
  } catch (e) {
    return creaStore(null); // the browser refuses even to name its storage: nothing is kept, the day still works
  }
}

/** Today's conversation keeps a record of its visible time and pauses: what earlier tabs or visits saved, plus this
 *  tab's clock since it took this session up. */
function anotaTemps() {
  const a = model && model.avui;
  if (!a || a.fi) return; // a session that has ended keeps the time it had (audit v39 B9)
  const ara = Date.now();
  if (!rel || rel.inici !== a.inici) rel = { inici: a.inici, base: a.rellotge || null, r: creaRellotge(ara, document.visibilityState === "visible") };
  a.rellotge = suma(rel.base, rel.r.foto(ara));
}

function desa() {
  if (passiva) return; // another tab is Maryam now: this one must not write over what it saves
  anotaTemps();
  if (!store.desa(model) && store.disponible && store.problema !== "nou") mostraAvis(T.senseMemoria);
}

/** This tab is Maryam from now on; any other tab sees it (the storage event) and steps aside. */
function reclama(retorn) {
  try {
    window.localStorage.setItem(PESTANYA, JSON.stringify({ id: jo, retorn: !!retorn, t: Date.now() }));
  } catch (e) {
    /* no storage: no other tab can share the model either */
  }
}

/**
 * A result sent back by a sibling (§7). It counts only for the activity Maryam opened with that token and is still
 * waiting for (so never twice, nor from another student's link), and only if it comes from that activity's site.
 */
function rep(ret) {
  const a = model.convo ? C.activitat(D, model) : null;
  // which results count: js/io/retorn.js, accepta (since version 45 also a link opened without «Som-hi»: B5)
  const v = accepta(model, a && { node: model.convo.node, resource: a.resource }, R, ret);
  if (!v.ok) return false;
  // as in `pas`: a result the engine refuses must not stop the page (it ran before the first view, and the address
  // had already lost the result) nor half-change the model; the notice says so (audit v39 B9)
  try {
    const obert = v.obre ? C.obre(D, R, model, ret.tk) : model; // what «Som-hi» would have noted
    const m = C.retorn(D, R, obert, tradueix(ret, idx), ctx());
    m.ofertes = []; // this activity is done: none of its links counts any more (once per activity)
    model = m;
  } catch (e) {
    console.error("Maryam: aquest resultat no s'ha pogut fer servir", e);
    mostraAvis(`${T.errorCarrega} (${(e && e.message) || e})`);
    return false;
  }
  sinc();
  desa();
  return true;
}

// ---- The return by message (TODO C; ARCHITECTURE §7.2) ----
// The activity's tab (opened by this one, rel="opener") posts {tipus: "guia-retorn", r1: "<app>.<payload>"}: the same
// text as the #r1 address, read by the same strict reader. This tab applies it only if it is the active Maryam and
// the result is awaited (rep), then answers {tipus: "guia-ack", tk} so that the activity's tab can close. Without
// that answer the activity goes on to the #r1 address as before (plan B). Only the two sibling sites are heard.
const ORIGENS = { "https://step-quiz.net": "operacions", "https://repas.step-quiz.net": "repas" };

function missatge(e) {
  if (!Object.prototype.hasOwnProperty.call(ORIGENS, e.origin) || !D || !model || passiva) return;
  const d = e.data;
  if (!d || d.tipus !== "guia-retorn" || typeof d.r1 !== "string" || d.r1.length > 60000) return;
  const ret = llegeix("#r1." + d.r1);
  if (!ret || ret.error || ret.app !== ORIGENS[e.origin]) return;
  reclama(false);
  anotaTemps();
  if (!rep(ret)) return;
  hist = [];
  tk = null;
  tornada = null;
  pinta(actual());
  try {
    e.source.postMessage({ tipus: "guia-ack", tk: ret.tk }, e.origin);
  } catch (x) {
    /* the activity's tab is gone: nothing to tell it */
  }
  window.focus();
}

function mostraAvis(text) {
  avis.textContent = text;
  avis.hidden = false;
}

/** «Hola de nou!»: the next session is a chapter when a season of this school year is under way (audit B2). */
const benvinguda = () => ({ tipus: "benvinguda", dema: model.dema, capitol: C.triaDialeg(DS, model, avui()) === DS.capitol });

/**
 * The view that corresponds to the model as it is now. If the engine cannot go on with what was saved (a model from
 * an older version whose activity or turn no longer exists, audit R1), the conversation halfway is forgotten — as when
 * its turn is gone — and the rest of what Maryam knows is kept: the page never stays blocked for good.
 */
function actual(reintent = false) {
  try {
    return vistaDe();
  } catch (e) {
    if (reintent) throw e;
    console.error("Maryam: la conversa desada no es pot continuar", e);
    model = { ...model, convo: null, pending: null };
    sinc();
    desa();
    return actual(true);
  }
}
function vistaDe() {
  if (model.convo && !(DS[model.convo.dialog] && DS[model.convo.dialog].nodes[model.convo.node])) model.convo = null; // a code from elsewhere
  sinc();
  if (!model.convo) {
    if (model.nSessions > 0) return benvinguda();
    model = nova(model);
    desa();
  }
  const it = C.torn(D, R, model);
  const enrere = hist.length > 0;
  if (it.t === "end") {
    // the end screen (with the code) on the day the session ENDED: one begun yesterday and finished today, or across
    // midnight, used to go to «Hola de nou!» without the code (audit v38 B1)
    if (model.avui && (model.avui.fi ? diaDe(model.avui.fi) : model.avui.day) === avui()) {
      // What the session was in the season (page version 30): a new chapter (and its little animation, once, right
      // after it ends: not after a reload later on), the director's cut of today's chapter, or not a chapter yet.
      const cap = model.avui.capitol;
      if (!cap) return { tipus: "final", text: it.text };
      const k = { nou: "fetNou", tall: "fetTall", no: "fetNo" }[cap.estat] + (model.vocab === "simple" ? "Simple" : "Serie");
      const ara = cap.estat === "nou" && model.avui.fi && Date.now() - model.avui.fi < 60000 && celebrat !== model.avui.inici;
      return { tipus: "final", text: `${posaVars(T[k], cap)}\n${it.text}`, festa: ara ? model.avui.inici : null };
    }
    return benvinguda();
  }
  if (it.t === "activity") {
    const r = R.get(it.resource);
    if (model.pending) {
      const results = D.nodes[it.node].results;
      return {
        tipus: "espera",
        label: it.label,
        href: adreca(r, model.pending.token),
        returns: r.returns,
        opcions: r.returns ? ANAT.map((a) => ({ text: a.text })) : results.map((x) => ({ text: x.sim })),
        prova: PROVA && r.returns ? results.map((x) => ({ text: x.sim })) : null,
        enrere,
      };
    }
    if (!tk) tk = token();
    ofereix(tk, it);
    return { tipus: "activitat", text: it.text, label: it.label, href: adreca(r, tk), returns: r.returns, enrere };
  }
  const primer = model.nSessions === 0 && !enrere && model.convo.path.length === 1;
  return { tipus: "torn", text: it.text, opcions: it.options, enrere, tincCodi: primer };
}

// ---- Turn choreography (TODO A; timings in css/guia.css) ----
// A new screen: the message fades in (0.4 s), then, after 0.5 s, everything the student can do (0.4 s).
// A choice: the other options fade out (0.6 s), then the chosen one (0.3 s), then the step is taken.
// A single option («D'acord»): it fades out in 0.3 s, with nothing before. (David, 2026-12-11, version 18.)
// Clicks inside the turn are ignored until the options start to appear, and while a choice leaves.
// Reduced motion (the system setting): no animation and no wait, in the same order.
const MOU = () => !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const ENTRA_OPCIONS = 900; // ms: 0.4 s message + 0.5 s idle
const SURT_ALTRES = 600;
const SURT_TRIADA = 300;
const SURT_SOLA = 300; // the only option of the turn (David, 2026-12-11: 0.3 s, as a chosen one)
let quiet = 0; // until when (ms) clicks inside the turn are ignored

// ---- The answers' widths (David, 2026-12-11): each answer is as wide as its text; but answers of similar length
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
function imant() {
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
let reimant = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(reimant);
  reimant = requestAnimationFrame(imant);
});

// The rich code (js/io/codiric.js) is made after the view is drawn; «Copia el codi» waits for it.
function ompleCodi(v) {
  codificaRic(model).then(
    (c) => {
      if (vista !== v) return; // the student has already moved on
      document.getElementById("codi").value = c;
      document.getElementById("copia").disabled = false;
    },
    () => {
      if (vista === v) document.getElementById("copiat").textContent = T.noCopiat;
    }
  );
}

function pinta(v, { focus = true } = {}) {
  vista = v;
  const mou = MOU();
  if (mou) arrel.setAttribute("data-anim", "entra");
  else arrel.removeAttribute("data-anim");
  quiet = mou ? Date.now() + ENTRA_OPCIONS : 0;
  // No blinks (David, 2026-12-11): Maryam's icon and name stay on screen from one turn to the next (the same node is
  // kept); only what changes is drawn again.
  const nou = document.createElement("div");
  nou.innerHTML = vistaHTML(v);
  const quiVell = arrel.querySelector(".maryam > .qui");
  const quiNou = nou.querySelector(".maryam > .qui");
  if (quiVell && quiNou) quiNou.replaceWith(quiVell);
  arrel.toggleAttribute("data-mateixa", !!(quiVell && quiNou));
  arrel.classList.remove("marxa");
  arrel.replaceChildren(...nou.childNodes);
  // While the options fade in, `clic` ignores them (`quiet`); a keyboard or screen-reader user could still reach and
  // «press» them with no effect. So the controls are inert for that time too (audit v39 P1): not focusable, not
  // clickable, not in the accessibility tree. Same set as the guard in `clic`: every [data-acc] of the turn but forms.
  if (mou) {
    const controls = [...arrel.querySelectorAll("[data-acc]:not(form)")];
    for (const c of controls) c.inert = true;
    setTimeout(() => {
      for (const c of controls) c.inert = false;
    }, ENTRA_OPCIONS);
  }
  // An answer that appears under a still mouse is not «chosen»: no hover until the mouse moves (proposal of 2026-12-11)
  arrel.classList.add("quiet-hover");
  arrel.addEventListener("pointermove", () => arrel.classList.remove("quiet-hover"), { once: true });
  imant();
  if (v.tipus === "final" || v.tipus === "codi") ompleCodi(v);
  pintaCapitol();
  pintaProgres();
  if (v.festa && celebrat !== v.festa) {
    // the chapter's little animation, over the top of Maryam's column; nothing can be clicked on it
    celebrat = v.festa;
    try {
      sessionStorage.setItem("guia:festa", String(v.festa));
    } catch (e) {
      /* no storage: a reload within the minute would play it again */
    }
    const capa = document.createElement("div");
    capa.className = "festa";
    capa.setAttribute("aria-hidden", "true");
    arrel.appendChild(capa);
    // just below Maryam's words, so that they stay readable while it plays (over the code's box: nothing is lost)
    const mq = arrel.querySelector(".maryam");
    if (mq) capa.style.top = `${mq.offsetTop + mq.offsetHeight + 4}px`;
    if (festa(capa, llegeixEstetica(LS))) setTimeout(() => capa.remove(), 4000);
    else capa.remove();
  }
  if (!document.documentElement.hasAttribute("data-llest")) {
    document.documentElement.setAttribute("data-llest", "1");
    // a slow load that ended well: the watchdog's notice, if it came up meanwhile, goes (audit v38 B6)
    const vigia = document.getElementById("vigia");
    if (vigia && v.tipus !== "error") vigia.hidden = true;
    // Drawn: a later failure in this tab may retry once again. Not on the error view: the reload itself aborts the
    // pending requests, and the dying page would draw the error and forget the retry (a reload every 6 s, found in
    // the browser test).
    if (v.tipus !== "error")
      try {
        sessionStorage.removeItem("guia:reintent");
      } catch (e) {
        /* no storage */
      }
  }
  if (focus) {
    const m = document.getElementById("entrada") || document.getElementById("missatge");
    if (m) m.focus();
  }
}

/** A step of the conversation: remember the model for «Enrere», apply the step, save, draw. */
function pas(fer) {
  reclama(false);
  anotaTemps(); // so that a session that ends now keeps its time up to now
  const abans = model;
  try {
    model = fer(model);
  } catch (e) {
    // the engine refused this step (audit R2): the turn has already faded out, so draw it again as it was, with a
    // notice, instead of leaving the screen blank and the model half-done
    console.error("Maryam: aquest pas no s'ha pogut fer", e);
    model = abans;
    sinc();
    tk = null;
    pinta(actual());
    mostraAvis(`${T.errorCarrega} (${(e && e.message) || e})`);
    avis.dataset.pas = "1";
    return;
  }
  if (avis.dataset.pas) {
    avis.hidden = true; // the notice of a step that failed goes once a step works
    delete avis.dataset.pas;
  }
  hist.push(abans);
  sinc();
  tk = null;
  desa();
  pinta(actual());
}

const ACCIONS = {
  tria: (i) => pas((m) => C.tria(D, m, i, ctx())),
  // The link opens the activity in a new tab by itself; the model notes it right after the click.
  obre: () => {
    if (obrint) return "deixa";
    obrint = true;
    const t = tk;
    setTimeout(() => {
      obrint = false;
      pas((m) => C.obre(D, R, m, t));
    }, 0);
    return "deixa";
  },
  reobre: () => "deixa",
  araNo: () => pas((m) => C.rebutja(D, m, ctx())),
  // everything read inside the step, so that a failure there is `pas`'s notice, not a blank screen (audit v39 B9)
  anat: (i) =>
    pas((m) => {
      const r = R.get(C.activitat(D, m).resource);
      if (!r.returns) return C.retorn(D, R, m, { answer: D.nodes[m.convo.node].results[i].when.answer }, ctx());
      const a = ANAT[i];
      return a.decline ? C.rebutja(D, m, ctx()) : C.retorn(D, R, m, a.res, ctx());
    }),
  prova: (i) => pas((m) => C.retorn(D, R, m, simula(D.nodes[m.convo.node].results[i].when), ctx())),
  enrere: () => {
    if (!hist.length) return;
    model = hist.pop();
    sinc();
    tk = null;
    desa();
    pinta(actual());
  },
  tincCodi: () => {
    tornada = vista;
    pinta({ tipus: "entraCodi" });
  },
  elMeuCodi: () => {
    plegaMenu({ focus: false });
    if (!["codi", "entraCodi", "segur", "codiAntic"].includes(vista.tipus)) tornada = vista;
    pinta({ tipus: "codi" });
  },
  exits: () => {
    plegaMenu({ focus: false });
    if (!["codi", "entraCodi", "segur", "codiAntic", "exits"].includes(vista.tipus)) tornada = vista;
    pinta(vistaExits());
  },
  estils: () => desplega("estils"),
  paraules: () => desplega("paraules"),
  paraula: (i) => {
    // the series' words (sèrie, temporada, capítol) or plain ones (tema, sessió): part of the model, so they travel
    // with the code; the turn on screen is said again with them (David, 2026-12-11)
    model = { ...model, vocab: VOCABS[i] };
    desa();
    pintaParaules();
    const b = document.querySelector(`#paraules [data-i="${i}"]`);
    if (b) b.focus();
    if (vista && vista.tipus === "torn") pinta(actual(), { focus: false });
  },
  menu: () => (document.getElementById("menu").hidden ? obreMenu() : plegaMenu()),
  estil: (i) => {
    desaEstetica(ESTETIQUES[i][0], LS);
    pintaEstils();
    const b = document.querySelector(`#estils [data-i="${i}"]`);
    if (b) b.focus();
    if (vista && vista.tipus === "exits") pinta(vistaExits(), { focus: false });
  },
  deNou: () => {
    plegaMenu({ focus: false });
    if (!["codi", "entraCodi", "segur", "codiAntic"].includes(vista.tipus)) tornada = vista;
    pinta({ tipus: "segur" });
  },
  torna: () => pinta(tornada || actual()),
  continuaAqui: () => {
    model = store.carrega() || model; // what the other tab left
    passiva = null;
    hist = [];
    tk = null;
    tornada = null;
    rel = null;
    reclama(false);
    pinta(actual());
  },
  usaCodi: () => {
    if (codiPendent) usa(codiPendent);
  },
  confirma: () => {
    reclama(false);
    store.esborra();
    model = nouModel();
    hist = [];
    tk = null;
    pinta(actual());
  },
  comencem: () => pas(nova),
  unaMes: () => pas(nova), // one more session the same day: a new «avui»
  copia: () => {
    const caixa = document.getElementById("codi");
    const valor = caixa.value;
    if (!valor) return;
    const estat = document.getElementById("copiat");
    const mal = () => {
      // the only time the code is seen: the browser would not copy it, so the student selects it
      estat.textContent = T.noCopiat;
      caixa.hidden = false;
      caixa.focus();
      caixa.select();
    };
    try {
      // copied: the button itself says so, in green (David, 2026-12-11); nothing written below
      const boto = document.getElementById("copia");
      navigator.clipboard.writeText(valor).then(() => {
        boto.textContent = T.copiat;
        boto.classList.add("copiat");
        estat.textContent = "";
      }, mal);
    } catch (e) {
      mal();
    }
  },
};

async function envia(form) {
  if (passiva) return;
  const valor = form.elements.codi.value;
  // a rich code (TM2.…); the short codes of version 1 are no longer read (page version 44, audit v39 B10: nobody
  // has one; the page has made only rich codes since version 12)
  const r = esRic(valor) ? await descodificaRic(valor, nouModel) : { error: "illegible" };
  if (passiva) return;
  if (r.error) return pinta({ tipus: "entraCodi", error: r.error, valor: esRic(valor) ? "" : valor });
  // the code lacks work this computer keeps (older, or from another computer): ask first, replacing it would lose
  // that work (audit v38; since version 42 by the sessions themselves, not their number: audit v39 B4)
  const que = model ? queFerAmbCodi(model, r.model) : "usa";
  if (que !== "usa") {
    codiPendent = r.model;
    return pinta({ tipus: "codiAntic", diferent: que === "diferent", codi: darrerDia(r.model), local: darrerDia(model) });
  }
  usa(r.model);
}

/**
 * The link of an activity is drawn: its token is kept (model.ofertes, the last OFERTES_MAX) and saved at once, so that
 * a result comes back even if the student opened the link without «Som-hi» (long press, «obre en una pestanya
 * nova»), or went «← Enrere» after it, and the result comes to a new tab (audit v39 B5).
 */
function ofereix(t, it) {
  const o = Array.isArray(model.ofertes) ? model.ofertes : [];
  if (o.some((x) => x && x.token === t)) return;
  model.ofertes = [...o, { token: t, resource: it.resource, node: it.node }].slice(-OFERTES_MAX);
  desa();
}

/** The last day with work in a model: its last session, or today's if it is under way. */
const darrerDia = (m) => (m.avui && m.avui.day) || ((m.sessions || []).at(-1) || {}).day || null;
let codiPendent = null; // the older code waiting for «Sí, fes servir el codi»

/** A code typed in becomes what Maryam knows. */
function usa(nou) {
  codiPendent = null;
  reclama(false);
  model = nou;
  hist = [];
  tk = null;
  tornada = null;
  desa();
  pinta(actual());
}

// Buttons of the turn that leave with the choreography: the answers and «Ara no» (not links, the form or «Copia»).
const SURTEN = new Set(["tria", "anat", "prova", "araNo", "comencem", "confirma", "usaCodi", "torna", "continuaAqui", "unaMes", "exits"]);

function clic(e) {
  if (!D || !model) return; // nothing to act on until the content and the model are there
  const el = e.target.closest("[data-acc]");
  if (!el || el.tagName === "FORM") return;
  if (arrel.contains(el) && Date.now() < quiet) return e.preventDefault(); // still appearing, or leaving
  if (passiva && el.dataset.acc !== "continuaAqui") return e.preventDefault();
  const acc = ACCIONS[el.dataset.acc];
  if (!acc) return;
  const i = el.dataset.i === undefined ? undefined : Number(el.dataset.i);
  if (arrel.contains(el) && el.tagName === "BUTTON" && SURTEN.has(el.dataset.acc) && MOU()) {
    e.preventDefault();
    quiet = Infinity; // until the next screen
    // The chosen answer looks chosen (a tint of the accent and a tick); the others go; then the whole turn (question
    // and answer) leaves together, and Maryam's icon and name stay (proposal of 2026-12-11).
    el.classList.add("triada");
    const altres = [...arrel.querySelectorAll(".opcio")].filter((o) => o !== el);
    for (const o of altres) o.classList.add("surt");
    const abans = altres.length ? SURT_ALTRES : 0;
    setTimeout(() => arrel.classList.add("marxa"), abans);
    setTimeout(() => {
      quiet = 0;
      acc(i);
    }, abans + (altres.length ? SURT_TRIADA : SURT_SOLA));
    return;
  }
  if (acc(i) !== "deixa") e.preventDefault();
}

// The header's icon by day of the week, Monday first (David's header configurator, mode «setmana»).
// The day's icon (Monday first): line drawings in black on the yellow circle of the header (design «B · Adhesiu»,
// canvas «Mates-PRO · Estètica del rètol», David 2026-12-12): emojis looked different on every device.
const ICONES_DIA = [
  '<path d="M12 21v-8"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
  '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  '<path d="M5 5h5a2 2 0 1 1 4 0h5v5a2 2 0 1 0 0 4v5h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 1 0-4z"/>',
  '<path d="M12 2c3 2 5 6 4 11l-4 3-4-3c-1-5 1-9 4-11z"/><circle cx="12" cy="9" r="1.6"/><path d="M8 13l-3 3 3 1M16 13l3 3-3 1M10 19l2 3 2-3"/>',
  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
];
const DISCRETA_MS = 10000; // then the header dims (css/guia.css .discreta)

// ---- «La meva evolució» (js/engine/exits.js) and its six looks (js/ui/estetiques.js) ----
function vistaExits() {
  const e = exits(model, { cal, R, errors: errs, pausaConversa, avui: avui() });
  const sup = e.aconseguits.find((a) => a.tipus === "superacio");
  return { tipus: "exits", exits: e, estetica: llegeixEstetica(LS), nomError: sup && errs[sup.codi] ? errs[sup.codi].alumne || errs[sup.codi].nom : null, curs: cursEscolar() };
}

// The avatar no longer shows in the header (David, 2026-12-12): it will be the chapter's little animation.

const VOCABS = ["serie", "simple"];
function pintaParaules() {
  const caixa = document.getElementById("paraules");
  caixa.setAttribute("aria-label", T.triaParaules);
  caixa.innerHTML = VOCABS.map(
    (v, i) => `<button type="button" class="estil paraula" data-acc="paraula" data-i="${i}" aria-pressed="${(model && model.vocab) === v}">${T["paraules_" + v]}</button>`
  ).join("");
}

function pintaEstils() {
  const caixa = document.getElementById("estils");
  const actual = llegeixEstetica(LS);
  caixa.setAttribute("aria-label", T.triaEstil);
  caixa.innerHTML =
    ESTETIQUES.map(
      ([id, cls, icones], i) =>
        `<button type="button" class="estil" data-acc="estil" data-i="${i}" aria-pressed="${id === actual}">` +
        `<span class="mini ${cls}" aria-hidden="true">${icones[0]}</span>${T["est_" + id]}</button>`
    ).join("");
}

// ---- The student's colour (TODO B; js/ui/colors.js) ----
const LS = (() => {
  try {
    return window.localStorage;
  } catch (e) {
    return null; // storage forbidden: the colour lasts until the page closes
  }
})();
function pintaColors() {
  const caixa = document.getElementById("colors");
  const actual = llegeixColor(LS);
  caixa.setAttribute("aria-label", T.triaColor);
  caixa.innerHTML = COLORS.map(
    ([id, hex], i) =>
      `<button type="button" class="mostra" data-acc="color" data-i="${i}" style="--c:${hex}" ` +
      `aria-label="${T["color_" + id]}" aria-pressed="${hex === actual}"></button>`
  ).join("");
}
ACCIONS.colors = () => desplega("colors");

// ---- The footer menu (David, 2026-12-11): ☰ unfolds the two groups and folds everything again; «Color» and
// «Estil» each open their choices below, one at a time (a second click on the same one folds it). Escape folds all.
function desplega(quin) {
  for (const k of ["colors", "estils", "paraules"]) {
    const caixa = document.getElementById(k);
    const boto = document.querySelector(`.peu [data-acc=${k}]`);
    const obre = k === quin && caixa.hidden;
    if (obre) ({ colors: pintaColors, estils: pintaEstils, paraules: pintaParaules })[k]();
    caixa.hidden = !obre;
    boto.setAttribute("aria-expanded", String(obre));
  }
}
function obreMenu() {
  document.getElementById("menu").hidden = false;
  document.querySelector(".peu").classList.add("obert");
  document.querySelector(".peu [data-acc=menu]").setAttribute("aria-expanded", "true");
}
function plegaMenu({ focus = true } = {}) {
  const menu = document.getElementById("menu");
  if (menu.hidden) return;
  desplega(null);
  menu.hidden = true;
  document.querySelector(".peu").classList.remove("obert");
  const boto = document.querySelector(".peu [data-acc=menu]");
  boto.setAttribute("aria-expanded", "false");
  if (focus && menu.contains(document.activeElement)) boto.focus();
}
ACCIONS.color = (i) => {
  aplicaColor(COLORS[i][1], document.documentElement, LS);
  pintaColors();
  const b = document.querySelector(`#colors [data-i="${i}"]`);
  if (b) b.focus();
};

async function comenca() {
  document.documentElement.setAttribute("data-fase", "codi"); // every module arrived (index.html's watchdog)
  // «Mates» and the «PRO» sticker; the whole name is the label (screen readers, the copy in index.html)
  const [nom, pro] = T.marca.split("-");
  document.querySelector(".marca").setAttribute("aria-label", T.marca);
  document.querySelector(".marca-nom").textContent = nom;
  document.querySelector(".marca .pro").textContent = pro;
  document.querySelector(".bandera-icona").innerHTML = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES_DIA[(new Date().getDay() + 6) % 7]}</svg>`;
  setTimeout(() => document.querySelector(".bandera").classList.add("discreta"), DISCRETA_MS);
  document.querySelector(".versio").textContent = omple(T.versio, { n: VERSIO });
  document.querySelector("[data-acc=colors] .nom-color").textContent = T.color;
  document.querySelector("[data-acc=exits] .nom-exits").textContent = T.elsMeusExits;
  document.querySelector("[data-acc=estils] .nom-estil").textContent = T.estil;
  document.querySelector("[data-acc=paraules] .nom-paraules").textContent = T.paraules;
  document.querySelector("[data-acc=menu] .nom-menu").textContent = T.menu;
  document.getElementById("g-feina").textContent = T.grupFeina;
  document.getElementById("g-aparenca").textContent = T.grupAparenca;
  if (!BETA) document.querySelector(".versio").hidden = true; // the final version shows no number (David)
  aplicaColor(llegeixColor(LS), document.documentElement, LS); // an unknown stored value → violet
  document.title = T.titol;
  document.addEventListener("click", clic);
  // A middle click also opens «Som-hi» in a new tab: note the activity as opened, as with a normal click.
  document.addEventListener("auxclick", (e) => {
    if (e.button === 1 && e.target.closest("[data-acc=obre]")) clic(e);
  });
  arrel.addEventListener("submit", (e) => {
    e.preventDefault();
    envia(e.target);
  });
  // The clock: a click, a key, a touch or the wheel is activity; a hidden page counts no time (js/io/rellotge.js).
  for (const tipus of ["pointerdown", "keydown", "wheel", "touchstart"])
    document.addEventListener(tipus, () => rel && rel.r.toca(Date.now()), { capture: true, passive: true });
  // Only the clock hears the page being hidden or shown: saving then could write over what another tab, or a code
  // just typed, has saved since. Every step saves anyway (pas), with the time up to that moment.
  document.addEventListener("visibilitychange", () => rel && rel.r.visible(Date.now(), document.visibilityState === "visible"));
  window.addEventListener("storage", (e) => {
    if (e.key !== PESTANYA || !e.newValue || !D || !model) return;
    let v;
    try {
      v = JSON.parse(e.newValue);
    } catch (x) {
      return;
    }
    if (!v || v.id === jo) return;
    passiva = { retorn: !!v.retorn };
    pinta({ tipus: "altra", retorn: passiva.retorn }, { focus: false });
  });
  document.documentElement.setAttribute("data-fase", "dades");
  try {
    const [dlg, dcap, res, er, tm, calendari] = await Promise.all([
      json("content/dialogs/primer-dia.json"),
      json("content/dialogs/capitol.json"),
      json("content/resources.json"),
      json("content/errors.json"),
      json("content/temes.json"),
      json("content/calendari.json").catch(() => null), // without it, Monday to Friday («Força»)
    ]);
    cal = calendari;
    temes = new Map(tm.temes.map((t) => [t.id, t]));
    errs = er.errors;
    pausaConversa = res.pausaConversa;
    D = dlg;
    DS = { [dlg.id]: dlg, [dcap.id]: dcap };
    R = new Map(res.resources.map((r) => [r.id, r]));
    idx = index(er.errors);
  } catch (e) {
    pinta({ tipus: "error", detall: String((e && e.message) || e) }, { focus: false });
    return;
  }
  document.documentElement.setAttribute("data-fase", "memoria");
  store = memoria();
  model = store.carrega() || nouModel();
  // what the student should know from the start, all in the one notice (audit v39 B6, B8)
  const avisos = [];
  if (!store.disponible) avisos.push(T.senseMemoria);
  if (store.problema === "trencat") avisos.push(T.memoriaTrencada);
  if (store.problema === "nou") avisos.push(T.memoriaNova);
  if (typeof CompressionStream !== "function" || typeof DecompressionStream !== "function") avisos.push(T.senseCodi);
  if (avisos.length) mostraAvis(avisos.join(" "));
  // A conversation saved by an older version of the dialog, or of another dialog, cannot be resumed.
  if (model.convo && !(DS[model.convo.dialog] && DS[model.convo.dialog].nodes[model.convo.node])) {
    model.convo = null;
    model.pending = null;
  }
  sinc();
  // «Torna a la Maryam»: the result is in the address. It is read once; the address loses it at once (a reload, or
  // the back button, must not bring it again). A return that is not valid, or not awaited, is simply ignored.
  const ret = llegeix(location.hash);
  if (ret) history.replaceState(null, "", location.pathname + location.search);
  reclama(!!ret);
  // a result that does not count is no longer ignored in silence (audit v39 B5): already noted, another activity's…
  if (ret && !ret.error && !rep(ret)) mostraAvis(T.retornIgnorat);
  anotaTemps();
  try {
    pinta(actual(), { focus: false });
  } catch (e) {
    pinta({ tipus: "error", detall: String((e && e.message) || e) }, { focus: false });
    return;
  }
  window.addEventListener("message", missatge);
  setInterval(() => document.visibilityState === "visible" && model && pintaProgres(), 20000); // the time goes on
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") plegaMenu();
  });
}

comenca();
