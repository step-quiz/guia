/**
 * js/engine/exits.js — «La meva evolució», the student's achievements (David's decision). Pure: the model, the school calendar, the resources and the
 * error catalogue come in; facts come out, never sentences (the screen words them: T.ex_* in templates.ca.js).
 *
 *   exits(model, { cal, R, errors, pausaConversa, avui }) →
 *     { aconseguits: [{ tipus, ...dades }], objectiu: { tipus: "objectiu", fet, total } }
 *
 * Honest: every achievement is something the student did; nothing at random; what has not happened yet is
 * never shown as a failure, only the next goal, with its progress. The five kinds, in this order:
 *   forca      weeks in a row with the week's days done (setmanes: SESSIONS_SETMANA days worked, or as many as the
 *              week's school days when it has fewer; a week without school days neither breaks nor adds; the week
 *              under way breaks nothing before it ends): { n } now, or { record } if the current run is shorter
 *              than the best one (David's decision: weeks, not days — a missed day must not wipe out a month)
 *   victoria   questions well done: at the first or second attempt, without help (retorn.bona): { n }
 *   superacio  an error that came back at least twice and has not come back since, for at least max(5, twice its
 *              usual gap) questions of the same activity (superada): { codi } (the most recent one)
 *   esforc     active minutes (temps.js, with each activity's scale): { min } in all and { max } the best day
 *   objectiu   this week's days: { fet, total } (total: what the week asks)
 *
 * The analyser keeps the days in a row (ratxes) for the teacher.
 */
import { desplaca, diaSetmana } from "./dies.js?v=122";
import { minutsSessio } from "./temps.js?v=122";

export const TIPUS = ["forca", "victoria", "superacio", "esforc", "objectiu"];
export const SESSIONS_SETMANA = 3; // David's decision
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
 * questions since it last came. Both the student's «Superació» and the analyser use this (the analyser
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

/**
 * The courses of content/calendari.json, oldest first: `{ cursos: [...] }` or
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
 * course began (a calendar not yet renewed must not turn a whole new course into «no school days»).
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
  for (let d = ordenats[0], i = 0; d <= fins && i < DIES_MAX; d = desplaca(d, 1), i++) {
    if (!lectiu(cal, d)) continue;
    if (dies.has(d)) record = Math.max(record, ++run);
    else if (d !== avui) run = 0;
  }
  // the current run: back from today
  let ara = 0;
  for (let d = fins, i = 0; i < DIES_MAX; d = desplaca(d, -1), i++) {
    if (d < ordenats[0]) break;
    if (!lectiu(cal, d)) continue;
    if (dies.has(d)) ara++;
    else if (d === avui)
      continue; // today is not over
    else break;
  }
  return { ara, record: Math.max(record, ara) };
}

/** Monday of a day's week. */
const dilluns = (d) => desplaca(d, -((diaSetmana(d) + 6) % 7));

/**
 * Weeks in a row with the week's days done: now and the best ever, and this week's (the week of `avui`): what it asks
 * and the days already worked. A day counts once however many sessions it had; a day worked off school (a weekend)
 * counts too, but what a week asks comes from its school days only.
 */
export function setmanes(model, cal, avui) {
  const dies = [...diesFets(model)].sort();
  const demana = (dl) => {
    let n = 0;
    for (let k = 0; k < 5; k++) if (lectiu(cal, desplaca(dl, k))) n++;
    return Math.min(SESSIONS_SETMANA, n);
  };
  const fetsEn = (dl) => {
    const fi = desplaca(dl, 6);
    return dies.filter((d) => d >= dl && d <= fi).length;
  };
  const ara_ = avui || dies[dies.length - 1];
  const aquesta = ara_ ? { fet: fetsEn(dilluns(ara_)), total: demana(dilluns(ara_)) || SESSIONS_SETMANA } : null;
  if (!dies.length) return { ara: 0, record: 0, aquesta };
  const darrera = dilluns(ara_ && ara_ > dies[dies.length - 1] ? ara_ : dies[dies.length - 1]);
  const actual = ara_ ? dilluns(ara_) : null;
  let run = 0;
  let record = 0;
  for (let dl = dilluns(dies[0]), i = 0; dl <= darrera && i < DIES_MAX / 7; dl = desplaca(dl, 7), i++) {
    const cal_ = demana(dl);
    if (!cal_) continue; // a week of holidays
    if (fetsEn(dl) >= cal_) record = Math.max(record, ++run);
    else if (dl !== actual) run = 0; // the week under way is not over
  }
  return { ara: run, record, aquesta };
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
  const sessions = (model.sessions || []).slice();
  if (model.avui && !model.avui.fi) sessions.push(model.avui);
  for (const s of sessions) per.set(s.day, (per.get(s.day) || 0) + minutsSessio(s, R, pausaConversa) * 60);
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
  const { ara, record, aquesta } = setmanes(model, cal, avui);
  if (ara >= 2) aconseguits.push({ tipus: "forca", n: ara });
  else if (record >= 2) aconseguits.push({ tipus: "forca", record });

  let bones = 0;
  for (const { d } of activitats(model)) for (const p of d.preguntes || []) if (p.bona) bones++;
  for (const s of model.sessions || []) if (s.resum) bones += s.bones || 0; // sessions in short (js/io/codiric.js)
  if (bones >= 1) aconseguits.push({ tipus: "victoria", n: bones });

  const codi = superat(model, errors);
  if (codi) aconseguits.push({ tipus: "superacio", codi });

  const per = minutsPerDia(model, R, pausaConversa);
  const segons = [...per.values()];
  const min = Math.round(segons.reduce((a, b) => a + b, 0) / 60);
  const max = Math.round(Math.max(0, ...segons) / 60);
  if (min >= 5) aconseguits.push({ tipus: "esforc", min, max });

  const total = aquesta ? aquesta.total : SESSIONS_SETMANA;
  const fet = aquesta ? Math.min(aquesta.fet, total) : 0;
  return { aconseguits, objectiu: { tipus: "objectiu", fet, total } };
}
