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

/** The address of a resource for one opening: guia= goes before the #fragment, with ? or & as needed. */
export function adreca(resource, tk) {
  if (!resource.returns) return resource.url;
  const i = resource.url.indexOf("#");
  const base = i < 0 ? resource.url : resource.url.slice(0, i);
  const hash = i < 0 ? "" : resource.url.slice(i);
  return base + (base.includes("?") ? "&" : "?") + "guia=" + encodeURIComponent(tk) + hash;
}
