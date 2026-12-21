/**
 * js/io/codiric.js — the rich continuation code.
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
 * The short code (David's decision): the sessions of a CLOSED season travel in short — day,
 * minutes, feeling, chapter, active minutes and the number of activities, questions and well done ones (`resum: true`,
 * no `done`) — because the teacher's detailed CSV keeps their whole detail. The season under way travels whole.
 */
import { bona } from "./retorn.js?v=135";
import { entre } from "../engine/dies.js?v=135";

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
        Number.isInteger(p.nivell) ? p.nivell : 0, // the ladder's level (§4.1); 0: none (older codes lack it)
        // repas, for the analyser only: hints opened, then 1 «Mostra'm les opcions» + 2 the worked solution opened;
        // left out when both are 0 (most questions), so older codes and short ones read the same
        ...(p.pistes || p.opcions || p.resolucio || (p.mostres && p.mostres.length)
          ? [Number.isInteger(p.pistes) ? p.pistes : 0, (p.opcions ? 1 : 0) + (p.resolucio ? 2 : 0)]
          : []),
        // operacions, for the analyser only: samples of a failed answer [eq, etiqueta, escrit, bo] (limitaMostres)
        ...(p.mostres && p.mostres.length ? [p.mostres.map((x) => [x.eq, x.etiqueta, x.escrit, x.bo])] : []),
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
        if (Number.isInteger(a[8]) && a[8] > 0) p.pistes = a[8];
        if (Number.isInteger(a[9]) && a[9] & 1) p.opcions = true;
        if (Number.isInteger(a[9]) && a[9] & 2) p.resolucio = true;
        if (Array.isArray(a[10]) && a[10].length)
          p.mostres = a[10].map((x) => {
            if (!Array.isArray(x)) throw new Error("mostra");
            return { eq: x[0], etiqueta: x[1], escrit: x[2], bo: x[3] };
          });
        p.bona = bona(p);
        return p;
      });
}

/** A session of a closed season, in short. */
// repas's multiple-choice questions (version 87, E11): known by what the sibling said it was, without the catalogue
const esOpcions = (d) => d && d.app === "repas" && d.act === "preguntes";
export function resumSessio(s) {
  if (s.resum) return s;
  const done = s.done || [];
  // their own figures, apart: one attempt among four options is another measure (E11)
  const ps = done.filter((d) => !esOpcions(d)).flatMap((d) => d.preguntes || []);
  const r = {
    day: s.day,
    resum: true,
    activitats: (s.done || []).length,
    preguntes: ps.length,
    bones: ps.filter((p) => p.bona).length,
    encerts: ps.filter((p) => p.encert).length,
    ajudes: ps.filter((p) => p.ajuda).length,
  };
  // E11 in short: the multiple-choice questions (how many, right, their codes, warm-ups) and the session's operacions
  // sets (questions, well done), and whether questions came before the first of those sets
  const po = done.filter(esOpcions).flatMap((d) => d.preguntes || []);
  // (a set of the day: not a review nor the level test, whose ids end so: tests/resources.js, tests/temes.js)
  const tanda = (d) =>
    d.app === "operacions" &&
    !d.atzar &&
    !/\.(repas|prova)$/.test(d.resource || "") &&
    Array.isArray(d.preguntes) &&
    d.preguntes.length;
  const op = done.filter(tanda).flatMap((d) => d.preguntes);
  if (op.length) r.op = [op.length, op.filter((p) => p.bona).length];
  if (po.length) {
    r.opcions = po.length;
    r.opcionsBe = po.filter((p) => p.encert).length;
    const codis = {};
    for (const p of po) for (const c of p.codis || []) codis[c] = (codis[c] || 0) + 1;
    if (Object.keys(codis).length) r.opcionsCodis = codis;
    const esc = done.filter((d) => esOpcions(d) && /\.escalfa$/.test(d.resource || "")).length;
    if (esc) r.opcionsEscalfa = esc;
    r.opcionsRepas = done.filter(esOpcions).length - esc;
    const t = done.findIndex(tanda);
    if (t > 0 && done.slice(0, t).some(esOpcions)) r.opcionsAbans = true;
  }
  const atzar = (s.done || []).filter((d) => d.atzar).length; // sets answered at random
  if (atzar) r.atzar = atzar;
  // activities the student only said how they went («Com t'ha anat?»): the teacher's analyser counts them
  const informats = (s.done || []).filter((d) => d.font === "alumne").length;
  if (informats) r.informats = informats;
  // the «Ara no» of the session (teacher's analyser): in short, only how many
  if (s.rebutjades && s.rebutjades.length) r.rebutjades = s.rebutjades.length;
  for (const k of ["minutes", "feeling", "challenge", "capitol", "minutsActius", "dialog", "inici", "fi", "temporada"])
    if (s[k] !== undefined && s[k] !== null) r[k] = s[k];
  return r;
}

/**
 * Whether a session belongs to a closed season: by the season's number it carries, else (older
 * sessions) by its day. The day alone mixed up the two seasons of the day one closes and the next starts.
 */
const tancada = (historial, s) =>
  Number.isInteger(s.temporada)
    ? s.temporada > 0 && (historial || []).some((h) => h.n === s.temporada)
    : (historial || []).some((h) => h.inici && h.fi && s.day >= h.inici && s.day <= h.fi);

/**
 * The model with the sessions of its closed seasons in short (resumSessio), as the code carries them and as this
 * browser keeps them (js/io/store.js desa): a school year of whole sessions is about 600 000 characters of JSON, in
 * short a few thousand a season, and the browser's room (about 5 MB) must last for the four years of ESO. Their detail is in the teacher's detailed
 * CSV, from the codes pasted while the season was under way. The same model, untouched, if nothing is to shorten.
 */
export function escurca(model) {
  const ss = (model && model.sessions) || [];
  if (!ss.some((s) => !s.resum && tancada(model.historial, s))) return model;
  return { ...model, sessions: ss.map((s) => (tancada(model.historial, s) ? resumSessio(s) : s)) };
}

// Samples of failed answers travel only from the last 14 days before the student's latest session, and at most 20,
// the newest (David's decision): the whole season's would add about 5,000 characters to the code.
export const MOSTRES_DIES = 14;
export const MOSTRES_CODI = 20;

/** Drops, in place, the samples outside that window (the sessions as the code carries them, before compacting). */
export function limitaMostres(sessions) {
  const ss = (sessions || []).filter((s) => s && typeof s.day === "string" && Array.isArray(s.done));
  if (!ss.length) return;
  const darrer = ss.reduce((a, s) => (s.day > a ? s.day : a), ss[0].day);
  let queden = MOSTRES_CODI;
  for (const s of [...ss].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0))) {
    const dins = entre(s.day, darrer) < MOSTRES_DIES;
    for (const d of [...s.done].reverse())
      for (const p of [...(d.preguntes || [])].reverse()) {
        if (!p || !p.mostres) continue;
        if (!dins || queden <= 0) delete p.mostres;
        else if (p.mostres.length > queden) p.mostres = p.mostres.slice(0, queden);
        if (p.mostres) queden -= p.mostres.length;
      }
  }
}

/** The part of the model that travels. */
export function compacta(model) {
  const m = copia(model);
  delete m.convo;
  delete m.pending;
  delete m.ofertes; // the links drawn on this computer (js/io/retorn.js, accepta): they do not travel
  if (m.avui && !m.avui.fi) m.avui = null; // a session halfway through does not travel (as with version 1)
  m.sessions = escurca(m).sessions || [];
  limitaMostres([...m.sessions, ...(m.avui ? [m.avui] : [])]);
  for (const s of m.sessions) compactaPreguntes(s.done);
  if (m.avui) compactaPreguntes(m.avui.done);
  return { v: VERSIO_RIC, m };
}

async function passa(bytes, stream) {
  const sortida = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(sortida).arrayBuffer());
}

/** Inflates, but stops as soon as the result would pass `max` bytes (a tiny code must not take MBs). */
async function infla(bytes, max) {
  const lector = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate")).getReader();
  const trossos = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      lector.cancel().catch(() => {});
      return null;
    }
    trossos.push(value);
  }
  const out = new Uint8Array(total);
  let k = 0;
  for (const t of trossos) {
    out.set(t, k);
    k += t.length;
  }
  return out;
}

// ---- What a decoded code may hold. A code is only deflate + base64 of JSON: anyone can write one by hand.
// Every reader escapes what it shows, but the engine and the analyser also compute with these values, so their TYPES
// are checked here (not their vocabulary: an unknown word is harmless, a string where a number goes is not).
const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;
const esObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const esDia = (v) => typeof v === "string" && DIA_RE.test(v);
const esNum = (v) => typeof v === "number" && Number.isFinite(v);
const esEnter = (v) => Number.isInteger(v);
const cadena = (v, max = 300) => typeof v === "string" && v.length <= max;
const opc = (v, f) => v === undefined || v === null || f(v);
const llistaDe = (v, f, max = 100000) => Array.isArray(v) && v.length <= max && v.every(f);

const mostraBona = (m) => esObj(m) && cadena(m.eq, 80) && cadena(m.etiqueta, 60) && esEnter(m.escrit) && esEnter(m.bo);

function preguntaBona(p) {
  return (
    esObj(p) &&
    typeof p.encert === "boolean" &&
    opc(p.intents, esEnter) &&
    typeof p.ajuda === "boolean" &&
    opc(p.segons, esEnter) &&
    opc(p.nivell, esEnter) &&
    opc(p.pistes, esEnter) &&
    opc(p.opcions, (x) => typeof x === "boolean") &&
    opc(p.resolucio, (x) => typeof x === "boolean") &&
    opc(p.mostres, (x) => llistaDe(x, mostraBona, 2)) &&
    opc(p.id, (x) => cadena(x, 60)) &&
    llistaDe(p.errors, (x) => cadena(x, 60), 50) &&
    llistaDe(p.codis, (x) => cadena(x, 60), 50)
  );
}
function fetBo(d) {
  return (
    esObj(d) &&
    opc(d.resource, (x) => cadena(x, 80)) &&
    opc(d.app, (x) => cadena(x, 40)) &&
    opc(d.act, (x) => cadena(x, 60)) &&
    opc(d.tk, (x) => cadena(x, 40)) &&
    opc(d.font, (x) => cadena(x, 20)) &&
    opc(d.answer, (x) => cadena(x, 20)) &&
    opc(d.durada, esNum) &&
    opc(d.visible, esNum) &&
    opc(d.minut, esNum) &&
    opc(d.score, esNum) &&
    opc(d.nivell, esEnter) &&
    opc(d.pauses, (x) => llistaDe(x, esNum, 5000)) &&
    opc(d.codes, (x) => esObj(x) && Object.values(x).every(esNum)) &&
    opc(d.preguntes, (x) => llistaDe(x, preguntaBona, 1000)) &&
    opc(d.atzar, (x) => x === true) && // a set answered at random
    opc(d.parcial, (x) => x === true)
  );
}
const rellotgeBo = (r) => esObj(r) && esNum(r.visible) && llistaDe(r.pauses, esNum, 5000);
const capitolBo = (c) => esObj(c) && cadena(c.estat, 10) && esEnter(c.n);
function sessioBona(s) {
  if (!esObj(s) || !esDia(s.day)) return false;
  const comuns =
    opc(s.minutes, esNum) &&
    opc(s.feeling, (x) => cadena(x, 20)) &&
    opc(s.challenge, (x) => cadena(x, 20)) &&
    opc(s.dialog, (x) => cadena(x, 40)) &&
    opc(s.dema, cadena) &&
    opc(s.inici, esNum) &&
    opc(s.fi, esNum) &&
    opc(s.minutsActius, esNum) &&
    opc(s.capitol, capitolBo) &&
    opc(s.temporada, esEnter);
  if (s.resum)
    return (
      comuns &&
      [
        "activitats",
        "preguntes",
        "bones",
        "encerts",
        "ajudes",
        "atzar",
        "informats",
        "opcions",
        "opcionsBe",
        "opcionsEscalfa",
        "opcionsRepas",
      ].every((k) => opc(s[k], esEnter)) &&
      opc(s.op, (x) => Array.isArray(x) && x.length === 2 && x.every(esEnter)) &&
      opc(s.opcionsAbans, (x) => x === true) &&
      opc(
        s.opcionsCodis,
        (x) =>
          esObj(x) && Object.keys(x).length <= 40 && Object.entries(x).every(([k, v]) => cadena(k, 40) && esEnter(v))
      ) &&
      opc(s.rebutjades, esEnter)
    );
  return (
    comuns &&
    opc(s.done, (x) => llistaDe(x, fetBo, 200)) &&
    opc(s.rellotge, rellotgeBo) &&
    opc(s.rebutjades, (x) => llistaDe(x, (r) => cadena(r, 80), 20))
  );
}
const nivell = (v) => opc(v, esEnter);
function historialBo(h) {
  return (
    esObj(h) &&
    esEnter(h.n) &&
    cadena(h.tema, 40) &&
    cadena(h.estat, 20) &&
    esDia(h.inici) &&
    esDia(h.fi) &&
    opc(h.capitols, esEnter) &&
    esEnter(h.fets) &&
    opc(h.talls, esEnter) &&
    opc(h.minuts, esNum) &&
    nivell(h.nivellInicial) &&
    nivell(h.corregit) &&
    nivell(h.nivellFinal) &&
    nivell(h.maxim) &&
    opc(h.guany, esNum) &&
    opc(h.novetats, (x) => llistaDe(x, (y) => cadena(y), 20))
  );
}
function temporadaBona(t) {
  return (
    esObj(t) &&
    esEnter(t.n) &&
    cadena(t.tema, 40) &&
    esDia(t.inici) &&
    opc(t.zero, (z) => esObj(z) && esDia(z.day)) &&
    opc(t.capitols, esEnter) &&
    nivell(t.nivellInicial) &&
    nivell(t.nivellFinal) &&
    nivell(t.maxim) &&
    llistaDe(t.fets, (c) => esObj(c) && esDia(c.day) && esNum(c.minuts) && opc(c.talls, esEnter), 100) &&
    opc(t.represa, esDia) &&
    opc(t.provaFinal, esDia) &&
    opc(t.novetats, (x) => llistaDe(x, (y) => cadena(y), 20)) &&
    // the start corrected by «baixa», the levels whose prerequisite or level below was checked, the
    // detour to a prerequisite under way
    nivell(t.corregit) &&
    opc(t.comprovats, (x) => llistaDe(x, esEnter, 20)) &&
    opc(t.baixats, (x) => llistaDe(x, esEnter, 20)) &&
    opc(t.tria, (x) => esObj(x) && esDia(x.day) && ["repas", "nou", "igual"].includes(x.r)) && // the day's choice
    // which goes first (the ladder or what goes with it), and the answers to a level that asks
    opc(t.prioritat, (x) => esObj(x) && esDia(x.day) && ["tema", "acompanya"].includes(x.r)) &&
    opc(
      t.preguntats,
      (x) =>
        esObj(x) &&
        Object.entries(x).every(
          ([k, v]) => /^\d{1,2}$/.test(k) && esObj(v) && esDia(v.day) && ["si", "no"].includes(v.r)
        )
    ) &&
    opc(
      t.desviacio,
      (d) =>
        esObj(d) &&
        esEnter(d.nivell) &&
        cadena(d.recurs, 80) &&
        llistaDe(d.skills, (y) => cadena(y, 80), 20) &&
        cadena(d.nom, 200) &&
        esDia(d.des)
    )
  );
}
function skillBona(s) {
  return (
    esObj(s) &&
    opc(s.st, (x) => cadena(x, 20)) &&
    opc(s.hyp, (x) => cadena(x, 20)) &&
    opc(s.self, (x) => cadena(x, 20)) &&
    llistaDe(s.ev, (e) => esObj(e) && esDia(e.day) && cadena(e.r, 20) && opc(e.code, (x) => cadena(x, 60)), 10000) &&
    esObj(s.errs) &&
    Object.values(s.errs).every(esEnter) &&
    opc(s.repte, esDia) // the day of «Necessito uns altres reptes» that made it mastered
  );
}

/** Whether a decoded model (already merged over a blank one) has the shape every reader expects. */
export function modelValid(m) {
  return (
    esObj(m) &&
    esObj(m.profile) &&
    Object.values(m.profile).every((v) => opc(v, (x) => cadena(x, 20))) &&
    cadena(m.vocab, 20) &&
    opc(m.temporada, temporadaBona) &&
    llistaDe(m.historial, historialBo, 200) &&
    esObj(m.goal) &&
    esObj(m.skills) &&
    Object.entries(m.skills).every(([k, s]) => k.length <= 80 && skillBona(s)) &&
    esObj(m.calib) &&
    esEnter(m.calib.agree) &&
    esEnter(m.calib.total) &&
    llistaDe(m.sessions, sessioBona, 5000) &&
    esEnter(m.nSessions) &&
    opc(m.dema, cadena) &&
    // today's session is read as one more session (the analyser): the same checks
    opc(
      m.avui,
      (a) =>
        sessioBona(a) &&
        opc(a.usats, esNum) &&
        opc(a.desDe, esEnter) &&
        opc(a.repetides, (x) => llistaDe(x, (y) => cadena(y, 60), 200))
    )
  );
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
    const bytes = await infla(deB64(net.slice(PREFIX.length)), MAX_BYTES);
    if (!bytes) return { error: "illegible" };
    dades = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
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
  } catch {
    return { error: "illegible" };
  }
  // Fields a newer blank model has and this code lacks keep their blank value (a code made before the series, schema
  // 1, comes back as schema 2: profile.itinerari, vocab, temporada and historial blank).
  // Only the fields a model has are taken: a code made by hand could set the model's prototype
  // («__proto__», an own key after JSON.parse, which Object.assign would pass to the setter) or smuggle in any other
  // key, kept and copied into every code after it.
  const buit = nouModel();
  const propis = Object.fromEntries(
    Object.keys(buit)
      .filter((k) => Object.hasOwn(m, k))
      .map((k) => [k, m[k]])
  );
  const model = Object.assign(buit, propis, {
    convo: null,
    pending: null,
    schema: buit.schema,
    profile: { ...buit.profile, ...(esObj(m.profile) ? m.profile : {}) },
  });
  // a code written by hand: anything of the wrong type is refused as a whole
  if (!modelValid(model)) return { error: "illegible" };
  return { model };
}
