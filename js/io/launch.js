/**
 * js/io/launch.js — the address that opens a sibling activity (ARCHITECTURE.md §7).
 * A resource that returns a result gets &guia=<token> (8 base32 characters, kept in model.pending): with it, the
 * sibling shows «Torna a la Maryam» and sends the result back with the token (js/io/retorn.js reads it). The name is
 * David's decision (guide mode): with any guia= the siblings show their extra help; only a token Maryam made brings a
 * result back. A resource that does not return (llibre, calc) opens as it is.
 */
import { WEBS, MIRALL } from "../webs.js?v=174";

const ALFABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** A new token. `bytes(n)` gives n random bytes (the browser's crypto by default; tests pass their own). */
export function token(bytes = (n) => crypto.getRandomValues(new Uint8Array(n))) {
  return Array.from(bytes(8), (x) => ALFABET[x & 31]).join("");
}

/**
 * The GitHub Pages copies (David's decision): when Cloudflare does not serve step-quiz.net (the
 * Spanish football league's dispute with Cloudflare), the sites are used from step-quiz.github.io/<repository>/. A
 * Maryam served from there opens the siblings there too; anywhere else, the addresses stay as content/resources.json
 * has them. The siblings send the result back to the Maryam of their own domain (operacions js/guia-pur.js, repas
 * js/guia.js), so the two copies never mix. The copies are those of js/webs.js.
 */
export { MIRALL };
const COPIES = WEBS.filter((w) => w.mirall).map((w) => [w.origen + "/", w.mirall + "/"]);
export function mirall(url, host) {
  if (host !== MIRALL) return url;
  for (const [de, a] of COPIES) if (url.startsWith(de)) return a + url.slice(de.length);
  return url;
}

/** The same address in the sentence review (js/frases.js): the sibling's page shows its boxes too. */
export function ambFrases(url) {
  const i = url.indexOf("#");
  const base = i < 0 ? url : url.slice(0, i);
  return base + (base.includes("?") ? "&" : "?") + "frases=1" + (i < 0 ? "" : url.slice(i));
}

/**
 * The address of a resource for one opening: guia= goes before the #fragment, with ? or & as needed. `host`: where
 * this Maryam is served (location.hostname): on the GitHub copy, the siblings' GitHub copies (mirall). `paraula`: the
 * trust in the student's word (model.paraula), which a topic's flexible first activity goes on from. `neta`: a worked
 * example with a simple equation, the first time the student sees the step's (only the resources that say `neta`).
 * `curtes`: a set of short equations only, until one goes well (only the resources that say `curtes`).
 */
export function adreca(resource, tk, host = "", paraula = null, neta = false, curtes = false) {
  const url = mirall(resource.url, host);
  // also a resource that only brings the student back (`tornada`: «Mira com es resol»)
  if (!resource.returns && !resource.tornada) return url;
  const i = url.indexOf("#");
  const base = i < 0 ? url : url.slice(0, i);
  const hash = i < 0 ? "" : url.slice(i);
  const c = /\.primera$/.test(resource.id || "") && paraula;
  const confianca = c ? `&paraula=${[c.a, c.b, c.dites, c.certes, c.mitges].join("_")}` : "";
  return (
    base +
    (base.includes("?") ? "&" : "?") +
    (neta && resource.neta ? "neta=1&" : "") +
    (curtes && resource.curtes ? "curtes=1&" : "") +
    "guia=" +
    encodeURIComponent(tk) +
    confianca +
    hash
  );
}
