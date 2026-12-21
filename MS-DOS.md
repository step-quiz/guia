# MS-DOS.md — pending work on the «MS-DOS 1988» look (repo `step-quiz/guia`)

Audience: a cold-start Claude. Read `CLAUDE.md` first (project rules), then `docs/estil-dos.md` (design decisions), then this file.
Owner: David (Catalan-speaking maths teacher; replies to him in Catalan; documents in English).

## 1. State at version 113

Optional look, off by default, stored in `localStorage["guia:estil"]` (only the exact value `"dos"` activates it; anything else = modern). Everything is scoped under `html[data-estil="dos"]`.

Files:
- `js/ui/estil.js` — `CLAU`, `llegeixEstil`, `aplicaEstil` (storage failures are swallowed).
- `js/ui/dos.js` — pure renderer. `dibuixa(view, {cols, rows})` → `{b, ...}` over a character grid (`Buf`); `dosHTML(view, grid)` draws ONLY the window. `barraHTML`, `liniaHTML`, `peuHTML`, `obrintHTML`, `premiHTML` are separate blocks. `clean()` maps characters the font lacks (`— – ’ ‘ “ ”`, NBSP, subscripts, 力 → `KANJI`). `exemplePla()` turns the LaTeX-ish topic examples into plain text (`\br` → space).
- `js/ui/dosPantalla.js` — shell: menu bar, status bar, block cursor, hover/focus across wrapped rows (`data-g`), dialogs, «Obrint l'activitat…».
- `css/dos.css` — font `DosVga` (8×16 bitmap, scale `--dos-s` 1 or 2, `--dos-cols` 40–80).
- `vendor/fonts/dos-cmap.json` — code points the font covers (does NOT contain `’ ‘ “ ” —  –`).
- Wiring: `app.js`, `menu.js`, `index.html` (inline start script + CSS link), «Estil» row in the modern menu (`#estil-pantalla`, `data-acc="estilPantalla"`), CSP hash in `_headers`.
- Tests: `tests/dos.js` (fast tier, registered in `tests/run-all.js`).

Verified in Chromium (served by `tests/navegador/servidor.py`, real CSP): start screen, topic list, drop-down, 力 dialog, «El meu codi», «La meva evolució», «Obrint l'activitat…», DOS⇄Modern switch both ways, persistence after reload, relayout on resize without resetting the engine, no console errors, 390×844 and 1280×800.

Fixed in this round: lint errors (`prefer-const`, `CSS` → `window.CSS`); «Obrint l'activitat…» is now an opaque box of the dialog's own size instead of full-width black rows; `\br` is a space.

## 2. Pending tasks (priority order)

**Status (2026-12-20, PLAN.md P0):** task 2 DONE (full tier 31/31, lint 0 errors / 75 warnings), task 3 DONE (`tests/navegador/estil-dos.py`, 29/29), task 4 DONE (CHANGELOG «Sense versió» 2026-12-20). Open: task 1 (David, by hand), task 5 (devices). Task 6 DONE (2026-12-20: all kept).


1. **Verify the deployment.** Check that `unzip-upload.yml` kept the commit, that https://guia.step-quiz.net/ shows version 113, and that *Estil → MS-DOS 1988* in the ☰ menu persists after reload.
2. **Run the full tier.** `npm run test:full` was last green (31/31) BEFORE the `obrintHTML`/`\br`/lint edits. Rerun it (in 300 s chunks if the sandbox has a limit; `CAPITOLS_RAPID=1` shortens `capitols.mjs`) plus `npm run lint` (baseline: 0 errors, ~75 warnings).
3. **Write `tests/navegador/estil-dos.py`** (Playwright, same harness as the other scenarios). Scenario: set DOS from the modern menu; play the first day; open the activity layer (it must stay modern and keep a normal cursor, no `cursor:none` on `.capa`); return; switch back to Modern; reload and check the style persists.
4. **`CHANGELOG.md`.** Add: opaque «Obrint l'activitat…» box, `\br` as space, `tests/dos.js`, lint fixes, docs for the style. Bump with `node scripts/bump.mjs` (and `--empremtes` for `tests/versions.json`) after any served-file change.
5. **Unverified (needs a real device or network):** now in David's checks artifact (`54c13faa-ba2c-4f5b-8be5-f922a7f21963`, points M2, M5, M7, M8, L5, K1; CHANGELOG v140).
   - screen reader (VoiceOver/NVDA): window = `role="group"` labelled by `#dos-titol`; frames and padding are `aria-hidden`; check reading order and that menus announce `aria-expanded`;
   - real phone: touch targets, virtual keyboard with the code `<textarea>`, orientation change;
   - return from the activity layer (iframe needs external network; the local server cannot load it);
   - keyboard-only flow (Tab / Enter / Escape in menus and dialogs);
   - `prefers-reduced-motion` (cursor blink, progress bar);
   - the day line `EQUACIONS [####…]` with a progress bar (only the topic text was seen).
6. **Decisions for David — DECIDED 2026-12-20 (review artifact, 12 points): keep everything as it is. M1 DOS footer stays short; M2 the hand-drawn 力 stays; M3 `\br` → space confirmed; M4 the eight texts (`estilNom`, `estil_modern`, `estil_dos`, `premiMaryamDos`, `premiKanjiTextDos`, `dosObrint`, `dosAjuda`, `dosTu`) stay as written; M5 the black backdrop stays. No code change. Nothing is pending here. The list below is the history of the questions:**
   - DOS footer is shortened (`Versió N · © 2026 David Arso Civil · INS Miquel Tarradell · CC BY-NC-SA 4.0`); the modern footer also has «Departament de Matemàtiques» and «Contingut/Codi: MIT». Ask whether to use the full strings.
   - The 力 avatar is a hand-drawn 16×16 glyph over two PUA cells; it reads correctly but is crude. Ask whether to refine it.
   - `\br` → space (was ` ; `, which produced «= ; 0,20»). Confirm.
   - Sentence-by-sentence review of the new texts in `templates.ca.js`: `estilNom`, `estil_modern`, `estil_dos`, `premiMaryamDos`, `premiKanjiTextDos`, `dosObrint`, `dosAjuda`, `dosTu`. `premiKanjiTextDos` avoids 努 (not in the font); the modern sentence is unchanged.
   - The 力 dialog uses a full-screen black backdrop (menu bar hidden while open). Acceptable, but confirm.

## 3. Pitfalls learnt

- Font coverage: never output `’ — “ ”` raw; always through `clean()`. `tests/dos.js` scans `T`, `content/dialogs/*.json`, `temes.json`, `errors.json` (excluding `premiKanjiText`).
- The block cursor uses `mix-blend-mode: difference`; a black cell inside an inverse (hovered) run is the cursor, not a bug.
- The VGA `|` glyph has gaps between rows: authentic, not a rendering error.
- CSP forbids inline scripts/handlers: test harnesses must use external files served from `'self'`.
- `textContent` of rows includes invisible PUA characters and `.sr` spans; strip `.sr` before text checks.
- Background processes die when a sandbox command returns: run long tests in the foreground.
- A Chromium usable in the sandbox: `npm i @sparticuz/chromium playwright-core`, launch with `executablePath: await chromium.executablePath()` and `args: chromium.args`.

## 4. Delivery conventions (from David's preferences)

- Deliver a ZIP whose root is the repo root; he uploads it to `_uploads/`; the workflow runs the tests and unpacks it.
- Never put `[skip ci]`, `[ci skip]` or `[cf-pages-skip]` in commit messages.
- Give git/sync commands as copy-paste blocks with a detailed explanation; answer him in Catalan.
