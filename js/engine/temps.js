/**
 * js/engine/temps.js — active time (ARCHITECTURE.md §7.3). Pure.
 *
 * A record { visible, pauses } (js/io/rellotge.js, or what a sibling sent back) says how long a page was visible
 * and every pause of a minute or more without touching anything. A pause may be work (thinking, or solving on paper:
 * David, 2026-12-11, «són alumnes amb dificultats»), so it counts in full up to the scale of the activity
 * (`pausa`, minutes, in content/resources.json; `pausaConversa` for Maryam's own page); only what goes beyond it is
 * taken away. The scale depends on how hard the work is assumed to be, and David may change it at any time: the
 * record keeps the raw pauses, so a new scale applies to old sessions too.
 */
export function tempsActiu(registre, llindarMinuts) {
  if (!registre) return 0;
  const llindar = llindarMinuts * 60;
  const sobra = (registre.pauses || []).reduce((s, p) => s + Math.max(0, p - llindar), 0);
  return Math.max(0, (registre.visible || 0) - sobra);
}
