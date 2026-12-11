/**
 * js/engine/conversation.js — walks a dialog (content/dialogs/*.json, ARCHITECTURE.md §3.5) over the learner model.
 * Pure: the dialog (D), the resource catalog (R: id → resource), the model and ctx ({ day }) come in; a new model
 * or an intent goes out. The engine never reads the clock, the screen or the storage.
 *
 *   inicia(D, model, ctx)              → model   (today's session starts at D.start)
 *   torn(D, R, model)                  → intent  (what Maryam says and offers now)
 *   tria(D, model, i, ctx)             → model   (the student picked option i)
 *   obre(D, R, model, token)           → model   (the activity is opened; Maryam waits)
 *   rebutja(D, model, ctx)             → model   (the student said «Ara no» to the activity)
 *   retorn(D, R, model, res, ctx)      → model   (the activity came back: { score } and/or { codes }, or { answer })
 *                                                 res.font = "alumne": the student said it, nothing measured it
 *                                                 (until the siblings return results): the conversation follows
 *                                                 the matching result, but its evidence counts only as hypotheses.
 *
 * Intents (§6): { t: "say" | "choose" | "self", node, text, options: [{ text, apart }], skill? }
 *               { t: "activity", node, text, label, minutes, purpose, resource, url, returns }
 *               { t: "end", node, text }
 * Texts keep their marks (\n, \b, \u); the narrator renders them.
 */
import { aplica, copia, skill } from "./model.js";

const node = (D, model) => {
  const id = model.convo && model.convo.node;
  if (!id || !D.nodes[id]) throw new Error(`conversa: torn desconegut ${id}`);
  return D.nodes[id];
};

/** Moves the conversation to node `to`; closing the session when it is an end node. */
function ves(D, model, to) {
  if (!D.nodes[to]) throw new Error(`conversa: el torn ${to} no existeix`);
  const m = copia(model);
  m.convo.node = to;
  m.convo.path.push(to);
  if (D.nodes[to].type === "end" && m.avui) {
    const { day, minutes, feeling, challenge, done } = m.avui;
    m.sessions.push({ day, minutes, feeling, challenge, done, dialog: D.id, dema: m.dema });
    m.nSessions = (m.nSessions || 0) + 1;
  }
  return m;
}

export function inicia(D, model, ctx) {
  const m = copia(model);
  m.convo = { dialog: D.id, node: D.start, path: [D.start] };
  m.avui = { day: ctx.day, minutes: null, feeling: null, challenge: null, done: [] };
  m.pending = null;
  m.dema = null; // today's conversation sets the next plan (the previous one is kept in sessions)
  return m;
}

/** The end text: {dema} becomes tomorrow's plan (+ the challenge suffix if the student asked for harder work). */
function textFinal(D, model, text) {
  const pla = (model.dema || D.defaults.tomorrow) + (model.avui && model.avui.challenge === "up" ? D.defaults.challengeUp : "");
  return text.split("{dema}").join(pla);
}

export function torn(D, R, model) {
  const n = node(D, model);
  const id = model.convo.node;
  if (n.type === "end") return { t: "end", node: id, text: textFinal(D, model, n.text) };
  if (n.type === "activity") {
    const r = R.get(n.activity.resource);
    if (!r) throw new Error(`conversa: recurs desconegut ${n.activity.resource}`);
    const { label, minutes, purpose, resource } = n.activity;
    return { t: "activity", node: id, text: n.text, label, minutes, purpose, resource, url: r.url, returns: r.returns };
  }
  const intent = { t: n.type, node: id, text: n.text, options: n.options.map((o) => ({ text: o.text, apart: !!o.apart })) };
  if (n.type === "self") intent.skill = n.skill;
  return intent;
}

export function tria(D, model, i, ctx) {
  const n = node(D, model);
  const o = (n.options || [])[i];
  if (!o) throw new Error(`conversa: el torn ${model.convo.node} no té l'opció ${i}`);
  let m = aplica(model, o.effects, ctx);
  if (n.type === "self") {
    const s = skill(m, n.skill);
    s.self = o.report;
    m.skills[n.skill] = s;
  }
  return ves(D, m, o.to);
}

export function obre(D, R, model, token) {
  const n = node(D, model);
  if (n.type !== "activity") throw new Error("conversa: aquest torn no és una activitat");
  const m = copia(model);
  m.pending = { token, resource: n.activity.resource, node: model.convo.node };
  return m;
}

export function rebutja(D, model, ctx) {
  const n = node(D, model);
  if (n.type !== "activity") throw new Error("conversa: aquest torn no és una activitat");
  const dec = D.defaults.decline;
  const m = copia(model);
  m.pending = null;
  if (!m.dema) m.dema = dec.tomorrow;
  return ves(D, m, dec.to);
}

/** The error code that appears most often in a return ({ CODE: times }); null if there is none. */
export function dominant(codes) {
  let best = null;
  for (const [c, n] of Object.entries(codes || {})) if (best === null || n > codes[best]) best = c;
  return best;
}

/** Whether a result condition (`when`) holds for a return. */
export function coincideix(when, res) {
  const w = when || {};
  if ("answer" in w) return res.answer === w.answer;
  if ("score" in w) return typeof res.score === "number" && res.score >= w.score.min;
  if ("code" in w) return dominant(res.codes) === w.code;
  return true;
}

/** Effects of a result the student reported: evidence becomes a hypothesis (ok, learn → claims; gap → suspect). */
export function comHipotesi(effects) {
  const e = { ...(effects || {}) };
  if (e.ev) {
    e.hyp = { ...(e.hyp || {}) };
    for (const [s, v] of Object.entries(e.ev)) e.hyp[s] = v.startsWith("gap") ? "suspect" : "claims";
    delete e.ev;
  }
  return e;
}

export function retorn(D, R, model, res, ctx) {
  const n = node(D, model);
  if (n.type !== "activity") throw new Error("conversa: aquest torn no és una activitat");
  const hit = n.results.find((r) => coincideix(r.when, res));
  let m = copia(model);
  m.pending = null;
  if (m.avui) m.avui.done.push({ resource: n.activity.resource, ...res });
  if (hit) return ves(D, aplica(m, res.font === "alumne" ? comHipotesi(hit.effects) : hit.effects, ctx), hit.to);
  // No condition holds: Maryam does not pretend to know what happened; the session closes and the plan stays.
  const nm = D.defaults.noMatch;
  if (!m.dema) m.dema = nm.tomorrow;
  return ves(D, m, nm.to);
}
