/**
 * js/ui/progres.js — the day's line at the top of Maryam's column: the topic and the episode,
 * the progress bar and the minutes. What they show
 * comes in as arguments; they read no state of their own.
 */
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import { T } from "../voice/templates.ca.js?v=160";
import { posaVars } from "../voice/narrator.js?v=160";
import { capitolDe, MINUTS_CAPITOL } from "../engine/temporada.js?v=160";
import { minutsSessio } from "../engine/temps.js?v=160";

/**
 * The session's progress bar: today's active minutes (temporada.minutsSessio) over the minutes chosen, a mark at 15
 * minutes when the session can be a chapter, a highlight where each activity finished, and «12 de 30 min».
 */
export function pintaProgres({ model, R, pausaConversa, avui, passiva, anotaTemps, temes }) {
  pintaTemaAra(model, temes, avui, passiva);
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
  const mins = p.querySelector(".progres-min");
  if (mins) mins.textContent = posaVars(T.progres, { n: Math.min(n, a.minutes), de: a.minutes });
  p.hidden = false;
}

/** Before the bar: the season's topic and episode («EQUACIONS · EPISODI 1 DE 6»); it steps back after 10 s. */
let apagat = false;
function pintaTemaAra(model, temes, avui, passiva) {
  const el = document.getElementById("tema-ara");
  if (!el) return;
  const t = model && model.temporada;
  const tema = t && temes && temes.get(t.tema);
  el.hidden = !tema || passiva;
  if (el.hidden) return;
  const a = model.avui;
  const c = capitolDe(t, a && a.day === avui ? a.day : avui);
  const [nom, num] = el.children;
  nom.textContent = tema.titol;
  num.textContent = c.n && c.de ? `${model.vocab === "simple" ? "Sessió" : "Episodi"} ${c.n} de ${c.de}` : "";
  if (!apagat) {
    apagat = true;
    setTimeout(() => el.classList.add("discreta"), 10000);
  }
}
