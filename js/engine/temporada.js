/**
 * js/engine/temporada.js — the series, its seasons and their chapters (ARCHITECTURE.md §4.1). It only re-exports the
 * public names of the season modules, so every importer takes them from here. Pure; the day comes from outside.
 *
 *   The series = the student: profile and every skill's evidence; never ends, nothing erased.
 *   A season   = one topic of 6, 9 or 12 chapters, one at a time; starts with chapter 0 (the level test, not one of
 *                the 6/9/12) and ends with the level test inside its last chapter.
 *   A chapter  = a day's session that counts (≥ MINUTS_CAPITOL active minutes and ≥ 1 activity, or today's plan done;
 *                David's decision); one per day, another session that day is its «director's cut».
 *
 * Levels are internal: the teacher sees them, the student only relative signs of improvement (David's decision).
 */
export { cursEscolarDe } from "./dies.js?v=174";
export { minutsSessio } from "./temps.js?v=174";
export {
  CALC_VEGADES,
  comenca,
  deLaTemporada,
  durada,
  DURADES,
  esMesura,
  fetAvui,
  fixaInicial,
  jaSap,
  maxim,
  mouAlPas,
  nivellActual,
  nivellAssolit,
  nivellConegut,
  nivellDeProva,
  nivellGuany,
  nivellPartida,
  nivellSabut,
  novetats,
  PER_NIVELL_PROVA,
  recomana,
  RESERVA_PROVA,
  totDominat,
  vistAlPrincipi,
} from "./base.js?v=174";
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
  ultimaProxima,
} from "./tanca.js?v=174";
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
} from "./desviacions.js?v=174";
// repas.js: the spaced review of the mastered levels and the multiple-choice questions that go with it.
export {
  INTERVALS_REPAS,
  notaRepas,
  OPCIONS_SESSIO,
  opcionsAvui,
  recursRepas,
  repasDe,
  repasFetAvui,
  repasPendent,
} from "./repas.js?v=174";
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
} from "./reptes.js?v=174";
// passos.js: the plan of a chapter, its steps and the minutes of the day.
export {
  DIES_PROBLEMES,
  DIES_TRANQUIL,
  diaTranquil,
  MANTENIMENT,
  millora,
  minutsDits,
  pissarres,
  planifica,
  quedenTandes,
  repetit,
} from "./passos.js?v=174";
