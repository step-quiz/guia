/**
 * js/ui/coreografia.js — the turn's timings; css/guia.css has the same ones.
 */
// Turn choreography.
// David's timings, shortened in version 82 (review UX/UI v81, K2: a click cost 2.2 s; now 1.15 s):
// A new screen: the message fades in (0.25 s), then, after 0.2 s, everything the student can do (0.25 s).
// A choice: the other options fade out (0.3 s), then the chosen one (0.15 s), then the step is taken.
// A single option («D'acord»): it fades out in 0.15 s, with nothing before.
// Clicks inside the turn are ignored until the options start to appear, and while a choice leaves.
// Reduced motion (the system setting): no animation and no wait, in the same order.
export const MOU = () => !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
export const ENTRA_OPCIONS = 450; // ms: 0.25 s message + 0.2 s idle
export const ENTRA_BOMBOLLA = 250; // ms: a bubble that comes alone onto a screen that stays (the answer to «reptes»)
// With the bubbles (review «Bombolles i acusaments» C2): each bubble after the first comes 0.55 s later (0.3 s of
// «escrivint…», then 0.25 s in); the options come 0.2 s after the last (at most 6 bubbles are timed).
export const BOMBOLLES_MAX = 6;
export const entraOpcions = (n) => ENTRA_OPCIONS + 550 * (Math.min(Math.max(n, 1), BOMBOLLES_MAX) - 1);
export const SURT_ALTRES = 300;
export const SURT_TRIADA = 150;
export const SURT_SOLA = 150; // the only option of the turn (0.15 s, as a chosen one)
