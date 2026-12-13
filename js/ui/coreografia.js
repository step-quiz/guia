/**
 * js/ui/coreografia.js — the turn's timings; css/guia.css has the same ones.
 */
// Turn choreography.
// A new screen: the message fades in (0.4 s), then, after 0.5 s, everything the student can do (0.4 s).
// A choice: the other options fade out (0.6 s), then the chosen one (0.3 s), then the step is taken.
// A single option («D'acord»): it fades out in 0.3 s, with nothing before.
// Clicks inside the turn are ignored until the options start to appear, and while a choice leaves.
// Reduced motion (the system setting): no animation and no wait, in the same order.
export const MOU = () => !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
export const ENTRA_OPCIONS = 900; // ms: 0.4 s message + 0.5 s idle
export const SURT_ALTRES = 600;
export const SURT_TRIADA = 300;
export const SURT_SOLA = 300; // the only option of the turn (0.3 s, as a chosen one)
