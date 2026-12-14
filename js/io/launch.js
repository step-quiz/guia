/**
 * js/io/launch.js — the address that opens a sibling activity (ARCHITECTURE.md §7).
 * A resource that returns a result gets &guia=<token> (8 base32 characters, kept in model.pending): with it, the
 * sibling shows «Torna a la Maryam» and sends the result back with the token (js/io/retorn.js reads it). The name is
 * David's («mode guia»): with any guia= the siblings show their extra help; only a token Maryam made brings a
 * result back. A resource that does not return (llibre, calc) opens as it is.
 */
const ALFABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** A new token. `bytes(n)` gives n random bytes (the browser's crypto by default; tests pass their own). */
export function token(bytes = (n) => crypto.getRandomValues(new Uint8Array(n))) {
  return Array.from(bytes(8), (x) => ALFABET[x & 31]).join("");
}

/**
 * The GitHub Pages copies (David, 2026-12-13, page version 50): when Cloudflare does not serve step-quiz.net (the
 * Spanish football league's dispute with Cloudflare), the sites are used from step-quiz.github.io/<repository>/. A
 * Maryam served from there opens the siblings there too; anywhere else, the addresses stay as content/resources.json
 * has them. The siblings send the result back to the Maryam of their own domain (operacions js/guia-pur.js, repas
 * js/guia.js), so the two copies never mix.
 */
export const MIRALL = "step-quiz.github.io";
const COPIES = [
  ["https://step-quiz.net/", "https://step-quiz.github.io/operacions/"],
  ["https://repas.step-quiz.net/", "https://step-quiz.github.io/repas/"],
  ["https://llibre.step-quiz.net/", "https://step-quiz.github.io/llibre/"],
];
export function mirall(url, host) {
  if (host !== MIRALL) return url;
  for (const [de, a] of COPIES) if (url.startsWith(de)) return a + url.slice(de.length);
  return url;
}

/**
 * The address of a resource for one opening: guia= goes before the #fragment, with ? or & as needed. `host`: where
 * this Maryam is served (location.hostname): on the GitHub copy, the siblings' GitHub copies (mirall).
 */
export function adreca(resource, tk, host = "") {
  const url = mirall(resource.url, host);
  // also a resource that only brings the student back (`tornada`, page version 53: «Mira com es resol»)
  if (!resource.returns && !resource.tornada) return url;
  const i = url.indexOf("#");
  const base = i < 0 ? url : url.slice(0, i);
  const hash = i < 0 ? "" : url.slice(i);
  return base + (base.includes("?") ? "&" : "?") + "guia=" + encodeURIComponent(tk) + hash;
}
