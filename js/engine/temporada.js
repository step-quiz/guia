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
// re-exported, so that the engine and the page may take every season helper from one module
export { cursEscolarDe } from "./dies.js?v=114";
export { minutsSessio } from "./temps.js?v=114";
// The season engine lives in modules of js/engine/ by layer; this file only re-exports their public names, so every
// importer keeps taking the season helpers from here. base.js: levels, the start of a season, what has been done.
export {
  CALC_VEGADES,
  DURADES,
  comenca,
  durada,
  fetAvui,
  fixaInicial,
  jaSap,
  maxim,
  nivellActual,
  nivellAssolit,
  nivellConegut,
  nivellDeProva,
  nivellPartida,
  novetats,
  PER_NIVELL_PROVA,
  recomana,
  RESERVA_PROVA,
  totDominat,
} from "./base.js?v=114";
// tanca.js: registering and closing a session, chapters, the season's stop and its end.
export {
  aLAtzar,
  aturada,
  ALLARGA_CAPITOLS,
  ALLARGA_DIES,
  BONES_ATZAR,
  capitolDe,
  compta,
  DIES_ATURADA,
  fixaFinal,
  guany,
  MINUTS_CAPITOL,
  planFet,
  registra,
  repren,
  SEGONS_MIN,
  tanca,
  tancaSessio,
} from "./tanca.js?v=114";
// desviacions.js: the stalled level (weak sets in a row), the detours to a prerequisite, the student stuck.
export {
  baixat,
  centesimes,
  comprovat,
  desviacio,
  DIES_DESVIACIO,
  encallat,
  errorOpcions,
  fluixes,
  SESSIONS_ENCALLAT,
  SESSIONS_FLUIXES,
  TANDES_EMBRANZIDA,
  TANDES_FLUIXES,
} from "./desviacions.js?v=114";
// repas.js: the spaced review of the mastered levels and the multiple-choice questions that go with it.
export {
  INTERVALS_REPAS,
  OPCIONS_SESSIO,
  opcionsAvui,
  recursRepas,
  repasDe,
  repasFetAvui,
  repasPendent,
} from "./repas.js?v=114";
// reptes.js: the warm-up, the challenge, the day's choices and the level's question.
export {
  DIES_ESCALFA,
  demanaRepte,
  escalfament,
  PREGUNTA_PAUSA,
  preguntaToca,
  preguntat,
  PRIORITAT_CADA,
  prioritatToca,
  prioritzat,
  repte,
  TRIA_CADA,
  TRIA_IGUAL,
  triaToca,
  triat,
} from "./reptes.js?v=114";
// passos.js: the plan of a chapter, its steps and the minutes of the day.
export {
  DIES_PROBLEMES,
  DIES_TRANQUIL,
  diaTranquil,
  MANTENIMENT,
  millora,
  pissarres,
  planifica,
  quedenTandes,
  repetit,
} from "./passos.js?v=114";
