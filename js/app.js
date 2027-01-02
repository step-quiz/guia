/**
 * js/app.js — wires the layers together (ARCHITECTURE.md §2: ui → voice → engine ← io). The only module with side
 * effects besides js/io/: it loads the content, keeps the model, saves it after every step and draws the screen.
 * A result counts only for the activity Maryam opened with that token, once (js/io/retorn.js, §7); without it, the
 * student says how it went and the engine keeps that as a hypothesis. Of two tabs, the last one used is Maryam.
 * Short names: D the dialog on screen, DS the dialogs by id, R the resources by id, C conversation.js, P pestanyes.js,
 * T the screen's sentences.
 */
import { nouModel, queFerAmbCodi } from "./engine/model.js?v=174";
import * as C from "./engine/conversation.js?v=174";
import { creaStore } from "./io/store.js?v=174";
import { codificaRic, descodificaRic, esRic } from "./io/codiric.js?v=174";
import { ambFrases, token } from "./io/launch.js?v=174";
import { OFERTES_MAX, accepta, index, llegeix, tradueix } from "./io/retorn.js?v=174";
import * as P from "./pestanyes.js?v=174";
import { ANAT, caixaProva, prepara, vista as vistaDel, vistaExits as exitsDel } from "./vistes.js?v=174";
import { creaRellotge, diaDe, suma } from "./io/rellotge.js?v=174";
import { vistaHTML } from "./ui/screen.js?v=174";
import { aplicaColor, llegeixColor } from "./ui/colors.js?v=174";
import { ESTETIQUES, desaEstetica, llegeixEstetica } from "./ui/estetiques.js?v=174";
import { ESTILS, aplicaEstil, llegeixEstil } from "./ui/estil.js?v=174";
import * as dos from "./ui/dosPantalla.js?v=174";
import {
  LS,
  VOCABS,
  connecta,
  desplega,
  obreMenu,
  pintaEstil,
  pintaEstils,
  pintaSeries,
  pintaSessions,
  pintaTema,
  plegaMenu,
  triaColor,
  triaMode,
  triaPremi,
  tancaPremi,
  premiObert,
  connectaPremi,
} from "./ui/menu.js?v=174";
import { pintaProgres } from "./ui/progres.js?v=174";
import { franja } from "./engine/franja.js?v=174";
import { pintaFranja } from "./ui/franja.js?v=174";
import { imant, vigila } from "./ui/imant.js?v=174";
import {
  BOMBOLLES_MAX,
  ENTRA_BOMBOLLA,
  MOU as MOU_SISTEMA,
  SURT_ALTRES,
  SURT_SOLA,
  SURT_TRIADA,
  entraOpcions,
} from "./ui/coreografia.js?v=174";
import { acusament } from "./voice/acusament.js?v=174";
import { DURADES, demanaRepte, durada } from "./engine/temporada.js?v=174";
import { festa } from "./ui/festa.js?v=174";
import { gest, marcaAvatar } from "./ui/gest.js?v=174";
import { T } from "./voice/templates.ca.js?v=174";
import { omple, posaVars } from "./voice/narrator.js?v=174";
import { ENCARREC_PARAM, llegeixEncarrec } from "./engine/encarrec.js?v=174";
import * as I from "./engine/indicacio.js?v=174";
import { esEnllac, obreEnllac } from "./io/enllac.js?v=174";
import { BETA, VERSIO } from "./versio.js?v=174";
import { WEBS } from "./webs.js?v=174";

const arrel = document.getElementById("torn");
// «MS-DOS 1988» (js/ui/dos.js): turns appear instantly, like a text screen redrawn: no choreography, no fades
const MOU = () => MOU_SISTEMA() && !dos.actiu();
const avis = document.getElementById("avis");
const PROVA = location.hash === "#prova" || new URLSearchParams(location.search).get("prova") === "1";
/** «?frases=1», the sentence review on the page itself (js/frases.js): while this tab lives, or until «?frases=0». */
const FRASES = (() => {
  const q = new URLSearchParams(location.search).get("frases");
  try {
    if (q === "0" || q === "1") sessionStorage.setItem("guia:frases", q);
    return sessionStorage.getItem("guia:frases") === "1";
  } catch {
    return q === "1";
  }
})();
/** In #prova an activity opens in another tab, so that its box stays in sight; in the sentence review, in the layer too. */
const PROVA_A_PART = PROVA && !FRASES;

// ---- The state of this tab: everything that changes, in one place ----
// The content (content/*.json), set once when the page loads.
let D; // the dialog of the conversation on screen (sinc: model.convo.dialog)
let DS = {}; // the dialogs by id: primer-dia (first day, chapter 0), capitol (the chapters), manteniment («tema acabat»)
let R; // the resources by id (content/resources.json)
let idx; // the siblings' error tags → Maryam's codes (js/io/retorn.js index)
let temes = new Map(); // content/temes.json: id → topic, for the season's effects (js/engine/temporada.js)
let errs = {}; // content/errors.json «errors» (names for «Superació»)
let passos = null; // content/errors.json «passos»: the steps of an equation and its slips (the teacher's instruction, jaLiSurt)
let cal = null; // content/calendari.json (js/engine/exits.js)
let pausaConversa = 3; // the pause scale of Maryam's own page (js/engine/temps.js)
let store; // js/io/store.js
// What the student does here.
let model; // what Maryam knows (ARCHITECTURE §4), saved after every step (desa)
const jo = token(); // this tab
let passiva = null; // another tab took over: { retorn }
let rel = null; // this tab's clock for today's session: { inici, base, r }
let hist = []; // earlier models of this visit, for «← Enrere» (not saved)
let vista = null; // the view on screen
let tornades = []; // the views to come back to, the latest last, from «El meu codi», «La meva evolució», the code form…
const PASSATGERES = ["codi", "entraCodi", "segur", "canviTema", "codiAntic"];
/** Leaving the view on screen for one with «Torna»: kept, unless it is one of those that only pass by. */
const surt = () => void (PASSATGERES.includes(vista.tipus) || tornades.push(vista));
let tk = null; // the token of the activity on screen, before it is opened
let obrint = false; // «Som-hi» was just clicked: a second click must not note the activity twice
let quiet = 0; // until when (ms) clicks inside the turn are ignored (js/ui/coreografia.js)
let codiPendent = null; // the older code waiting for «Sí, fes servir el codi»
// the session (avui.inici) whose chapter animation has already played in this tab (kept for a reload of the tab)
let celebrat = (() => {
  try {
    return Number(sessionStorage.getItem("guia:festa")) || null;
  } catch {
    return null;
  }
})();

/**
 * «?mira=<day>#<code>~<instruction>», from the analyser: the teacher looks at Maryam as one of his students, on that day,
 * with the instruction he has chosen. Their memory is only in this tab: nothing is saved nor read from the browser.
 */
const MIRA = (/^\d{4}-\d\d-\d\d$/.exec(new URLSearchParams(location.search).get("mira") || "") || [null])[0];
const DESFASE = MIRA ? Date.parse(`${MIRA}T17:00`) - Date.now() : 0;
/** Today, in the student's own time zone, by this computer's clock (one clock for the whole page). */
const avui = () => diaDe(Date.now() + DESFASE);
// the engine's context: R and the conversation's pause scale (a session that ends with a season under way may be a
// chapter: its active minutes), and the dialogs (an option may go on in another one)
const ctx = () => ({ day: avui(), ara: Date.now() + DESFASE, temes, R, pausaConversa, dialegs: DS });
// the progress bar with what it shows (js/ui/progres.js)
const progres = () => {
  pintaProgres({ model, R, pausaConversa, avui: avui(), passiva, anotaTemps, temes });
  pintaFranja(franja(model, { avui: avui(), cal, R, pausaConversa }));
  if (dos.actiu()) dos.linies(); // the DOS look draws the day's line from what the modern one has just set
};

/** D is the dialog of the conversation on screen (model.convo.dialog). */
function sinc() {
  if (model && model.convo && DS[model.convo.dialog]) D = DS[model.convo.dialog];
}
/** This browser's own small notes (the code's reminders): never in the model, never in the code; quiet if refused. */
function llegeixLS(k) {
  try {
    return JSON.parse(window.localStorage.getItem(k));
  } catch {
    return null;
  }
}
function treuLS(...claus) {
  try {
    for (const k of claus) localStorage.removeItem(k);
  } catch {
    /* no storage */
  }
}
function desaLS(k, v) {
  try {
    window.localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* no storage: no reminders */
  }
}

/** A new session: the dialog that fits it (C.triaDialeg), then its start. */
const nova = (m) => {
  D = C.triaDialeg(DS, m, avui());
  return C.inicia(D, m, ctx());
};

async function json(nom) {
  // A request that never answers must not leave the page at «Un moment…» for ever (index.html's watchdog).
  const ctl = typeof AbortController === "function" ? new AbortController() : null;
  const t = ctl && setTimeout(() => ctl.abort(), 10000);
  let r;
  try {
    r = await fetch(nom, { cache: "no-cache", signal: ctl ? ctl.signal : undefined });
    if (!r.ok) throw new Error(`${nom}: ${r.status}`);
    return await r.json(); // the body too within the 10 s
  } catch (e) {
    throw new Error(`${nom}: ${ctl && ctl.signal.aborted ? "no ha arribat" : e.message}`);
  } finally {
    clearTimeout(t);
  }
}

function memoria() {
  if (MIRA) return creaStore(calaix());
  try {
    return creaStore(window.localStorage);
  } catch {
    return creaStore(null); // the browser refuses even to name its storage: nothing is kept, the day still works
  }
}

/** A storage that lasts as long as the page. */
function calaix() {
  const dins = new Map();
  return {
    getItem: (k) => dins.get(k) ?? null,
    setItem: (k, v) => void dins.set(k, String(v)),
    removeItem: (k) => void dins.delete(k),
  };
}

/** Today's conversation keeps a record of its visible time and pauses: what earlier tabs or visits saved, plus this
 *  tab's clock since it took this session up. */
function anotaTemps() {
  const a = model && model.avui;
  if (!a || a.fi) return; // a session that has ended keeps the time it had
  const ara = Date.now();
  if (!rel || rel.inici !== a.inici)
    rel = { inici: a.inici, base: a.rellotge || null, r: creaRellotge(ara, document.visibilityState === "visible") };
  a.rellotge = suma(rel.base, rel.r.foto(ara));
}

function desa() {
  if (passiva) return; // another tab is Maryam now: this one must not write over what it saves
  anotaTemps();
  if (!store.desa(model) && store.disponible && store.problema !== "nou") mostraAvis(T.senseMemoria);
}

/** This tab is Maryam from now on; any other tab sees it (the storage event) and steps aside (js/pestanyes.js). */
function reclama(retorn) {
  if (MIRA) return; // the teacher's look at a student: the Maryam of this browser goes on
  try {
    P.reclama(window.localStorage, jo, retorn, Date.now());
  } catch {
    /* the browser refuses even to name its storage: no other tab can share the model either */
  }
}

/** A sibling's result (§7): only for the activity opened with that token and still awaited, and only from its site. */
// ---- What Maryam says first when the student comes back (js/voice/acusament.js) and the last exchange shown above the next question. Both live in memory only, for the next view.
let acusa = "";
let anterior = null;
/** The line for the result that took `abans` to `despres` (no: «No l'he pogut fer»). */
function notaAcusa(abans, despres, no = false) {
  try {
    const da = (abans && abans.avui && abans.avui.done) || [];
    const dd = (despres && despres.avui && despres.avui.done) || [];
    const entrada = dd.length > da.length ? dd[dd.length - 1] : null;
    const seg = despres && despres.convo && D.nodes[despres.convo.node];
    acusa = acusament({
      entrada,
      recurs: (entrada && R.get(entrada.resource)) || {},
      valora: !!(seg && seg.valora),
      primer: C.comptaPrimer(D.nodes[abans && abans.convo && abans.convo.node]),
      prova: D.id === "primer-dia",
      no,
      day: despres && despres.avui && despres.avui.day,
    });
  } catch {
    acusa = "";
  }
  anterior = null;
}

function rep(ret) {
  const a = model.convo ? C.activitat(D, model) : null;
  // which results count: js/io/retorn.js, accepta (also a link opened without «Som-hi»)
  const v = accepta(model, a && { node: model.convo.node, resource: a.resource }, R, ret);
  if (!v.ok) return false;
  // as in `pas`: a result the engine refuses must not stop the page (it ran before the first view, and the address
  // had already lost the result) nor half-change the model; the notice says so
  try {
    const obert = v.obre ? C.obre(D, R, model, ret.tk) : model; // what «Som-hi» would have noted
    const m = C.retorn(D, R, obert, tradueix(ret, idx), ctx());
    notaAcusa(obert, m);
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

// ---- The return by message (ARCHITECTURE §7.2, js/pestanyes.js) ----
// Applied only if this tab is the active Maryam and the result is awaited (rep); then the activity's tab is told
// ({tipus: "guia-ack", tk}) so that it can close.
function missatge(e) {
  if (capa) {
    const m = P.retornDeMarc(e, capa.marc.contentWindow, location.origin);
    if (m) return m.tanca ? tancaCapa() : deLaCapa(m.ret);
    const n = passiva || !model || !model.pending ? null : P.pasDeMarc(e, capa.marc.contentWindow, model.pending.token);
    if (n !== null) {
      model.pending.n = n; // where they are, if they close it halfway (conversation.js demanaExplicacio)
      return desa();
    }
  }
  if (!D || !model || passiva) return;
  const ret = P.retornDeMissatge(e);
  if (!ret) return;
  anotaTemps();
  if (!rep(ret)) return;
  reclama(false); // only a result that counts makes this tab Maryam (a late message of a closed activity does not)
  hist = [];
  tk = null;
  tornades = [];
  pinta(actual());
  try {
    e.source.postMessage({ tipus: "guia-ack", tk: ret.tk }, e.origin);
  } catch {
    /* the activity's tab is gone: nothing to tell it */
  }
  window.focus();
}

// ---- The activity in a layer over the conversation (js/io/marc.js) ----
// David's decision: an activity that returns opens over Maryam's page, in a
// frame, and her page never leaves. false → the activity takes the whole tab again, untouched.
const CAPA = true;
let capa = null; // the open layer: { el, marc, inerts }

/** Opens `href` in the layer. While it is open the conversation's clock stops (the activity keeps its own minutes,
 *  as when it took the whole tab) and the page behind takes no click and no key. */
function obreCapa(href) {
  if (capa) tancaCapa({ pinta: false });
  const el = document.createElement("div");
  el.className = "capa";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", T.capaNom);
  const barra = document.createElement("div");
  barra.className = "capa-barra";
  const tanca = document.createElement("button");
  tanca.type = "button";
  tanca.className = "capa-tanca";
  tanca.dataset.acc = "tancaCapa";
  tanca.textContent = T.capaTanca;
  barra.appendChild(tanca);
  const marc = document.createElement("iframe");
  marc.className = "capa-marc";
  marc.title = T.capaNom;
  marc.src = FRASES ? ambFrases(href) : href;
  el.append(barra, marc);
  const inerts = [...document.body.children].filter(
    (c) => c.tagName !== "SCRIPT" && !c.inert && !("frases" in c.dataset)
  );
  for (const c of inerts) c.inert = true;
  document.body.appendChild(el);
  capa = { el, marc, inerts };
  if (rel) rel.r.visible(Date.now(), false);
  try {
    // one entry for all the openings: closing the layer leaves it there and the next opening takes it. With a new one
    // each time, the browser's «Enrere» did nothing as many times as activities the student had opened
    if (!(history.state && history.state.capa))
      history.pushState({ capa: true }, "", location.pathname + location.search);
  } catch {
    /* no history: the browser's «Enrere» leaves the page, as before */
  }
  marc.addEventListener("load", () => capa && capa.marc === marc && marc.focus(), { once: true });
}

/** Closes the layer: the student came back by Maryam's ✕, by the browser's «Enrere», or the result came. */
function tancaCapa({ pinta: redibuixa = true } = {}) {
  if (!capa) return;
  const { el, inerts } = capa;
  capa = null;
  el.remove();
  for (const c of inerts) c.inert = false;
  for (const v of document.querySelectorAll(".vel")) v.remove();
  if (rel) rel.r.visible(Date.now(), document.visibilityState === "visible");
  if (redibuixa && D && model && !passiva) pinta(actual());
}

/** This tab is Maryam again, from what the other tab left. */
function recuperaPestanya() {
  model = store.carrega() || model;
  passiva = null;
  hist = [];
  tk = null;
  tornades = [];
  rel = null;
  reclama(false);
}

/** A result handed over by the layer (js/io/marc.js): the activity is over either way, so the layer closes; the
 *  result counts as one sent by the address would (rep), also when another tab took over while the student worked. */
function deLaCapa(ret) {
  tancaCapa({ pinta: false });
  if (!D || !model) return;
  if (passiva) recuperaPestanya();
  anotaTemps();
  if (rep(ret)) {
    reclama(false);
    hist = [];
    tk = null;
    tornades = [];
  } else mostraAvis(T.retornIgnorat);
  pinta(actual());
}

function mostraAvis(text) {
  avis.textContent = text;
  avis.hidden = false;
}

/** The view for the model as it is now; a saved turn the engine can no longer continue is forgotten, never a stuck page. */
function actual(reintent = false) {
  pilotSimple();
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
  const p = prepara(model, { DS, ctx: ctx(), avui: avui() });
  model = p.model;
  if (p.tancat) {
    // a conversation left halfway on an earlier day was closed on its own day: its steps cannot be undone
    hist = [];
    tk = null;
  }
  sinc();
  if (p.tancat || p.nova) desa();
  let v = vistaDel(model, {
    DS,
    R,
    temes,
    ctx: ctx(),
    avui: avui(),
    ara: Date.now(),
    host: location.hostname,
    prova: PROVA,
    enrere: hist.length > 0,
    celebrat,
    testimoni: () => (tk = tk || token()),
    copiat: llegeixLS("guia:copiat"),
    recordat: llegeixLS("guia:recordat"),
    estetica: llegeixEstetica(LS),
  });
  // the acknowledgement goes first, in bold, on its own line (so a bubble of its own); the last exchange above
  if (v.tipus === "torn" || v.tipus === "activitat") {
    if (acusa) v = { ...v, text: `\\b${acusa}\\b\n${v.text}` };
    if (anterior) v = { ...v, anterior };
  }
  acusa = "";
  anterior = null;
  if (v.oferta) ofereix(v.oferta);
  // a reminder to send the code: noted once, for the session it is shown in
  if (v.recorda) {
    const r = llegeixLS("guia:recordat");
    if (!(r && r.sessio === v.recorda.sessio))
      desaLS("guia:recordat", {
        des: v.recorda.des,
        sessio: v.recorda.sessio,
        darrer: Date.now(),
        k: r && r.des === v.recorda.des ? (r.k || 0) + 1 : 1,
      });
  }
  return v;
}

// The rich code (js/io/codiric.js) is made after the view is drawn; «Copia el codi» waits for it.
function ompleCodi(v) {
  if (!document.getElementById("copia")) return; // every end screen and the code view have the button; the guard is for the rest
  codificaRic(C.perAlCodi(DS, model, ctx())).then(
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

// PILOT (David's decision): no series, seasons or episodes during the pilot: the plain words («tema», «sessió») for
// everyone, also for a code saved with «Sèries» on. Back to the student's choice: PILOT_SIMPLE = false (and the
// switch in index.html).
const PILOT_SIMPLE = true;
function pilotSimple() {
  if (PILOT_SIMPLE && model && model.vocab !== "simple") model = { ...model, vocab: "simple" };
}

// the end screen after «Necessito uns altres reptes»: the same screen plus one bubble, so only that bubble enters
function nomesBombollaDe(v) {
  return (
    !!vista &&
    vista.tipus === "final" &&
    v.tipus === "final" &&
    vista.repte === "pot" &&
    (v.repte === "fet" || v.repte === "no")
  );
}

// No blinks: Maryam's icon and name stay on screen from one turn to the next (the same node is
// kept); only what changes is drawn again. Returns the number of bubbles (the options wait for the last one).
function canviaTorn(v, nomesBombolla) {
  const nou = document.createElement("div");
  nou.innerHTML = dos.actiu() ? dos.html(v) : vistaHTML(v);
  const quiVell = arrel.querySelector(".maryam > .qui");
  const quiNou = nou.querySelector(".maryam > .qui");
  if (quiVell && quiNou) quiNou.replaceWith(quiVell);
  arrel.toggleAttribute("data-mateixa", !!(quiVell && quiNou));
  arrel.toggleAttribute("data-nomes-bombolla", nomesBombolla);
  arrel.classList.remove("marxa");
  arrel.replaceChildren(...nou.childNodes);
  const nb = Math.min(arrel.querySelectorAll("#missatge > .b").length, BOMBOLLES_MAX);
  if (nb > 1) arrel.setAttribute("data-bombolles", String(nb));
  else arrel.removeAttribute("data-bombolles");
  return nb;
}

// While the options fade in, `clic` ignores them (`quiet`); a keyboard or screen-reader user could still reach and
// «press» them with no effect. So the controls are inert for that time too: not focusable, not
// clickable, not in the accessibility tree. Same set as the guard in `clic`: every [data-acc] of the turn but forms.
function esperaEntrada(mou, nomesBombolla, nb) {
  const espera = mou ? (nomesBombolla ? ENTRA_BOMBOLLA : entraOpcions(nb)) : 0;
  quiet = espera ? Date.now() + espera : 0;
  if (mou) {
    const controls = [...arrel.querySelectorAll("[data-acc]:not(form)")];
    for (const c of controls) c.inert = true;
    setTimeout(() => {
      for (const c of controls) c.inert = false;
    }, espera);
  }
  // An answer that appears under a still mouse is not «chosen»: no hover until the mouse moves
  arrel.classList.add("quiet-hover");
  arrel.addEventListener("pointermove", () => arrel.classList.remove("quiet-hover"), { once: true });
}

// the answers of «Com t'ha anat?» come a few minutes after the activity was opened
function repintaQuanArribi(v) {
  if (v.tipus === "espera" && v.aviat)
    setTimeout(
      () => {
        if (vista === v) pinta(actual(), { focus: false });
      },
      Math.max(0, v.aviat - Date.now()) + 500
    );
}

// the chapter's little animation, over the top of Maryam's column; nothing can be clicked on it
function celebra(v) {
  if (!(v.festa && celebrat !== v.festa && !dos.actiu())) return;
  celebrat = v.festa;
  try {
    sessionStorage.setItem("guia:festa", String(v.festa));
  } catch {
    /* no storage: a reload within the minute would play it again */
  }
  const festaEl = document.createElement("div");
  festaEl.className = "festa";
  festaEl.setAttribute("aria-hidden", "true");
  arrel.appendChild(festaEl);
  // just below Maryam's words, so that they stay readable while it plays (over the code's box: nothing is lost)
  const mq = arrel.querySelector(".maryam");
  if (mq) festaEl.style.top = `${mq.offsetTop + mq.offsetHeight + 4}px`;
  if (festa(festaEl, llegeixEstetica(LS))) setTimeout(() => festaEl.remove(), 4000);
  else festaEl.remove();
}

function marcaLlest(v) {
  if (document.documentElement.hasAttribute("data-llest")) return;
  document.documentElement.setAttribute("data-llest", "1");
  // a slow load that ended well: the watchdog's notice, if it came up meanwhile, goes
  const vigia = document.getElementById("vigia");
  if (vigia && v.tipus !== "error") vigia.hidden = true;
  // Drawn: a later failure in this tab may retry once again. Not on the error view: the reload itself aborts the
  // pending requests, and the dying page would draw the error and forget the retry (a reload every 6 s, found in
  // the browser test).
  if (v.tipus !== "error")
    try {
      sessionStorage.removeItem("guia:reintent");
    } catch {
      /* no storage */
    }
}

function enfoca(v, focus) {
  if (focus) {
    const m = document.getElementById("entrada") || document.getElementById("missatge");
    if (m) m.focus();
    else {
      // a view without a message («El meu codi»): the page's own box, so that the keyboard goes on from here
      arrel.tabIndex = -1;
      arrel.style.outline = "none";
      arrel.focus({ preventScroll: true });
    }
  }
  // the end screen: its last answer must be reachable above the fixed licence line (scroll-margin in css/guia.css);
  // a no-op when it is already in view, instant when the student prefers reduced motion
  if (v.tipus === "final") {
    const ultim = arrel.lastElementChild;
    if (ultim) ultim.scrollIntoView({ block: "nearest", behavior: MOU() ? "smooth" : "auto" });
  }
}

function pinta(v, { focus = true } = {}) {
  pilotSimple();
  const nomesBombolla = nomesBombollaDe(v);
  vista = v;
  const mou = MOU();
  if (mou) arrel.setAttribute("data-anim", "entra");
  else arrel.removeAttribute("data-anim");
  const nb = canviaTorn(v, nomesBombolla);
  esperaEntrada(mou, nomesBombolla, nb);
  numera(); // before imant: a number shown by the keyboard is part of the answer's width
  imant(arrel);
  if (v.tipus === "final" || v.tipus === "codi") ompleCodi(v);
  repintaQuanArribi(v);
  progres();
  // never on top of the chapter's animation
  gest(arrel, { mou: mou && !(v.festa && celebrat !== v.festa) });
  celebra(v);
  marcaLlest(v);
  enfoca(v, focus);
}

/** A step of the conversation: remember the model for «Enrere», apply the step, save, draw. */
function pas(fer, { dibuixa = true } = {}) {
  reclama(false);
  anotaTemps(); // so that a session that ends now keeps its time up to now
  const abans = model;
  try {
    model = fer(model);
  } catch (e) {
    // the engine refused this step: the turn has already faded out, so draw it again as it was, with a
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
  if (dibuixa) pinta(actual());
}

// ---- «La meva evolució» (js/engine/exits.js) and its six looks (js/ui/estetiques.js) ----
const vistaExits = () => exitsDel(model, { cal, R, errs, pausaConversa, avui: avui(), estetica: llegeixEstetica(LS) });

/** The last day with work in a model: its last session, or today's if it is under way. */
const darrerDia = (m) => (m.avui && m.avui.day) || ((m.sessions || []).at(-1) || {}).day || null;

const ACCIONS = {
  tria: (i) => pas((m) => C.tria(D, m, i, ctx())),
  // An activity that returns opens in this tab (js/ui/screen.js): the model notes it, and is saved, before the tab
  // leaves, so that the result coming back by the address finds it. A new tab when the student asks for one (Ctrl, ⌘,
  // Shift or the middle button), when the activity returns nothing, and in #prova, whose box must stay in sight.
  obre: (i, e, el) => {
    if (obrint) return "deixa";
    const href = el && el.getAttribute("href");
    const novaPestanya =
      !el || el.target === "_blank" || (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1));
    const t = tk;
    const nota = (dibuixa = true) =>
      pas(
        (m) => {
          const o = C.obre(D, R, m, t);
          o.pending.obert = Date.now(); // «Com t'ha anat?» only after a few minutes (vistes.ESPERA_ANAT)
          return o;
        },
        { dibuixa }
      );
    if (!novaPestanya && !PROVA_A_PART) {
      obrint = true; // a second click before the page leaves must not note a token-less opening over this one
      setTimeout(() => (obrint = false), 3000);
      // the same tab (David's decision): no «waiting» screen, which showed for a blink before the page left; the
      // page fades to 80 % black in 0.3 s and the activity comes (Maryam fades in again, 0.2 s, when it comes back)
      nota(false);
      if (!(model && model.pending && model.pending.token === t)) return pinta(actual());
      if (CAPA) return void (dos.actiu() ? dos.obrint(() => obreCapa(href)) : obreCapa(href));
      if (!MOU()) return void window.location.assign(href);
      const vel = document.createElement("div");
      vel.className = "vel fosc";
      vel.setAttribute("aria-hidden", "true");
      document.body.appendChild(vel);
      setTimeout(() => window.location.assign(href), VEL_FOSC);
      return;
    }
    obrint = true;
    if (PROVA_A_PART && !novaPestanya) window.open(href, "_blank");
    setTimeout(() => {
      obrint = false;
      nota();
    }, 0);
    return PROVA_A_PART && !novaPestanya ? undefined : "deixa";
  },
  // «Necessito uns altres reptes» on the end screen: the same rule as it had at the close (temporada.repte)
  repte: () => pas((m) => demanaRepte(m, m.temporada && temes.get(m.temporada.tema), m.avui.day)),
  // «Obre-la de nou»: in the layer again, when the activity returns (the link opens no new tab) and no new tab is asked
  reobre: (i, e, el) => {
    const pestanyaNova =
      !el || el.target === "_blank" || (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1));
    if (!CAPA || pestanyaNova || PROVA_A_PART) return "deixa";
    const href = el.getAttribute("href");
    if (dos.actiu()) dos.obrint(() => obreCapa(href));
    else obreCapa(href);
  },
  tancaCapa: () => tancaCapa(),
  // everything read inside the step, so that a failure there is `pas`'s notice, not a blank screen
  anat: (i) =>
    pas((m) => {
      const r = R.get(C.activitat(D, m).resource);
      let d;
      if (!r.returns) d = C.retorn(D, R, m, { answer: D.nodes[m.convo.node].results[i].when.answer }, ctx());
      else if (ANAT[i].explica) d = C.demanaExplicacio(D, m, ctx());
      else d = ANAT[i].decline ? C.rebutja(D, m, ctx()) : C.retorn(D, R, m, ANAT[i].res, ctx());
      notaAcusa(m, d, !!(r.returns && ANAT[i].decline));
      return d;
    }),
  prova: (i) =>
    pas((m) => {
      const d = C.retorn(D, R, m, caixaProva(m, { DS, R, temes })[i].res, ctx());
      notaAcusa(m, d);
      return d;
    }),
  enrere: () => {
    if (!hist.length) return;
    const p = model.pending;
    model = hist.pop();
    sinc();
    // an opening undone keeps its token: the activity goes on where the student left it
    tk = p && !model.pending && model.convo && model.convo.node === p.node ? p.token : null;
    desa();
    pinta(actual());
  },
  // «Carregar un codi», in the menu beside «Començar de nou»: always there
  carregaCodi: () => {
    plegaMenu({ focus: false });
    surt();
    pinta({ tipus: "entraCodi" });
  },
  elMeuCodi: () => {
    plegaMenu({ focus: false });
    surt();
    pinta({ tipus: "codi" });
  },
  exits: () => {
    plegaMenu({ focus: false });
    surt();
    tornades = tornades.filter((v) => v.tipus !== "exits");
    pinta(vistaExits());
  },
  estils: () => desplega("estils"),
  // «Sessions de la temporada»: 6, 9 or 12, never fewer than the chapters already done
  // PILOT (David's decision): a plan of 6 sessions; the menu has no 6/9/12 (index.html), so this is never called.
  sessions: (i) => {
    const t = model.temporada;
    const n = DURADES[i];
    if (!t || !t.capitols || n === undefined || n < t.fets.length) return;
    model = durada(model, n);
    desa();
    pintaSessions();
    const b = document.querySelector(`[data-acc=sessions][data-i="${i}"]`);
    if (b) b.focus();
  },
  // PILOT (David's decision): no «Sèries» switch in the menu (index.html), so this is never called; see pilotSimple.
  series: () => {
    // «Sèries» on: the series' words (sèrie, temporada, capítol); off: plain ones (tema, sessió). Part of the model, so
    // they travel with the code; the turn on screen is said again with them
    model = { ...model, vocab: model.vocab === "simple" ? VOCABS[0] : VOCABS[1] };
    desa();
    pintaSeries();
    pintaSessions();
    // the turn on screen, the end and «Hola de nou!» (the first day's end names the series)
    if (vista && ["torn", "final", "benvinguda"].includes(vista.tipus)) pinta(actual(), { focus: false });
  },
  menu: () => (document.getElementById("menu").hidden ? obreMenu() : plegaMenu()),
  estil: (i) => {
    marcaAvatar(desaEstetica(ESTETIQUES[i][0], LS));
    pintaEstils();
    const b = document.querySelector(`#estils [data-i="${i}"]`);
    if (b) b.focus();
    if (vista && vista.tipus === "exits") pinta(vistaExits(), { focus: false });
  },
  deNou: () => {
    plegaMenu({ focus: false });
    surt();
    pinta({ tipus: "segur" });
  },
  // «Canviar de tema»: first its confirmation, on a screen of its own
  canviaTema: () => {
    plegaMenu({ focus: false });
    if (!C.altreTema(model, temes)) return pintaTema();
    surt();
    const t = temes.get((model.temporada && model.temporada.tema) || (model.acabat && model.acabat.tema));
    pinta({ tipus: "canviTema", deTema: (t && t.paraules && t.paraules.deTema) || "" });
  },
  // the season closes as it is and the topic choice comes at once (conversation.canviaTema); «← Enrere» undoes it
  siCanvia: () => {
    tornades = [];
    pas((m) => C.canviaTema(m, ctx()));
  },
  torna: () => pinta(tornades.pop() || actual()),
  continuaAqui: () => {
    recuperaPestanya();
    pinta(actual());
  },
  usaCodi: () => {
    if (codiPendent) usa(codiPendent);
  },
  confirma: () => {
    reclama(false);
    store.esborra();
    treuLS("guia:copiat", "guia:recordat"); // the new student has never had a code to copy
    model = { ...nouModel(), vocab: "simple" }; // «Sèries» off for a new student (David's decision)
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
      // copied: the button itself says so, in green; nothing written below
      const boto = document.getElementById("copia");
      navigator.clipboard.writeText(valor).then(() => {
        boto.textContent = dos.actiu() ? dos.etiquetaBoto(T.copiat) : T.copiat;
        boto.classList.add("copiat");
        desaLS("guia:copiat", Date.now()); // the reminders count from here (vistes.recordaCodi)
        estat.textContent = "";
      }, mal);
    } catch {
      mal();
    }
  },
};

async function envia(form) {
  if (passiva) return;
  const valor = form.elements.codi.value;
  // a rich code (TM2.…); the short codes of the code's first format are not read (nobody has one)
  const r = esRic(valor) ? await descodificaRic(valor, nouModel) : { error: "illegible" };
  if (passiva) return;
  if (r.error) return pinta({ tipus: "entraCodi", error: r.error, valor: esRic(valor) ? "" : valor });
  // the code lacks work this computer keeps (older, or from another computer): ask first, replacing it would lose
  // that work
  const que = model ? queFerAmbCodi(model, r.model) : "usa";
  if (que !== "usa") {
    codiPendent = r.model;
    return pinta({
      tipus: "codiAntic",
      diferent: que === "diferent",
      codi: darrerDia(r.model),
      local: darrerDia(model),
    });
  }
  usa(r.model);
}

/** An activity link is drawn: its token is kept and saved at once, so a result comes back even without «Som-hi». */
function ofereix(oferta) {
  const o = Array.isArray(model.ofertes) ? model.ofertes : [];
  if (o.some((x) => x && x.token === oferta.token)) return;
  model.ofertes = [...o, oferta].slice(-OFERTES_MAX);
  desa();
}

/** A code typed in becomes what Maryam knows. */
function usa(nou) {
  codiPendent = null;
  reclama(false);
  model = nou;
  hist = [];
  tk = null;
  tornades = [];
  desa();
  desaLS("guia:copiat", Date.now()); // it comes from a copy: the reminders count from here
  pinta(actual());
  if (enllacPendent) obreIndicacio(enllacPendent); // the class's link opened before there was any work here
}

// Buttons of the turn that leave with the choreography: the answers and «Ara no» (not links, the form or «Copia»).
const SURTEN = new Set([
  "tria",
  "anat",
  "prova",
  "comencem",
  "confirma",
  "siCanvia",
  "usaCodi",
  "torna",
  "continuaAqui",
  "unaMes",
  "exits",
]);

function clic(e) {
  if (capa && e.target.closest("[data-acc=tancaCapa]")) return void tancaCapa();
  if (!D || !model) return; // nothing to act on until the content and the model are there
  const el = e.target.closest("[data-acc]");
  if (!el || el.tagName === "FORM") return;
  if (arrel.contains(el) && Date.now() < quiet) return e.preventDefault(); // still appearing, or leaving
  if (passiva && el.dataset.acc !== "continuaAqui") return e.preventDefault();
  const acc = ACCIONS[el.dataset.acc];
  if (!acc) return;
  const i = el.dataset.i === undefined ? undefined : Number(el.dataset.i);
  // An answer chosen in the conversation is shown, faded, above the next question, with Maryam's last bubble
  if (el.dataset.acc === "tria" && arrel.contains(el) && dos.actiu()) anterior = dos.anterior(el);
  else if (el.dataset.acc === "tria" && arrel.contains(el)) {
    const ult = [...arrel.querySelectorAll("#missatge > .b")].pop();
    const titol = el.querySelector(".titol");
    anterior = ult ? { text: ult.innerHTML, resposta: (titol || el).textContent.trim() } : null;
  }
  if (arrel.contains(el) && el.tagName === "BUTTON" && SURTEN.has(el.dataset.acc) && MOU()) {
    e.preventDefault();
    quiet = Infinity; // until the next screen
    // The chosen answer looks chosen (a tint of the accent and a tick); the others go; then the whole turn (question
    // and answer) leaves together, and Maryam's icon and name stay.
    el.classList.add("triada");
    const altres = [...arrel.querySelectorAll(".opcio, .postit")].filter((o) => o !== el);
    for (const o of altres) o.classList.add("surt");
    const abans = altres.length ? SURT_ALTRES : 0;
    setTimeout(() => arrel.classList.add("marxa"), abans);
    setTimeout(
      () => {
        quiet = 0;
        acc(i);
      },
      abans + (altres.length ? SURT_TRIADA : SURT_SOLA)
    );
    return;
  }
  if (acc(i, e, el) !== "deixa") e.preventDefault();
}

const DISCRETA_MS = 10000; // then the header dims (css/guia.css .discreta)

ACCIONS.colors = () => desplega("colors");
ACCIONS.color = triaColor;
ACCIONS.mode = triaMode;
ACCIONS.premi = (i) => (dos.actiu() ? dos.premi(i) : triaPremi(i));
ACCIONS.tancaPremi = () => (dos.actiu() ? dos.tancaPremi() : tancaPremi());
// «Estil» (js/ui/estil.js): the modern look or «MS-DOS 1988». Presentation only: the same view is drawn again, no step
// of the conversation is taken. Both the modern menu's row and the DOS menu bar's «Aparença» call it.
ACCIONS.dosMenu = dos.alternaMenu;
ACCIONS.estilPantalla = (i) => {
  const nou = ESTILS[i];
  if (!nou) return;
  plegaMenu({ focus: false });
  dos.tancaMenu({ focus: false });
  dos.tancaPremi();
  aplicaEstil(nou, document.documentElement, LS);
  if (nou === "dos") dos.engega();
  else dos.atura();
  pintaEstil();
  if (vista) pinta(vista, { focus: false });
  progres();
  const f = nou === "dos" ? dos.focusEstil : () => document.querySelector("#estil-pantalla [role=switch]")?.focus();
  f();
};

// ---- Keys 1–9 choose an answer, Enter the only one ----
// What can be chosen in the turn, in reading order: the answers, the post-its, the activity's button; never the mock
// box of #prova. Each one is numbered (data-n); the numbers show only once the keyboard has chosen (#torn.teclat).
const triables = () =>
  [...arrel.querySelectorAll(".opcions > [data-acc], .activitat .fila > [data-acc]")].filter(
    (el) => !el.closest(".prova") && !el.disabled
  );
function numera() {
  triables().forEach((el, k) => {
    if (k < 9) el.dataset.n = String(k + 1);
  });
}
function tecla(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.repeat) return;
  if (capa) return; // the layer is on top: the page behind takes no key
  if (!document.getElementById("menu").hidden) return; // the menu has its own keys
  const t = e.target;
  if (t && t.closest && t.closest("input, textarea, select, [contenteditable], .peu, form")) return;
  const ops = triables();
  let el = null;
  if (/^[1-9]$/.test(e.key)) el = ops[Number(e.key) - 1];
  else if (e.key === "Enter" && (t === document.body || (t && t.id === "missatge")) && ops.length === 1) el = ops[0];
  if (!el) return;
  e.preventDefault();
  arrel.classList.add("teclat");
  el.click();
}

// the fade before an activity in this tab (css/guia.css .vel); the page coming back fades in by itself (body::after)
const VEL_FOSC = 300;
// back from the activity with the browser's «Enrere» (a page kept whole by the browser): no veil, and the screen of now
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  for (const v of document.querySelectorAll(".vel")) v.remove();
  if (model) pinta(actual(), { focus: false });
});

/** The menu's own wiring: the golden window, the getters of the menu's rows, the magnet that follows the window. */
function connectaMenu() {
  connectaPremi();
  connecta(
    () => model && model.vocab,
    () => model && model.temporada,
    // the topic's name for «Nombre de sessions per millorar «Equacions»»
    () =>
      model && model.temporada && temes && temes.get(model.temporada.tema)
        ? temes.get(model.temporada.tema).titol
        : null,
    () => !!(model && temes && C.altreTema(model, temes))
  );
  vigila(arrel);
}

/** «MS-DOS 1988» if it was chosen, then the brand, the labels of the menu, the colour and the avatar. */
function pintaMarca() {
  // «MS-DOS 1988» chosen earlier: index.html already set html[data-estil] before the first paint; the shell builds the rest
  if (llegeixEstil(LS) === "dos") aplicaEstil("dos", document.documentElement, LS);
  dos.connecta({
    potCanviar: () => !!(model && temes && C.altreTema(model, temes)),
    // the window changed its width: the same view again (what was typed in the code's box is kept)
    redibuixa: () => {
      if (!vista) return;
      const e = document.getElementById("entrada");
      const valor = e && e.value;
      pinta(vista, { focus: false });
      const n = document.getElementById("entrada");
      if (n && valor) n.value = valor;
    },
  });
  if (dos.actiu()) dos.engega();
  document.documentElement.setAttribute("data-fase", "codi"); // every module arrived (index.html's watchdog)
  // «Mates» and the «PRO» sticker; the whole name is the label (screen readers, the copy in index.html)
  const [nom, pro] = T.marca.split("-");
  document.querySelector(".marca").setAttribute("aria-label", T.marca);
  document.querySelector(".marca-nom").textContent = nom;
  document.querySelector(".marca .pro").textContent = pro;
  setTimeout(() => document.querySelector(".bandera").classList.add("discreta"), DISCRETA_MS);
  document.querySelector(".versio").textContent = omple(T.versio, { n: VERSIO });
  document.querySelector("[data-acc=colors] .nom-color").textContent = T.color;
  // «Els meus èxits» is not in the menu (David's decision); the end of a session still offers them
  document.querySelector("[data-acc=estils] .nom-estil").textContent = T.estil;
  // PILOT (David's decision): no «Sèries» switch in the menu during the pilot (index.html)
  // document.querySelector("[data-acc=series] .nom-series").textContent = T.series;
  document.querySelector("[data-acc=carregaCodi]").textContent = T.carregaCodi;
  document.querySelector("[data-acc=canviaTema]").textContent = T.canviaTema;
  document.querySelector("[data-acc=menu]").setAttribute("aria-label", T.menu);
  document.getElementById("g-feina").textContent = T.grupFeina;
  document.getElementById("g-aparenca").textContent = T.grupAparenca;
  if (!BETA) document.querySelector(".versio").hidden = true; // the final version shows no number
  marcaAvatar(llegeixEstetica(LS));
  aplicaColor(llegeixColor(LS), document.documentElement, LS); // an unknown stored value → violet
  document.title = T.titol;
}

/** What the whole page listens to: clicks, the form, the clock, leaving the page, another tab. */
function connectaEsdeveniments() {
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
  document.addEventListener(
    "visibilitychange",
    () => rel && rel.r.visible(Date.now(), document.visibilityState === "visible" && !capa)
  );
  // the browser's «Enrere» once the activity has no page of its own to go back to: back to the conversation
  window.addEventListener("popstate", () => capa && tancaCapa());
  // leaving the page: save today's clock (only the clock, only for the same session), or the minutes since the last
  // step would be lost
  window.addEventListener("pagehide", () => {
    if (!D || !model || passiva || !model.avui || model.avui.fi) return;
    anotaTemps();
    try {
      const guardat = store.carrega();
      if (!guardat || !guardat.avui || guardat.avui.inici !== model.avui.inici || guardat.avui.fi) return;
      guardat.avui.rellotge = model.avui.rellotge;
      store.desa(guardat);
    } catch {
      /* no storage: nothing to keep */
    }
  });
  window.addEventListener("storage", (e) => {
    if (!D || !model || MIRA) return;
    const v = P.altra(e, jo);
    if (!v) return;
    passiva = v;
    pinta({ tipus: "altra", retorn: passiva.retorn }, { focus: false });
  });
}

/** Reads content/*.json. False, with the error on screen, when the content cannot be read. */
async function carregaContingut() {
  document.documentElement.setAttribute("data-fase", "dades");
  try {
    const [dlg, dcap, dman, res, er, tm, calendari] = await Promise.all([
      json("content/dialogs/primer-dia.json"),
      json("content/dialogs/capitol.json"),
      json("content/dialogs/manteniment.json"),
      json("content/resources.json"),
      json("content/errors.json"),
      json("content/temes.json"),
      json("content/calendari.json").catch(() => null), // without it, Monday to Friday («Força»)
    ]);
    cal = calendari;
    temes = new Map(tm.temes.map((t) => [t.id, t]));
    errs = er.errors;
    passos = er.passos;
    pausaConversa = res.pausaConversa;
    D = dlg;
    DS = { [dlg.id]: dlg, [dcap.id]: dcap, [dman.id]: dman };
    R = new Map(res.resources.map((r) => [r.id, r]));
    idx = index(er.errors);
  } catch (e) {
    pinta({ tipus: "error", detall: String((e && e.message) || e) }, { focus: false });
    return false;
  }
  return true;
}

/** The memory: what is saved (or a new model), the notices, the return from an activity. */
function carregaMemoria() {
  document.documentElement.setAttribute("data-fase", "memoria");
  store = memoria();
  model = (MIRA && model) || store.carrega() || { ...nouModel(), vocab: "simple" };
  // what the student should know from the start, all in the one notice
  const avisos = [];
  if (!store.disponible) avisos.push(T.senseMemoria);
  if (store.problema === "trencat") avisos.push(T.memoriaTrencada);
  if (store.problema === "nou") avisos.push(T.memoriaNova);
  if (typeof CompressionStream !== "function" || typeof DecompressionStream !== "function") avisos.push(T.senseCodi);
  if (MIRA) avisos.push(T.mira);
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
  // a result that does not count is not ignored in silence: already noted, another activity's…
  if (ret && !ret.error && !rep(ret)) mostraAvis(T.retornIgnorat);
  obreEncarrec();
  anotaTemps();
}

/** The teacher's link (js/engine/encarrec.js): read once, and the address loses it at once, like a return. */
function obreEncarrec() {
  const q = new URLSearchParams(location.search);
  if (!q.has(ENCARREC_PARAM)) return;
  const enc = llegeixEncarrec(q.get(ENCARREC_PARAM), temes);
  q.delete(ENCARREC_PARAM);
  const resta = q.toString();
  history.replaceState(null, "", location.pathname + (resta ? "?" + resta : "") + location.hash);
  const r = enc ? C.aplicaEncarrec(model, enc, ctx()) : { canvi: null };
  if (!r.canvi) return;
  model = r.model;
  sinc();
  desa();
  // what the student is told, once: why the topic changed, and the teacher's message
  const e = model.encarrec;
  const t = temes.get(e.tema);
  const qui = C.docent(model).replace(/^./, (c) => c.toUpperCase());
  const parts = [];
  if (r.canvi === "tema")
    parts.push(posaVars(T.encarrecTema, { qui, elTema: (t.paraules && t.paraules.elTema) || t.titol }));
  if (e.missatge) parts.push(posaVars(T.encarrecMissatge, { qui, missatge: e.missatge }));
  if (parts.length) mostraAvis([avis.hidden ? "" : avis.textContent, ...parts].filter(Boolean).join(" "));
}

let enllacPendent = null; // a class's link opened in a browser with no work yet: it waits for the student's code
/** The class's link (js/io/enllac.js): read once, and the address loses it at once, like a return. */
async function obreIndicacio(frag) {
  if (!esEnllac(frag)) return;
  if (frag === location.hash) history.replaceState(null, "", location.pathname + location.search);
  enllacPendent = null;
  const teFeina = (model.sessions || []).length || ((model.avui && model.avui.done) || []).length;
  if (!teFeina) {
    enllacPendent = frag;
    return mostraAvis(posaVars(T.indicacioSenseFeina, { docent: C.docent(model) }));
  }
  const x = await obreEnllac(frag, model).catch(() => null);
  if (x && x.que !== null) return repIndicacio(x);
  if (!x) return;
  // nothing for them: only that they opened it is kept, for the teacher's table
  model = I.rep(model, { id: x.id, que: "cap", fora: true }, avui()).model;
  desa();
  mostraAvis(posaVars(T.indicacioFora, { docent: C.docent(model) }));
}

/** An instruction of the teacher: kept in the model, and the student is told that there is one. */
async function repIndicacio({ id, que }) {
  const escala = model.temporada && temes.get(model.temporada.tema);
  // one that Maryam cannot do (another topic since then) is none
  const bona = I.esPotFer(que, escala, R) ? que : "cap";
  const { mena, valor } = I.parteix(bona);
  const sabuda = mena === "exemple" && (await jaLiSurt(valor.split(":")[0]));
  const r = I.rep(model, { id, que: bona, sabuda }, avui());
  if (!r.nova) return;
  model = r.model;
  desa();
  const docent = C.docent(model);
  const qui = docent.replace(/^./, (c) => c.toUpperCase());
  // it opens the day's session: on time only before the plan starts
  const cv = model.convo;
  const aTemps = D.id === "capitol" && (!cv || ["docentAra", "hola", "aturada", "temps"].includes(cv.node));
  const quina =
    mena === "cap"
      ? T.indicacioCap
      : sabuda
        ? T.indicacioSabuda
        : aTemps
          ? T.indicacioNova
          : mena === "parla"
            ? T.indicacioParla
            : T.indicacioDespres;
  mostraAvis(posaVars(quina, { qui, docent }));
}

/** Whether the student has overcome a slip since the teacher read their code: by the same rule as his table. */
async function jaLiSurt(tag) {
  try {
    const { SEGUIDES, historia, superada } = await import("./analisi/errades.js?v=174");
    const fets = historia(model.sessions, { R, passos }).get(tag) || [];
    return fets.length >= SEGUIDES && superada(fets, avui());
  } catch {
    return false; // not known: the example is shown
  }
}

/** The teacher's look at a student (MIRA): their code and the instruction come after «#». */
async function entraComAlumne() {
  const [codi, que = "cap"] = decodeURIComponent(location.hash.slice(1)).split("~");
  const r = esRic(codi) ? await descodificaRic(codi, nouModel) : { error: "illegible" };
  if (!r.error) model = I.rep(r.model, { id: "mira", que }, MIRA).model;
}

/** The first screen. False, with the error on screen, when it cannot be drawn. */
function pintaPrimera() {
  try {
    pinta(actual(), { focus: false });
  } catch (e) {
    pinta({ tipus: "error", detall: String((e && e.message) || e) }, { focus: false });
    return false;
  }
  return true;
}

/** What only makes sense once the first screen is there: messages, the minutes, the keyboard, the folding menu. */
function connectaEntrada() {
  window.addEventListener("message", missatge);
  setInterval(() => document.visibilityState === "visible" && model && progres(), 20000); // the time goes on
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !premiObert() && !dos.premiObert()) plegaMenu(); // Escape on the golden window closes only the window
  });
  document.addEventListener("keydown", tecla);
  // a mouse or a finger: the numbers of the answers go away again
  document.addEventListener("pointerdown", () => arrel.classList.remove("teclat"), { passive: true });
  // a click anywhere outside the menu (and outside ☰) folds it, and still does what it was for
  document.addEventListener(
    "click",
    (e) => {
      if (!e.target.closest(".peu, [data-acc=menu]")) plegaMenu({ focus: false });
    },
    true
  );
}

/** The page starts here (js/main.js): listeners and brand, then content, memory, the first screen, and the rest. */
export async function arrenca() {
  const q = new URLSearchParams(location.search);
  if (q.get("simulador") === "1") {
    q.delete("simulador"); // the teacher's page; ?tema= and ?llavor= go with it, and nothing of this browser's student is touched
    const cua = String(q);
    return location.replace(`simulador.html${cua && `?${cua}`}`);
  }
  connectaMenu();
  pintaMarca();
  connectaEsdeveniments();
  if (!(await carregaContingut())) return;
  if (MIRA) await entraComAlumne();
  carregaMemoria();
  await obreIndicacio(location.hash);
  if (!pintaPrimera()) return;
  connectaEntrada();
  if (FRASES) revisaFrases();
}

/** The sentence review: a box under every sentence, of the conversation and of the activities in the layer. */
async function revisaFrases() {
  const F = await import("./frases.js?v=174");
  F.engega({
    web: "guia",
    versio: VERSIO,
    lloc: () => (model && model.convo ? `${model.convo.dialog}:${model.convo.node}` : (vista && vista.tipus) || ""),
    fora: ".qui, .sr, .marca, .ma, .capa-barra, .versio, .llicencia, .detall",
    webs: [...new Set(WEBS.flatMap((w) => [w.origen, w.mirall && new URL(w.mirall).origin]).filter(Boolean))],
    estil: "css/frases.css?v=174",
  });
}
