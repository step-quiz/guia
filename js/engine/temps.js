/**
 * js/engine/temps.js — active time (ARCHITECTURE.md §7.3). Pure.
 *
 * A record { visible, pauses } (js/io/rellotge.js, or what a sibling sent back) says how long a page was visible
 * and every pause of a minute or more without touching anything. A pause may be work (thinking, or solving on paper:
 * David's decision: these students find it hard), so it counts in full up to the scale of the activity
 * (`pausa`, minutes, in content/resources.json; `pausaConversa` for Maryam's own page); only what goes beyond it is
 * taken away. The scale depends on how hard the work is assumed to be, and it is David's decision, to change at any time: the
 * record keeps the raw pauses, so a new scale applies to old sessions too.
 */
/**
 * The active minutes of a session: Maryam's own page (its clock, scale `pausaConversa`) and every sibling activity
 * (each with its resource's `pausa`, 3 if it has none). A session in short (a closed season in the rich code) brings
 * them already counted. The page's only count of a session's time (there were three).
 */
export function minutsSessio(sessio, R, pausaConversa = 3) {
  if (sessio.resum) return sessio.minutsActius || 0;
  let seg = tempsActiu(sessio.rellotge, pausaConversa ?? 3);
  for (const d of sessio.done || []) {
    if (!Number.isInteger(d.visible)) continue;
    const r = R && R.get && R.get(d.resource);
    seg += tempsActiu({ visible: d.visible, pauses: d.pauses }, (r && r.pausa) ?? 3);
  }
  return seg / 60;
}

export function tempsActiu(registre, llindarMinuts) {
  if (!registre) return 0;
  const llindar = llindarMinuts * 60;
  const sobra = (registre.pauses || []).reduce((s, p) => s + Math.max(0, p - llindar), 0);
  return Math.max(0, (registre.visible || 0) - sobra);
}
