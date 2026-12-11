/**
 * js/io/launch.js — the address that opens a sibling activity (ARCHITECTURE.md §7).
 * A resource that returns a result gets &tutor=<token> (8 base32 characters, kept in model.pending), so that the
 * sibling can send the result back to Maryam (step 4); one that does not return (llibre, calc) opens as it is.
 * The siblings ignore tutor= until they implement the return, so adding it now changes nothing for them.
 */
const ALFABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** A new token. `bytes(n)` gives n random bytes (the browser's crypto by default; tests pass their own). */
export function token(bytes = (n) => crypto.getRandomValues(new Uint8Array(n))) {
  return Array.from(bytes(8), (x) => ALFABET[x & 31]).join("");
}

/** The address of a resource for one opening: tutor= goes before the #fragment, with ? or & as needed. */
export function adreca(resource, tk) {
  if (!resource.returns) return resource.url;
  const i = resource.url.indexOf("#");
  const base = i < 0 ? resource.url : resource.url.slice(0, i);
  const hash = i < 0 ? "" : resource.url.slice(i);
  return base + (base.includes("?") ? "&" : "?") + "tutor=" + encodeURIComponent(tk) + hash;
}
