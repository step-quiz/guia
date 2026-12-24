/**
 * js/engine/encarrec.js — the teacher's link (David's decisions). Pure.
 *
 * `?encarrec=<base64url of JSON { v: 1, t: topic, n?: level, m?: message }>`, made in the analyser. It fixes the topic,
 * optionally the level the season starts at (no level test), and a short message Maryam shows once, when the link is
 * first opened. While it holds, no other topic may be chosen (conversation.temaOfert); the season of its topic ending
 * («acabada», «curs-nou») releases it (tanca.js). The same link opened again changes nothing; a new one replaces it.
 * The model keeps it as `encarrec` { clau, tema, nivell?, missatge?, dia, nivellFet?, lliure? } (codiric.js carries it).
 */
import { maxim } from "./base.js?v=156";

export const ENCARREC_PARAM = "encarrec";
export const MAX_MISSATGE = 200;

const netMissatge = (m) => (typeof m === "string" && m.replace(/\s+/g, " ").trim().slice(0, MAX_MISSATGE)) || null;

function b64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deB64(text) {
  const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** The link's parameter for a topic, an optional level (≥ 1) and an optional message. */
export function codificaEncarrec({ tema, nivell, missatge }) {
  const d = { v: 1, t: tema };
  if (Number.isInteger(nivell)) d.n = nivell;
  const m = netMissatge(missatge);
  if (m) d.m = m;
  return b64(JSON.stringify(d));
}

/**
 * The link's parameter read against the topics: { clau, tema, nivell, missatge } or null (not a link, an unknown topic).
 * A level outside the topic's ladder is dropped (the season starts with its level test); `clau` is the link as it
 * should have been made, so two spellings of the same link are the same link.
 */
export function llegeixEncarrec(text, temes) {
  if (typeof text !== "string" || !/^[A-Za-z0-9_-]{1,1200}$/.test(text)) return null;
  let d;
  try {
    d = JSON.parse(deB64(text));
  } catch {
    return null;
  }
  if (!d || typeof d !== "object" || d.v !== 1 || typeof d.t !== "string") return null;
  const escala = temes && temes.get(d.t);
  if (!escala) return null;
  const nivell = Number.isInteger(d.n) && d.n >= 1 && d.n <= maxim(escala) ? d.n : null;
  const missatge = netMissatge(d.m);
  return { clau: codificaEncarrec({ tema: d.t, nivell, missatge }), tema: d.t, nivell, missatge };
}

/** The level the link's season starts from (the test's figure: the level below the one given), once; or null. */
export function nivellEncarrec(model) {
  const e = model.encarrec;
  const t = model.temporada;
  if (!e || e.lliure || e.nivellFet || !Number.isInteger(e.nivell) || !t || t.tema !== e.tema) return null;
  return e.nivell - 1;
}
