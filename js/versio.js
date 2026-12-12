/**
 * js/versio.js — the version of the site. Any change to a served .js or .css file bumps VERSIO, every ?v= in
 * index.html and the static «Versió N» of its footer (tests/ui.js checks that they agree). _headers makes the
 * browser ask for a fresh copy of every file anyway; ?v= is the second lock, as in the sibling sites.
 */
export const VERSIO = 33;
/** Beta: the footer shows «Versió N». David, 2026-12-11: not in the final version: set BETA = false then. */
export const BETA = true;
