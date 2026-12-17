# TODO — guia (Maryam)

UX work requested by David (2026-12-11). **A and B: done in version 4** (with the V1/V3 restyle). **C: done in version 5** (ARCHITECTURE §7.2).

## A — Turn choreography (timings are exact, as requested; revised by David on 2026-12-11, version 17) — DONE v4 (`js/app.js`, `css/guia.css`)

(Shortened in version 82, review UX/UI v81 K2: 0.25 · 0.2 · 0.25 s in, 0.3 · 0.15 s out.)

1. Maryam's message appears: fade-in **0.25 s**.
2. Idle **0.2 s**.
3. All answer options appear **at once**: fade-in **0.25 s**.
4. On click, the non-selected options fade out: **0.3 s**.
5. Then the selected option fades out: **0.15 s** (starts after step 4 ends). A turn with a single option («D'acord»): it fades out in **0.15 s**, nothing before.

Notes:
- Ignore clicks during the animations (no double submit); the options are `inert` meanwhile (no keyboard either).
  Number keys 1–9 choose an answer since version 82 (Enter: the only one).
- `prefers-reduced-motion: reduce` → no animation (instant), same order.
- The Playwright scenarios (`tests/navegador/escenaris.py`) must wait for the options or disable animations.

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

## D — The other sibling repos (David asked, 2026-12-11; not started)

Planned since the start (ARCHITECTURE.md §2–§3, table of resources), not wired yet:

- **recu** (`step-quiz/recu`, read-only): not an activity. Its curricular map (`assets/js/mapa.js`, the department's
  *Repartiment de continguts ESO 2025-26*) is the backbone of `content/skills.json`. ~~To do: check that every skill
  of the map for 1r–4t ESO that Maryam needs is in the graph (append-only), with its `recu` ids.~~ Done in version 22
  (128 skills, content/recu.json, ARCHITECTURE §3.1). Pending: David's review of the 108 new titles (artifact).
- **calc** (calc.step-quiz.net, calculator fitxes): role `calc` — Maryam sends the student there when an error is a
  calculator error, or before a computation-heavy skill. No return button (like `llibre`): «Ho has fet?». To do:
  read its fitxes, add them to `content/resources.json` (URLs checked against its code), and the dialog turns.
- **cb** (`step-quiz/cb`, real competency-test items): role `apply`, «later». `content/errors.json` already has a
  `cb` list per code. To do: the return protocol there (ARCHITECTURE §7.4, as in operacions and repas: «Torna a la
  Maryam», `#r1.cb.<payload>`, postMessage), its error codes mapped, and `cb` added to `retorn.APPS` and to guia's
  `ORIGENS` (TODO C). One ZIP for cb, one for guia.
- Order to propose to David: recu (content), then cb (it returns data), then calc.
