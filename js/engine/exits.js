/**
 * js/engine/exits.js — «La meva evolució», the student's achievements (David's decision): facts, never sentences
 * (T.ex_*). Honest: everything shown was done; what has not happened is only the next goal. Kinds: forca (weeks in a
 * row with the week's days done; not days, David's decision), victoria (questions well done), superacio (an error
 * overcome), esforc (active minutes), objectiu (this week's days).
 */
import { desplaca, diaSetmana } from "./dies.js?v=156";
import { minutsSessio } from "./temps.js?v=156";

export const TIPUS = ["forca", "victoria", "superacio", "esforc", "objectiu"];
const SESSIONS_SETMANA = 3; // David's decision
const SENSE_TORNAR = 5; // questions of the same activity without the error, after its last time (at least)

/**
 * An error is overcome when it came at least twice and has not come back for at least SENSE_TORNAR questions of the
 * same activity, and twice its usual gap. The same rule for the student and the analyser.
 */
export function superada(vegades, despres, finsDarrera) {
  return vegades >= 2 && despres >= Math.max(SENSE_TORNAR, Math.ceil((2 * finsDarrera) / vegades));
}

/** The rule on ONE activity's questions: whether `codi` is overcome there, and the questions since it last came that
 * could have brought it (of the step where it came, or of a higher one). */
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
  const nivell = preguntes[darrera].nivell;
  const despres = preguntes
    .slice(darrera + 1)
    .filter((p) => !Number.isInteger(nivell) || !Number.isInteger(p.nivell) || p.nivell >= nivell).length;
  return { superada: superada(vegades, despres, darrera + 1), despres };
}

/** The courses of content/calendari.json, oldest first (also the older single-course format). */
export function cursos(cal) {
  if (!cal) return [];
  const llista = Array.isArray(cal) ? cal : Array.isArray(cal.cursos) ? cal.cursos : [cal];
  return llista.filter((c) => c && c.inici && c.fi).sort((a, b) => (a.inici < b.inici ? -1 : 1));
}

/**
 * Whether a day is a school day: Monday to Friday inside a course, not on its holidays. After the last course known,
 * Monday to Friday (a calendar not yet renewed must not empty a whole course).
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

/** Weeks in a row with the week's days done (now and best) and this week's progress; school days set what a week asks. */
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
export function superat(model, errors) {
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
  const abans = model.superat && (!errors || errors[model.superat]) ? model.superat : null;
  return millor ? millor.codi : abans;
}

export function exits(model, { cal, R, errors, pausaConversa, avui } = {}) {
  const aconseguits = [];
  const { ara, record, aquesta } = setmanes(model, cal, avui);
  if (ara >= 2) aconseguits.push({ tipus: "forca", n: ara });
  else if (record >= 2) aconseguits.push({ tipus: "forca", record });

  let bones = 0;
  for (const { d } of activitats(model)) for (const p of d.preguntes || []) if (p.bona) bones++;
  // sessions in short (js/io/codiric.js), the multiple-choice questions apart there
  for (const s of model.sessions || []) if (s.resum) bones += (s.bones || 0) + (s.opcionsBe || 0);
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
