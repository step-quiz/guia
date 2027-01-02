/**
 * js/pestanyes.js — which tab is Maryam, and the results that come by message (ARCHITECTURE.md §7.2). Pure: the
 * storage, the events and the time come in, so it is tested with node (tests/vistes.mjs).
 *
 * Two tabs of Maryam: the last one opened or used is Maryam; the others say «Continuem a l'altra pestanya» and stop
 * writing. The tab that is Maryam is written under CLAU, and every other tab hears it (the `storage` event).
 *
 *   reclama(storage, id, retorn, ara)  this tab (id) is Maryam from now on; retorn: it came with a result (#r1)
 *   altra(e, id)                       → null | { retorn }   a storage event saying that another tab took over
 *   retornDeMissatge(e)                → null | the return (js/io/retorn.js llegeix)   a message event from a sibling's
 *                                        tab: {tipus: "guia-retorn", r1: "<app>.<payload>"}, the same text as the #r1
 *                                        address, from one of ORIGENS and from an app that origin may speak for
 *
 *   retornDeMarc(e, finestra, origen)  → null | {tanca: true} | {ret}   a message from Maryam's own activity layer
 *                                        (js/io/marc.js): only from this page's origin and from the layer's window
 *
 *   pasDeMarc(e, finestra, token)      → null | n   the activity in the layer says how many of its questions are done:
 *                                        {tipus: "guia-pas", tk, n}, from a sibling's origin, the layer's window and
 *                                        with the token awaited. The result still comes only with «Torna a la Maryam»
 *
 * By message first: the activity's tab (opened by this one, rel="opener") posts the result; the tab that is Maryam
 * applies it if it is awaited, then answers {tipus: "guia-ack", tk} so that the activity's tab can close. Without that
 * answer the activity goes on to the #r1 address (plan B). On the GitHub copy one origin, step-quiz.github.io, serves
 * every sibling, so either app is heard from it.
 */
import { llegeix } from "./io/retorn.js?v=174";
import { WEBS, MIRALL } from "./webs.js?v=174";

export const CLAU = "guia:pestanya";

// origin → the apps it may speak for (js/webs.js): each site that returns, by its own origin; the GitHub copies, all
// served from one origin, for every site that returns and has a copy
const TORNEN = WEBS.filter((w) => w.retorna);
export const ORIGENS = Object.fromEntries([
  ...TORNEN.map((w) => [w.origen, [w.app]]),
  ["https://" + MIRALL, TORNEN.filter((w) => w.mirall).map((w) => w.app)],
]);

export function reclama(storage, id, retorn, ara) {
  try {
    storage.setItem(CLAU, JSON.stringify({ id, retorn: !!retorn, t: ara }));
  } catch {
    /* no storage: no other tab can share the model either */
  }
}

export function altra(e, id) {
  if (!e || e.key !== CLAU || !e.newValue) return null;
  let v;
  try {
    v = JSON.parse(e.newValue);
  } catch {
    return null;
  }
  if (!v || v.id === id) return null;
  return { retorn: !!v.retorn };
}

export function retornDeMissatge(e) {
  if (!e || !Object.prototype.hasOwnProperty.call(ORIGENS, e.origin)) return null;
  const d = e.data;
  if (!d || d.tipus !== "guia-retorn" || typeof d.r1 !== "string" || d.r1.length > 60000) return null;
  const ret = llegeix("#r1." + d.r1);
  if (!ret || ret.error || !ORIGENS[e.origin].includes(ret.app)) return null;
  return ret;
}

export function retornDeMarc(e, finestra, origen) {
  if (!e || !finestra || e.source !== finestra || e.origin !== origen) return null;
  const d = e.data;
  if (!d) return null;
  if (d.tipus === "guia-tanca") return { tanca: true };
  if (d.tipus !== "guia-retorn" || typeof d.r1 !== "string" || d.r1.length > 60000) return null;
  const ret = llegeix("#r1." + d.r1);
  // any app that returns may speak through the layer: the token, checked by the page (js/io/retorn.js accepta), says
  // whether it is the activity awaited
  if (!ret || ret.error || !TORNEN.some((w) => w.app === ret.app)) return null;
  return { ret };
}

const PREGUNTES_MAX = 100; // (js/io/retorn.js)
export function pasDeMarc(e, finestra, token) {
  if (!e || !finestra || !token || e.source !== finestra || !Object.hasOwn(ORIGENS, e.origin)) return null;
  const { tipus, tk, n } = e.data || {};
  return tipus === "guia-pas" && tk === token && Number.isInteger(n) && n >= 0 && n <= PREGUNTES_MAX ? n : null;
}
