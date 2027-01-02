/**
 * js/voice/acusament.js — what Maryam says first when the student comes back from an activity (David's decision). Pure:
 * the result in, one short line out ("" = none), in bold on the first line of her next message; two variants alternate
 * by day. The thresholds: 80 % or more, 50 % or more, less.
 */
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import { T } from "./templates.ca.js?v=174";
import { posaVars } from "./narrator.js?v=174";

/** 1 or 2, alternating by day ("YYYY-MM-DD"). */
export const variant = (day) =>
  (Math.floor(Date.parse(String(day || "") + "T12:00:00Z") / 864e5) % 2 === 0 ? 1 : 2) || 1;

/**
 * entrada: the last of `avui.done` ({ resource, preguntes? , answer?, score?, font? }); recurs: its resource;
 * valora: the next turn judges the result; primer: only first attempts count (a review); prova: it was the level test; no: «No l'he pogut fer» (declined).
 */
export function acusament({ entrada, recurs = {}, valora = false, primer = false, prova = false, no = false, day }) {
  const v = variant(day);
  if (no) return valora ? "" : T.ackNo;
  if (!entrada) return "";
  const q = Array.isArray(entrada.preguntes) ? entrada.preguntes : null;
  if (q && q.length) {
    if (prova) return "";
    const n = q.length;
    const k = q.filter((p) => p && p.bona).length;
    const primeres = q.filter((p) => p && p.bona && p.intents === 1).length;
    // a review with all well done, not all at the first attempt, says so («3 de 3 bé.»): the next turn tells why it comes back
    if (valora && primer && !(k === n && primeres < n)) return posaVars(T.ackXifraRepas, { k: primeres, n });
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
