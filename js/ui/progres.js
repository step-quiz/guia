/**
 * js/ui/progres.js — the header's progress bar and chapter line. What they show
 * comes in as arguments; they read no state of their own.
 */
import { T } from "../voice/templates.ca.js?v=54";
import { posaVars } from "../voice/narrator.js?v=54";
import { capitolDe, MINUTS_CAPITOL } from "../engine/temporada.js?v=54";
import { minutsSessio } from "../engine/temps.js?v=54";

/**
 * The session's progress bar, top right: it fills with today's active minutes (Maryam's
 * page and every activity, each with its pause scale: temporada.minutsSessio) over the minutes the student chose; a
 * small mark at 15 minutes when the session can be a chapter (past it, the chapter counts, with an activity done);
 * a highlight on the bar where each activity finished (as a video's timeline: `minut` of each done item),
 * a stopwatch icon instead of words. Hidden until the minutes are chosen.
 */
export function pintaProgres({ model, R, pausaConversa, avui, passiva, anotaTemps }) {
  const p = document.getElementById("progres");
  if (!p) return;
  const a = model && model.avui;
  if (!a || !a.minutes || a.day !== avui || passiva || !R) {
    p.hidden = true;
    return;
  }
  if (!a.fi) anotaTemps();
  const min = minutsSessio(a, R, pausaConversa);
  const n = Math.round(min);
  p.querySelector(".progres-ple").style.width = `${Math.min(100, (100 * min) / a.minutes).toFixed(1)}%`;
  const t = model.temporada;
  const c = t && capitolDe(t, a.day);
  const marca = p.querySelector(".progres-marca");
  marca.hidden = !(c && c.n > 0 && a.minutes > MINUTS_CAPITOL);
  if (!marca.hidden) marca.style.left = `${((100 * MINUTS_CAPITOL) / a.minutes).toFixed(1)}%`;
  marca.title = T.progresMarca;
  // the highlights: where each activity finished (older records without `minut`: spread over what is filled)
  const done = a.done || [];
  const caixa = p.querySelector(".progres-punts");
  if (caixa.childElementCount !== done.length) caixa.innerHTML = '<span class="pp"></span>'.repeat(done.length);
  done.forEach((d, k) => {
    const on = Number.isFinite(d.minut) ? d.minut : ((k + 1) * min) / (done.length + 1);
    caixa.children[k].style.left = `${Math.min(100, (100 * on) / a.minutes).toFixed(1)}%`;
  });
  p.setAttribute("aria-label", T.progresEtiqueta);
  p.setAttribute("aria-valuemax", String(a.minutes));
  p.setAttribute("aria-valuenow", String(Math.min(n, a.minutes)));
  p.setAttribute("aria-valuetext", posaVars(T.progres, { n, de: a.minutes }));
  p.hidden = false;
}

/** «Temporada 1 · Equacions · Capítol 4 de 9» above Maryam's words, in the student's vocabulary; none without a season. */
export function pintaCapitol({ model, temes, avui }) {
  const p = document.getElementById("capitol");
  if (!p) return;
  const t = model && model.temporada;
  const c = t && capitolDe(t, avui);
  if (!c) {
    p.hidden = true;
    return;
  }
  const tema = (temes.get(t.tema) && temes.get(t.tema).titol) || t.tema;
  const k = (model.vocab === "simple" ? "capitolSimple" : "capitolSerie") + (c.n === 0 ? "Zero" : "");
  p.textContent = posaVars(T[k], { t: t.n, tema, n: c.n, de: c.de });
  p.hidden = false;
}
