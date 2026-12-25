/**
 * js/io/retorn.js — what a sibling sends back with «Torna a la Maryam»: https://guia.step-quiz.net/#r1.<app>.<payload>,
 * payload = base64url JSON { tk, act, durada, visible, pauses, preguntes: [{ encert, intents, … }] } (ARCHITECTURE.md §7).
 * Siblings send facts in their own vocabulary; turning them into Maryam's codes is done here. Pure.
 */
import { PAUSES_MAX } from "./rellotge.js?v=159";
import { WEBS } from "../webs.js?v=159";

/** The apps that send results back (js/webs.js). */
export const APPS = WEBS.filter((w) => w.retorna).map((w) => w.app);

/**
 * Whether a result counts: only for the activity on now, once, from its own site and page (`app`, `act`), with the token
 * noted at «Som-hi» or one of the links drawn for it (`obre`: note the opening first). Results are evidence, never marks.
 * motiu: "cap" | "token" | "app" | "act".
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

/** Well done (bona), David's decision: at the first or second attempt (INTENTS_BONA), without help. */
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

const esObjecte = (x) => Boolean(x) && typeof x === "object" && !Array.isArray(x);
const esText = (v, re) => typeof v === "string" && re.test(v);
const esBool = (v) => typeof v === "boolean";
const PREGUNTES_MAX = 100;
const ERRORS_MAX = 20;

const pausesBones = (ps) => Array.isArray(ps) && ps.length <= PAUSES_MAX && ps.every((p) => enter(p, 0, DIA));
const errorsBons = (es) => Array.isArray(es) && es.length <= ERRORS_MAX && es.every((t) => esText(t, ETIQUETA));

/** The fields of a question that may be missing: absent is fine, present it must pass its rule. */
const OPCIONALS = {
  ajuda: esBool,
  segons: (v) => enter(v, 0, DIA),
  id: (v) => esText(v, ID),
  nivell: (v) => enter(v, 1, 9),
  pistes: (v) => enter(v, 0, 20),
  opcions: esBool,
  resolucio: esBool,
  mostres: mostresBones,
  errors: errorsBons,
  // «No recordo res» at a level test opened by Maryam (David's decision): a skipped question, not a mistake
  norecorda: esBool,
  // what the student said of it at the flexible first activity: «Això em surt fàcilment», «Això recordo que em costava»
  diu: (v) => v === "facil" || v === "costava",
};
const opcionalsBons = (p) => Object.entries(OPCIONALS).every(([k, bo]) => p[k] === undefined || bo(p[k]));
const preguntaBona = (p) => esObjecte(p) && esBool(p.encert) && enter(p.intents, 1, 20) && opcionalsBons(p);

/**
 * What the flexible first activity adds (`primera`): `lloc`, the step to work on (one more than its steps: all of them
 * come out); `passos`, what it saw of each step from the first; `mirats`, the steps already explained, with no need to
 * explain them again; `explicacions`, what the student said at the end of each worked example; `paraula`, the trust in
 * the student's word (operacions js/confianca.js).
 */
const VISTOS = ["surt", "recuperat", "diu", "treball", "nose"];
export const passosVistos = (ps) => Array.isArray(ps) && enter(ps.length, 1, 9) && ps.every((x) => VISTOS.includes(x));
export const passosMirats = (ns) => Array.isArray(ns) && ns.length <= 9 && ns.every((n) => enter(n, 1, 9));
/** «Ara ho veig clar», «Ara ho recordo», «Encara no ho veig clar», «M'havia despistat», «Vull veure'n una altra». */
const FINALS = ["clar", "recordo", "encaraNo", "despistat", "altra"];
export const explicacionsBones = (xs) =>
  Array.isArray(xs) && xs.length <= 18 && xs.every((x) => esObjecte(x) && enter(x.pas, 1, 9) && FINALS.includes(x.diu));
export const paraulaBona = (c) =>
  esObjecte(c) &&
  [c.a, c.b].every((v) => typeof v === "number" && v >= 1 && v < 100) &&
  [c.dites, c.certes, c.mitges].every((v) => enter(v, 0, 9999)) &&
  c.certes + c.mitges <= c.dites;
const primeraBona = (p) =>
  esObjecte(p) &&
  passosVistos(p.passos) &&
  enter(p.lloc, 1, p.passos.length + 1) &&
  passosMirats(p.mirats) &&
  explicacionsBones(p.explicacions) &&
  paraulaBona(p.paraula);

/** The first thing wrong with a payload, or null; the families are checked in a fixed order: form, token, act, time, questions, first activity. */
function falla(d) {
  if (!esObjecte(d)) return "forma";
  if (!esText(d.tk, TOKEN)) return "token";
  if (!esText(d.act, ID)) return "act";
  if (!enter(d.durada, 0, DIA) || !enter(d.visible, 0, DIA) || !pausesBones(d.pauses)) return "temps";
  const qs = d.preguntes;
  if (!Array.isArray(qs) || qs.length > PREGUNTES_MAX || !qs.every(preguntaBona)) return "preguntes";
  if (d.primera !== undefined && !primeraBona(d.primera)) return "primera";
  return null;
}

function llegeixPrimera({ lloc, passos, mirats, explicacions, paraula }) {
  const { a, b, dites, certes, mitges } = paraula;
  return {
    lloc,
    passos: passos.slice(),
    mirats: mirats.slice(),
    explicacions: explicacions.map(({ pas, diu }) => ({ pas, diu })),
    paraula: { a, b, dites, certes, mitges },
  };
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
      ...(p.norecorda ? { norecorda: true } : {}),
      ...(p.diu ? { diu: p.diu } : {}),
      ...(p.mostres && p.mostres.length ? { mostres: p.mostres.map((m) => ({ ...m })) } : {}),
    })),
    ...(d.primera ? { primera: llegeixPrimera(d.primera) } : {}),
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

/** A tag may stand for several of Maryam's codes (it counts for each); a tag with no code counts for none. */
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
    ...(ret.primera ? { primera: ret.primera } : {}),
  };
}
