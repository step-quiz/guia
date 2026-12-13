/**
 * js/engine/exits.js — «La meva evolució», the student's achievements (David, 2026-12-11; design artifact
 * https://claude.ai/artifact/1qj5ENNe4b3t5co4np7Aa7). Pure: the model, the school calendar, the resources and the
 * error catalogue come in; facts come out, never sentences (the screen words them: T.ex_* in templates.ca.js).
 *
 *   exits(model, { cal, R, errors, pausaConversa, avui }) →
 *     { aconseguits: [{ tipus, ...dades }], objectiu: { tipus: "objectiu", fet, total } }
 *
 * Honest (C2): every achievement is something the student did; nothing at random; what has not happened yet is
 * never shown as a failure, only the next goal, with its progress. The five kinds, in this order:
 *   forca      days of class in a row (school days of content/calendari.json; weekends and holidays neither break
 *              nor add): { n } now, or { record } if the current run is shorter than the best one
 *   victoria   questions well done: at the first or second attempt, without help (retorn.bona): { n }
 *   superacio  an error that came back at least twice and has not come back since, for at least max(5, twice its
 *              usual gap) questions of the same activity (superada): { codi } (the most recent one)
 *   esforc     active minutes (temps.js, with each activity's scale): { min } in all and { max } the best day
 *   objectiu   the next run of days to reach: 3, 5, 10, 15, 20, 30, 45, 60, 90, 120, 179
 */
import { tempsActiu } from "./temps.js?v=44";

export const TIPUS = ["forca", "victoria", "superacio", "esforc", "objectiu"];
const FITES = [3, 5, 10, 15, 20, 30, 45, 60, 90, 120, 179];
const SENSE_TORNAR = 5; // questions of the same activity without the error, after its last time (at least)

/**
 * When an error counts as overcome: it came at least twice, and since its last time there have been at least
 * SENSE_TORNAR questions of the same activity without it, and at least twice its usual gap while it was coming
 * (`finsDarrera` = questions up to its last time; an error that came every 6 questions needs 12 without it).
 * The same rule for the student («Superació») and the teacher's analyser.
 */
export function superada(vegades, despres, finsDarrera) {
  return vegades >= 2 && despres >= Math.max(SENSE_TORNAR, Math.ceil((2 * finsDarrera) / vegades));
}

/**
 * The rule applied to the questions of ONE activity, in order: whether error `codi` is overcome there, and how many
 * questions since it last came. Both the student's «Superació» and the analyser use this (audit v38 B8: the analyser
 * counted the error's times across activities with the position in the last one, and the two could disagree).
 */
export function superadaEn(preguntes, codi) {
  let vegades = 0;
  let darrera = -1;
  preguntes.forEach((p, i) => {
    const n = (p.codis || []).filter((c) => c === codi).length;
    if (n) {
      vegades += n;
      darrera = i;
    }
  });
  if (darrera < 0) return { superada: false, despres: null };
  const despres = preguntes.length - 1 - darrera;
  return { superada: superada(vegades, despres, darrera + 1), despres };
}

// Day arithmetic without Date (the engine never reads a clock): «YYYY-MM-DD» ↔ days since 1970-01-01, by the civil
// calendar (H. Hinnant's days_from_civil / civil_from_days).
export function numero(s) {
  let y = +s.slice(0, 4);
  const m = +s.slice(5, 7);
  const d = +s.slice(8, 10);
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
function text(z) {
  z += 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0);
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
const diaMes = (d, n) => text(numero(d) + n);
/** 0 = Sunday … 6 = Saturday (1970-01-01 was a Thursday). */
export const diaSetmana = (d) => (((numero(d) + 4) % 7) + 7) % 7;

/**
 * The courses of content/calendari.json, oldest first: `{ cursos: [...] }` (since page version 43, audit v39 B3), or
 * one course alone (the format before it, which a browser may still have cached).
 */
export function cursos(cal) {
  if (!cal) return [];
  const llista = Array.isArray(cal) ? cal : Array.isArray(cal.cursos) ? cal.cursos : [cal];
  return llista.filter((c) => c && c.inici && c.fi).sort((a, b) => (a.inici < b.inici ? -1 : 1));
}

/**
 * Whether a day is a school day: Monday to Friday inside a course, not on its holidays; between two courses (the
 * summer) or before the first one, no. After the last course known, Monday to Friday from the day of the year its
 * course began (a calendar not yet renewed must not turn a whole new course into «no school days»: audit v39 B3).
 * Without a calendar: Monday to Friday.
 */
export function lectiu(cal, d) {
  const w = diaSetmana(d);
  if (w === 0 || w === 6) return false;
  const cs = cursos(cal);
  if (!cs.length) return true;
  const c = cs.find((x) => d >= x.inici && d <= x.fi);
  if (!c) {
    const darrer = cs[cs.length - 1];
    if (d <= darrer.fi) return false; // before the first course, or a summer between two
    return d >= String(+darrer.fi.slice(0, 4)) + darrer.inici.slice(4); // the summer after it, then Mon–Fri
  }
  if ((c.vacances || []).some((v) => d >= v.des && d <= v.fins)) return false;
  return !(c.festius || []).includes(d) && !(c.lliureEleccio || []).includes(d);
}

/** A bound for walks over days, against a hand-made code with a day far back (12 years: all of ESO and more). */
export const DIES_MAX = 12 * 366;

/** The days the student worked (finished sessions, and today's if it has ended). */
function diesFets(model) {
  const dies = new Set((model.sessions || []).map((s) => s.day).filter(Boolean));
  if (model.avui && model.avui.fi && model.avui.day) dies.add(model.avui.day);
  return dies;
}

/** Days of class in a row: now (up to today; today does not break it before the student comes) and the best ever. */
export function ratxes(model, cal, avui) {
  const dies = diesFets(model);
  if (!dies.size) return { ara: 0, record: 0 };
  const ordenats = [...dies].sort();
  // the best run: walk every day from the first one worked to today
  let record = 0;
  let run = 0;
  const fins = avui && avui > ordenats[ordenats.length - 1] ? avui : ordenats[ordenats.length - 1];
  for (let d = ordenats[0], i = 0; d <= fins && i < DIES_MAX; d = diaMes(d, 1), i++) {
    if (!lectiu(cal, d)) continue;
    if (dies.has(d)) record = Math.max(record, ++run);
    else if (d !== avui) run = 0;
  }
  // the current run: back from today
  let ara = 0;
  for (let d = fins, i = 0; i < DIES_MAX; d = diaMes(d, -1), i++) {
    if (d < ordenats[0]) break;
    if (!lectiu(cal, d)) continue;
    if (dies.has(d)) ara++;
    else if (d === avui) continue; // today is not over
    else break;
  }
  return { ara, record: Math.max(record, ara) };
}

/** Every activity result kept, oldest first (the finished sessions, then today's). */
function activitats(model) {
  const totes = [];
  for (const s of model.sessions || []) for (const d of s.done || []) totes.push({ dia: s.day, d });
  if (model.avui && !model.avui.fi) for (const d of model.avui.done || []) totes.push({ dia: model.avui.day, d });
  return totes;
}

/** Active minutes per day: Maryam's own page and every sibling activity, each with its scale. */
function minutsPerDia(model, R, pausaConversa) {
  const per = new Map();
  const suma = (dia, s) => per.set(dia, (per.get(dia) || 0) + s);
  const sessions = (model.sessions || []).slice();
  if (model.avui && !model.avui.fi) sessions.push(model.avui);
  for (const s of sessions) {
    if (s.resum) { // a session of a closed season, in short (the short code, C3)
      suma(s.day, (s.minutsActius || 0) * 60);
      continue;
    }
    suma(s.day, tempsActiu(s.rellotge, pausaConversa || 3));
    for (const d of s.done || []) {
      if (!Number.isInteger(d.visible)) continue;
      const r = R && R.get(d.resource);
      suma(s.day, tempsActiu({ visible: d.visible, pauses: d.pauses }, (r && r.pausa) ?? 3));
    }
  }
  return per;
}

/** The most recent error overcome: seen at least twice, and absent from the last SENSE_TORNAR questions of its activity. */
function superat(model, errors) {
  const perAct = new Map(); // app:act → questions in order
  for (const { d } of activitats(model)) {
    if (!Array.isArray(d.preguntes)) continue;
    const clau = `${d.app}:${d.act}`;
    if (!perAct.has(clau)) perAct.set(clau, []);
    perAct.get(clau).push(...d.preguntes);
  }
  let millor = null; // { codi, quan } quan = how many questions since the error last came (more = surer)
  for (const preguntes of perAct.values()) {
    const codis = new Set(preguntes.flatMap((p) => p.codis || []));
    for (const c of codis) {
      const { superada: ok, despres } = superadaEn(preguntes, c);
      if (ok && (!errors || errors[c]) && (!millor || despres < millor.despres)) millor = { codi: c, despres };
    }
  }
  return millor && millor.codi;
}

export function exits(model, { cal, R, errors, pausaConversa, avui } = {}) {
  const aconseguits = [];
  const { ara, record } = ratxes(model, cal, avui);
  if (ara >= 2) aconseguits.push({ tipus: "forca", n: ara });
  else if (record >= 2) aconseguits.push({ tipus: "forca", record });

  let bones = 0;
  for (const { d } of activitats(model)) for (const p of d.preguntes || []) if (p.bona) bones++;
  for (const s of model.sessions || []) if (s.resum) bones += s.bones || 0; // sessions in short (C3)
  if (bones >= 1) aconseguits.push({ tipus: "victoria", n: bones });

  const codi = superat(model, errors);
  if (codi) aconseguits.push({ tipus: "superacio", codi });

  const per = minutsPerDia(model, R, pausaConversa);
  const segons = [...per.values()];
  const min = Math.round(segons.reduce((a, b) => a + b, 0) / 60);
  const max = Math.round(Math.max(0, ...segons) / 60);
  if (min >= 5) aconseguits.push({ tipus: "esforc", min, max });

  const total = FITES.find((f) => f > ara) || FITES[FITES.length - 1];
  return { aconseguits, objectiu: { tipus: "objectiu", fet: Math.min(ara, total), total } };
}
