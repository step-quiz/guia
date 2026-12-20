/**
 * js/voice/acusament.js — what Maryam says first when the student comes back from an activity (David's review
 * «Bombolles i acusaments», 2026-12-17, A1–A4; CHANGELOG v83). Pure: the result in, one short line out ("" = none).
 *
 * The line goes on the first line of Maryam's next message, in bold (A1, manner 2), so with the bubbles (C2) it is
 * a bubble of its own. Two variants alternate by day, so that it does not always sound the same (A2).
 *   a set with questions: «Has tornat amb {k} de {n} bé. Molt bé!» (80 % or more) · «{k} de {n} bé. Anem bé.» (50 %
 *     or more) · «Segueix treballant, molts ànims.» (less); k = the questions done well, n = all of them
 *   a worked example back («Mira com es resol», `tornada`): «Molt bé, has vist un exemple de com es resol.»
 *   a sheet that does not return (calculator, book: «Ho he fet»): «Fitxa feta, gràcies!»
 *   the student says how it went (the waiting view's answers, `font: "alumne"`): «D'acord, m'ho apunto.»
 *   «No l'he pogut fer»: «Entesos.»
 * A3: when Maryam's next turn already judges the result (`valora: true` in the dialog; tests/dialogs.js checks that
 * every turn reached by a result says true or false), the line gives the figure only («{k} de {n} bé.»), or nothing
 * when there is no figure. The level test gets none: its next turn («Gràcies! Ja sé per on començar.») says it.
 */
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import { T } from "./templates.ca.js?v=131";
import { posaVars } from "./narrator.js?v=131";

/** 1 or 2, alternating by day ("YYYY-MM-DD"). */
export const variant = (day) =>
  (Math.floor(Date.parse(String(day || "") + "T12:00:00Z") / 864e5) % 2 === 0 ? 1 : 2) || 1;

/**
 * entrada: the last of `avui.done` ({ resource, preguntes? , answer?, score?, font? }); recurs: its resource;
 * valora: the next turn judges the result; prova: it was the level test; no: «No l'he pogut fer» (declined).
 */
export function acusament({ entrada, recurs = {}, valora = false, prova = false, no = false, day }) {
  const v = variant(day);
  if (no) return valora ? "" : T.ackNo;
  if (!entrada) return "";
  const q = Array.isArray(entrada.preguntes) ? entrada.preguntes : null;
  if (q && q.length) {
    if (prova) return "";
    const n = q.length;
    const k = q.filter((p) => p && p.bona).length;
    if (valora) return posaVars(T.ackXifra, { k, n });
    const banda = k / n >= 0.8 - 1e-9 ? "Be" : k / n >= 0.5 - 1e-9 ? "Mig" : "Mal";
    return posaVars(T["ack" + banda + v], { k, n });
  }
  if (valora) return "";
  if (entrada.answer === "no") return T.ackNo;
  if (entrada.font === "alumne") return T.ackAlumne;
  if (entrada.answer === "fet") return recurs.tornada ? T["ackRes" + v] : T.ackFitxa;
  return "";
}
