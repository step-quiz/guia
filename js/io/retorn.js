/**
 * js/io/retorn.js — what a sibling site sends back with «Torna a la Maryam» (ARCHITECTURE.md §7). Pure.
 *
 * The button opens https://guia.step-quiz.net/#r1.<app>.<payload>, with app = operacions | repas and
 * payload = base64url (no padding) of the UTF-8 JSON
 *   { tk, act, durada, visible, pauses: [s…],
 *     preguntes: [{ encert, intents, ajuda?, segons?, errors?: [ETIQUETA…], id?, nivell?, pistes?, opcions?,
 *                   resolucio?, mostres? }] }
 *     (nivell: the level of Maryam's ladder, 1–9: in step-quiz.net's level test and in every equations set it opens,
 *     whose questions mix earlier levels; pistes, 0–20: hints opened; opcions: «Mostra'm les opcions» asked;
 *     resolucio: the worked solution opened — repas; mostres: up to 2 samples of a failed answer, { eq, etiqueta,
 *     escrit, bo } — operacions' equations. These are for the teacher's analyser only, never for a decision;
 *     ARCHITECTURE §4.1, §7.2)
 * The siblings send facts in their own vocabulary; turning them into Maryam's codes is done here.
 *
 *   llegeix(hash)       → null (the address is not a return) | { error } | the return, checked and normalised
 *   escriu(app, dades)  → the hash a sibling builds (the reference encoder: the tests use it)
 *   index(errors)       → { app: { etiqueta: [codis de Maryam] } } from content/errors.json (lists "repas" and
 *                         "operacions"; operacions tags go as "<pàgina>:<ETIQUETA>", since each of its activities
 *                         has its own catalogue)
 *   tradueix(ret, idx)  → the engine's `res`: { font: "web", app, act, durada, visible, pauses,
 *                                               preguntes: [{ …, bona, codis }] }
 *   accepta(model, actual, R, ret) → { ok: true, obre } | { motiu }   whether Maryam takes this result (below)
 */
import { PAUSES_MAX } from "./rellotge.js?v=114";
import { WEBS } from "../webs.js?v=114";

/** The apps that send results back (js/webs.js). */
export const APPS = WEBS.filter((w) => w.retorna).map((w) => w.app);

/**
 * Whether a result counts. `actual`: { node, resource } of the activity the
 * conversation is on now, or null. It counts for that activity only, once, and only from its own site and page:
 *   · the token Maryam noted when the student pressed «Som-hi» (model.pending), or
 *   · one of the tokens of the links she has drawn for that activity (model.ofertes, the last OFERTES_MAX): the
 *     student opened the link without «Som-hi» (long press → «obre en una pestanya nova», the context menu) or
 *     went «← Enrere» after it. `obre: true`: note the opening first, as the click would have.
 *   · ret.app = the resource's app, and ret.act = the resource's `act` (content/resources.json: the sibling's page,
 *     «equacions»; repas: «full5.primer_grau»), so a result of another page or block is not taken for this one.
 * motiu: "cap" (no activity on now), "token", "app", "act". The token is in the activity's address (anyone with the
 * link has it) and a code is not a signature: results are evidence for the student, never marks.
 */
export const OFERTES_MAX = 5;
export function accepta(model, actual, R, ret) {
  if (!actual || !ret) return { motiu: "cap" };
  const p = model.pending;
  let obre = false;
  if (p) {
    if (p.token !== ret.tk || p.node !== actual.node) return { motiu: "token" };
  } else if (
    (model.ofertes || []).some(
      (o) => o && o.token === ret.tk && o.node === actual.node && o.resource === actual.resource
    )
  ) {
    obre = true;
  } else return { motiu: "token" };
  const r = R.get(p ? p.resource : actual.resource);
  if (!r || r.app !== ret.app) return { motiu: "app" };
  if (r.act && r.act !== ret.act) return { motiu: "act" };
  return { ok: true, obre };
}
const PREFIX = "#r1.";

/**
 * When a question counts as well done (bona). David's decision: «a la primera o a la segona, sense ajuda»
 * (INTENTS_BONA = 2: not the first attempt only). Help is «Mira com es resol» opened (step-quiz.net) or a hint
 * (repas): such a question is being learnt, not yet known.
 */
export const INTENTS_BONA = 2;
export const bona = (p) => p.encert && p.intents <= INTENTS_BONA && !p.ajuda;

const TOKEN = /^[0-9A-Z]{8}$/;
const ID = /^[\w.-]{1,40}$/;
const ETIQUETA = /^[A-Z][A-Z0-9_]{0,39}$/;
const DIA = 86400;
const enter = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

function bytesDe(b64) {
  if (!/^[A-Za-z0-9_-]+$/.test(b64)) throw new Error("base64url");
  const b = b64.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b + "===".slice((b.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function b64De(bytes) {
  let bin = "";
  for (const x of bytes) bin += String.fromCharCode(x);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// A failed answer's sample, for the teacher's analyser only («Per comentar a classe»): the equation as plain text,
// the slip's tag (the most specific one: PARENTESI_SUMA, DEN_SIGNE… else the step's PAS_*), the value written and the expected one. At most 2 per question; Maryam never decides by it.
const MOSTRES_MAX = 2;
const TEXT_EQ = /^[^\u0000-\u001f<>]{1,80}$/;
const valor = (v) => enter(v, -1e6, 1e6);
const mostresBones = (ms) =>
  Array.isArray(ms) &&
  ms.length <= MOSTRES_MAX &&
  ms.every(
    (m) =>
      m &&
      typeof m === "object" &&
      typeof m.eq === "string" &&
      TEXT_EQ.test(m.eq) &&
      typeof m.etiqueta === "string" &&
      ETIQUETA.test(m.etiqueta) &&
      valor(m.escrit) &&
      valor(m.bo) &&
      Object.keys(m).length === 4
  );

/** The first thing wrong with a payload, or null. Anything unexpected rejects the whole return. */
function falla(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return "forma";
  if (typeof d.tk !== "string" || !TOKEN.test(d.tk)) return "token";
  if (typeof d.act !== "string" || !ID.test(d.act)) return "act";
  if (!enter(d.durada, 0, DIA) || !enter(d.visible, 0, DIA)) return "temps";
  if (!Array.isArray(d.pauses) || d.pauses.length > PAUSES_MAX || !d.pauses.every((p) => enter(p, 0, DIA)))
    return "temps";
  if (!Array.isArray(d.preguntes) || d.preguntes.length > 100) return "preguntes";
  for (const p of d.preguntes) {
    if (!p || typeof p !== "object" || typeof p.encert !== "boolean" || !enter(p.intents, 1, 20)) return "preguntes";
    if (p.ajuda !== undefined && typeof p.ajuda !== "boolean") return "preguntes";
    if (p.segons !== undefined && !enter(p.segons, 0, DIA)) return "preguntes";
    if (p.id !== undefined && (typeof p.id !== "string" || !ID.test(p.id))) return "preguntes";
    if (p.nivell !== undefined && !enter(p.nivell, 1, 9)) return "preguntes";
    if (p.pistes !== undefined && !enter(p.pistes, 0, 20)) return "preguntes";
    if (p.opcions !== undefined && typeof p.opcions !== "boolean") return "preguntes";
    if (p.resolucio !== undefined && typeof p.resolucio !== "boolean") return "preguntes";
    if (p.mostres !== undefined && !mostresBones(p.mostres)) return "preguntes";
    if (
      p.errors !== undefined &&
      !(
        Array.isArray(p.errors) &&
        p.errors.length <= 20 &&
        p.errors.every((t) => typeof t === "string" && ETIQUETA.test(t))
      )
    )
      return "preguntes";
  }
  return null;
}

export function llegeix(hash) {
  if (typeof hash !== "string" || !hash.startsWith(PREFIX)) return null;
  const resta = hash.slice(PREFIX.length);
  const i = resta.indexOf(".");
  if (i < 0) return { error: "forma" };
  const app = resta.slice(0, i);
  if (!APPS.includes(app)) return { error: "app" };
  let d;
  try {
    d = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytesDe(resta.slice(i + 1))));
  } catch {
    return { error: "illegible" };
  }
  const error = falla(d);
  if (error) return { error };
  return {
    app,
    tk: d.tk,
    act: d.act,
    durada: d.durada,
    visible: d.visible,
    pauses: d.pauses.slice(),
    preguntes: d.preguntes.map((p) => ({
      encert: p.encert,
      intents: p.intents,
      ajuda: p.ajuda === true,
      segons: p.segons === undefined ? null : p.segons,
      errors: (p.errors || []).slice(),
      ...(p.id === undefined ? {} : { id: p.id }),
      ...(p.nivell === undefined ? {} : { nivell: p.nivell }),
      ...(p.pistes ? { pistes: p.pistes } : {}),
      ...(p.opcions ? { opcions: true } : {}),
      ...(p.resolucio ? { resolucio: true } : {}),
      ...(p.mostres && p.mostres.length ? { mostres: p.mostres.map((m) => ({ ...m })) } : {}),
    })),
  };
}

export function escriu(app, dades) {
  return PREFIX + app + "." + b64De(new TextEncoder().encode(JSON.stringify(dades)));
}

export function index(errors) {
  const idx = Object.fromEntries(APPS.map((a) => [a, {}]));
  for (const [codi, e] of Object.entries(errors))
    for (const app of APPS) for (const t of e[app] || []) (idx[app][t] = idx[app][t] || []).push(codi);
  return idx;
}

/**
 * A tag may stand for more than one of Maryam's codes (repas PARENTESI_NO_DISTRIBUIT is both ENT_MENYS_PARENTESI
 * and ALG_DISTRIB_INCOMPLETA): it counts for each of them, and the dialog's results decide (js/engine/conversation.js,
 * coincideix). A tag with no code is kept in `errors` and counts for none.
 */
export function tradueix(ret, idx) {
  const taula = idx[ret.app] || {};
  const clau = (t) => (ret.app === "operacions" ? `${ret.act}:${t}` : t);
  return {
    font: "web",
    app: ret.app,
    act: ret.act,
    // the activity's token: operacions seeds every question with it, so the analyser can rebuild the statements
    tk: ret.tk,
    durada: ret.durada,
    visible: ret.visible,
    pauses: ret.pauses,
    preguntes: ret.preguntes.map((p) => ({
      ...p,
      bona: bona(p),
      codis: p.errors.flatMap((t) => taula[clau(t)] || []),
    })),
  };
}
