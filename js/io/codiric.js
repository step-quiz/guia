/**
 * js/io/codiric.js — the rich continuation code (version 2; David's decision A1 of 2026-12-11, HANDOUT §4d).
 * Everything Maryam knows about a student, in one long text that is only ever copied and pasted, never shown:
 * the model (profile, goal, every skill with all its evidence, calibration, tomorrow's plan) and EVERY session
 * with what each activity returned (each question: right or not, attempts, help, seconds, error tags and codes,
 * the sibling's active time and pauses). The teacher's analyser and «Èxits» read the same text.
 *
 *   codificaRic(model)              → Promise<"TM2.…">
 *   descodificaRic(text, nouModel)  → Promise<{ model } | { error }>   error: illegible | versio (T.codi_<error>)
 *   esRic(text)                     → true if the text looks like a rich code (starts with «TM2.»)
 *
 * Bytes: JSON { v: 2, m } → deflate (zlib: it carries its own Adler-32 check) → base64url, after «TM2.».
 * Pure apart from CompressionStream (browsers since 2023, Node ≥ 18). Questions travel as short arrays
 * ([encert, intents, ajuda, segons, errors, id, codis]): «bona» is not stored but worked out again on reading
 * (retorn.bona), so that a later change of the rule (INTENTS_BONA) applies to the whole history.
 * What does not travel: a conversation halfway through, an opened activity, and a session not yet finished.
 * The short code (C3, David 2026-12-12, page version 35): the sessions of a CLOSED season travel in short — day,
 * minutes, feeling, chapter, active minutes and the number of activities, questions and well done ones (`resum: true`,
 * no `done`) — because the teacher's detailed CSV keeps their whole detail. The season under way travels whole.
 */
import { bona } from "./retorn.js?v=36";

export const PREFIX = "TM2.";
export const VERSIO_RIC = 2;
const MAX_BYTES = 8 * 1024 * 1024; // a decoded code larger than this is not a code of ours

export const esRic = (text) => typeof text === "string" && text.trim().toUpperCase().startsWith(PREFIX);

const copia = (o) => JSON.parse(JSON.stringify(o));

function compactaPreguntes(done) {
  for (const d of done || [])
    if (Array.isArray(d.preguntes))
      d.preguntes = d.preguntes.map((p) => [
        p.encert ? 1 : 0,
        p.intents,
        p.ajuda ? 1 : 0,
        Number.isInteger(p.segons) ? p.segons : -1,
        p.errors || [],
        p.id || "",
        p.codis || [],
        Number.isInteger(p.nivell) ? p.nivell : 0, // the level test's level (§4.1); 0: none (older codes lack it)
      ]);
}

function expandeixPreguntes(done) {
  for (const d of done || [])
    if (Array.isArray(d.preguntes))
      d.preguntes = d.preguntes.map((a) => {
        if (!Array.isArray(a)) throw new Error("pregunta");
        const p = { encert: a[0] === 1, intents: a[1], ajuda: a[2] === 1, errors: a[4] || [], codis: a[6] || [] };
        if (a[3] >= 0) p.segons = a[3];
        if (a[5]) p.id = a[5];
        if (Number.isInteger(a[7]) && a[7] > 0) p.nivell = a[7];
        p.bona = bona(p);
        return p;
      });
}

/** A session of a closed season, in short (C3). */
export function resumSessio(s) {
  if (s.resum) return s;
  const ps = (s.done || []).flatMap((d) => d.preguntes || []);
  const r = { day: s.day, resum: true, activitats: (s.done || []).length, preguntes: ps.length, bones: ps.filter((p) => p.bona).length,
    encerts: ps.filter((p) => p.encert).length, ajudes: ps.filter((p) => p.ajuda).length };
  for (const k of ["minutes", "feeling", "challenge", "capitol", "minutsActius", "dialog", "inici", "fi"]) if (s[k] !== undefined && s[k] !== null) r[k] = s[k];
  return r;
}

/** Whether a day falls in one of the closed seasons. */
const tancada = (historial, day) => (historial || []).some((h) => h.inici && h.fi && day >= h.inici && day <= h.fi);

/** The part of the model that travels. */
export function compacta(model) {
  const m = copia(model);
  delete m.convo;
  delete m.pending;
  if (m.avui && !m.avui.fi) m.avui = null; // a session halfway through does not travel (as with version 1)
  m.sessions = (m.sessions || []).map((s) => (tancada(m.historial, s.day) ? resumSessio(s) : s));
  for (const s of m.sessions) compactaPreguntes(s.done);
  if (m.avui) compactaPreguntes(m.avui.done);
  return { v: VERSIO_RIC, m };
}

async function passa(bytes, stream) {
  const sortida = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(sortida).arrayBuffer());
}

function b64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deB64(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) throw new Error("base64url");
  const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function codificaRic(model) {
  const json = new TextEncoder().encode(JSON.stringify(compacta(model)));
  return PREFIX + b64(await passa(json, new CompressionStream("deflate")));
}

export async function descodificaRic(text, nouModel) {
  let dades;
  try {
    const net = String(text).replace(/\s+/g, "");
    if (net.slice(0, PREFIX.length).toUpperCase() !== PREFIX) return { error: "illegible" };
    const bytes = await passa(deB64(net.slice(PREFIX.length)), new DecompressionStream("deflate"));
    if (bytes.length > MAX_BYTES) return { error: "illegible" };
    dades = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch (e) {
    return { error: "illegible" }; // cut short, changed by hand, or not a code at all (the zlib check fails)
  }
  if (!dades || typeof dades !== "object" || !Number.isInteger(dades.v)) return { error: "illegible" };
  if (dades.v > VERSIO_RIC) return { error: "versio" }; // made by a newer Maryam
  const m = dades.m;
  if (!m || typeof m !== "object" || !m.skills || typeof m.skills !== "object" || !Array.isArray(m.sessions))
    return { error: "illegible" };
  try {
    for (const s of m.sessions) expandeixPreguntes(s.done);
    if (m.avui) expandeixPreguntes(m.avui.done);
  } catch (e) {
    return { error: "illegible" };
  }
  // Fields a newer blank model has and this code lacks keep their blank value (a code made before the series, schema
  // 1, comes back as schema 2: profile.itinerari, vocab, temporada and historial blank).
  const buit = nouModel();
  const model = Object.assign(buit, m, { convo: null, pending: null, schema: buit.schema, profile: { ...buit.profile, ...m.profile } });
  return { model };
}
