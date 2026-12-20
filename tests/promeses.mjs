/**
 * tests/promeses.mjs — Maryam keeps her word (version 98; David, 2026-12-19: «La tornes a fer amb calma?» → «Sí, amb
 * calma» → «Ja has acabat la sessió d'avui»). An exhaustive walk of the three dialogs, memoised by state, for every
 * topic of content/temes.json, every starting level and the usual situations of a season (a level that stalls, a
 * detour, a review due, the last chapter, two days of «Ho deixem per avui», a finished topic), with every answer of
 * every turn (15, 30 and 45 minutes included) and, at every activity, what can come back: «Ja ho he vist» / «No ho he
 * pogut veure», a set well done, a weak one, a weak one that took 15 minutes, a self-report, too few questions, a set
 * answered at random, «Ara no». Invariants:
 *   P1 an answer that accepts an activity again («@activitat»: «Sí, amb calma», «Sí, en faig més», «Practiquem-ho»)
 *      opens that same activity, at once;
 *   P2 a turn whose words promise something for today (PROMESES: «Tornem al pas actual», «avui el practicarem», «torna-
 *      ho a provar», «Continuem ara?» → «Sí, continuem», «Un pas nou», «Avui no: fem un repàs», the minutes…) is followed
 *      by an activity before the session ends;
 *   P3 no walk loops (MAX turns).
 * Every violation is listed with its path. ÚS: node tests/promeses.mjs (també des de tests/run-all.js)
 */
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DS = {
  "primer-dia": llegeix("content/dialogs/primer-dia.json"),
  capitol: llegeix("content/dialogs/capitol.json"),
  manteniment: llegeix("content/dialogs/manteniment.json"),
};
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const DIA = "2027-02-15";
const ctx = { day: DIA, ara: Date.parse(DIA) + 17 * 3600e3, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS };

// The turns whose words promise work for today: dialog → node → what keeps the promise, for every answer (an array of
// the plan's steps, `pas`, one of which must come before the session ends; true: any activity) or by answer text.
const DIA_PAS = ["resolucio", "practica"]; // the step of the day: its worked example or a set of it
const PROMESES = {
  "primer-dia": { seguim: true }, // «Continuem ara?» → «Sí, continuem»
  capitol: {
    temps: true, // the minutes chosen: a session
    baixaBe: DIA_PAS, // «Tornem al d'ara.»
    comprovaBe: DIA_PAS, // «Tornem {aElTema}.»
    embranzidaBe: DIA_PAS, // «Tornem al pas actual.»
    embranzidaMal: DIA_PAS, // «avui el practicarem»
    repasAraMal: DIA_PAS, // «Avui hi tornarem.»
    malament: ["practica"], // «… i torna-ho a provar.»
    complet: ["final"], // «Ara hem de fer un tancament.»
    triaDia: { "Un repàs": ["repas"], "Un pas nou": DIA_PAS, "M'és igual": true },
    problemes: { Sí: ["practica"], "Encara no": true },
  },
  manteniment: { nouTema: { "Avui no: fem un repàs": ["mRepas", "mProblemes"] } },
};
const MAX = 70;

const q = (bona, extra = {}) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis: [], bona, segons: 40, ...extra });
const tanda = (n, bones, durada = 40 * n) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < bones)), durada, visible: durada, pauses: [] });
const atzar = (n) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < 1, { segons: 3 })), durada: 3 * n + 2, visible: 3 * n, pauses: [] });
/** A level test that passes its first `k` steps (operacions stops at the first question not well done). */
function prova(escala, k) {
  const pe = escala.provaEscala;
  const passos = pe ? pe.passos : [1, 2, 3, 4, 5];
  const per = (i) => (pe && Array.isArray(pe.perPas) ? pe.perPas[i] : (pe && pe.perPas) || 3);
  const preguntes = [];
  for (let i = 0; i < passos.length && i <= k; i++)
    for (let j = 0; j < per(i); j++) preguntes.push(q(i < k, { nivell: passos[i] }));
  return { font: "web", preguntes: i0(preguntes), durada: 400, visible: 390, pauses: [] };
}
const i0 = (ps) => {
  const f = ps.findIndex((p) => !p.bona);
  return f < 0 ? ps : ps.slice(0, f + 1);
};

/** What can come back from the activity on screen. */
function retorns(D, it, m) {
  const r = R.get(it.resource);
  // the last: no result matches (→ «obert», «Practiquem-ho»), once a session (twice is «Ara no» by design)
  const rar = !((m.avui && m.avui.repetides) || []).length ? [{ score: 0.5, font: "web" }] : [];
  if (!r.returns) return [{ answer: "fet" }, { answer: "no" }, "araNo", ...rar];
  const t = m.temporada && temes.get(m.temporada.tema);
  const pas = D.nodes[m.convo.node] && C.pasDe(D.nodes[m.convo.node]);
  if (t && (pas === "prova" || pas === "final" || it.resource === t.prova)) {
    const n = (t.provaEscala ? t.provaEscala.passos : [1, 2, 3, 4, 5]).length;
    const poques = r.minim ? [{ ...prova(t, 0), preguntes: [] }] : []; // nothing answered: «En pots fer algun més?»
    return [prova(t, 0), prova(t, 1), prova(t, n), { score: 1, font: "alumne" }, "araNo", ...poques];
  }
  const n = r.repas ? 3 : r.minim || 5;
  const avui = (m.avui && m.avui.done) || [];
  const aCop = !avui.some((d) => d.atzar); // at random: once a day is enough to walk where it leads
  return [
    tanda(n, n),
    tanda(n, n - 1), // 4 of 5 (well done), 2 of 3 (a review «Gairebé tot bé»)
    tanda(n, 1),
    tanda(n, 1, 900), // a weak set that took 15 minutes: the time is gone
    tanda(n, n, 900), // a good one, as slow
    { score: 0.4, font: "alumne" },
    "araNo",
    ...(r.minim && !(m.convo && m.convo.parcial) ? [tanda(r.minim - 1, 0)] : []),
    ...(aCop ? [atzar(n)] : []),
  ];
}

// A seeded generator (mulberry32): the same walks every run.
function llavor(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const errors = [];
const vistos = new Set(); // the violations already listed (one line each: the message)
let sessions = 0;
const arestes = new Map(); // "dialog:node→option text" → times taken
function falla(msg, cami) {
  if (vistos.has(msg)) return;
  vistos.add(msg);
  if (errors.length < 40) errors.push(`${msg}\n      ${cami.slice(-26).join(" → ")}`);
}

const etiqueta = (res) =>
  res === "araNo" ? "ara no" : res.answer || (res.font === "alumne" ? "diu" : !res.preguntes ? "sense resultat"
    : `${res.preguntes.filter((p) => p.bona).length}/${res.preguntes.length}${res.durada >= 600 ? " lenta" : ""}`);

/** One session to its end, every choice taken by `atzar` (a seeded generator); the invariants on the way. */
function sessio(m, rnd, nom) {
  let deute = null;
  const cami = [nom];
  for (let k = 0; k <= MAX; k++) {
    const D = DS[m.convo.dialog];
    const it = C.torn(D, R, m, temes);
    const node = m.convo.node;
    const lloc = `${m.convo.dialog === "capitol" ? "" : m.convo.dialog + ":"}${node}`;
    if (it.t === "end") {
      sessions++;
      if (deute) falla(`P2 «${deute.nom}» promet ${deute.pas === true ? "una activitat" : deute.pas.join(" o ")} per avui, i la sessió s'acaba sense`, [...cami, lloc]);
      return m;
    }
    cami.push(lloc);
    if (it.t === "activity") {
      const pas = D.nodes[node].type === "pla" ? C.pasDe(D.nodes[node]) : "activitat";
      // «Un repàs» is kept by the review at the start (repasAra) as well
      if (deute && (deute.pas === true || deute.pas.includes(pas) || (deute.pas.includes("repas") && pas === "repasAra"))) deute = null;
      const rs = retorns(D, it, m);
      const res = rs[Math.floor(rnd() * rs.length)];
      if (res === "araNo") deute = null; // the student leaves: the promise was offered, not broken
      const obert = C.obre(D, R, m, "ABCD2345");
      const abans = m;
      m = res === "araNo" ? C.rebutja(D, obert, ctx) : C.retorn(D, R, obert, res, ctx);
      if (m.avui && m.avui.plantat && !(abans.avui && abans.avui.plantat)) deute = null; // too few twice: as «Ara no»
      cami.push(`[${etiqueta(res)}]`);
      continue;
    }
    const i = Math.floor(rnd() * it.options.length);
    const n = D.nodes[node];
    // the dialog's own answer (its words still with {…}); a topic's answers (`temes`) are not in `options`
    const opt = n.options && n.options.length === it.options.length ? n.options[i] : { text: it.options[i].text };
    const o = { text: opt.text };
    const clau = `${m.convo.dialog}:${node} → «${o.text}»`;
    arestes.set(clau, (arestes.get(clau) || 0) + 1);
    const nou = C.tria(D, m, i, ctx);
    cami.push(`«${o.text}»`);
    // the student leaves the plan («Ara no», «No, ho deixem per a la propera sessió», «Ho deixem aquí»): no debt left
    if (nou.avui && nou.avui.plantat && !(m.avui && m.avui.plantat)) deute = null;
    if (opt.to === "@activitat") {
      // P1: the same activity, at once
      const abans = C.activitat(D, { ...m, convo: { ...m.convo, node: m.convo.activitat, pla: m.convo.plaActivitat } });
      const ara = nou.convo && DS[nou.convo.dialog] && C.activitat(DS[nou.convo.dialog], nou);
      if (!ara) falla(`P1 ${clau}: no obre cap activitat, va a ${nou.convo && nou.convo.node}`, [...cami, nou.convo && nou.convo.node]);
      else if (abans && ara.resource !== abans.resource) falla(`P1 ${clau}: obre una altra activitat (${ara.resource})`, cami);
      deute = null; // the student chose to spend the time on it again: what was promised before may not fit any more
    }
    const p = (PROMESES[m.convo.dialog] || {})[node];
    const que = p === true || Array.isArray(p) ? p : p && p[o.text];
    if (que) deute = { nom: `${node}: ${o.text}`, pas: que };
    m = nou;
  }
  falla(`P3 massa torns (${nom})`, cami);
  return m;
}

// A season of `tema` started on 2027-01-11 at `inicial`, in one of the situations of a chapter.
function temporada(t, inicial, cas) {
  let m = T.durada(T.fixaInicial(T.comenca(nouModel(), t.id, "2027-01-11"), inicial, t, "2027-01-11"), 6);
  m.profile.docent = "professora";
  const ok = [{ day: "2026-12-01", r: "ok" }, { day: "2026-12-02", r: "ok" }];
  if (cas === "darrer") m.temporada.fets = Array.from({ length: 5 }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
  else m.temporada.fets = [{ day: "2027-01-12", minuts: 20, talls: 0 }]; // chapter 2: no repetition of the start
  if (cas === "senseDocent") delete m.profile.docent; // a student who began before Maryam asked (docentAra)
  // mastered by sets long ago: a review is due (one level above the start: the start's own are only assumed)
  const dominats = { repas: inicial + 1, embranzida: inicial, complet: T.maxim(t), gairebe: T.maxim(t) - 1 }[cas] || 0;
  for (const l of t.nivells.filter((l) => l.n >= 1 && l.n <= dominats)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [...ok], errs: {} };
  const nivell = t.nivells.find((l) => l.n === T.nivellActual(m, t));
  if (nivell && ["fluix", "desviat", "embranzida"].includes(cas)) {
    const k = cas === "embranzida" ? T.TANDES_EMBRANZIDA : T.TANDES_FLUIXES;
    for (const s of nivell.skills) m.skills[s] = { st: "gap", hyp: null, self: null, ev: Array.from({ length: k }, (_, i) => ({ day: `2027-02-0${2 + i}`, r: "gap" })), errs: {} };
    for (const id of T.pissarres(nivell)) m.sessions.push({ day: "2027-01-12", done: [{ resource: id, answer: "fet" }], temporada: m.temporada.n });
    if (cas === "embranzida") m.temporada.comprovats = [nivell.n];
    if (cas === "desviat" && nivell.prerequisit) {
      const r = R.get(nivell.prerequisit);
      m = T.comprovat(m, { nivell: nivell.n, resource: r.id, skills: r.skills, nom: "" }, true, "2027-02-10");
    }
  }
  return m;
}

const N = Number(process.env.PROMESES_N || 40); // walks per start
const NOMES = process.env.PROMESES_NOMES; // e.g. "equacions:2:fluix": one start only (debugging)
const mostra = (nom) => !NOMES || nom.startsWith(NOMES);
let inicis = 0;
let s0 = 1;
const recorre = (nom, fes) => {
  if (!mostra(nom)) return;
  inicis++;
  for (let k = 0; k < N; k++) fes(llavor(s0++));
};
// 1. The first day of a new student: every topic, every test result, on into chapter 1
recorre("primer-dia", (rnd) => sessio(C.inicia(DS["primer-dia"], nouModel(), ctx), rnd, "primer-dia"));
// 2. The chapters of every topic, from every start, in every situation; then the next two days
for (const t of temes.values())
  for (let inicial = 0; inicial < T.maxim(t); inicial++)
    for (const cas of ["", "fluix", "desviat", "repas", "darrer", "embranzida", "complet", "gairebe", "senseDocent"]) {
      const nom = `${t.id}:${inicial}:${cas || "normal"}`;
      recorre(nom, (rnd) => {
        let m = temporada(t, inicial, cas);
        for (const d of [DIA, "2027-02-16", "2027-02-17"]) {
          const c = { ...ctx, day: d, ara: Date.parse(d) + 17 * 3600e3 };
          m = sessio(C.inicia(C.triaDialeg(DS, m, d), m, c), rnd, `${nom} ${d}`);
          m = { ...m, avui: null, convo: null, pending: null };
          if (!m.temporada) break;
        }
      });
    }
// 3. A finished topic: the maintenance visits (reviews due, none due, every topic finished)
const domina = (m, t, dies) => {
  for (const l of t.nivells.filter((x) => x.n >= 1))
    for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: dies.map((day) => ({ day, r: "ok" })), errs: {} };
};
for (const t of temes.values())
  for (const cas of ["vell", "recent", "tots"])
    recorre(`${t.id}:acabat:${cas}`, (rnd) => {
      const m = nouModel();
      m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professora" };
      for (const u of cas === "tots" ? temes.values() : [t]) domina(m, u, cas === "recent" ? ["2027-02-13", "2027-02-14"] : ["2026-12-01", "2026-12-02"]);
      m.acabat = { tema: t.id, day: "2027-01-13" };
      if (cas === "recent") m.sessions = [{ day: "2027-02-14", done: [{ resource: "repas.full5.problemes.equacions", ...tanda(5, 5) }] }];
      sessio(C.inicia(C.triaDialeg(DS, m, DIA), m, ctx), rnd, `${t.id} acabat ${cas}`);
    });

// Every answer of every dialog was taken at least once (the walk covers the whole graph, not only its usual paths)
const totes = [];
for (const [id, D] of Object.entries(DS))
  for (const [k, n] of Object.entries(D.nodes))
    for (const o of n.options || []) totes.push(`${id}:${k} → «${o.text}»`);
const mai = NOMES ? [] : totes.filter((a) => !arestes.has(a));

if (errors.length) {
  console.log(`✗ promeses: ${errors.length}${errors.length >= 40 ? "+" : ""} casos\n` + errors.map((e) => "  ✗ " + e).join("\n"));
  process.exit(1);
}
// (never taken, by design or too rare for a walk: «Sí, continuem» is answered by itself after the level test, a new school
// year, the first day's «En pots fer algun més?» and «Avui n'has fet bé…», «complet» in the middle of a session)
if (mai.length && process.env.PROMESES_MAI) console.log(`  (respostes que cap passejada no ha triat: ${mai.join("; ")})`);
console.log(`Promeses correctes: ${inicis} inicis, ${sessions} sessions, ${totes.length - mai.length} de ${totes.length} respostes triades; cada «@activitat» obre la mateixa activitat i cada promesa per avui arriba a una activitat.`);
