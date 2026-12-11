/**
 * js/app.js — wires the layers together (ARCHITECTURE.md §2: ui → voice → engine ← io). The only module with side
 * effects besides js/io/: it loads the content, keeps the model, saves it after every step and draws the screen.
 *
 * What the student sees:
 *   · first visit: the dialog from its first turn (with «Ja he parlat amb la Maryam en un altre ordinador»);
 *   · a conversation left halfway (even on another day): the same turn again; an opened activity: «Com t'ha anat?»;
 *   · today's conversation finished: its end and the continuation code;
 *   · a finished conversation from another day, or a code just typed: «Hola de nou!» and the plan.
 * Until the siblings send results back (HANDOUT §5, step 4), the student says how the activity went: the
 * conversation follows that, and the engine keeps it as a hypothesis, not as evidence (font: "alumne").
 * #prova (or ?prova=1) adds, below, the violet box of the mock to choose what the activity returned.
 */
import { nouModel } from "./engine/model.js";
import * as C from "./engine/conversation.js";
import { creaStore } from "./io/store.js";
import { catalogue, codifica, descodifica } from "./io/codec.js";
import { adreca, token } from "./io/launch.js";
import { vistaHTML } from "./ui/screen.js";
import { T } from "./voice/templates.ca.js";
import { omple } from "./voice/narrator.js";
import { VERSIO } from "./versio.js";

const arrel = document.getElementById("torn");
const avis = document.getElementById("avis");
const PROVA = location.hash === "#prova" || new URLSearchParams(location.search).get("prova") === "1";

/** Today, in the student's own time zone. */
function avui() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const ctx = () => ({ day: avui() });

/** How the student says an activity went, until the siblings send the result back (score as a fraction). */
const ANAT = [
  { text: T.anatTotes, res: { score: 1, font: "alumne" } },
  { text: T.anatMajoria, res: { score: 0.8, font: "alumne" } },
  { text: T.anatPoques, res: { score: 0.4, font: "alumne" } },
  { text: T.anatNoPogut, decline: true },
];
/** What a result's condition needs, to simulate it in the test box (as tests/engine.js does). */
const simula = (w) => ("answer" in w ? { answer: w.answer } : "score" in w ? { score: w.score.min } : { codes: { [w.code]: 2 } });

let D, R, cat, store;
let model;
let hist = []; // earlier models of this visit, for «← Enrere» (not saved)
let vista = null; // the view on screen
let tornada = null; // the view to come back to from «El meu codi», the code form or «Començar de nou»
let tk = null; // the token of the activity on screen, before it is opened
let obrint = false; // «Som-hi» was just clicked: a second click must not note the activity twice

async function json(nom) {
  const r = await fetch(nom, { cache: "no-cache" });
  if (!r.ok) throw new Error(`${nom}: ${r.status}`);
  return r.json();
}

function memoria() {
  try {
    return creaStore(window.localStorage);
  } catch (e) {
    return creaStore(null); // the browser refuses even to name its storage: nothing is kept, the day still works
  }
}

function desa() {
  if (!store.desa(model) && store.disponible) mostraAvis(T.senseMemoria);
}

function mostraAvis(text) {
  avis.textContent = text;
  avis.hidden = false;
}

/** The view that corresponds to the model as it is now. */
function actual() {
  if (!model.convo) {
    if (model.nSessions > 0) return { tipus: "benvinguda", dema: model.dema };
    model = C.inicia(D, model, ctx());
    desa();
  }
  const it = C.torn(D, R, model);
  const enrere = hist.length > 0;
  if (it.t === "end") {
    if (model.avui && model.avui.day === avui()) return { tipus: "final", text: it.text, codi: codifica(model, cat) };
    return { tipus: "benvinguda", dema: model.dema };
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
    return { tipus: "activitat", text: it.text, label: it.label, href: adreca(r, tk), enrere };
  }
  const primer = model.nSessions === 0 && !enrere && model.convo.path.length === 1;
  return { tipus: "torn", text: it.text, opcions: it.options, enrere, tincCodi: primer };
}

function pinta(v, { focus = true } = {}) {
  vista = v;
  arrel.innerHTML = vistaHTML(v);
  document.documentElement.setAttribute("data-llest", "1");
  if (focus) {
    const m = document.getElementById("entrada") || document.getElementById("missatge");
    if (m) m.focus();
  }
}

/** A step of the conversation: remember the model for «Enrere», apply the step, save, draw. */
function pas(fer) {
  hist.push(model);
  model = fer(model);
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
  anat: (i) => {
    const n = D.nodes[model.convo.node];
    const r = R.get(n.activity.resource);
    if (!r.returns) return pas((m) => C.retorn(D, R, m, { answer: n.results[i].when.answer }, ctx()));
    const a = ANAT[i];
    return pas((m) => (a.decline ? C.rebutja(D, m, ctx()) : C.retorn(D, R, m, a.res, ctx())));
  },
  prova: (i) => pas((m) => C.retorn(D, R, m, simula(D.nodes[m.convo.node].results[i].when), ctx())),
  enrere: () => {
    if (!hist.length) return;
    model = hist.pop();
    tk = null;
    desa();
    pinta(actual());
  },
  tincCodi: () => {
    tornada = vista;
    pinta({ tipus: "entraCodi" });
  },
  elMeuCodi: () => {
    if (!["codi", "entraCodi", "segur"].includes(vista.tipus)) tornada = vista;
    pinta({ tipus: "codi", codi: codifica(model, cat) });
  },
  deNou: () => {
    if (!["codi", "entraCodi", "segur"].includes(vista.tipus)) tornada = vista;
    pinta({ tipus: "segur" });
  },
  torna: () => pinta(tornada || actual()),
  confirma: () => {
    store.esborra();
    model = nouModel();
    hist = [];
    tk = null;
    pinta(actual());
  },
  comencem: () => pas((m) => C.inicia(D, m, ctx())),
  copia: () => {
    const valor = document.getElementById("codi").textContent;
    const estat = document.getElementById("copiat");
    const mal = () => {
      estat.textContent = T.noCopiat;
      const sel = window.getSelection();
      const rang = document.createRange();
      rang.selectNodeContents(document.getElementById("codi"));
      sel.removeAllRanges();
      sel.addRange(rang);
    };
    try {
      navigator.clipboard.writeText(valor).then(() => (estat.textContent = T.copiat), mal);
    } catch (e) {
      mal();
    }
  },
};

function envia(form) {
  const valor = form.elements.codi.value;
  const r = descodifica(valor, cat, nouModel);
  if (r.error) return pinta({ tipus: "entraCodi", error: r.error, valor });
  model = r.model;
  hist = [];
  tk = null;
  tornada = null;
  desa();
  pinta(actual());
}

function clic(e) {
  if (!D || !model) return; // nothing to act on until the content and the model are there
  const el = e.target.closest("[data-acc]");
  if (!el || el.tagName === "FORM") return;
  const acc = ACCIONS[el.dataset.acc];
  if (!acc) return;
  const i = el.dataset.i === undefined ? undefined : Number(el.dataset.i);
  if (acc(i) !== "deixa") e.preventDefault();
}

async function comenca() {
  document.querySelector(".marca").textContent = T.marca;
  document.querySelector(".amb").textContent = T.ambMaryam;
  document.querySelector(".versio").textContent = omple(T.versio, { n: VERSIO });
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
  try {
    const [dlg, res, sk, er] = await Promise.all([
      json("content/dialogs/primer-dia.json"),
      json("content/resources.json"),
      json("content/skills.json"),
      json("content/errors.json"),
    ]);
    D = dlg;
    R = new Map(res.resources.map((r) => [r.id, r]));
    cat = catalogue(sk.skills.map((s) => s.id), Object.keys(er.errors), [D]);
  } catch (e) {
    pinta({ tipus: "error", detall: String((e && e.message) || e) }, { focus: false });
    return;
  }
  store = memoria();
  if (!store.disponible) mostraAvis(T.senseMemoria);
  model = store.carrega() || nouModel();
  // A conversation saved by an older version of the dialog, or of another dialog, cannot be resumed.
  if (model.convo && (model.convo.dialog !== D.id || !D.nodes[model.convo.node])) {
    model.convo = null;
    model.pending = null;
  }
  pinta(actual(), { focus: false });
}

comenca();
