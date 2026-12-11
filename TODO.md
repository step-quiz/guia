# TODO — guia (Maryam)

UX work requested by David (2026-12-11). **A and B: done in version 4** (with the V1/V3 restyle). **C: done in version 5** (ARCHITECTURE §7.2).

## A — Turn choreography (timings are exact, as requested; revised by David on 2026-12-11, version 17) — DONE v4 (`js/app.js`, `css/guia.css`)

1. Maryam's message appears: fade-in **0.4 s**.
2. Idle **0.5 s**.
3. All answer options appear **at once**: fade-in **0.4 s**.
4. On click, the non-selected options fade out: **0.6 s**.
5. Then the selected option fades out: **0.3 s** (starts after step 4 ends). A turn with a single option («D'acord»): it fades out in **0.6 s**, nothing before.

Notes:
- Ignore clicks during the animations (no double submit). Keyboard choice `(1)`, `(2)`… follows the same sequence.
- `prefers-reduced-motion: reduce` → no animation (instant), same order.
- The Playwright scenarios (`/home/claude/proves/ui/escenaris.py`) must wait for the options or disable animations.

## B — Student-chosen accent colour — DONE v4 (`js/ui/colors.js`; light ground = accent 9% on white via color-mix)

- The dominant colour of the whole guia UI is a CSS variable. Default: **violet**.
- The student can pick 1 of **16** colours (a small swatch picker, e.g. near the footer links).
- The choice is stored in this browser only (`localStorage`, its own key such as `guia:color`). It is not part of the student's code and is not synced.
- Every colour must keep text contrast ≥ WCAG AA in light and in dark mode: pick the 16 colours with that in mind and test them.
- Storage access wrapped in try/catch; if it fails, use violet.

## C — Return through `postMessage` (one Maryam tab instead of two) — DONE v5 (guia `js/app.js` `missatge`; operacions `js/guia.js`; repas `js/guia.js`)

Today «Torna a la Maryam» navigates the activity tab to `https://guia.step-quiz.net/#r1.<app>.<payload>`; the old Maryam tab then shows the passive view («Ja pots continuar a l'altra pestanya…»). Improvement:

- Note: guia opens the activity with `<a target="_blank" rel="noopener">` (js/ui/screen.js `obre`): `noopener` must go (use `rel="opener"`), or C cannot work.
- Activity side (operacions, repas), on «Torna a la Maryam»: if `window.opener` exists, `opener.postMessage({tipus: 'guia-retorn', r1: '<app>.<payload>'}, 'https://guia.step-quiz.net')` (exact targetOrigin, never `*`), wait for an ack (~1 s); on ack → `window.close()`; no opener / no ack → the current redirect (plan B, unchanged).
- Guia side: a `message` listener that checks `e.origin` ∈ {`https://step-quiz.net`, the repas origin}, validates the payload with `retorn.llegeix` (same strict validation as `#r1`), applies it, replies `{tipus: 'guia-ack', tk}` to `e.source` with `e.origin` as targetOrigin, and claims the tab (`reclama`).
- Preconditions to verify first: guia opens the activity with `window.open` from a click, without `noopener`/`noreferrer` (an `<a target=_blank>` implies noopener); no `Cross-Origin-Opener-Policy` header in `_headers` of any of the three sites.
- Test: opener closed, opener reloaded, opener on another tab-takeover state, duplicated payload (must be idempotent: same `tk` applied once).
- After the three ZIPs (operacions, repas) are live. Not before.
