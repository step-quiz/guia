/**
 * js/versio.js — the version of the site. Any change to a served .js or .css file bumps VERSIO, every ?v= in
 * index.html and analitzador.html, every import between modules in js/ and the static «Versió N» of the footer
 * (tests/ui.js checks that they agree). ?v= is what makes a new version a new address: _headers lets the browser keep
 * /js/* and /css/* for good.
 */
export const VERSIO = 38;
/** Beta: the footer shows «Versió N». David, 2026-12-11: not in the final version: set BETA = false then. */
export const BETA = true;
