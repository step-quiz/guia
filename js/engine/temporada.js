/**
 * js/engine/temporada.js — the series, its seasons and their chapters (ARCHITECTURE.md §4.1; David's decisions).
 * Pure: no DOM, no storage, no clock; the day comes from outside ("YYYY-MM-DD").
 *
 *   The series   = the student: profile and every skill's evidence. It never ends and nothing in it is erased.
 *   A season     = one topic (content/temes.json) of 6, 9 or 12 chapters. Only one at a time. It starts with
 *                  chapter 0 (the level test, «el capítol promo»: it is not one of the 6/9/12) and ends with the
 *                  level test again inside its last chapter.
 *   A chapter    = a day's session that counts: ≥ MINUTS_CAPITOL active minutes and ≥ 1 activity finished, or
 *                  today's plan done (planFet: a set finished, the plan not left; David's decision). Only
 *                  one per day; another session the same day is «the director's cut» of that chapter: its minutes
 *                  count as effort, not as a new chapter.
 *
 *   comenca(model, tema, day)              → model   new season, chapter 0 pending
 *   nivellConegut(model, escala, desDe?)   → n       the highest level whose skills (and those below) are mastered;
 *                                                    with desDe, the levels up to it count as known (the start)
 *   fixaInicial(model, nivell, escala)     → model   chapter 0 done: the starting level, never below what Maryam
 *                                                    already knew
 *   nivellDeProva(preguntes, provaEscala) → n       the level reached in step-quiz.net's level test (chapter 0):
 *                                                    the last level of the ladder whose questions are all well done
 *                                                    (bona), every level below too; 0 if none
 *   recomana(nivell, maxim)                → 6|9|12|null   chapters for the levels still missing; null = none left
 *   durada(model, n)                       → model   the student chose 6, 9 or 12
 *   registra(model, sessio, minuts)        → model   a finished session: a new chapter, a director's cut, or nothing
 *                                                    (the day of chapter 0 is chapter 0, never one of the 6/9/12)
 *   minutsSessio(sessio, R, pausaConversa) → number  the active minutes of a session: Maryam's page and every
 *                                                    activity, each with its pause scale (temps.js)
 *   planFet(sessio, R)                     → bool    today's plan done: ≥ 1 set of questions finished, not answered
 *                                                    at random (aLAtzar), and the plan not left by the student
 *   aLAtzar(preguntes, durada)             → bool    a set answered at random: quick (SEGONS_MIN), ≤ BONES_ATZAR well done
 *   tancaSessio(model, sessio, minuts, R, escala) → model   registra (and A6, allarga), and what it meant in model.avui.capitol:
 *                                                    { estat: "nou" | "tall" | "no", n, de } (null: nothing to say)
 *   capitolDe(temporada, day)              → { n, de } | null   the chapter of a day, for the screen (n 0: chapter 0)
 *   novetats(temporada, escala)            → [noms]  the levels gained in the season, by their plain names (`nom` in
 *                                                    content/temes.json): what the student sees at its end
 *   repren(model, day)                     → model   after a stop the student goes on: the 14 days count again
 *   nivellActual(model, escala)            → n       the level a chapter works on: the first one not yet known
 *                                                    (above the starting level and every level mastered); > maxim: all
 *   nivellAssolit(model, escala)           → n       the highest level of a topic Maryam knows the student reached, in
 *                                                    any season (a topic's `requereix` asks it of another topic)
 *   planifica(model, pas, escala, R)       → plan | null   the activity of a step of the chapter's plan (David's
 *                                                    review «Pla del capítol»): { resource, nivell, skills,
 *                                                    label, minutes, returns }; null when that step has nothing to offer
 *   quedenTandes(model, R)                 → bool    whether today's minutes allow another set
 *   nivellPartida(temporada)               → n       the start Maryam works from: the level test's, or the one
 *                                                    corrected by «baixa» (`corregit`)
 *   millora(done, sessions, R, prova)      → { abans, ara, total, totalAbans } | null   a set that did better (A2)
 *   fluixes(model, nivell, desDe?)         → n       sets below 80 % in a row, the latest ones, on a level (after desDe)
 *   desviacio(model)                       → detour | null   the detour to a prerequisite under way
 *   comprovat(model, pla, desvia, day)     → model   the prerequisite was checked: a detour starts if `desvia`
 *   baixat(model, pla, baixa)              → model   the level below was checked: the start is corrected if `baixa`
 *   centesimes(model, escala, R, codes, nivell, day) → model   a set with the topic's ÷100 code starts its detour
 *   errorOpcions(model, escala, R, nivell, day) → model   the same code twice in multiple-choice questions: its detour
 *   recursRepas(model, escala, rev, R)    → id      a review's resource: operacions or its questions, by turns
 *   escalfament(model, escala, R, day)     → { nivell, recurs } | null   the warm-up's questions today
 *   repetit(model, escala, n0)             → n | 0   the level the season's first chapter repeats (repeteixDarrer)
 *   repasDe(skill)                         → { darrer, interval } | null   a mastered skill's spaced review
 *   repasPendent(model, escala, day)       → review | null   the level due for review today
 *   compta(minuts, activitats)             → bool    a chapter by its minutes (the other way: planFet)
 *   aturada(temporada, day)                → bool    ≥ DIES_ATURADA days without a chapter (Maryam asks)
 *   cursEscolarDe(day)                     → "2026-27"
 *   fixaFinal(model, nivell)               → model
 *   tanca(model, estat, day)               → model   the season, in short, goes to the history (estat: "acabada",
 *                                                    "no-acabada" when the student starts it again or stops,
 *                                                    "canvi-tema" after «Canviar de tema», "curs-nou")
 *   guany(inicial, final, maxim)           → number | null   the normalized gain, (final − inicial) / (maxim − inicial)
 *
 * Levels are internal: the teacher sees them (absolute figures); the student only sees relative signs of
 * improvement (David's decision). Wording is the screen's job, in either vocabulary (model.vocab).
 */
import { copia } from "./model.js?v=102";
import { estat as estatDe } from "./mastery.js?v=102";
import { entre } from "./dies.js?v=102";
// re-exported, so that the engine and the page may take every season helper from one module
export { cursEscolarDe } from "./dies.js?v=102";
export { minutsSessio } from "./temps.js?v=102";

// Days between two "YYYY-MM-DD", by the civil calendar (dies.js: the engine never uses the clock's objects).
const dies = entre;

export const MINUTS_CAPITOL = 15; // David: «com a mínim 15 minuts»
export const DIES_ATURADA = 14;
export const DURADES = [6, 9, 12];

/**
 * The highest level n such that every skill of levels 1..n is mastered (0: none). With `desDe`, the levels up to it
 * count as known (the season's starting level: the level test placed the student there, and those levels are never
 * practised), so the result is `desDe` plus the levels above it mastered one after another. Without it, a student who
 * started at level ≥ 1 never got past the level just above the start (levels 1..start are never mastered). The level of
 * a chapter is «the first level above the starting level and every mastered level».
 */
export function nivellConegut(model, escala, desDe = 0) {
  let n = desDe;
  for (const nivell of escala.nivells) {
    if (nivell.n <= desDe) continue;
    const totes = nivell.skills.every((id) => model.skills[id] && model.skills[id].st === "mastered");
    if (!totes) break;
    n = nivell.n;
  }
  return n;
}

export const maxim = (escala) => Math.max(...escala.nivells.map((l) => l.n));

export function comenca(model, tema, day) {
  const m = copia(model);
  const anteriors = m.historial || [];
  m.temporada = {
    n: anteriors.length ? anteriors[anteriors.length - 1].n + 1 : 1,
    tema,
    inici: day,
    zero: null, // chapter 0: { day } once the level test is done
    capitols: null, // 6 | 9 | 12, chosen after chapter 0
    nivellInicial: null,
    nivellFinal: null,
    maxim: null,
    fets: [], // the chapters: [{ day, minuts, talls }] (talls: director's cuts that day)
  };
  return m;
}

export function fixaInicial(model, nivell, escala, day) {
  const m = copia(model);
  const t = m.temporada;
  t.zero = { day };
  t.maxim = maxim(escala);
  t.nivellInicial = Math.max(nivell, nivellConegut(model, escala));
  return m;
}

/** Questions per level of the level test (operacions js/equacions/prova-nivell.js PER_NIVELL): fewer say too little. */
export const PER_NIVELL_PROVA = 3; // David's decision (audit «Maryam i els cinc Aran» E2): 3 a level, 15 in all
/**
 * The second chance (David, 2026-12-19, «Pregunta de reserva», every topic): a question not well done does not stop
 * the test; the next one is a spare of the same level (operacions js/prova-reserva.js), and the test stops at the
 * second one not well done. So a level passes with its questions WELL DONE (the spare among them), and the test's
 * size is its levels' questions + RESERVA_PROVA (temes.json's tests open with `totaloperations` = that).
 */
export const RESERVA_PROVA = 1;
/**
 * The level the test reached. By default (the equations' test) it tests every level from 1, PER_NIVELL_PROVA
 * questions each. A topic may say otherwise with `provaEscala: { passos, perPas }` (temes.json): only those levels
 * are tested, `perPas` questions each, and a level left untested counts as passed once the next tested one passes
 * (percentatges: steps 2, 3, 5, 6, one problem each, so passing 3 places at 3 and passing 5 also gives 4; David, B1).
 * A level passes with perPas questions well done; questions after the (RESERVA_PROVA + 1)th not well done are not
 * read (the sibling stops there).
 */
export function nivellDeProva(preguntes, provaEscala) {
  const per = new Map();
  let errades = 0;
  for (const p of preguntes || []) {
    if (!Number.isInteger(p.nivell)) continue;
    if (!p.bona && ++errades > RESERVA_PROVA) break;
    if (!per.has(p.nivell)) per.set(p.nivell, []);
    if (p.bona) per.get(p.nivell).push(p);
  }
  const passos = provaEscala && Array.isArray(provaEscala.passos) ? provaEscala.passos : null;
  // perPas: one number for every level tested, or one per level (Percentatges: 2 for steps 2 and 3, David's decision)
  const quants = (i) =>
    !passos
      ? PER_NIVELL_PROVA
      : Array.isArray(provaEscala.perPas)
        ? provaEscala.perPas[i] || 1
        : provaEscala.perPas || 1;
  let n = 0;
  // a level passes with perPas of its questions well done (the spare among them)
  for (let i = 0; passos ? i < passos.length : per.has(i + 1); i++) {
    const l = passos ? passos[i] : i + 1;
    if ((per.get(l) || []).length < quants(i)) break;
    n = l;
  }
  return n;
}

export function recomana(nivell, max) {
  const falten = max - nivell;
  if (falten <= 0) return null;
  return falten <= 2 ? 6 : falten <= 4 ? 9 : 12;
}

export function durada(model, n) {
  if (!DURADES.includes(n)) throw new Error(`temporada: ${n} capítols no és una durada`);
  const m = copia(model);
  m.temporada.capitols = n;
  return m;
}

export const compta = (minuts, activitats) => minuts >= MINUTS_CAPITOL && activitats >= 1;

/** An activity really done: «No ho he pogut veure» (answer "no") is not one. */
const feta = (d) => d && d.answer !== "no";

/**
 * A set answered at random (David's decision): a median under SEGONS_MIN seconds a question (`segons`; without them,
 * the set's clock time per question) AND at most BONES_ATZAR of it well done. Time alone also caught a good, very quick
 * student (simulated: 41 % of the sets of a student at ≈ 10 s an equation); with the score, nobody else (≤ 4 %).
 * Such a set does not make today's plan done (planFet). The 10 s rest on simulated times: to check with real data.
 */
export const SEGONS_MIN = 10;
export const BONES_ATZAR = 0.4;
export function aLAtzar(preguntes, durTanda) {
  if (!Array.isArray(preguntes) || !preguntes.length) return false;
  const segons = preguntes
    .map((p) => p.segons)
    .filter(Number.isInteger)
    .sort((x, y) => x - y);
  if (!segons.length && !(durTanda > 0)) return false; // no time at all: Maryam does not judge
  const mediana = segons.length ? segons[Math.floor(segons.length / 2)] : durTanda / preguntes.length;
  return mediana < SEGONS_MIN && preguntes.filter((p) => p.bona).length / preguntes.length <= BONES_ATZAR;
}

/**
 * Today's plan done (David's decision): the student finished at least one set of questions (a resource that returns,
 * with at least its `minim` questions, counting those of a first visit with too few just before it) not answered at
 * random, and did not leave the plan by their own choice (`plantat`: «Ara no», «Ho deixem aquí»…). The day's sets are
 * already limited by the minutes chosen (one per 15), so a quick student who does what Maryam proposed makes a
 * chapter without 15 active minutes; a slow one still makes it by the minutes (compta). By the minutes alone, with
 * 15 minutes chosen (one set), a chapter would need ≈ 3 minutes a question.
 */
export function planFet(sessio, R) {
  if (!sessio || sessio.plantat || !R || !R.get) return false;
  let abans = 0;
  return (sessio.done || []).some((d) => {
    const r = R.get(d.resource);
    const n = Array.isArray(d.preguntes) ? d.preguntes.length : 0;
    if (d.parcial) {
      abans = n;
      return false;
    }
    const total = n + abans;
    abans = 0;
    // a spaced review (`repas`) is not today's plan: it comes after it
    return (
      n > 0 && r && r.returns && !r.repas && total >= (r.minim || 1) && !d.atzar && !aLAtzar(d.preguntes, d.durada)
    );
  });
}

/**
 * A finished session of the season (after chapter 0 and the choice of length). The session's chapter is the one of
 * its day if there is one already (director's cut: more minutes, one more cut); otherwise a new chapter if it counts:
 * by its minutes (compta), or because today's plan was done (`pla`, planFet).
 */
export function registra(model, sessio, minuts, provaFeta = false, pla = false) {
  const t = model.temporada;
  // the first day counts too: the level test and, at once, chapter 1's plan (David's decision)
  if (!t || !t.capitols || !t.zero) return model;
  const m = copia(model);
  const fets = m.temporada.fets;
  const ja = fets.find((c) => c.day === sessio.day);
  const activitats = (sessio.done || []).filter(feta).length;
  if (ja) {
    ja.minuts += minuts;
    ja.talls = (ja.talls || 0) + 1;
  } else if (fets.length < t.capitols && (provaFeta || pla || compta(minuts, activitats))) {
    // provaFeta: the season's final test done this session makes the chapter count, whatever its minutes (David's
    // decision: the test alone is ~8 minutes, and the last chapter would be lost)
    fets.push({ day: sessio.day, minuts, talls: 0 });
  }
  return m;
}

/**
 * A season without progress goes on (review «L'Aran i la coherència tutorial», A6, David 2026-12-19): when the next
 * chapter would be the last one (the final test) and no step was mastered since the start (nivellPartida), the season
 * gets ALLARGA_CAPITOLS more chapters, once, if it is younger than ALLARGA_DIES days: the final test comes when there
 * is something to show, or after about a month at most; a season that still gains nothing ends as before (and
 * «encallat» has told the teacher). → whether it grew (the model is changed in place: a copy).
 */
export const ALLARGA_CAPITOLS = 3;
export const ALLARGA_DIES = 28;
function allarga(m, escala, day) {
  const t = m.temporada;
  if (!escala || !t || !t.capitols || !t.inici || t.provaFinal || t.allargada) return false;
  if (t.fets.length !== t.capitols - 1) return false;
  if (nivellConegut(m, escala, nivellPartida(t)) > nivellPartida(t)) return false;
  if (dies(t.inici, day) >= ALLARGA_DIES) return false;
  t.capitols += ALLARGA_CAPITOLS;
  t.allargada = ALLARGA_CAPITOLS;
  return true;
}

/**
 * A session has just finished (model.sessions ends with it). Its chapter: the day's, if there is one already (the
 * director's cut); otherwise every session of that day together, so 10 + 10 minutes the same day make a chapter, or
 * this session's plan done (planFet; R is the resource catalog). What happened is left in model.avui.capitol, for
 * the end screen. `escala`: the topic, for a season without progress (allarga).
 */
export function tancaSessio(model, sessio, minuts, R, escala) {
  const t = model.temporada;
  if (!t || !t.capitols || !t.zero) return model;
  const ja = t.fets.findIndex((c) => c.day === sessio.day);
  let m;
  if (ja >= 0) m = registra(model, sessio, minuts);
  else {
    if (t.fets.length >= t.capitols) return model; // the season's chapters are all done: its end is step 5
    const abans = model.sessions.slice(0, -1).filter((s) => s.day === sessio.day);
    const done = abans.flatMap((s) => s.done || []).concat(sessio.done || []);
    const previs = abans.reduce((s, x) => s + (x.minutsActius || 0), 0);
    m = registra(model, { day: sessio.day, done }, minuts + previs, t.provaFinal === sessio.day, planFet(sessio, R));
  }
  const fets = m.temporada.fets;
  const i = fets.findIndex((c) => c.day === sessio.day);
  const capitol =
    ja >= 0
      ? { estat: "tall", n: ja + 1, de: t.capitols }
      : i >= 0
        ? { estat: "nou", n: i + 1, de: t.capitols }
        : { estat: "no", n: fets.length + 1, de: t.capitols };
  if (m === model) m = copia(model);
  // A6: the next chapter would be the last one and nothing new was mastered: more chapters
  if (capitol.estat === "nou" && allarga(m, escala, sessio.day)) {
    capitol.allargada = ALLARGA_CAPITOLS;
    capitol.de = m.temporada.capitols;
  }
  if (m.avui) m.avui.capitol = capitol;
  // the session's record keeps it too (the analyser's detailed CSV, step 6)
  const s = m.sessions[m.sessions.length - 1];
  if (s && s.day === sessio.day) s.capitol = { estat: capitol.estat, n: capitol.n };
  return m;
}

/** The chapter of a day: the day's own if it counted, else the next one; 0 before the level test (the first day is
 * chapter 1 when its session counts). */
export function capitolDe(t, day) {
  if (!t) return null;
  if (!t.capitols || !t.zero) return { n: 0, de: t.capitols };
  const i = t.fets.findIndex((c) => c.day === day);
  return { n: i >= 0 ? i + 1 : Math.min(t.fets.length + 1, t.capitols), de: t.capitols };
}

/**
 * The start Maryam works from: the level test's figure
 * (`nivellInicial`, which the teacher sees and the gain is measured from), unless a set of «baixa» showed it too high:
 * then the corrected one (`corregit`). Two fields, not one: were «baixa» to overwrite nivellInicial, the test's figure
 * would be lost and the gain would grow.
 */
export function nivellPartida(t) {
  if (!t) return 0;
  return Number.isInteger(t.corregit) ? t.corregit : t.nivellInicial || 0;
}

export function nivellActual(model, escala) {
  return Math.max(nivellConegut(model, escala), nivellConegut(model, escala, nivellPartida(model.temporada))) + 1;
}

/**
 * The highest level of topic `escala` that Maryam knows the student reached, whichever season it was in: its levels
 * mastered by sets (from level 1), the start of a season of it (its level test, or the start «baixa» corrected) and
 * the levels mastered above it, and the level a closed season of it reached at its end. 0 if none. A topic's
 * `requereix` (content/temes.json: Sistemes once the equations with parentheses, Equacions level 4) asks it.
 */
export function nivellAssolit(model, escala) {
  if (!escala) return 0;
  const nivells = [nivellConegut(model, escala)];
  const t = model.temporada;
  if (t && t.tema === escala.id && t.zero) nivells.push(nivellConegut(model, escala, nivellPartida(t)));
  for (const h of model.historial || [])
    if (h.tema === escala.id) nivells.push(nivellPartida(h), Number.isInteger(h.nivellFinal) ? h.nivellFinal : 0);
  return Math.max(...nivells);
}

/** Whether a resource was done in this season (since its first day), today included. */
function fet(model, resource) {
  const des = (model.temporada && model.temporada.inici) || "";
  const totes = (model.sessions || []).filter((s) => s.day >= des).flatMap((s) => s.done || []);
  if (model.avui && !model.avui.fi) totes.push(...(model.avui.done || []));
  // «No ho he pogut veure» does not count as seen
  for (let i = totes.length - 1; i >= 0; i--) if (!feta(totes[i])) totes.splice(i, 1);
  return totes.some((d) => d.resource === resource);
}

/** How many times this season the student answered «Encara no» to a resource that does not return. */
function encaraNo(model, resource) {
  const des = (model.temporada && model.temporada.inici) || "";
  const totes = (model.sessions || []).filter((s) => s.day >= des).flatMap((s) => s.done || []);
  if (model.avui && !model.avui.fi) totes.push(...(model.avui.done || []));
  return totes.filter((d) => d.resource === resource && d.answer === "no").length;
}
/** A calc worksheet is offered at most this many times a season (David: «Encara no» → once more, then dropped). */
export const CALC_VEGADES = 2;

/** Whether a resource was done in this season before today (today's session left out). */
function fetAbans(model, resource) {
  const des = (model.temporada && model.temporada.inici) || "";
  const avui = model.avui && model.avui.day;
  return (model.sessions || [])
    .filter((s) => s.day >= des && s.day !== avui)
    .some((s) => (s.done || []).some((d) => d.resource === resource && feta(d)));
}

/**
 * The sets of questions done today (resources that return): 15 minutes → 1, 30 → 2, 45 → 3. A visit that brought
 * too few questions (`parcial`: «Amb tan pocs exercicis…») is not a set: its questions join the next visit.
 */
function tandesAvui(model, R) {
  // neither a spaced review (`repas`: it comes on top, at the end) nor a set answered at random (`atzar`) is one
  // since `desDe`: the sets after the first day's handover to the chapters
  const fets = ((model.avui && model.avui.done) || []).slice((model.avui && model.avui.desDe) || 0);
  return fets.filter(
    (d) => !d.parcial && !d.atzar && R && R.get(d.resource) && R.get(d.resource).returns && !R.get(d.resource).repas
  ).length;
}
/** The minutes still free today: the ones the student chose, less the ones really used (usats). */
const resten = (model) => ((model.avui && model.avui.minutes) || 15) - ((model.avui && model.avui.usats) || 0);
/** About a set's minutes (the labels say «uns 8 minuts»): the day keeps one for what goes with the topic. */
const MINUTS_TANDA = 8;

/**
 * Whether today's minutes still allow another set of questions: by the minutes really used, not by a number of sets
 * per minutes chosen (David's decision: with 15 minutes, a set announced as 8 and done in 2 must not end the session): while there are minutes left the plan goes on, and an activity that does not fit is not started (§5.2,
 * conversation.js noFits).
 */
export const quedenTandes = (model) => resten(model) > 0;

/**
 * Pedagogy step 2 (David's decision): when a level stalls, Maryam goes down to the skill below it.
 * The sets of the equations at step-quiz.net only tag equation errors (never integer ones), so the signal is the level
 * stalling, not an error code: TANDES_FLUIXES sets below 80 % in a row on it. Then one set of its prerequisite
 * (comprova); below 80 % a detour starts (desviacio): the next sets are the prerequisite's, until it is mastered (80 %
 * on two days, §5.1) or it has been practised on DIES_DESVIACIO days after the one the detour started (days, not
 * chapters: a student whose sessions do not count as chapters must not stay in the detour for ever), and then the
 * level again.
 */
export const TANDES_FLUIXES = 3;
export const DIES_DESVIACIO = 3;
/** Two days with «Ho deixem per avui» on a level (two weak sets each): one step back, «embranzida» (A4). */
export const TANDES_EMBRANZIDA = 4;

/** The last evidence on a skill ("ok" | "hold" | "learn" | "gap"), or null. */
const darrera = (model, s) => {
  const ev = (model.skills[s] && model.skills[s].ev) || [];
  return ev.length ? ev[ev.length - 1].r : null;
};

/**
 * The steps of a chapter (content/dialogs/capitol.json, nodes of type "pla"):
 *   resolucio  «Mira com es resol» of the level, the first time the level is the level of the day (not seen yet)
 *   reveure    «Mira com es resol» of the level, again (after a set that went badly)
 *   practica   a set of the level
 *   seguent    a set of the next level (after a set that went well)
 *   consolida  the topic's review worksheet, once a season, from level `desDe` on, in sessions of `minuts`
 *   prova      the level test of the topic (`prova`) at chapter 0, before any chapter: where the season starts
 *              (content/dialogs/primer-dia.json; no skills: it measures the level, `zero`)
 *   final      the level test of the topic (`prova`) in the season's last chapter, or once every level is mastered:
 *              the end of the season (step 5)
 *   desvia     a set of the prerequisite while a detour is under way (desviacio)
 *   calc       a calc worksheet of a level mastered this season (`calc`), after the day's plan, before the review
 *   baixa      a set of the level just below, when the level stalls and the one below is known only from the start
 *              (≤ nivellPartida, never shown by a set): the test may have placed the student too high; once a level a
 *              season (temporada.baixats); before comprova
 *   comprova   a set of the level's prerequisite (`prerequisit` in temes.json), when the level stalls: its last
 *              TANDES_FLUIXES sets went below 80 %; once a level a season (temporada.comprovats)
 *   embranzida one step back for momentum: TANDES_EMBRANZIDA weak sets in a row on the level, a short set of the
 *              level below; once a level a season (a done entry marks it, `embranzida: n`); after comprova (A4)
 *   exit       3 questions of a mastered step when the day's last set went badly, before the close (A3 + E2)
 *   repas      the spaced review of a mastered level that is due (repasPendent), at the END of the chapter, after the
 *              day's plan, at most one a session; neither the day's sets nor the minutes chosen limit it (David:
 *              «sempre que toqui»): it is 3 equations, not one of the day's sets
 * Sets of questions are limited by the minutes chosen today: one per 15 minutes. A plan of comprova or desvia
 * carries `nom`: the prerequisite's words for the student ({prerequisit}). The order of the steps at the start of a
 * chapter is the dialog's: final → desvia → baixa → comprova → embranzida → resolucio (content/dialogs/capitol.json).
 */
// What each step of the chapters' plan offers (a table, one function per step). Each gets
// { model, t, escala, n, nivell, tanda, pla } and gives a plan, or null (nothing to offer at this step).
/**
 * «Tema acabat» (audit B1, David's decision): every level mastered, no new season opens by itself; each visit is
 * maintenance (content/dialogs/manteniment.json): the spaced review that is due, and the problems worksheet if it was
 * not done in the last DIES_PROBLEMES days; nothing due → the visit ends at once.
 */
export const MANTENIMENT = new Set(["mRepas", "mProblemes"]);
export const DIES_PROBLEMES = 7;
const PASSOS = {
  mRepas: ({ model, escala, pla, R }) => {
    if (repasFetAvui(model, R)) return null;
    const r = repasPendent(model, escala, model.avui && model.avui.day);
    return r ? plaRepas(model, escala, r, pla, R) : null;
  },
  mProblemes: ({ model, escala, pla }) => {
    const l = escala.nivells.find((x) => x.n === maxim(escala));
    const dia = model.avui && model.avui.day;
    if (!l || !l.practica || !dia) return null;
    const fets = (model.sessions || []).concat(model.avui ? [model.avui] : []);
    if (
      fets.some(
        (s) => s.day && dies(s.day, dia) < DIES_PROBLEMES && (s.done || []).some((d) => d.resource === l.practica)
      )
    )
      return null;
    return pla(l.practica, l.n, l.skills);
  },
  resolucio: ({ model, n, nivell, pla, repetit }) => {
    // the level repeated at the season's start (repeteixDarrer) was passed in the test: no «Mira com es resol»
    if (!nivell || !nivell.resolucio || repetit) return null;
    // shown the first time the level is the level of the day, even if «el pas següent» already tried it: the
    // condition is «this worked example not seen this season», not «no evidence yet» (review «Coherència», R1). A
    // level may list several (Potències' step 1: product, quotient, power of a power; R2): the first one not seen yet,
    // one a day
    const r = pissarres(nivell).find((id) => !fet(model, id));
    return r ? pla(r, n, nivell.skills) : null;
  },
  // after a set that went badly: the first worked example of the level not seen yet, else its first one
  reveure: ({ model, n, nivell, pla }) => {
    const ps = nivell ? pissarres(nivell) : [];
    return ps.length ? pla(ps.find((id) => !fet(model, id)) || ps[0], n, nivell.skills) : null;
  },
  practica: ({ n, nivell, tanda, pla }) =>
    nivell && nivell.practica && tanda() ? pla(nivell.practica, n, nivell.skills) : null,
  seguent: ({ model, t, escala, n, tanda, pla, R }) => {
    const l2 = escala.nivells.find((l) => l.n === n + 1);
    if (!l2 || enPausa(t, escala, l2.n)) return null; // not the level that waits for a yes
    // a student whose last SESSIONS_FLUIXES sessions had no good set: the day of the first «Molt bé!» ends on it, not
    // on a step not worked yet (review «L'Aran i la coherència tutorial», A3, David 2026-12-19)
    if (encallat(model.sessions, R, escala.prova, SESSIONS_FLUIXES)) return null;
    return l2.practica && tanda() ? pla(l2.practica, n + 1, l2.skills) : null;
  },
  // the skill that goes with the ladder (`acompanya`): first when it is the student's priority,
  // after the day's plan (if the minutes allow a set) when it is not; once a day; not once mastered
  acompanyaAbans: ({ model, t, escala, tanda, pla }) =>
    t.prioritat && t.prioritat.r === "acompanya" ? acompanyant(model, escala, tanda, pla) : null,
  acompanyaDespres: ({ model, t, escala, tanda, pla }) =>
    !t.prioritat || t.prioritat.r !== "acompanya" ? acompanyant(model, escala, tanda, pla) : null,
  // chapter 0: the topic's level test, its starting level (no skills: it measures, as the final test does)
  prova: ({ escala, pla }) => (escala.prova ? pla(escala.prova, 0, []) : null),
  // the season's last chapter, or every level already mastered: the level test again, once
  final: ({ model, t, escala, n, pla }) => {
    const c = capitolDe(t, (model.avui && model.avui.day) || t.inici);
    const darrer = t.capitols && c && c.n >= t.capitols && t.fets.length >= t.capitols - 1;
    if (t.provaFinal || !escala.prova || !(darrer || n > maxim(escala))) return null;
    // no skills: the test measures the level (nivellFinal), as in chapter 0, and is no set of the levels: were its
    // overall score to become ok/gap on all five levels' skills (conversation.efectesDe), a test of 3/4 (level 1
    // passed, level 2 failed) would wipe the mastery of levels 3 and 4 just before the final level is set.
    return pla(escala.prova, n, []);
  },
  consolida: ({ model, escala, n, tanda, pla }) => {
    const c = escala.consolida;
    if (!c || n < c.desDe || ((model.avui && model.avui.minutes) || 0) < c.minuts || fet(model, c.recurs) || !tanda())
      return null;
    return pla(c.recurs, n);
  },
  repas: ({ model, t, escala, pla, R }) => {
    const dia = (model.avui && model.avui.day) || t.inici;
    if (repasFetAvui(model, R)) return null;
    if (t.tria && t.tria.day === dia && t.tria.r === "nou") return null; // «Un pas nou»: no review today
    const r = repasPendent(model, escala, dia);
    // `suposat`: the check of a level the level test only assumed (audit E2): always operacions
    if (!r) return null;
    return r.suposat ? { ...pla(r.recurs, r.nivell, r.skills), suposat: true } : plaRepas(model, escala, r, pla, R);
  },
  // «Un repàs» at the day's choice: a review now, at the start, even if none is due yet
  repasAra: ({ model, t, escala, pla, R }) => {
    if (repasFetAvui(model, R)) return null;
    const r = repasPendent(model, escala, (model.avui && model.avui.day) || t.inici, true);
    return r ? plaRepas(model, escala, r, pla, R) : null;
  },
  // the warm-up (escalfament, E5): 2 multiple-choice questions of a mastered level before the day's plan, now and then
  escalfa: (args) => {
    const { model, t, escala, pla, R } = args;
    // not before the season's last level test: that chapter is the test
    if (PASSOS.final(args)) return null;
    const e = escalfament(model, escala, R, (model.avui && model.avui.day) || t.inici);
    return e ? { ...pla(e.recurs, e.nivell, []), escalfa: true } : null;
  },
  baixa: ({ model, t, escala, n, nivell, tanda, pla }) => {
    // the level stalls and the one below was only assumed from the start: check that one first
    const sota = escala.nivells.find((l) => l.n === n - 1);
    if (!nivell || !sota || sota.n < 1 || sota.n > nivellPartida(t) || !sota.practica || !tanda()) return null;
    if (desviacio(model) || (t.baixats || []).includes(sota.n) || fluixes(model, nivell) < TANDES_FLUIXES) return null;
    if (sota.skills.some((s) => ((model.skills[s] && model.skills[s].ev) || []).some((e) => e.r === "ok"))) return null;
    return pla(sota.practica, sota.n, sota.skills);
  },
  comprova: ({ model, t, escala, n, nivell, tanda, pla, R }) => {
    // the level stalls: check the skill below it, unless a detour is under way, the level was checked this season,
    // or the prerequisite's last set went well already
    if (!nivell || !nivell.prerequisit || !tanda() || desviacio(model) || (t.comprovats || []).includes(n)) return null;
    if (fluixes(model, nivell) < TANDES_FLUIXES) return null;
    const r = R.get(nivell.prerequisit);
    if (!r || r.skills.every((s) => darrera(model, s) === "ok")) return null;
    const p = pla(nivell.prerequisit, n, r.skills);
    return p && { ...p, nom: (escala.prerequisits || {})[nivell.prerequisit] || "" };
  },
  // two days with «Ho deixem per avui» on the level (TANDES_EMBRANZIDA weak sets in a row): one step back, a short
  // set of the level below (its `repas`, 3 questions, else its practice) «per agafar embranzida», once a level a
  // season (review «L'Aran i la coherència tutorial», A4, David 2026-12-19). Not during a detour, not when «baixa»
  // already went to that level this season; after a detour from this level, only the sets since it began count. Its
  // evidence is a review's (conversation: 3 of 3 ok, 2 of 3 hold, less gap: the step below is the level of the day)
  embranzida: ({ model, t, n, nivell, escala, tanda, pla }) => {
    const sota = escala.nivells.find((l) => l.n === n - 1);
    if (!nivell || !sota || sota.n < 1 || !tanda() || desviacio(model) || (t.baixats || []).includes(sota.n)) return null;
    const recurs = sota.repas || sota.practica;
    if (!recurs) return null;
    const d = t.desviacio && t.desviacio.nivell === n ? t.desviacio.des : "";
    if (fluixes(model, nivell, d) < TANDES_EMBRANZIDA) return null;
    const fets = [...(model.sessions || []).filter((s) => s.temporada === t.n), model.avui || {}];
    if (fets.some((s) => (s.done || []).some((x) => x.embranzida === n))) return null;
    return { ...pla(recurs, sota.n, sota.skills), embranzida: n };
  },
  // a calc worksheet of a level mastered (`calc` in temes.json; percentatges, David's decision): the lowest one not
  // done yet, so that they come in the steps' order, at most one a session. calc returns nothing: Maryam asks whether it was done, and after
  // «Encara no» it is offered once more (CALC_VEGADES), then dropped. Not a set: it needs no `tanda`.
  calc: ({ model, escala, n, pla, R }) => {
    if (((model.avui && model.avui.done) || []).some((d) => R.get(d.resource) && R.get(d.resource).role === "calc"))
      return null;
    const mestre = (l) => l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
    const ls = escala.nivells.filter(
      (l) => l.calc && l.n < n && mestre(l) && !fet(model, l.calc) && encaraNo(model, l.calc) < CALC_VEGADES
    );
    return ls.length ? pla(ls[0].calc, ls[0].n, []) : null;
  },
  // the day's last set went badly: three questions of a step already mastered, before «Com t'ha anat?», so the
  // session ends on something the student can do (review «L'Aran i la coherència tutorial», A3 and E2). The highest
  // mastered step below the level of the day with a review set (`repas`, 3 questions); no skills: it ends the day, it
  // measures nothing (a weak one must not take a mastered step away). Not after a good set, not twice a day.
  exit: ({ model, escala, n, pla, R }) => {
    const done = (model.avui && model.avui.done) || [];
    const ambNota = done.filter((d) => Array.isArray(d.preguntes) && d.preguntes.length && !d.atzar);
    const darrera = ambNota[ambNota.length - 1];
    if (!darrera || darrera.resource === escala.prova) return null;
    if (darrera.preguntes.filter((p) => p.bona).length / darrera.preguntes.length >= 0.8 - 1e-9) return null;
    if (done.some((d) => d.exit)) return null;
    const mestre = (l) => l.skills.length && l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
    const avui = new Set(done.map((d) => d.resource));
    const ls = escala.nivells.filter((l) => l.n >= 1 && l.n < n && l.repas && R.get(l.repas) && mestre(l));
    const l = ls.reverse().find((x) => !avui.has(x.repas)) || ls[0];
    return l ? { ...pla(l.repas, l.n, []), exit: true } : null;
  },
  desvia: ({ model, tanda, pla }) => {
    const d = desviacio(model);
    const p = d && tanda() ? pla(d.recurs, d.nivell, d.skills) : null;
    return p && { ...p, nom: d.nom };
  },
};

/**
 * A topic with `repeteixDarrer` (temes.json; every topic since version 98, review «L'Aran i la coherència tutorial» A1;
 * Percentatges' alone before): the season's first chapter starts by practising the level the test placed
 * (nivellPartida), not the one above it, so the student begins with a success. Only in chapter 1, and only while that level was not practised on an earlier day of the season; then the usual rule
 * (the level above every mastered one). → the level to repeat, or 0.
 */
export function repetit(model, escala, n0) {
  const t = model.temporada;
  const p = nivellPartida(t);
  if (!escala.repeteixDarrer || p < 1 || n0 !== p + 1) return 0;
  const c = capitolDe(t, (model.avui && model.avui.day) || t.inici);
  if (!c || c.n !== 1) return 0;
  const l = escala.nivells.find((x) => x.n === p);
  // the whole of chapter 1's day works on it, as on any chapter's level: its set, then «el pas següent» (p + 1)
  if (!l || !l.practica || fetAbans(model, l.practica)) return 0;
  return p;
}

/**
 * A2 (review «L'Aran i la coherència tutorial», version 99): the newest set with questions in `done` (one session's
 * activities, in order) against the one before it of the same activity (earlier in `done`, else in `sessions`, newest
 * first): its questions well done, when it did better. Sets at random, only reported, not finished, a level test and
 * the exit set do not count. → { abans, ara, total, totalAbans } | null
 */
export function millora(done, sessions, R, prova) {
  const compta = (d) =>
    d && Array.isArray(d.preguntes) && d.preguntes.length && !d.atzar && !d.parcial && !d.exit && d.font !== "alumne" &&
    d.resource !== prova && R && R.get(d.resource) && R.get(d.resource).returns;
  const ds = (done || []).filter(compta);
  const ara = ds[ds.length - 1];
  if (!ara) return null;
  const abans =
    ds.slice(0, -1).reverse().find((d) => d.resource === ara.resource) ||
    (sessions || []).slice().reverse().flatMap((s) => (s.done || []).filter(compta).reverse()).find((d) => d.resource === ara.resource);
  if (!abans) return null;
  const b = (d) => d.preguntes.filter((p) => p.bona).length;
  if (b(ara) / ara.preguntes.length <= b(abans) / abans.preguntes.length + 1e-9) return null;
  return { abans: b(abans), ara: b(ara), total: ara.preguntes.length, totalAbans: abans.preguntes.length };
}

/** A level's worked examples («Mira com es resol»): `resolucio` is one resource id or a list of them (R2). */
export const pissarres = (nivell) =>
  !nivell || !nivell.resolucio ? [] : Array.isArray(nivell.resolucio) ? nivell.resolucio : [nivell.resolucio];

/**
 * A quiet day (David's decision, review «Coherència», S2): the student's latest answer to «Com t'ha anat?» was «Ho he
 * trobat massa difícil», at most DIES_TRANQUIL days ago. Then a session keeps to two steps, the level of the day and
 * the review at the end: no «el pas següent» (the new step comes the next day, with its worked example), no review
 * worksheet, no calc worksheet and no warm-up. The analyser's «Es valora per sota» is the same answer with 80 % well done.
 */
export const DIES_TRANQUIL = 14;
const TREU_TRANQUIL = new Set(["seguent", "consolida", "calc", "escalfa"]);
export function diaTranquil(model) {
  const dia = model.avui && model.avui.day;
  const s = [...(model.sessions || [])].reverse().find((x) => x && x.feeling);
  return !!(dia && s && s.day && s.feeling === "dificil" && dies(s.day, dia) <= DIES_TRANQUIL);
}

export function planifica(model, pas, escala, R) {
  const t = model.temporada;
  // the maintenance visits of «tema acabat» (audit B1) have no season
  if ((!t && !MANTENIMENT.has(pas)) || !escala || !R) return null;
  if (!Object.hasOwn(PASSOS, pas)) throw new Error(`temporada: pas desconegut ${pas}`);
  if (TREU_TRANQUIL.has(pas) && diaTranquil(model)) return null;
  // a level that waits for the student's yes («Encara no» to its `pregunta`): the level below meanwhile
  const n0 = nivellActual(model, escala);
  const rep = t ? repetit(model, escala, n0) : 0;
  // the session's level of the day (conversation.ves keeps it at its first set): a set that has just mastered it does
  // not move the next step or the second set one level further (review «Coherència», S1)
  const dia = model.avui && Number.isInteger(model.avui.nivellDia) ? model.avui.nivellDia : null;
  const n =
    dia && (pas === "seguent" || pas === "practica")
      ? dia
      : rep
        ? rep
        : t && enPausa(t, escala, n0)
          ? n0 - 1
          : n0;
  const pla = (id, nv, skills) => {
    const r = R.get(id);
    if (!r) return null;
    return {
      resource: id,
      nivell: nv,
      skills: skills || r.skills,
      ...(r.opcions ? { opcions: true } : {}),
      label: r.label || null, // the level test has none: its card says only «D'acord»
      minutes: r.minutes,
      returns: !!r.returns,
      purpose: r.returns ? "practice" : "explain",
    };
  };
  return PASSOS[pas]({
    model,
    t,
    escala,
    n,
    repetit: !!rep,
    nivell: escala.nivells.find((l) => l.n === n),
    tanda: () =>
      quedenTandes(model, R) &&
      !reserva(
        model,
        t,
        escala,
        pas,
        R,
        escala.nivells.find((l) => l.n === n)
      ),
    pla,
    R,
  });
}

/** How many sets in a row, the latest ones, went below 80 % on a level (gap evidence at the end of each skill's). */
export function fluixes(model, nivell, desDe = "") {
  // a level with no skills has no sets to count (Math.min() of nothing would be Infinity: «stalled» at once)
  if (!(nivell.skills || []).length) return 0;
  return Math.min(
    ...nivell.skills.map((s) => {
      const ev = (model.skills[s] && model.skills[s].ev) || [];
      let k = 0;
      for (let i = ev.length - 1; i >= 0 && ev[i].r === "gap" && (!desDe || ev[i].day > desDe); i--) k++;
      return k;
    })
  );
}

/**
 * The detour under way: { nivell, recurs, skills, nom, des } while its prerequisite is not mastered and it has been
 * practised on fewer than DIES_DESVIACIO days after the day it started (evidence on its skills); else null.
 */
export function desviacio(model) {
  const t = model.temporada;
  const d = t && t.desviacio;
  if (!d) return null;
  if (d.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return null;
  const practicats = new Set(
    d.skills.flatMap((s) =>
      ((model.skills[s] && model.skills[s].ev) || []).filter((e) => e.day > d.des).map((e) => e.day)
    )
  );
  return practicats.size >= DIES_DESVIACIO ? null : d;
}

/**
 * The prerequisite's set of «comprova» has come back: below 80 % (`desvia`) a detour starts; either way, the level is
 * checked for this season. `pla` is the plan that came back (model.convo.pla).
 */
export function comprovat(model, pla, desvia, day) {
  const m = copia(model);
  const t = m.temporada;
  t.comprovats = [...(t.comprovats || []), pla.nivell];
  if (desvia)
    t.desviacio = { nivell: pla.nivell, recurs: pla.resource, skills: pla.skills, nom: pla.nom || "", des: day };
  return m;
}

/**
 * A topic's quick detour (`centesimes` in temes.json; percentatges, David's decision): a set that brings the topic's
 * ÷100 code (`codi`) at least `minim` times starts a detour to its micro-activity (`recurs`) at once, without waiting
 * for TANDES_FLUIXES weak sets; the same detour as «comprova»'s (desviacio, DIES_DESVIACIO days). Once a season, never
 * while another detour is under way, never from a set of the detour itself, the level test or a review.
 * `codes`: the set's codes ({ CODE: times }); `nivell`: the level of the set's plan. The model as it was if not.
 */
export function centesimes(model, escala, R, codes, nivell, day) {
  const t = model.temporada;
  const c = escala && escala.centesimes;
  if (!t || !c || t.centesimes || desviacio(model) || ((codes || {})[c.codi] || 0) < c.minim) return model;
  const r0 = R && R.get(c.recurs);
  if (!r0) return model;
  // the level's own prerequisite when it works on the same skill (Percentatges: the hundredths inside a calculation
  // for steps 1–2, the factor of a price for the variations; review «Coherència», M4), else the topic's resource
  const l = escala.nivells.find((x) => x.n === nivell);
  const propi = l && l.prerequisit && R.get(l.prerequisit);
  const recurs = propi && r0.skills.every((s) => propi.skills.includes(s)) ? l.prerequisit : c.recurs;
  const r = R.get(recurs);
  const m = copia(model);
  m.temporada.centesimes = day;
  m.temporada.desviacio = {
    nivell,
    recurs,
    skills: r.skills,
    nom: (escala.prerequisits || {})[recurs] || "",
    des: day,
  };
  return m;
}

/**
 * The set of «baixa» (the level below a stalled one, known only from the start) has come back: below 80 % (`baixa`) the
 * test had placed the student too high, so the start Maryam works from goes down to just under that level (`corregit`,
 * nivellPartida) and the chapters work on it; either way it is checked for this season. The test's own figure
 * (nivellInicial) stays as it was: the teacher sees both («prova 3, corregit 2») and the gain is measured from the
 * test (David's decision).
 */
export function baixat(model, pla, baixa) {
  const m = copia(model);
  const t = m.temporada;
  t.baixats = [...(t.baixats || []), pla.nivell];
  if (baixa && nivellPartida(t) >= pla.nivell) t.corregit = pla.nivell - 1;
  return m;
}

/**
 * The spaced review of mastered levels (ARCHITECTURE §5.2; pedagogy step 4, with David's
 * decisions). A level mastered by sets comes back INTERVALS_REPAS days (calendar) after its last review or "ok":
 * +2, +7, +21, +60, and then every 60 days for good (the review never closes). k = the "ok" days since the last
 * "gap", minus the two that made it mastered, picks the interval. A review is 3 equations of the level, and only a
 * first attempt counts; it has three outcomes: 3 of 3 is "ok" (the next interval), 2 of 3 is "hold" (still
 * mastered, the same interval again from today), ≤ 1 is "gap" (the level of the day again from the next session).
 * Levels only assumed from the start (≤ nivellPartida) and the prerequisites of a detour have no review.
 */
export const INTERVALS_REPAS = [2, 7, 21, 60];

/** A mastered skill's review: { darrer (its last "ok" or "hold" day), interval (days) }, or null (not mastered). */
export function repasDe(s) {
  if (!s || s.st !== "mastered") return null;
  const ev = s.ev || [];
  const despres = ev.slice(ev.findLastIndex((e) => e.r === "gap") + 1);
  const okDies = new Set(despres.filter((e) => e.r === "ok").map((e) => e.day));
  const vistos = despres.filter((e) => e.r === "ok" || e.r === "hold").map((e) => e.day);
  if (!vistos.length) return null;
  const k = Math.min(Math.max(0, okDies.size - 2), INTERVALS_REPAS.length - 1);
  return { darrer: vistos.sort().at(-1), interval: INTERVALS_REPAS[k] };
}

/**
 * The level due for review on `day`: { nivell, recurs, skills, retard } (the most overdue; the lowest level on a tie),
 * among the levels above the start that have a `repas` activity (content/temes.json).
 */
export function repasPendent(model, escala, day, totsElsDominats = false) {
  let millor = null;
  const des = nivellPartida(model.temporada);
  // the levels above the start, and the skill that goes with them (`acompanya`: its review too)
  const llista = [
    ...escala.nivells.filter((l) => l.n > des),
    ...(escala.acompanya ? [{ ...escala.acompanya, n: null }] : []),
  ];
  for (const l of llista) {
    if (!l.repas || !l.skills.length) continue;
    const rs = l.skills.map((s) => repasDe(model.skills[s]));
    if (rs.some((r) => r === null)) continue;
    const retard = Math.max(...rs.map((r) => dies(r.darrer, day) - r.interval));
    // totsElsDominats («Un repàs»): any mastered level, due or not, the one closest to its review
    if ((retard >= 0 || totsElsDominats) && (!millor || retard > millor.retard))
      millor = { nivell: l.n, recurs: l.repas, skills: l.skills, retard };
  }
  if (millor) return millor;
  // a level the level test only assumed (≤ the start) and no set ever showed: checked with the same short review,
  // the lowest first, when no review is due (audit E2; a weak result corrects the start, conversation.efectesDe)
  for (const l of escala.nivells.filter((x) => x.n >= 1 && x.n <= des))
    if (l.repas && l.skills.length && l.skills.every((s) => !((model.skills[s] && model.skills[s].ev) || []).length))
      return { nivell: l.n, recurs: l.repas, skills: l.skills, retard: -1, suposat: true };
  return null;
}

/**
 * Multiple-choice questions of repas (David's review «Encaix de repas», 2026-12-18: E3–E6, E8, E10). A level may list
 * `opcions` { repas, escalfa } in content/temes.json: two resources of repas/preguntes.html with `opcions: true`
 * (3 and 2 of the level's questions, one attempt each, the four options in view). They never make a level mastered:
 * all well done is "hold" (still mastered, the same interval again), anything else "learn" (no effect on mastery);
 * never "ok", never "gap" (conversation.efectesDe). With four options a guess is right 25 % of the time.
 *   · the spaced review alternates (E6): operacions, then the questions, then operacions… The first review after a
 *     level is mastered is operacions; one wrong question leaves the level due, so the next review (operacions, by
 *     the alternation) comes the next session.
 *   · the warm-up (E5): 2 questions of a mastered level that is not due, before the day's plan; at most once every
 *     DIES_ESCALFA days, never the season's first day. No evidence at all: recall practice only, so that it never
 *     puts off a review (and with it the operacions sets where the steps are seen).
 *   · at most one moment of questions a session (E10: ≤ OPCIONS_SESSIO): no warm-up on a day a review is due (the
 *     review is that day's recall); a review is operacions when there were questions today already.
 */
export const DIES_ESCALFA = 7;
export const OPCIONS_SESSIO = 3;

/** A spaced review done today (the warm-up is no review: it never takes today's review away). */
export function repasFetAvui(model, R) {
  return ((model.avui && model.avui.done) || []).some((d) => {
    const r = R.get(d.resource);
    return r && r.repas && !r.escalfa;
  });
}

/** The multiple-choice questions that came back today. */
export function opcionsAvui(model, R) {
  return ((model.avui && model.avui.done) || [])
    .filter((d) => R.get(d.resource) && R.get(d.resource).opcions)
    .reduce((k, d) => k + (Array.isArray(d.preguntes) ? d.preguntes.length : 0), 0);
}

/** Every activity done, the earlier sessions' and today's, oldest first. */
const totsFets = (model) =>
  (model.sessions || [])
    .concat(model.avui ? [model.avui] : [])
    .flatMap((s) => (s.done || []).map((d) => ({ ...d, day: s.day })));

/** The resource of a level's review due (repasPendent's): operacions or its questions, by turns (E6, E10). */
export function recursRepas(model, escala, rev, R) {
  const l = escala.nivells.find((x) => x.n === rev.nivell);
  const q = l && l.opcions && l.opcions.repas;
  if (!q || !R.get(q) || opcionsAvui(model, R)) return rev.recurs;
  const darrer = totsFets(model)
    .filter((d) => (d.resource === rev.recurs || d.resource === q) && Array.isArray(d.preguntes) && !d.parcial)
    .at(-1);
  return darrer && darrer.resource === rev.recurs ? q : rev.recurs;
}
function plaRepas(model, escala, rev, pla, R) {
  return pla(recursRepas(model, escala, rev, R), rev.nivell, rev.skills);
}

/** The warm-up's level today: { nivell, recurs } or null (E5). */
export function escalfament(model, escala, R, day) {
  const t = model.temporada;
  if (!t || !escala || day === t.inici || opcionsAvui(model, R)) return null;
  const escalfes = new Set(escala.nivells.map((l) => l.opcions && l.opcions.escalfa).filter(Boolean));
  if (totsFets(model).some((d) => escalfes.has(d.resource) && d.day && dies(d.day, day) < DIES_ESCALFA)) return null;
  // a review due today is the day's recall already (E10: one moment of questions at most): no warm-up
  if (repasPendent(model, escala, day)) return null;
  // nor on a day of the day's choice («Un repàs o un pas nou?»): the student chooses the recall then
  if (triaToca(model, escala, R)) return null;
  let millor = null;
  for (const l of escala.nivells.filter((x) => x.n > nivellPartida(t))) {
    const q = l.opcions && l.opcions.escalfa;
    if (!q || !R.get(q) || !l.skills.length) continue;
    const rs = l.skills.map((s) => repasDe(model.skills[s]));
    if (rs.some((r) => r === null)) continue;
    // none is due: the mastered level closest to its review (the most likely to have faded), the lowest one on a tie
    const retard = Math.max(...rs.map((r) => dies(r.darrer, day) - r.interval));
    if (!millor || retard > millor.retard) millor = { nivell: l.n, recurs: q, retard };
  }
  return millor && { nivell: millor.nivell, recurs: millor.recurs };
}

/**
 * The error detector of the questions (E8; a topic's `errorsOpcions` { minim, prerequisits: { CODE: resource } }):
 * the same Maryam code in at least `minim` multiple-choice questions this season starts the detour to its
 * prerequisite at once, as `centesimes` does: once a code a season, never while another detour is under way, never
 * when the prerequisite is mastered already. The model as it was if not.
 */
export function errorOpcions(model, escala, R, nivell, day) {
  const t = model.temporada;
  const c = escala && escala.errorsOpcions;
  if (!t || !c || !R || desviacio(model)) return model;
  const vistos = {};
  for (const d of totsFets(model)) {
    const r = R.get(d.resource);
    if (!r || !r.opcions || !d.day || d.day < t.inici || !Array.isArray(d.preguntes)) continue;
    for (const p of d.preguntes) for (const k of new Set(p.codis || [])) vistos[k] = (vistos[k] || 0) + 1;
  }
  const fets = t.errorsOpcions || [];
  for (const [codi, recurs] of Object.entries(c.prerequisits || {})) {
    const r = R.get(recurs);
    if ((vistos[codi] || 0) < c.minim || fets.includes(codi) || !r) continue;
    if (r.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) continue;
    const m = copia(model);
    m.temporada.errorsOpcions = [...fets, codi];
    m.temporada.desviacio = {
      nivell,
      recurs,
      skills: r.skills,
      nom: (escala.prerequisits || {})[recurs] || "",
      des: day,
      codi,
    };
    return m;
  }
  return model;
}

/**
 * The questions of today's sets: every question that came back today, but not those of a set
 * answered at random, nor the level test's (they measure, they are not practice). → { bones, total }
 */
export function fetAvui(model, escala) {
  const prova = escala && escala.prova;
  const ps = ((model.avui && model.avui.done) || [])
    .filter((d) => Array.isArray(d.preguntes) && !d.atzar && d.resource !== prova)
    .flatMap((d) => d.preguntes);
  return { bones: ps.filter((p) => p.bona).length, total: ps.length };
}

/**
 * «Necessito uns altres reptes» (David's decision): when the student asks for it and every
 * skill of the level of the day had a set ≥ 80 % today (an "ok" today, the last evidence), the level counts as mastered
 * from this one day (`skill.repte` = the day; mastery.estat): the next session starts at the next level. Its first
 * spaced review, at +2 days, is the second day: 3 or 2 of 3 confirm it, ≤ 1 opens it again. One level each time.
 * model.avui.repte says it happened (the end text says so).
 */
export function repte(model, escala, day) {
  const t = model.temporada;
  if (!t || !t.capitols || !escala) return model;
  const nivell = escala.nivells.find((l) => l.n === nivellActual(model, escala));
  if (!nivell || !nivell.skills.length) return model;
  const avui = (s) => {
    const ev = (model.skills[s] && model.skills[s].ev) || [];
    return ev.length && ev[ev.length - 1].r === "ok" && ev[ev.length - 1].day === day;
  };
  if (!nivell.skills.every(avui)) return model;
  const m = copia(model);
  for (const s of nivell.skills) {
    m.skills[s].repte = day;
    m.skills[s].st = estatDe(m.skills[s], m.calib);
  }
  if (m.avui) m.avui.repte = nivell.n;
  return m;
}

/**
 * «Necessito uns altres reptes» on the end screen (David's decision: it left the weekly close): repte, then
 * noted in today's session (`challenge` "up", as the close's answer did) and in model.avui.repteDemanat (asked once).
 */
export function demanaRepte(model, escala, day) {
  const m = copia(repte(model, escala, day));
  if (m.avui) m.avui.repteDemanat = true;
  const s = (m.sessions || []).at(-1);
  if (s && m.avui && s.day === m.avui.day) s.challenge = "up";
  return m;
}

/**
 * The day's choice (David's decision): «Avui tries tu: comencem amb un repàs o amb un pas
 * nou?». Only when it is a real choice: the level of the day is new (nothing done on it yet) and some mastered level
 * can be reviewed; at most once every TRIA_CADA chapters, or TRIA_IGUAL after «M'és igual»; once a day.
 */
export const TRIA_CADA = 3;
export const TRIA_IGUAL = 6;
export function triaToca(model, escala, R) {
  const t = model.temporada;
  if (!t || !t.capitols || !escala || !R) return false;
  const dia = (model.avui && model.avui.day) || t.inici;
  if (t.prioritat && t.prioritat.day === dia) return false; // one question at the start of a chapter
  if (t.tria) {
    if (t.tria.day === dia) return false;
    const despres = t.fets.filter((c) => c.day > t.tria.day).length;
    if (despres < (t.tria.r === "igual" ? TRIA_IGUAL : TRIA_CADA)) return false;
  }
  const nivell = escala.nivells.find((l) => l.n === nivellActual(model, escala));
  if (!nivell || nivell.skills.some((s) => ((model.skills[s] && model.skills[s].ev) || []).length)) return false;
  if (enPausa(t, escala, nivell.n)) return false; // a level that waits for a yes is no «pas nou»
  // a level mastered to review (not one the level test only assumed: that check comes on its own, at the end)
  const r = repasPendent(model, escala, dia, true);
  return !!r && !r.suposat;
}
/** The student answered the day's choice: "repas" | "nou" | "igual". */
export function triat(model, r, day) {
  const m = copia(model);
  m.temporada.tria = { day, r };
  return m;
}

/**
 * The skill that goes with the ladder in the same season (`escala.acompanya`, David's decision): the
 * algebraic language with the equations. Its set, when not mastered, not done today and today's minutes allow a set.
 */
function acompanyant(model, escala, tanda, pla) {
  const a = escala.acompanya;
  if (!a || !a.practica || a.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return null;
  if (((model.avui && model.avui.done) || []).some((d) => d.resource === a.practica) || !tanda()) return null;
  return pla(a.practica, null, a.skills);
}

/**
 * David's «si li queden minuts, fa una tanda de l'altra»: when what goes with the ladder comes after the plan (it is not
 * the priority), the day's last set is kept for it; the ladder's further sets (the next step, the review sheet, a
 * second set) do not take it.
 */
function reserva(model, t, escala, pas, R, nivell) {
  const a = escala.acompanya;
  const feta = (id) => ((model.avui && model.avui.done) || []).some((d) => d.resource === id);
  // only the ladder's further sets: the next step, the review sheet, a second set of the level (never its first)
  if (!a || !["seguent", "consolida", "practica"].includes(pas)) return false;
  if (pas === "practica" && !(nivell && nivell.practica && feta(nivell.practica))) return false;
  if (t.prioritat && t.prioritat.r === "acompanya") return false;
  if (a.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return false;
  if (feta(a.practica)) return false;
  // the last set that fits today (by the minutes left) is kept for it
  return tandesAvui(model, R) >= 1 && resten(model) < 2 * MINUTS_TANDA;
}

/**
 * Which goes first, the ladder or `acompanya`: asked at the start of the second chapter and then every
 * PRIORITAT_CADA chapters, while `acompanya` is not mastered; never on the day of the other choice. The answer:
 * temporada.prioritat = { r: "tema" | "acompanya", day }.
 */
export const PRIORITAT_CADA = 4;
export function prioritatToca(model, escala) {
  const t = model.temporada;
  const a = escala && escala.acompanya;
  if (!t || !t.capitols || !a || !t.fets.length) return false;
  if (a.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return false;
  const dia = (model.avui && model.avui.day) || t.inici;
  if ((t.tria && t.tria.day === dia) || (t.prioritat && t.prioritat.day === dia)) return false;
  return !t.prioritat || t.fets.filter((c) => c.day > t.prioritat.day).length >= PRIORITAT_CADA;
}
export function prioritzat(model, r, day) {
  const m = copia(model);
  m.temporada.prioritat = { r, day };
  return m;
}

/**
 * A level with a `pregunta` («Ja resols equacions amb denominadors. Vols que fem problemes amb equacions?») is
 * started only with the student's yes. Asked when it becomes the level of the day; after «Encara no» the level below
 * is practised for PREGUNTA_PAUSA chapters and it is asked again. temporada.preguntats[n] = { r: "si" | "no", day }.
 */
export const PREGUNTA_PAUSA = 3;
function enPausa(t, escala, n) {
  // until the yes, the level below: also within a chapter, before the question (it is asked at a chapter's start)
  const l = escala.nivells.find((x) => x.n === n);
  const p = t.preguntats && t.preguntats[n];
  return !!(l && l.pregunta && !(p && p.r === "si"));
}
export function preguntaToca(model, escala) {
  const t = model.temporada;
  if (!t || !t.capitols || !escala) return false;
  const n = nivellActual(model, escala);
  const l = escala.nivells.find((x) => x.n === n);
  if (!l || !l.pregunta) return false;
  const p = t.preguntats && t.preguntats[n];
  const dia = (model.avui && model.avui.day) || t.inici;
  return !p || (p.r === "no" && p.day !== dia && t.fets.filter((c) => c.day > p.day).length >= PREGUNTA_PAUSA);
}
export function preguntat(model, escala, r, day) {
  const m = copia(model);
  const n = nivellActual(m, escala);
  m.temporada.preguntats = { ...(m.temporada.preguntats || {}), [n]: { r, day } };
  return m;
}

export function novetats(t, escala, model) {
  if (!t || !escala || !Number.isInteger(t.nivellFinal)) return [];
  const des = nivellPartida(t); // the levels the student really gained: from the corrected start, if «baixa» corrected it
  // only levels shown by sets (mastered), never by the final test alone (David's decision, audit E2): a lucky test of
  // two or three equations a level announced «Ara ja resols …» what a weak student could not do
  const mostrat = (l) => !model || l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
  return escala.nivells.filter((l) => l.n > des && l.n <= t.nivellFinal && l.nom && mostrat(l)).map((l) => l.nom);
}

/**
 * Evidence of the topic's levels already (audit E2): a skill of a level ≥ 1 with an «ok». Then a new season does not
 * take the level test again: it starts from what the sets showed (nivellConegut).
 */
export function jaSap(model, escala) {
  return (
    !!escala &&
    escala.nivells.some(
      (l) => l.n >= 1 && l.skills.some((s) => ((model.skills[s] && model.skills[s].ev) || []).some((e) => e.r === "ok"))
    )
  );
}

/**
 * A student stuck (audit E4, David's decision): the last SESSIONS_ENCALLAT sessions with sets of questions, none of
 * them ≥ 80 % (sets of the chapters: not a review, not the level test, not answered at random). Sessions kept in
 * short (closed seasons) carry no detail and are left out. The teacher sees it in the analyser; the student is told to
 * show it to their teacher.
 */
export const SESSIONS_ENCALLAT = 4;
/** The last sessions without a good set that keep «el pas següent» away (A3, review «L'Aran i la coherència tutorial»). */
export const SESSIONS_FLUIXES = 2;
export function encallat(sessions, R, prova, quantes = SESSIONS_ENCALLAT) {
  const tanda = (d) => {
    const r = R && R.get && R.get(d.resource);
    return (
      Array.isArray(d.preguntes) && d.preguntes.length && !d.atzar && d.resource !== prova && r && r.returns && !r.repas
    );
  };
  const amb = (sessions || []).filter((s) => !s.resum && (s.done || []).some(tanda));
  if (amb.length < quantes) return false;
  return amb
    .slice(-quantes)
    .every(
      (s) =>
        !(s.done || []).some((d) => tanda(d) && d.preguntes.filter((p) => p.bona).length / d.preguntes.length >= 0.8)
    );
}

/** Every level of the topic mastered (problems included): «tema acabat» (audit B1). */
export const totDominat = (model, escala) => !!escala && nivellConegut(model, escala) >= maxim(escala);

export function repren(model, day) {
  if (!model.temporada) return model;
  const m = copia(model);
  m.temporada.represa = day;
  return m;
}

export function aturada(t, day) {
  if (!t) return false;
  let darrer = t.fets.length ? t.fets[t.fets.length - 1].day : (t.zero && t.zero.day) || t.inici;
  if (t.represa && t.represa > darrer) darrer = t.represa; // «Continuem» after a stop: the days count from then
  return dies(darrer, day) >= DIES_ATURADA;
}

export function fixaFinal(model, nivell) {
  const m = copia(model);
  m.temporada.nivellFinal = nivell;
  return m;
}

export function guany(inicial, final, max) {
  if (![inicial, final, max].every(Number.isInteger) || max <= inicial) return null;
  return (final - inicial) / (max - inicial);
}

export function tanca(model, estat, day) {
  const t = model.temporada;
  if (!t) return model;
  const m = copia(model);
  const minuts = t.fets.reduce((s, c) => s + c.minuts, 0);
  m.historial = [
    ...(m.historial || []),
    {
      n: t.n,
      tema: t.tema,
      inici: t.inici,
      fi: day,
      estat,
      capitols: t.capitols,
      fets: t.fets.length,
      talls: t.fets.reduce((s, c) => s + (c.talls || 0), 0),
      minuts,
      nivellInicial: t.nivellInicial,
      ...(Number.isInteger(t.corregit) ? { corregit: t.corregit } : {}), // «baixa» corrected the start
      nivellFinal: t.nivellFinal,
      maxim: t.maxim,
      // from the corrected start when «baixa» corrected it (David, 2026-12-17: a test placed too high gave −300 %)
      guany: guany(Number.isInteger(t.corregit) ? t.corregit : t.nivellInicial, t.nivellFinal, t.maxim),
      ...(t.novetats ? { novetats: t.novetats } : {}), // what the student saw at the end (step 5)
    },
  ];
  m.temporada = null;
  return m;
}
