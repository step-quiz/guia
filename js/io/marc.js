/**
 * js/io/marc.js — the activity inside Maryam's own page (review «Propostes de canvis», P2; ARCHITECTURE §7.2).
 *
 * An activity that returns opens in a layer over the conversation (js/app.js obreCapa): an <iframe> with the sibling's
 * page. The sibling does not know it is framed: its «Torna a la Maryam» finds no window.opener and goes to Maryam's
 * #r1 address (its plan B), inside the frame. That inner Maryam must not start: it would share this origin's storage
 * with the page around it and write over it. It only hands the result to the page around it and stops:
 *
 *   enMarc(win)            → true when this page is inside a frame (window.top is another window)
 *   missatgeMarc(hash)     → the message for the page around: {tipus: "guia-retorn", r1} for a #r1 address, else
 *                            {tipus: "guia-tanca"} (nothing to hand over: the layer just closes)
 *   destinacions(origen)   → the origins the message may be posted to: Maryam's, her GitHub copy's and this page's
 *                            own (never "*"); only the page around's, when this page can tell it
 *   reenvia(win)           → does it, for js/main.js: true when this page must not start — framed with a #r1
 *                            address, or framed by a page of its own origin (which would share its storage); a page
 *                            framed by another site with no result to hand over starts as usual
 *
 * The page around accepts these messages only from its own origin and only from the window of its own layer
 * (js/pestanyes.js retornDeMarc): a result still counts only for the activity awaited, by its token (js/io/retorn.js).
 */
import { GUIA } from "../webs.js?v=104";

export function enMarc(win) {
  try {
    return win.top !== win.self;
  } catch {
    return true; // reading window.top refused: only a framed page meets that
  }
}

export function missatgeMarc(hash) {
  const h = typeof hash === "string" ? hash : "";
  if (h.startsWith("#r1.") && h.length > 4 && h.length <= 60004) return { tipus: "guia-retorn", r1: h.slice(4) };
  return { tipus: "guia-tanca" };
}

export function destinacions(origen) {
  return [...new Set([GUIA.origen, new URL(GUIA.mirall).origin, origen].filter(Boolean))];
}

function mateixOrigen(win) {
  try {
    return win.parent.location.origin === win.location.origin;
  } catch {
    return false; // another origin's page: its location cannot be read
  }
}

export function reenvia(win) {
  if (!enMarc(win)) return false;
  const m = missatgeMarc(win.location.hash);
  const mateix = mateixOrigen(win);
  if (m.tipus === "guia-tanca" && !mateix) return false;
  // to the page around's own origin when it is known (a mismatched targetOrigin still logs an error in the console)
  const pare = mateix ? win.location.origin : ((win.location.ancestorOrigins || [])[0] || null);
  const totes = destinacions(win.location.origin);
  for (const o of pare && totes.includes(pare) ? [pare] : totes) {
    try {
      win.parent.postMessage(m, o);
    } catch {
      /* a targetOrigin that cannot be parsed: the others still go */
    }
  }
  return true;
}
