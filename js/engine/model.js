/**
 * js/engine/model.js — the learner model (ARCHITECTURE.md §4) and the effects of the dialogs on it (§3.5).
 * Pure: no DOM, no storage, no clock. Every function returns a new model and never changes the one it gets.
 * The day of the session always comes from outside (ctx.day, "YYYY-MM-DD").
 */
import { estat } from "./mastery.js?v=57";

export const SCHEMA = 2; // 2: the series (vocab, profile.itinerari, temporada, historial), 2026-12-11

/** A blank model: what Maryam knows about a student on the first visit. */
export function nouModel() {
  return {
    schema: SCHEMA,
    // itinerari: "A" (aplicades) | "B" (acadèmiques), 4t only; docent: "professor" | "professora" (C7, page version 49)
    profile: { curs: null, calc: null, itinerari: null, docent: null },
    // The series (js/engine/temporada.js, ARCHITECTURE.md §4.1): the words the student sees ("serie": sèrie, temporada,
    // capítol; "simple": objectiu, tema, sessió), the season under way and the closed ones, in short.
    vocab: "serie",
    temporada: null,
    historial: [],
    goal: { kind: "obert" },
    skills: {},
    calib: { agree: 0, total: 0 },
    // the recent sessions in detail: { day, inici, fi, minutes, feeling, challenge, done, rellotge, dialog, dema }
    // (a continuation code keeps only the last one, without done or rellotge)
    sessions: [],
    nSessions: 0, // how many sessions the student has finished, ever
    // today's session while it lasts: { day, inici, minutes, feeling, challenge, done: [what each activity returned],
    // usats, desDe (the first day's chapter starts there in done, page version 52), repetides, rellotge: { visible, pauses } of the conversation itself, fi once it ends }
    avui: null,
    pending: null, // activity opened, waiting for the student to come back: { token, resource, node }
    convo: null, // where the conversation is: { dialog, node, path, activitat?, parcial? (too few questions so far) }
    dema: null, // tomorrow's plan, a noun phrase («les equacions amb parèntesis»)
  };
}

export const copia = (o) => JSON.parse(JSON.stringify(o));

/**
 * A student's fingerprint: the start times (`inici`, ms) of their sessions, finished ones and today's. Two models
 * share one only if one grew out of the other (codes are copies of the same history), so start times tell students
 * apart where names cannot (two «Marc») and tell whether a code continues this browser's work.
 */
export function inicis(m) {
  const s = new Set();
  for (const x of (m && m.sessions) || []) if (x && Number.isFinite(x.inici)) s.add(x.inici);
  if (m && m.avui && Number.isFinite(m.avui.inici)) s.add(m.avui.inici);
  return s;
}

/**
 * A code typed in, against the work this browser keeps: may it simply replace it?
 *   "usa"      — yes: everything done here is in the code too (or there is nothing here to lose)
 *   "antic"    — the code is older: this browser has work done after it (the code's history is part of this one's)
 *   "diferent" — both have work the other lacks (two computers, or two students): replacing loses this one's
 * Compared by session start times (`inici`), not by counts: with the same number of sessions on two computers the
 * code used to replace the local work silently. Work here = finished sessions, and today's if an activity is done in
 * it (a session just begun, with nothing done, is nothing to lose; a code never carries a session under way, so
 * today's unfinished work here is always work the code lacks). Models with no start times (sessions from before they existed): by the last day worked,
 * then the number of sessions, as before.
 */
export function queFerAmbCodi(local, codi) {
  const ara = local && local.avui;
  const avuiCompta = !!ara && Number.isFinite(ara.inici) && ((ara.done || []).length > 0 || !!ara.fi);
  const aqui = new Set(((local && local.sessions) || []).map((s) => s && s.inici).filter(Number.isFinite));
  if (avuiCompta) aqui.add(ara.inici);
  const feines = (local && local.sessions && local.sessions.length) || (local && local.nSessions) || avuiCompta;
  if (!feines) return "usa";
  const alla = inicis(codi);
  if (!aqui.size || !alla.size) {
    const darrer = (m, avui) => [(avui && avui.day) || ((m.sessions || []).at(-1) || {}).day || "", m.nSessions || 0];
    const [a, b] = [darrer(local, avuiCompta && ara), darrer(codi, codi.avui)];
    return a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]) ? "antic" : "usa";
  }
  if ([...aqui].every((t) => alla.has(t))) return "usa";
  return [...alla].some((t) => !aqui.has(t)) ? "diferent" : "antic";
}

/** true: the same student (a start time in common); false: two students; null: cannot tell (no start times). */
export function mateixAlumne(a, b) {
  const x = inicis(a);
  const y = inicis(b);
  if (!x.size || !y.size) return null;
  for (const t of x) if (y.has(t)) return true;
  return false;
}

/** The record of one skill (a blank one if Maryam knows nothing about it yet). */
export function skill(m, id) {
  return m.skills[id] || { st: "unknown", hyp: null, self: null, ev: [], errs: {} };
}

/**
 * Applies the effects of one edge (an option or an activity result) to the model.
 * effects: { hyp, ev, tomorrow, sessionMinutes, profile, feeling, challenge } — all optional.
 * Calibration (§5.1) is not an effect: when evidence arrives on a skill the student claimed to master (hyp "claims",
 * set by «Jo sé resoldre aquesta equació» or a «domino» self-report), calib counts whether the claim held, and the
 * claim is then cleared so that it counts only once.
 */
export function aplica(model, effects, ctx) {
  const m = copia(model);
  const e = effects || {};
  for (const [id, h] of Object.entries(e.hyp || {})) {
    const s = skill(m, id);
    s.hyp = h;
    m.skills[id] = s;
  }
  for (const [id, v] of Object.entries(e.ev || {})) {
    const s = skill(m, id);
    const [r, code] = v.split(":");
    if (s.hyp === "claims") {
      m.calib.total += 1;
      if (r === "ok") m.calib.agree += 1;
      s.hyp = null;
    }
    s.ev.push(code ? { day: ctx.day, r, code } : { day: ctx.day, r });
    if (code) s.errs[code] = (s.errs[code] || 0) + 1;
    m.skills[id] = s;
  }
  for (const id of Object.keys(e.ev || {})) m.skills[id].st = estat(m.skills[id], m.calib);
  if (e.profile) Object.assign(m.profile, e.profile);
  if (e.tomorrow) m.dema = e.tomorrow;
  if (m.avui) {
    if (e.sessionMinutes) m.avui.minutes = e.sessionMinutes;
    if (e.feeling) m.avui.feeling = e.feeling;
    if (e.challenge) m.avui.challenge = e.challenge;
  }
  return m;
}
