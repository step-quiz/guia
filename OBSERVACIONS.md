# OBSERVACIONS-v105 — David's five observations, to be fixed step by step

Audience: a cold-start Claude session. Talk to David in Catalan; every `.md` is English. Read, in this order:
`HANDOUT.md` → `CLAUDE.md` → this file. `ARCHITECTURE.md` §12 (the screen) and §7 (return protocol) when you touch
them. The code is ground truth; where a document disagrees with it, fix the document.

Source: David's `observacions.txt` (5 changes; change 5 has 10 numbered screenshots) tried on `guia` page version 105
(2026-12-19), student persona «Aran», topic **Potències**, activities opened in the layer (`CAPA`, `js/app.js`).

## Status (update it in every ZIP)

| Step | State | Page version |
| ---- | ----- | ------------ |
| S1 — remove «Vull tancar aquesta pestanya» | **done** (2026-12-20) | 109 |
| S2 — the «reptes» acknowledgement as a Maryam bubble | **done** (2026-12-20) | 110 |
| S3 — «Copia el codi» on every end screen | **done** (2026-12-20) | 114 |
| S4 — end-screen layout in the viewport | **done** (2026-12-20) | 115 |
| S5 — the flash when an activity opens | **done in `operacions`** (2026-12-21; the 8 pages of the audit that live in `repas` are pending) | 131 (no guia change) |
| S6, S7 | DONE 2026-12-21 (operacions `OPERACIONS-S6S7-passos.zip` + guia v132) | D3 = A (CSS brackets) |
| S8 | done (2026-12-21) | 133 |
| S9 | **done in `operacions`** (written 2026-12-21, but only its documents reached `main`; the code, redone on `c6bbde0`, goes in `1-OPERACIONS-tres-temes-maryam-v150.zip`, David's D6 of 2026-12-22; board not yet tried by David) | 133 (no guia change) |
| S10 | done (2026-12-21): D6 = (a), one set at the top, minutes after the test; Aran table pending | 134 |
| S11 | done (2026-12-21); browser check pending | 135 |

Notes from S1: the repo was at version 108 when S1 started (106–108 only split `temporada.js`, no behaviour change; the
diagnoses below still hold). Line numbers quoted below are those of version 105: re-check them with `grep` before editing.
The browser walks (`tests/navegador/*.py`) stop at `[data-acc=anat]` in Claude's sandbox even on an untouched version 108,
so they have to be run on David's side; pure-Node tests (`tests/ui.js`) carry the assertions of each step as well. A CSS
rule can still be checked in Claude's sandbox: Chromium starts there, so load `css/guia.css` into a minimal page with
Playwright and read `getComputedStyle` (as done for S2).

S2 decisions (David): both `repteFet` and `repteNo` are bubbles; only the new bubble animates (`data-nomes-bombolla`).

Repositories involved (clone them side by side): `guia` (this one), `operacions` (step-quiz.net: the activities and
the boards). `repas` is **not** touched.

---

## 0. Working contract (from CLAUDE.md / HANDOUT.md — do not skip)

1. **Propose before implementing; wait for David's OK.** Every point below ends in a **Decision** block: ask them with
   the multiple-choice dialog (AskUserQuestion), grouped (≤ 4 questions per dialog), recommended option first with
   «(Recomanat)». Context in text only if needed before the dialog.
2. **One step per ZIP**, shown to David before the next one. Steps are numbered `S1…S10` in §2.
3. **Student texts** (new hints, new labels/aria-labels, anything a student reads) go to David's **sentence-by-sentence
   review artifact** (HANDOUT §3) before being applied. Never invent final wording on your own. The drafts in this file
   are only to make the intent clear.
4. **Sibling sites change only behind `?guia=`** (CLAUDE.md): without that parameter they must behave exactly as
   before. Where a fix below is a plain bug (S5, S6, S7), ask David whether it may be global (recommended) or must be
   gated.
5. **Always two attempts a question** in operacions (`maxintents=2`, `INTENTS_GUIA`); repas multiple-choice has ONE.
   Do not touch this.
6. After any change to a served `.js`/`.css` of **guia**: `node scripts/bump.mjs`; tests `npm run test:full` +
   `npm run lint`; browser walks in `tests/navegador/`. After any change of an operacions generator
   (`js/potencies/*`): `node scripts/operacions.mjs ../operacions` in guia (refreshes `vendor/operacions/`, never edit by
   hand) and ship a guia ZIP too. operacions tests: `node tests/run-all.js` (+ its lint/prettier, see its CLAUDE.md).
7. ZIP root = repository root (no wrapping folder). Order when both: **OPERACIONS first, then GUIA**. Commit messages
   never contain `[skip ci]`, `[ci skip]`, `[cf-pages-skip]`.
8. Documentation in the same ZIP: README/ARCHITECTURE/CHANGELOG, and the decision record `docs/temes/TOPIC-POTENCIES.md`
   for every decision that touches Potències. Comments in code: English, *why* and invariants only, no history.
9. Hover rule (CLAUDE.md): every new clickable control gets the thick pure-black border + light-grey hover.

### Screenshot index (David's `*n*` → what the image shows)

| # | Where | What the image shows |
|---|---|---|
| 1 | operacions, Potències, Exercici 1 de 5 | `2^(-3) =`; options `1/2³`, `−1/2³`, `2·(−3)`, `−2³`; student picked `2·(−3)`; `Intents: 1`; red text gives the answer: «L'exponent no multiplica la base: 2⁻³ = 1/2³ (l'invers de 2³).» |
| 2 | same, Exercici 2 de 5 | `(2/5)^0 =`; options `0`, `2/5`, `1`; student picked `2/5`; `Intents: 1`; red text: «L'exponent 0 no deixa la base igual: (2/5)⁰ = 1 (qualsevol nombre que no sigui zero elevat a 0 val 1).» |
| 3 | same, Exercici 4 de 5 | `(5/2)^−2 = (2/5)^2 = [ ]/[ ]`: the parentheses are tiny next to the stacked fractions (both the grey statement and the green step) |
| 4 | same, Exercici 4 de 5 (base negativa) | `−2⁶ = [ −64 ]  −64`: after a correct answer the input still shows `−64` and the green `−64` is appended again; banner «Molt bé! +8 punts» |
| 5 | guia, end of session 1 | below the three answers there is a dashed button («Necessito uns altres reptes, perquè aquests són massa fàcils per a mi», `T.repteDemana`) cut by the fixed licence line at the bottom of the viewport |
| 6 | guia, after clicking the dashed button | `D'acord: la propera sessió farem un pas més difícil.` appears as plain grey text at the bottom, outside any bubble (`<p class="nota">`) |
| 7 | guia, after «Vull tancar aquesta pestanya» | the note «El navegador no em deixa tancar-la. Tanca tu la finestra: la feina ja està desada.» |
| 8 | operacions board «Mira com es resol» (Potències, scientific notation) | `0,071` → `0 0 7,1` → `= 7,1 · 10⁻²` (decimal → scientific, **negative** exponent), step 5 of 5 |
| 9 | same board, another example | `8,6 · 10⁴` → `= 86 000` (scientific → decimal, **positive** exponent), step 7 of 7 |
| 10 | operacions set, Exercici 1 de 5, `Intents: 2` | `880 = [ ] · 10^[ ]` (decimal → scientific, positive exponent) — what the student is asked right after the board |

(David's *9+10* means images 9 and 10: the board offers the *inverse* direction of what the set asks next.)

### Interpretation notes (verify with David only if a decision block below does not already cover it)

- Change 4: «el botó gran "Sessió completada"» is the card `.fi-ep` (`js/ui/screen.js fiEpisodi`), **not a button**. Read
  as: the «Copia el codi» button sits in the same row as that card (wraps under it on narrow screens).
- Change 5 item *5*: «Vull fer reptes més complicats» is the existing dashed button `T.repteDemana`
  («Necessito uns altres reptes…»). Same element; do not rename it.
- Change 5 item *6*: the bubble goes **right after the completion card**, above the student's answer buttons. The text
  stays `T.repteFet` verbatim (it has a colon; David typed a comma) unless he says otherwise in the sentence review.

---

## 1. Diagnosis (verified by reading the code of both repositories unless marked *to confirm*)

### Change 1 — effort/constancy column (new feature)

Nothing like it exists. Ingredients that **do** exist and must be reused:

- The student's avatar world: six looks chosen in the menu («Avatar», `index.html:145`, `js/ui/estetiques.js`
  `ESTETIQUES`: `escenari`, `cinema`, `magia`, `esports`, `manga`, `videojocs`), stored in `localStorage "guia:estetica"`
  and mirrored as `html[data-avatar]`. `css/guia.css` already draws a still motif per look in pure CSS (the footer motif,
  now commented out; the gesture `.gest`) — the precedent for «a pattern per avatar».
- Effort facts, honest and derived from the model (so they survive the continuation code): `js/engine/exits.js`
  (`esforc`: active minutes in all and best day; `forca`: weeks in a row with the week's days done;
  `SESSIONS_SETMANA = 3`), `js/engine/temps.js` (active minutes, the only place), `js/engine/dies.js` (dates, the only
  place), `model.sessions[]` (`minutes`, `day`), `model.nSessions`, closed seasons travel in short form with active
  minutes (`js/io/codiric.js`). **No new persistent state is needed**: the column is a pure function of the model.
- Design axiom of `exits.js`: «what has not happened yet is never shown as a failure». The column must never decrease
  and must not be fed by correctness (no scores, no levels, no mastery) — David: it measures effort and above all
  constancy, not successes or progress.

### Change 2 — the 0.2 s flash of «another screen» when Maryam opens an operacions activity

Root cause (static reading, **to confirm with a measurement**, see S5): the browser paints the static HTML of the
activity before its deferred ES-module graph has run.

- `operacions/potencies.html`: `#selection-screen` («Selecciona un repte» + five cards) is **visible by default**;
  `#game-screen` is `display:none`.
- Only at the end of the module (`js/potencies/potencies.js`, section `ARRENCADA`, ~line 1063):
  `if (PROVA) selectRepte(...) else if (repteUrl) selectRepte(...) else showScreen('selection-screen')` hides the menu and
  shows the game. Until then the menu is on screen.
- Likewise `body.amb-maryam` (hides «Codi», «Mira com es resol», «Sessió 1 de 1», `css/shared.css:620-626`) and
  `body.prova-maryam` are added by JS (`js/guia.js`, `potencies.js:91`) after the module graph loaded, so those
  elements flash too. Maryam's layer adds `animation: capa-entra .25s` and an `#FFFFFF` iframe background (`css/guia.css`
  `.capa`, `.capa-marc`), which makes a ~0.2 s window visible.
- Probably **every** activity Maryam opens has the same pattern (`resources.json`, `returns: true`: operacions
  potencies, percentatges, equacions, fraccions, triangle-rectangle, sistemes-equacions, llenguatge-algebraic, enters,
  expressions-algebraiques, mcd-mcm; repas `preguntes` and worksheets). Audit all of them.

### Change 3 — how much does the level test change the activity that follows?

Answer for David (state it plainly, with numbers, in your first reply on this point):

- The test only decides **which level** the student is placed at (`nivellDeProva`, `js/engine/base.js`; Potències:
  `provaEscala {passos:[1,2,3,4,5], perPas:2}` → 2 well-done questions per level, plus `RESERVA_PROVA = 1` spare, so
  at most 11 questions).
- Then **`repeteixDarrer: true`** (every topic since v98, review «L'Aran i la coherència tutorial» A1;
  `temporada.repetit`, `js/engine/temporada.js` ~line 369): chapter 1 of the season practises **the level the test just
  passed (p), not p+1**, «so the student begins with a success». The set of that level (`practica`,
  `?repte=N&totaloperations=5`) uses **the same generator** the test used for that level, and the test asks each
  level's *first* questions of that generator (`Prova.dinsDelNivell`: each level starts as a new challenge, question 0).
  So «8 test questions, then 10 almost identical activity questions» is **by design**, not an accident: the test's
  information is used only to pick p, and the first activity deliberately re-asks level p.
- It is a documented decision (A1) whose measured effect was aggregated with A3/A4/A6 (weak student Aran-4: sessions
  ending weak 71 % → 44 %). Do not undo it blindly; propose a variant that keeps its benefit for the students who need it.

### Change 4 — «Copia el codi» on the end screen

`js/ui/screen.js` `case "final"` (~193): the three answers are `exits`, `unaMes`, `tancaPestanya`; the copy button
(`codi(true)`, `<section class="codi nu">`) is rendered **only** when `v.recorda` (the periodic reminder,
`js/vistes.js recordaCodi`: day 7, then 5, then every 3 days). `js/app.js` ~399: `ompleCodi` returns early if
`#copia` is absent, so the code is only computed when the button exists. This was David's earlier decision (review
«Coherència de la conversa» C7: «no copy the code to change PC, rare, the menu has it»). The new instruction
**reverses C7**: say so in CHANGELOG/ARCHITECTURE §12 and in the comment above `codi()`.

### Change 5 — items

- *1, 2* (reveals the solution): `operacions/js/potencies/reptes-nous.js`, the message table `M` (~lines 172-199,
  exported as `MISSATGES_POT`) is shown at the **first** wrong choice via `pasTria(titol, bona, dolentes)` where each
  wrong option is `[value, text, code, message]`. Nearly every message restates the correct result: `ZERO_ZERO`,
  `ZERO_BASE` (= 1), `NEG_SIGNE`, `NEG_PRODUCTE` (= 1/aⁿ), `POTENCIA_PRODUCTE`, `INVERS_OBLIDAT` (the flipped fraction),
  `RESTA_GIRADA`, `EXP_SIGNES`, `EXP_MULTIPLICA`, `EXP_SUMA_DIVISIO`, `AJUST_SENTIT`. With two attempts and
  multiple-choice steps, the second attempt is then trivial. Messages that state only the rule (`OP_EXPONENTS`,
  `MANTISSA_*`, `EXP_RESTA_GIRADA`) are already fine as first hints. The same pattern may exist in the checks of
  repte 1-3 (`math-engine.js`, `potencies.js` `buildStepsRepte1/2/3`) and in other operacions activities (*to audit*).
- *3* (small parentheses): `reptes-nous.js` builds `(${fracHtml(p, q)})${supHtml(n)}` with **plain text parentheses**
  (lines ~227, 317, 338, 339); `.expr-frac` is a flex column at `font-size: .8em`, so a one-line `(`/`)` glyph is
  half the height of the fraction.
- *4* (green result repeated): `js/potencies/potencies.js`, `buildStepsRepte2`: `onCorrect: () => showResult(String(p.value))`
  appends the green result while the answer `<input id="step-input">` stays in the expression box (*to confirm that
  `box` is `els.expressionBox`; the screenshot proves the symptom*). The generic path `escriuResultat(tros, html)`
  removes the inputs first; the classic steps of repte 1-3 do not. Check every `onCorrect` of repte 1-3.
- *5* (dashed button hidden): `.llicencia` is `position: fixed; bottom: 6px; z-index: 100` (`css/guia.css:373`);
  `--llic-reserva` (52 px, line 28) is added to `main`'s bottom padding only inside some media queries (550, 564-565).
  The end screen is taller than a laptop viewport and renders scrolled to the top, so the last element (the dashed
  button) is below the fold, partly under the licence line, with no cue that there is more.
  Items *6* and *7* change the height of that stack (+ bubble, − 1 button), so fix layout **after** them.
- *6* (plain text instead of a bubble): `case "final"` renders `<p class="nota">${repteFet|repteNo}</p>` **after** the
  options. A Maryam bubble is `missatge()` → `.maryam .pregunta .text` with `bombolles()` (one `<p class="b">` per
  `<br>`-separated line, «escrivint…» dots between them), `js/ui/screen.js:42-55`.
- *7* (close-tab button): `tancaPestanya` (`js/ui/screen.js:193`, `js/app.js` ~711-717: `window.close()` then
  `noTanca` after 300 ms), `T.tancaPestanya`, `T.noTanca` (`js/voice/templates.ca.js:179-180`), `<p id="tancat">`.
  Since the page is opened by the student, not by a script, `window.close()` never works.
- *8, 9+10* (board vs set mismatch): the board opened for scientific notation is
  `resolucio.html?activitat=potencies&nivell=5` (`resources.json` `op.resolucio.potencies5`; Maryam opens it before a
  level that is new for the student, R1). `js/potencies/resolucio.js exercici(5)` = `genRepte3(rand(0, 3))`: a **random**
  one of four kinds. The set (`?repte=3`) asks `genRepte3(opIdx)` in a **fixed order** (`js/potencies/math-engine.js`
  ~103-137: even `opIdx` → `to_sci` (decimal → scientific), odd → `from_sci`; `opIdx` 0 and 1 → positive exponent,
  `opIdx` 2 `to_sci` → sign random; `from_sci` always positive). Exercise 1 is always `to_sci` with a positive exponent
  (screenshot 10), so the board contradicts it three times out of four. This violates CLAUDE.md «Coherence with the
  siblings» (same order, same method). Other levels may have the same defect (board `exercici(nv)` random vs the
  set's fixed order, e.g. level 4 base negativa) — audit all seven.

---

## 2. Steps (one ZIP each; show David before the next)

Order chosen so that layout work comes after the content of the end screen is final, and the riskiest engine change and
the new feature come last.

### S1 — Remove «Vull tancar aquesta pestanya» (change 5 *7*) · guia — **DONE in version 109**

Remove: the button in `case "final"`, `<p id="tancat">`, the `tancaPestanya` action in `js/app.js` (and its comment
«C7»), `T.tancaPestanya`, `T.noTanca`. Keep `unaMes` and `exits`. Update: `ARCHITECTURE.md` ~1296, `CHANGELOG.md`,
`tests/navegador/escenaris.py:221` (the scenario clicks it: finish the walk with another answer), `tests/ui.js`
(the list of `data-acc` that must have handlers/texts), `tests/acabat.mjs` if it counts the answers, any screen-texts
test. Bump version.
**Acceptance:** the end screen has exactly two student answers («Vull veure els meus objectius», «Vull fer la següent
sessió, avui»); `grep -r "tancaPestanya\|noTanca" js css tests content` is empty; `npm run test:full` green.

### S2 — The «reptes» acknowledgement as a Maryam bubble (change 5 *6*) · guia — **DONE in version 110**

Render `repteFet` and `repteNo` (both: same element, same position; ask David only if he wants `repteNo` left as is)
as a Maryam bubble **directly after `fiEpisodi(...)` and before `.opcions.final`**. Reuse `bombolles()` inside the
`.maryam` structure; a continuation bubble (no second name/avatar line) is enough, so Maryam's turn reads: bubbles →
card → bubble → student's answers. Choreography (`js/ui/coreografia.js`, 0.25 s fade-in, reduced motion = instant):
the click re-renders the whole `final` view; make sure only the new bubble fades in, not the whole screen again (or
document what happens). Text unchanged (it is in `templates.ca.js:153-154`; any change → sentence review).
**Acceptance:** Playwright: after clicking the dashed button, `.maryam` bubble with the text is the next sibling
block after `.fi-ep`; the dashed button is gone; no `<p class="nota">` carries it.

### S3 — «Copia el codi» always on the end screen (change 4) · guia — **DONE in version 114**

Done as specified; D1 (David): the label stays «Copia el codi». The end view is `.fi-fila` (card + `.fi-copia`); the card now
shrinks to share the row (260–390 px), so the S4 height budget starts from this layout. `tests/ui.js` («Copia el codi»
sempre) and `tests/navegador/escenaris.py` carry the checks; the `.fi-ep + .repte-resp` selector of S2's browser check
became `.fi-fila + .repte-resp`.

Render `codi(true)` on every end screen, **in the same row as the completion card** (CSS: a flex row, `flex-wrap`, the
card keeps `max-width: 390px`; below it on narrow screens). Always call `ompleCodi` for `final` (the early return at
`js/app.js` ~399 stays valid because the button now always exists). When `v.recorda` is true keep the reminder note
(`T.recordaCodi`) but **do not render a second button**: one button, the note near it. Keep `T.copia`/`T.copiat`,
`guia:copiat` (the reminders count from the last copy), the fallback textarea when the clipboard is refused, the
hover rule. `js/simulacio/aran.js:403` presses `{ acc: "copia" }` — keep it working (simulation must still finish a
season). Rewrite the comment above `codi()` and the C7 comment in `screen.js`; ARCHITECTURE §12; CHANGELOG
(«reverses C7, David's decision of 2026-12-19»).
**Decision D1 (ask):** label — keep «Copia el codi» (recommended) or reword for the end screen (then: sentence review).
**Acceptance:** every end screen has `#copia` enabled within ~100 ms of rendering; one `#copia` only; clicking copies
a `TM2.` code that `descodificaRic` accepts (`tests/io.js` round trip); mobile 360 px: the button wraps under the card.

### S4 — End-screen layout in the viewport (change 5 *5*) · guia — **DONE in version 115**

Tools (b), (c) and (d) used; check: `tests/navegador/final-viewport.py` (4 viewports, 360 px measured at 360×740; DOS mode not covered).

Do it after S1-S3. Goals: at first render **every student answer, including the dashed button, is fully inside the
viewport at 1366×768 and 1280×720** (Chromebooks), and on 390×844; nothing interactive is ever under `.llicencia`.
Tools, in this order: (a) the height already freed by S1; (b) `--llic-reserva` as bottom padding of `main` at **all**
widths (check lines 550, 564-565 of `css/guia.css`); (c) after rendering the `final` view, scroll so the whole stack is
visible (`scrollIntoView({block: "end"})`-style, instant under `prefers-reduced-motion`); (d) only if still needed,
tighten spacing of `.opcions.final`/`.fi-ep` margins. Do not shrink touch targets (≥ 44 px, `.peu`/`button.apart`).
**Acceptance:** a Playwright check (new, in `tests/navegador/`) for the 4 viewports: bounding boxes of every
`.opcions button` and the dashed button inside `window.innerHeight`, and not intersecting `.llicencia`'s box.

### S5 — The flash when an activity opens (change 2) · operacions (+ audit)

1. **Reproduce first**: Playwright/CDP, CPU throttling ×4, `Emulation.setCPUThrottlingRate`; load
   `https://step-quiz.net/potencies.html?repte=3&guia=ABCD1234&totaloperations=5&maxintents=2&totalsessions=1` inside an
   iframe like guia's layer, sample screenshots every ~30 ms for the first second; assert whether `#selection-screen` is
   ever visible. Report the measured duration to David.
2. Fix pattern (if confirmed): a tiny **synchronous classic** `<script>` in `<head>`, before the stylesheets, that sets
   `document.documentElement.classList.add('arrenca-guia')` when `location.search` matches `[?&](guia|repte|prova)=`;
   CSS (in `css/shared.css`) under `html.arrenca-guia` hides `#selection-screen`, and the `amb-maryam` elements
   («Codi», «Mira com es resol», «Sessió 1 de 1») from the first paint; the class is **removed** at the end of the
   module's start-up (after `selectRepte`), so nothing else changes. Check operacions' `_headers` for a CSP before
   choosing inline vs external classic script (the visible part of `_headers` has none). Without those parameters the
   page must paint exactly as before.
3. Consider a neutral skeleton (title + empty panel, same background as the layer) so the iframe never shows a blank
   white gap between the hidden menu and the game screen.
4. Audit every page of the `returns: true` list in §1 Change 2 with the same capture; fix each (one shared snippet).
5. Test: a browser test in `tests/navegador/` + a static test in `tests/` that each such page contains the head
   snippet.
**Decision D2 (ask):** apply globally (recommended: pure rendering bug, no visible change without those parameters) or
gated behind `?guia=` only.
**Acceptance:** with 4× CPU throttling, in no sampled frame is a screen other than the final one visible.

**Result (S5, 2026-12-21; shipped as `OPERACIONS-S5-flaix.zip`, repository `operacions`; no guia version change):**
- **Measured before** (Chromium, the activity in an iframe, CPU ×4, 40 ms latency, one sample per painted frame; the pages
  were opened with `guia=`): all 10 operacions pages (11 addresses) flash. `potencies` and `sistemes-equacions` show the menu
  «Selecciona un repte» for 280–665 ms (72–88 ms without throttling); the other eight (`percentatges`, `equacions`,
  `fraccions`, `triangle-rectangle`, `llenguatge-algebraic`, `enters`, `expressions-algebraiques`, `mcd-mcm`) show an empty shell
  (title and an empty card) for 307–646 ms (62–141 ms without throttling). Screencasts of `potencies` and `percentatges`
  confirm it. The `amb-maryam` elements («Codi», «Mira com es resol») did not show in any sampled frame.
- **Decision D2 (David, 2026-12-21): global** (not only behind `?guia=`), and **all ten pages**, not only the two with a menu.
- **The fix:** `js/arrenca-guia.js`, a classic synchronous script in the `<head>` of each of the 10 pages, before the style
  sheets: with `guia=`, `repte=` or `prova=` in the address it puts the class `arrenca-guia` on `<html>`;
  `css/shared.css` hides the body under it (page background colour already set); `js/arrencada.js` (imported by `js/game-core.js`)
  removes it with `setTimeout(0)`, i.e. right after the page module chose its screen. A 4 s safety timer in the script shows the
  page anyway if that module never loads. Without those parameters nothing changes.
- **Deviations from the plan text:** (1) an **external** script, not an inline one: `tests/check-repo.js` forbids inline JS other
  than `window.APP_CONFIG` and classic `js/…` scripts, so `js/arrenca-guia.js` is the single documented exception
  (`CLASSICS_PERMESOS`, `CONTRIBUTING.md`); (2) the skeleton of item 3 is not needed: the page background is set while hidden.
- **Measured after:** 11 of 11 addresses with exactly one visible state, the final one, at CPU ×4; `tests/arrencada-guia.test.js`
  (static, in `run-all.js`) and `tests/navegador/flaix-guia.js` (38 checks: the 11 addresses, the control without parameters, the
  safety timer). `check-repo`, `esm`, `modules`, `guia`, `contracte-guia`, `intents-guia` and the Maryam browser walks pass.
- **Not done / for later:** the `repas` pages that Maryam opens (`preguntes.html`, `full.html`; other repository) were not
  audited; D2 already says global, so the same two files and one `<script>` line apply. In the first painted frames the iframe is
  still white (`.capa-marc`, `css/guia.css`) before the page's grey background: it is not a screen, it was left alone.

### S6 — Do not repeat the green result after a correct answer (change 5 *4*) · operacions — DONE

In `buildStepsRepte2` (and every `onCorrect` of repte 1-3 with an inline input) remove the answer input(s) before
appending the green result, as `escriuResultat` does; the green result replaces the input. Unit test in
`tests/potencies-pissarra.test.js` or a new `tests/potencies-passos.test.js` (jsdom harness `tests/harness.js`):
after a correct answer, the expression box contains the result text **once** and no `input`. Same ZIP as S7.
**Decision:** none beyond D2's scope (global vs gated).

### S7 — Stretchy parentheses (change 5 *3*) · operacions — DONE (D3 = A)

Built: `parenHtml(inner)` in `js/potencies/reptes-nous.js` (`.expr-par` + `.expr-par-l`/`.expr-par-r`, CSS in `potencies.html`; the following `.expr-sup` is aligned to the top). Measured in Chromium at 1366 and 390 px: bracket height = fraction height (107/107, 89/89). S6: `showResult` removes the nodes that `appendToExpr` added (`step.nodesExpr`). Test: `tests/potencies-passos.test.js`.

Replace the text parentheses around fractions by parentheses that scale to the content, like LaTeX `\left( \right)`.
- Preferred: a wrapper `.expr-par` (`display:inline-flex; align-items:stretch`) with a left and a right bracket drawn
  in CSS (elliptical `border-left/right` with `border-radius: 50% / 100%`-style, or an SVG with
  `preserveAspectRatio="none"` and `vector-effect: non-scaling-stroke`), same colour as the text (green in the
  solution), exponent aligned to the top of the right bracket. Apply it to every `(${fracHtml(...)})` of
  `reptes-nous.js` (zero, fracneg, their `solucioHtml`/`resultat`) via one helper `parenHtml(inner)`.
- Alternative: KaTeX (`vendor/katex-0.16.11`, already used by other activities) with `\left(\dfrac{a}{b}\right)^{n}` —
  but steps that put **inputs inside fractions** (`expr-frac-input`) cannot be KaTeX, so a mixed rendering would look
  inconsistent.
**Decision D3 (ask, with a render of both):** CSS/SVG brackets (recommended) vs KaTeX for display-only nodes.
**Acceptance:** screenshots at 1366×768 and 390 px of `(5/2)^−2 = (2/5)^2 = [ ]/[ ]`: bracket height = fraction height;
no layout shift of the inputs; `Quant val (2/5)⁰?` (plain text title) unchanged.

### S8 — Hint on the first error, the solution only on the last (change 5 *1*, *2*) · operacions

**DONE (2026-12-21, version 133).** D4 = permanent rule for every operacions activity. Hints: `PISTES` in operacions `reptes-nous.js`, David's texts. Pending: browser acceptance, reports of points (4).

Behaviour (decided by David in these screenshots): with two attempts, the **first** wrong answer shows a hint that
does **not** contain the result; the **last** wrong answer (attempts exhausted) shows the full explanation with the
solution (as `showCorrectAnswer` already reveals it). Implementation sketch: each wrong option gets a fifth field `pista`
(first-attempt hint); `pasTria` stores `errors: [value, code, message, hint]`; the checker returns the hint while
`state.attemptsLeft > 1` and the full message when it is the last attempt (`potencies.js` where
`comprova()` results are turned into feedback in `#step-feedback`). Free-input steps (`error({m, e})`) get the same
treatment. **`MODE_GUIA` only** — operacions `js/guia.js` header: the new error messages are shown only in this mode
(David's decision); keep that.
Process: (1) list every message code with its current text and the proposed hint in a **sentence-by-sentence review
artifact**; draft hints must name the *idea*, never the result. Examples of intent only: for `ZERO_BASE`, «Què li passa a
la base quan l'exponent és 0?»; for `NEG_PRODUCTE`, «L'exponent negatiu no es multiplica per la base.» (2) after David's
edits apply them verbatim. (3) Add an automatic check: for every generator instance and every wrong option, the
first-attempt hint must not contain the correct answer's text (normalise `1/2³`, `1/8`, `⁻`, spaces, HTML); wire it
into operacions' tests. (4) Audit the other generators of Potències (repte 1-3 checks) and, as a report to David, the
other operacions activities that return (do not change them without his OK).
**Decision D4 (ask):** is «hint first, solution on the last attempt» a **permanent rule for every operacions activity**
(then write it into both `CLAUDE.md`s as he did for «SEMPRE dos intents») or only for Potències now?
**Acceptance:** screenshots 1 and 2 reproduced: after the first wrong choice no text contains `1/2³` resp. `= 1`; after
the second wrong choice the full explanation appears.

### S9 — Board example = the set's first exercise (change 5 *8*, *9+10*) · operacions

**DONE (2026-12-21, `operacions` only; guia stays at 133).** D5 = (a). Built: `ResolucioPT.exercici(nivell, { maryam: '1' })` (`js/potencies/resolucio.js`) asks generators 3/4/5 for `opIdx` 0: level 5 `to_sci` with a positive exponent, level 6 a⁻ⁿ, level 7 a product; `resolucio.js` sets `maryam=1` only with `?guia=` for activities with `maryamSempre` (Potències, `js/resolucio/activitats.js`). Without `?guia=` the kinds stay random. Test PT3 in `tests/coherencia-maryam.test.js` (300 openings per level). Checked in Chromium (40 openings per level, no JS errors). Limits: «Un altre exercici» is hidden with `?guia=`, so the set-order half of D5 has no effect; levels 1-4 and the audit of other topics were not changed; level 4 includes −(−t)ⁿ, which no set asks (left as is). Pending: David tries the board.

Make what the board shows match what the student is asked next, in the same order and with the same words
(CLAUDE.md «Coherence with the siblings»; `docs/temes/README.md` checklist).
- Level 5 (scientific notation): the board's first example must be the kind of the set's exercise 1 (`to_sci`,
  positive exponent, e.g. `880 = 8,8·10²`), and «Un altre exercici» should walk the set's order (`from_sci` positive;
  `to_sci` with a negative exponent; …) instead of a random kind. Never show first a kind the next exercise does not ask.
- Audit levels 1-7 of `resolucio.js exercici(nv)` against the order of the matching set (`?repte=1-5`, `generaRepte4`
  cycle `CICLE_4`, `generaRepte5`); fix each mismatch the same way. Behind `?guia=` (the boards without `guia=` keep their
  random examples).
- Automate: operacions `tests/coherencia-maryam.test.js` (or the guia `tests/coherencia.mjs`): for every level, the
  board's first example kind equals the first set exercise's kind.
**Decision D5 (ask):** (a) deterministic first example + «Un altre exercici» in the set's order (recommended);
(b) the board shows all kinds automatically in sequence; (c) split the level into two boards.
Wording of any new board sentence → sentence review.
**Acceptance:** 200 random openings of level 5 with `?guia=`: the first example is always `to_sci` with exponent > 0.

### S10 — Change 3: stop the test → activity repetition · guia (engine)

First answer David's question (§1 Change 3) in 5 lines, then ask **D6**. Options to propose (recommended first):

- **(a) Repeat only when it helps (recommended).** Keep `repeteixDarrer`, but start chapter 1 at **p + 1** when the
  test shows the student is solid at p: every question of level p well done at the **first attempt**, no spare used
  (data is in the test's `preguntes[]`: `intents`, `bona`, `nivell`); repeat p only when level p was passed at the second
  attempt or with the spare. Pure function in `js/engine/temporada.js repetit`; tests in `tests/temporada.mjs`,
  `tests/temes-temporada.mjs`.
- **(b) Credit the test.** The questions already done well at level p count as the first questions of set 1 (set
  of `5 − k` questions, `totaloperations` computed by guia). Needs an operacions parameter and the contract
  (`node scripts/contracte.mjs`, `tests/contracte-guia.json` into both siblings' ZIPs) — heavier.
- **(c) Keep as is** and document the rationale for David.
It is a **behaviour change of the engine**: `npm run golden` will differ; rewrite the fixture only for the intended
change (`node tests/golden.mjs --escriu`), run `tools/aran` (the five Aran, 40 seeds; `docs/arxiu/HANDOUT-estat-v143.md`, version 98, gives the
baseline: weak-ending sessions 44 %, no-success sessions 24 %) and report the before/after table to David, with the
weak-student path (Aran-4, Aran-5) first: option (a) must not worsen it. Update `docs/temes/TOPIC-*.md` and the A1
record in `docs/REVISIO-PROPOSTES.md`.
Also ask whether the «how many minutes?» question may move **before** the test, as David's 1-2-3 list suggests (read
`content/dialogs/primer-dia.json` for why it is after; do not change without his OK).

### S11 — The effort/constancy column (change 1) · guia (new feature; biggest, last)

Spec from David: at the far right, a strip of **10 px** that fills **bottom to top** with the student's **accumulated
effort over the sessions, above all constancy** (not successes or progress); it is **filled with a motif tied to the
avatar** the student chose.

Design rules (derive, then confirm with David):
- Pure function `esforc(model, cal) → { fraccio: 0..1, ... }` in `js/engine/` (next to `exits.js`, reusing
  `temps.js`/`dies.js`; no DOM, no clock; tested with node in `tests/`). Monotonic: it never decreases, also after
  loading a continuation code; deterministic from the model. **No correctness input.**
- View: a fixed element at `right: 0; top: 0; bottom: 0; width: 10px` on `index.html` only (not in the layer, not in
  `analitzador.html`/`simulador.html`), above the page background and below the layer's z-index; the fill height via a
  CSS custom property set with `style.setProperty` (CSSOM is allowed by the CSP in `_headers`; **do not** add inline
  `style=""` attributes; run `tests/ui.js`, which reports hashes). Animate the fill only when it changes and only
  under `prefers-reduced-motion: no-preference`.
- Six motifs, one per `ESTETIQUES` id, drawn in CSS only (the CSP allows no external image; precedent: the `[data-avatar]`
  rules in `css/guia.css`), tinted with `var(--v)`: proposal for David's visual review —
  `escenari`: stage-light/equalizer bars rising; `cinema`: film strip with perforations; `magia`: stacked sparkles `✦`;
  `esports`: a running-track / ball marks; `manga`: speed lines; `videojocs`: pixel blocks like a power meter. Build it
  once per look as `repeating-linear-gradient` layers masked to the filled height; verify legibility at 10 px, in light
  and dark mode (`css/guia.css` colour tokens), and WCAG for the non-text indicator.
- Accessibility: decorative visually, but expose a text alternative (`role="img"` + `aria-label`, or hidden text) such as
  «Esforç acumulat»; any new student-facing text → sentence review. It must never read as a score or a ranking.
- First sessions must move it visibly (a floor, e.g. at least one motif cell after session 1), otherwise the pilot's 6
  sessions look empty.
**Decisions (ask in one dialog):**
- **D7 — what is accumulated:** (a) active minutes, capped per day (e.g. 30), so many regular days beat one long day,
  constancy rewarded through the cap (recommended); (b) one unit per day worked (pure constancy); (c) (a) plus a bonus per
  consecutive fulfilled week (`forca`).
- **D8 — what 100 % is, and what happens when full:** (a) a goal per school year derived from `SESSIONS_SETMANA`,
  the school weeks of `content/calendari.json` and ~15 active minutes a day, reset each September (recommended);
  (b) per season/topic; (c) never resets, each full column is a «lap» with the next motif density.
- **D9 — motifs:** approve the six proposals above, or change some (show a render of the six at 10 px × 600 px).
- **D10 — where the numbers live:** only in `exits.js`-like pure code (recommended), also shown as a figure in «La meva
  evolució» (`js/ui/screen.js evolucio`)? (that screen already lists «Esforç»: keep them consistent, one source).
Update ARCHITECTURE §12 («The student's world»), `exits.js` header, README, CHANGELOG; add tests (monotonic, same value
before/after a code round trip, floor, cap), a Playwright check of the strip at 3 viewports, and the six looks.

---

## 3. Checklist before delivering each ZIP

- [ ] David approved the decision blocks of this step (AskUserQuestion) and every new student text (review artifact).
- [ ] guia: `node scripts/bump.mjs`, `npm run test:full`, `npm run lint`, `npm run format`, browser walks
      (`tests/navegador/escenaris.py`, `capitols.py`, `menu.py`, …) with the server started in the same shell command.
- [ ] operacions: `node tests/run-all.js` + lint + prettier (its CLAUDE.md); then in guia
      `node scripts/operacions.mjs ../operacions` if a generator changed, and the contract if the clock/return/level test
      changed (`node scripts/contracte.mjs`).
- [ ] `npm run golden` unchanged (S1-S9) or deliberately rewritten (S10).
- [ ] Docs updated in the same ZIP (`README`, `ARCHITECTURE`, `CHANGELOG`, `docs/temes/TOPIC-POTENCIES.md`, this file's
      step marked done).
- [ ] ZIP paths start at the repository root; no `.github/` inside; say the order of the ZIPs (OPERACIONS first).
- [ ] Final message to David in Catalan, with copy-paste numbered steps for anything beyond uploading the ZIP (he asked
      not to be told how to upload a ZIP or write a commit message).
