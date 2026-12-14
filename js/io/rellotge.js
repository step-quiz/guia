/**
 * js/io/rellotge.js — how a page is really used (ARCHITECTURE.md §7.3). Pure: every call gets the time (ms).
 * It keeps facts, not a verdict:
 *   visible  seconds the page was visible (time with the page hidden, or closed, never counts);
 *   pauses   every stretch of PAUSA_MIN seconds or more without a click, a key, a touch or the wheel while the
 *            page was visible, in seconds (a pause ends with the next interaction or when the page is hidden).
 * How much of a pause still counts as work depends on the activity (a scale per resource, decided by David) and
 * is worked out later by js/engine/temps.js. operacions and repas keep the same record by the same rules and send
 * it with «Torna a la Maryam»; Maryam keeps her own for the conversation.
 *
 *   const r = creaRellotge(ara, visible)
 *   r.toca(ara)            an interaction
 *   r.visible(ara, bool)   the page was shown or hidden
 *   r.foto(ara)            → { visible, pauses } up to now (the pause going on counts if it is long enough already)
 */
export const PAUSA_MIN = 60;
/** At most this many pauses in a record: js/io/retorn.js rejects a return with more, so every site keeps the same cap. */
export const PAUSES_MAX = 1000;

export function creaRellotge(ara, visible) {
  let vis = !!visible;
  let des = ara; // since when the page is visible (if it is)
  let darrer = ara; // the last interaction, or the moment the page was shown
  let acumulat = 0; // ms of visible time in periods already closed
  const pauses = [];
  const pausa = (t) => Math.round((t - darrer) / 1000);
  // the rounded seconds are compared, so 59.5 s is a pause of 60 (the same rule in operacions and repas)
  const apunta = (t) => {
    if (pausa(t) >= PAUSA_MIN && pauses.length < PAUSES_MAX) pauses.push(pausa(t));
  };
  return {
    toca(t) {
      if (!vis) return;
      apunta(t);
      darrer = t;
    },
    visible(t, v) {
      v = !!v;
      if (v === vis) return;
      if (vis) {
        apunta(t);
        acumulat += t - des;
      } else {
        des = t;
        darrer = t;
      }
      vis = v;
    },
    foto(t) {
      const p = pauses.slice();
      if (vis && pausa(t) >= PAUSA_MIN && p.length < PAUSES_MAX) p.push(pausa(t));
      return { visible: Math.round((acumulat + (vis ? t - des : 0)) / 1000), pauses: p };
    },
  };
}

/** Two records of the same session one after the other (an earlier tab or visit, then this one). */
export const suma = (a, b) => ({
  visible: (a ? a.visible : 0) + b.visible,
  pauses: (a ? a.pauses : []).concat(b.pauses).slice(0, PAUSES_MAX),
});

/**
 * The day «YYYY-MM-DD» of a moment (ms) in this computer's time zone. The page uses this computer's clock for
 * everything: the day of a session as the school year of «Esports» (one clock).
 */
export function diaDe(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
