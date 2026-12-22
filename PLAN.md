# PLAN — `guia` (tutor «Maryam»): master plan of the pending work

Audience: a cold-start Claude. Talk to David in Catalan; every `.md` is English. This file is the **index and the
order**: it owns *what comes next and in which ZIP*. It owns no detail. Each stream keeps its own tracker, which owns
the *how* and the per-step status:

| Stream | File | Owns |
| ------ | ---- | ---- |
| M — MS-DOS look | `MS-DOS.md` | closing version 113 (unverified when released) |
| O — David's five observations | `OBSERVACIONS.md` | steps S1…S11 (guia + operacions) |
| R — code/doc optimization | `OPTIMIZATION.md` | tasks Q/A/L/D, progress log §1b |
| B — stable beta | this file §7 | review «Auditoria v101–v136» (points B, T, V, R, C, E, U), Beta 1 |
| (backlog) | `TODO.md` §D, `HANDOUT.md` §1 | recu / cb / calc, review blocks, pilot |

Read order for a cold start: `HANDOUT.md` → `CLAUDE.md` → **this file** → the tracker of the step you are on.
The code is ground truth; where a document disagrees with it, fix the document. Plan revision: **P15 (2026-12-21)** (review «Auditoria v101–v136»: the road to a stable beta, §7; ZIP 1 done).

## 0. Immediate work

**2026-12-21, v139: ZIP 3 done** (§7: U1, U2). Next: §7 step 4 (T5, David on the GitHub web), step 5 (checks), step 6 (texts).

**2026-12-21, v138: ZIP 2b done** (§7: comments only).

**2026-12-21, v137: review «Auditoria v101–v136», ZIP 2 done** (§7 step 2).

**2026-12-21, review «Auditoria v101–v136», ZIP 1 done** (no bump: tests, tooling, docs; T1–T4, T6, R1–R3, C1, C2 of §7). Next: ZIP 2 (version 137) of §7.

**2026-12-21, D1 done** (`ARCHITECTURE.md` split: core + `docs/architecture/`, docs only, no bump). Next: ask G1-a (wire `golden` into the gate?) and check the definition of done of `OPTIMIZATION.md` §9; then the pending browser checks (S8–S11). Before: **v136, L4 and D2 done** (proposed to David, not done: a test of the §2 import table).

**2026-12-21, v135: S11 done** (effort strip). Pending: David checks it in a browser (six avatars, light/dark, phone), confirms the goal of 90 min and the label «Esforç acumulat»; `tools/aran` table of S10. Next: P6.

**2026-12-21, v134: S10 done** (D6 = (a); clean test with nothing above = one set; minutes stay after the test). Pending: `tools/aran` before/after table (weak path Aran-4/5 first; compare `main` before v134 with v134), David to try it in a browser, and the S9 board / S8 point 4. Next: S11 (needs D7–D10).

**2026-12-21, v133: S8 done** (not yet checked in a browser; reports of S8 point 4 pending). **S9 done in `operacions` only** (`OPERACIONS-S9-exemple-primer.zip`; D5 = (a); guia stays at 133, no vendor refresh: Potències' board and controller are not vendored: only `math-engine.js` and `reptes-nous.js` are, and they did not change). Also done in `operacions`: Potències repte 3 now costs an attempt on «Mantissa/Exponent incorrecte» (`OPERACIONS-repte3-intents.zip`, upload it after S9). Next: S10 (needs D6); David still has to try the S9 board and S8's point 4 in a browser. Open audit items of the hint-first rule (`percentatges`, `sistemes-equacions`, others unverified) are in `operacions` `PENDING.md` §2c.

## 0-prev. Immediate work — cold-start handoff (2026-12-20; update or delete each item as it is done)

**State:** `main` = page version 132 after this ZIP (S6+S7 vendored; before: 131 (L3+L5: `arrenca` of `js/app.js` split, glossary; on top of 130, L2 closed: `dibuixa` of `js/ui/dos.js`, on top of 129 `pinta`, 128 `vistaHTML` of `js/ui/screen.js`, on top of 127 `fesla`, 126 `diu`, 125 `retorn`, 124 `efectesDe`, 123 `falla`, 122 the rest of `informe.js`, 121 `informe`, 120 the `enunciats.js` arrow and 119 `vista`). S5 is shipped in the `operacions` repository (2026-12-21, `OPERACIONS-S5-flaix.zip`: guia stays at 131). Nothing is half-built: no branch, no pending code.

**Setup (do it first, ~2 min).** `git clone https://github.com/step-quiz/guia` (the github.com *page* fetched by a web tool may be
a stale cache; read files from `raw.githubusercontent.com/step-quiz/guia/main/<file>`). `git fetch` and compare `js/versio.js`
with the version of the line above before building any ZIP (David edits in parallel). Tests: `CAPITOLS_RAPID=1 npm run test:full` (~2 min, in the
foreground), `npx --yes eslint@9 . --quiet`. Browser scenarios: `python3 tests/navegador/servidor.py . 8765 &` and
`sleep 1` and the script **in the same shell command**; Chromium works in the sandbox (`estil-dos.py` runs); other scenarios may
stop at `[data-acc=anat]` (known, David runs them). Sandbox traps: a command over 300 s is killed with no output; background
processes die when the command returns; **never `pkill -f servidor.py`** (it matches and kills your own shell).

**Order (David's decision):** 1) ~~P0.5~~ (done) · 2) ~~P1~~ (S3 v114, S4 v115, done) · then P2…P6 of §3 (A2-3, A2-4, F1 done in v116–v118; L2 in progress, `vista` done in v119, the `enunciats.js` arrow in v120, `informe` in v121, the rest of `informe.js` in v122, `falla` in v123, `efectesDe` in v124, `retorn` in v125, `diu` in v126, `fesla` in v127, `vistaHTML` in v128, `pinta` in v129, `dibuixa` in v130: L2 done; L3+L5 in v131; S5 in `operacions` on 2026-12-21 (D2 = global, all ten pages); S6+S7 in `operacions` + v132 on 2026-12-21, D3 = A; next: P3 continues with S8, which needs D4 and a review artifact). One ZIP per step, shown to David first.

### I1 — P0.5: DONE (2026-12-20) — David answered all 12 points «keep as it is»; no code change (`MS-DOS.md` §2.6). Text below kept as history.
Create ONE review artifact (user preferences: ≥ 5 points → artifact with ids, decision buttons, comment field, autosave,
«N answered» counter, «No answer» filter; if autosave is impossible, say so before he answers; chat gets 2–3 sentences and
the link; he later says «Revisa artifact»: read his answers, answer each point, apply what he approved). Points, from
`MS-DOS.md` §2.6: **M1** DOS footer shortened (`Versió N · © 2026 David Arso Civil · INS Miquel Tarradell · CC BY-NC-SA 4.0`) vs
the modern one (also «Departament de Matemàtiques», «Contingut/Codi: MIT»); **M2** the hand-drawn 力 avatar (16×16 over two PUA
cells): refine or keep; **M3** `\br` → space (was ` ; `, which gave «= ; 0,20»): confirm; **M4** sentence-by-sentence review of
the new texts in `js/voice/templates.ca.js`: `estilNom`, `estil_modern`, `estil_dos`, `premiMaryamDos`, `premiKanjiTextDos`
(avoids 努, not in the font), `dosObrint`, `dosAjuda`, `dosTu` (one point each; show current text, ask «keep / change»); **M5** the
力 dialog's full-screen black backdrop (menu bar hidden while open): accept or change. Applying answers = a ZIP with a
bump (served files) + CHANGELOG `## Version N` + `docs/estil-dos.md` decision record + `MS-DOS.md`.

### I2 — P0.1: DONE (David confirmed 2026-12-20): version 113 deployed, «MS-DOS 1988» persists, the upload workflow kept the commit.

### I3 — P1/S3: DONE in version 114 (2026-12-20)
«Copia el codi» on every end screen, one `#copia` in the row of the completion card (`.fi-fila`); D1: label kept. Details: `CHANGELOG.md`
Version 114, `OBSERVACIONS.md` S3, `ARCHITECTURE.md` §12. Note for S4: the card now shares the row with the button (260–390 px).

### I4 — P1/S4: DONE in version 115 (2026-12-20)
End-screen stack inside the viewport; `tests/navegador/final-viewport.py`; details in `CHANGELOG.md` Version 115.

### After I4
Continue with P3 (§3: S5 first; it needs David's decision D2 and touches the operacions repo). Each step: its tracker row, `PLAN.md` §4 and a CHANGELOG entry
(`## Version N` if a served file changed, else `## Sense versió (date)`) go in the same ZIP; delivery message to David in Catalan
with numbered copy-paste steps (`git pull` → upload ZIP to `_uploads/` → `git pull`).

---

## 1. Rules that bind every step (from CLAUDE.md / the trackers; restated only where the plan depends on them)

1. **One step = one ZIP**, shown to David before the next one. ZIP root = repo root, no wrapping folder, no `.github/`.
   Order when two repos change: **operacions first, then guia**.
2. **Propose before implementing; wait for David's OK** wherever a step lists a *Decision* (§3). Questions go through the
   multiple-choice dialog (AskUserQuestion), grouped (≤ 4), recommended option first with «(Recomanat)». **5 or more points
   to decide at once → a review artifact**, not chat. Student-visible text → sentence-by-sentence review artifact first.
3. **Behaviour-preserving refactors (stream R) and behaviour changes (streams M, O) never share a ZIP.** A bug found
   inside a refactor is reported, not fixed there.
4. **Golden is the contract of stream R**: `npm run golden` must say «Golden correcte» after every engine/dialog ZIP, and `node tests/aran-fixat.mjs` («Simulació fixada correcta») after every ZIP that touches `js/simulacio/`, and `node tests/pantalles-fixat.mjs` («Pantalles fixades correctes») after every ZIP that touches `js/ui/screen.js`, `js/ui/postit.js` or the templates, and `python3 tests/navegador/pinta-fixat.py` («Pinta fixada correcta», server started in the same shell command) after every ZIP that touches `pinta` of `js/app.js` or what it calls (by hand, like the golden), and `node tests/dos-fixat.mjs` («DOS fixat correcte») after every ZIP that touches `js/ui/dos.js` or the templates.
   Only S10 may rewrite the fixture (`node tests/golden.mjs --escriu`), and only deliberately.
5. Gate before delivering: `node scripts/bump.mjs` if a served `.js`/`.css` changed (`--empremtes` if files changed after
   the bump), `npm run test:full`, `npm run lint` (0 errors), `npm run format` only on code you add (§6 F1 of
   `OPTIMIZATION.md`), browser walks in `tests/navegador/` (they stop at `[data-acc=anat]` in Claude's sandbox even on an
   untouched tree: David runs them; say so in the delivery message).
6. Commit messages never contain `[skip ci]`, `[ci skip]` or `[cf-pages-skip]`.
7. **Parallel work:** David edits the repo while Claude builds (versions 109–113 interleaved three streams). Before
   building any ZIP: `git fetch` + compare `js/versio.js` (`VERSIO`) with the plan's last-known version; a ZIP overwrites
   every file it contains (the bump alone touches ~32). A ZIP that would take a version already on `main` is rebuilt
   cumulatively (as `GUIA-A2-jasap-v112.zip` did) and says so.

## 2. Bookkeeping every ZIP must do (the «done» definition)

A step is not finished until, **in the same ZIP**:

- its own tracker is updated (`OBSERVACIONS.md` status table, `OPTIMIZATION.md` §1b row + revision log + header
  revision, `MS-DOS.md` task list) **and the status table of §4 below**;
- `CHANGELOG.md` has an entry, newest first, same style as the existing ones:
  - a ZIP that changes a served file: `## Version N (YYYY-MM-DD) — title`;
  - **a ZIP that changes no served file (tests, docs, tooling): `## Sense versió (YYYY-MM-DD) — title`**, no bump.
    (David's decision, 2026-12-20: it overrides the older «no CHANGELOG entry for tests/docs-only ZIPs» sentences in
    `OPTIMIZATION.md` §1b and its history rows.);
- `HANDOUT.md` §0 gets its one line when the page version moved (it had stopped at version 110 while the code was 113);
- README/ARCHITECTURE/`docs/temes/TOPIC-*.md` follow any behaviour or structure change (CLAUDE.md «Documentació»).

## 3. Phases (order decided by David, 2026-12-20) 

Dependencies are hard unless marked *soft*. «G» = golden must stay identical; «V» = page version bump.

### P0 — Close version 113 (stream M) · no new behaviour

| ID | Step | Who | Notes |
| -- | ---- | --- | ----- |
| P0.1 | Verify deployment: `unzip-upload.yml` kept the commit; guia.step-quiz.net shows version 113; *Estil → MS-DOS 1988* persists after reload | David | `MS-DOS.md` §2.1. Read the log of «Executa les proves» if the ZIP was rejected |
| P0.2 | `npm run test:full` + `npm run lint` on the real tree | Claude (David if the sandbox cuts it) | last green (31/31) was **before** the `obrintHTML`/`\br`/lint edits; baseline lint 0 errors, ~75 warnings |
| P0.3 | `tests/navegador/estil-dos.py` (scenario in `MS-DOS.md` §2.3) | Claude writes, David runs | tests only: no V |
| P0.4 | **Fix the docs that disagree:** CHANGELOG v113 says `tests/dos.js` is «no fet» and that docs are missing, `MS-DOS.md` §1 says the test exists; add the pending items of `MS-DOS.md` §2.4; HANDOUT §0 to v113; ARCHITECTURE/README for the style | Claude | docs only → entry «Sense versió» (or a v114 if a served file changes) |
| P0.5 | David's decisions of `MS-DOS.md` §2.6 (full footer strings, 力 glyph, `\br` → space, sentence review of the `estil*`/`dos*` texts, black backdrop of the dialog) | David | one review artifact (≥ 5 points). Not blocking P1 |

Exit: `main` = version 113 verified, full tier green, docs agree. The device-only checks (`MS-DOS.md` §2.5: screen
reader, real phone, return from the layer, keyboard-only, reduced motion, progress bar line) go to the backlog (§5).

### P1 — The end screen (stream O, guia only) · V, G unchanged

| ID | Step | Decision first | Depends |
| -- | ---- | -------------- | ------- |
| S3 | «Copia el codi» on every end screen, in the row of the completion card (`OBSERVACIONS.md` §2 S3); reverses review C7 | **D1** label: keep «Copia el codi» (recommended) or reword (then sentence review) | — |
| S4 | End-screen layout: every answer inside the viewport at 1366×768, 1280×720, 390×844; nothing under `.llicencia` | none | S3 (it changes the height of the stack) |

### P2 — Engine/code refactor completion (stream R) · G identical at each ZIP

Order inside the phase is `OPTIMIZATION.md` §4. One ZIP per item.

| ID | Step | Decision first | Depends |
| -- | ---- | -------------- | ------- |
| A2-3 | family 3: `segueix`/`segueixOpcio`/`segueixSino` → rule `segueix` (`args: { passos, opcio }`, exit `sino`); delete `mecanismeSegueix` and the 3 keys | none (A2-a/b answered) | A2 families 1–2 (done, v111–v112) |
| A2-4 | family 4: `pla` → rule `pla` (`args: { pas }`, exits `buit`, `tandes`); read `n.pas` in `js/vistes.js:93` and `tests/dialogs.js` first; then retire `esMecanisme` and the 20-step guard | **A2-c** (`araNo`, `sensAraNo`, `saltaSiUna`): ask David unless obvious | A2-3 |
| F1 | formatting-only ZIP (14 files of `js/` + `scripts/`, `tools/` not Prettier-clean); one bump, G identical | **F1** (recommended: own ZIP before L2) | A2-4 *soft* (avoids rebase noise) |
| L2 | the 13 functions still over `complexity` 30 (list in `OPTIMIZATION.md` §1b row L2), one or a few per ZIP | none | F1 |
| L3+L5 | `arrenca()` → `pintaMarca`, `connectaEsdeveniments`, `carregaContingut`, `carregaMemoria`; one-letter-globals glossary | none | L2 |

Exit: every §1b row except L4, D2, D1 is `DONE`; `npm run lint` has **0 `complexity` warnings in `js/`**.

### P3 — operacions content and coherence (stream O) · operacions ZIP first, then guia

| ID | Step | Decision first | Depends |
| -- | ---- | -------------- | ------- |
| S5 | flash when an activity opens (measure with CPU throttling ×4 first, then the head-snippet fix, audit every `returns: true` page) — **done 2026-12-21** in `operacions` (the `repas` pages are not audited) | **D2** answered: global | — |
| S6+S7 | no repeated green result (S6) + stretchy parentheses (S7), **same ZIP** | D2 (S6, S7), **D3** CSS/SVG brackets vs KaTeX *with a render of both* | done 2026-12-21 (operacions + guia v132) |
| S8 | first error → hint without the result; last error → full explanation | **D4** permanent rule for every operacions activity?; **review artifact** with every message code, its current text and the proposed hint (≥ 5 points) | D2 |
| S9 | board example = first exercise of the set (level 5 first, then audit levels 1–7) | **D5** (a) deterministic first example + set order (recommended) · (b) · (c); sentence review of any new board sentence | — |

After each operacions generator change: `node scripts/operacions.mjs ../operacions` in guia (never edit `vendor/operacions/`)
and a guia ZIP. G unchanged throughout S5–S9.

### P4 — S10: stop the test → activity repetition (stream O, engine behaviour change)

| ID | Step | Decision first | Depends |
| -- | ---- | -------------- | ------- |
| S10 | answer David's question about «test, then ten almost identical questions» in 5 lines, then implement the chosen option (a: repeat only when it helps — recommended; b: credit the test; c: keep and document) | **D6**; also whether «how many minutes?» may move before the test | **all of P2** (S10 rewrites the golden fixture, which is the safety net P2 needs) |

Proof for S10: `npm run golden` differs on purpose → rewrite the fixture; run `tools/aran` (5 Aran × 40 seeds) and give
David the before/after table, weak-student path (Aran-4, Aran-5) first; baseline in `HANDOUT.md` §0 v98: weak-ending
sessions 44 %, no-success sessions 24 %. Update `docs/temes/TOPIC-*.md` and the A1 record in `docs/REVISIO-PROPOSTES.md`.
From here on the golden fixture is the one S10 wrote.

### P5 — S11: the effort/constancy column (stream O, new feature)

One dialog first (David's list): **D7** what accumulates (recommended: active minutes capped per day), **D8** what 100 %
is, **D9** the six motifs (render at 10 px × 600 px), **D10** where the numbers live. Then `esforc(model, cal)` pure in
`js/engine/` (monotonic, no correctness input), the strip on `index.html` only, tests + Playwright at 3 viewports ×
six looks. Touches `ARCHITECTURE.md` §12 and `exits.js`'s header. Depends on P4 (*soft*: both touch the engine; S11 only
adds a pure function).

### P6 — Comments and documentation (stream R) · last, when the code stops moving

| ID | Step | Notes |
| -- | ---- | ----- |
| L4 | one single pass over the chronicle comments in `js/` | after P5 (S5–S11 add code); keep «David's decision» markers and the pilot's commented-out code |
| D2 | redraw the §2 layer diagram of `ARCHITECTURE.md` from the real folders | |
| D1 | split `ARCHITECTURE.md` (core < 20 KB + annexes) | **D1-a** annex layout; **retarget the doc check of `tests/dialogs.js`** (it points at §3.5 «Node keys»); list dead files for David to delete by hand |

Then the plan's definition of done (`OPTIMIZATION.md` §9) and **G1-a** (wire `golden` into the gate?) is asked once.

## 4. Status (update in every ZIP; the trackers hold the detail)

| Step | State | Page version | Notes |
| ---- | ----- | ------------ | ----- |
| P0.1 | done (David) | 113 | deployment verified |
| P0.2, P0.3, P0.4 | done | 113 | full tier 31/31, lint 0 errors; `estil-dos.py` 29/29; docs fixed |
| P0.5 | done | 113 | 12 points, all «keep»; docs only (`MS-DOS.md` §2.6, `docs/estil-dos.md`) |
| S1, S2 | done | 109, 110 | `OBSERVACIONS.md` |
| S3 | done | 114 | `OBSERVACIONS.md` |
| S4 | done | 115 | `OBSERVACIONS.md`; P1 closed |
| A2 families 1, 2 | done | 111, 112 | |
| A2-3 | done | 116 | `OPTIMIZATION.md` A2 family 3 |
| A2-4 | done | 117 | A2 family 4; A2-c answered (David) |
| F1 | done | 118 | formatting only; Prettier clean over `js/`, `scripts/`, `tools/` |
| L2 | done | 130 | 15 of 15: `dibuixa` (v130, pinned first by `tests/dos-fixat.mjs`) was the last |
| L3+L5 | done | 131 | `arrenca` → 7 functions in the original order (the plan named 4), glossary in `js/app.js` and `ARCHITECTURE.md` §2.1; start trace identical to v130 |
| S5 | done (2026-12-21) | 131 (guia unchanged) | `operacions` only: `js/arrenca-guia.js`, `js/arrencada.js`, 10 pages; D2 = global; `repas` pages pending |
| S6, S7 | done (2026-12-21) | 132 | operacions + guia vendor refresh |
| S8 | done (2026-12-21) | 133 | D4 = permanent rule; browser acceptance pending |
| S9 | done (2026-12-21) | 133 (guia unchanged) | `operacions` only: with `?guia=` Potències boards 5, 6, 7 open on the kind of the set's first exercise (`maryamSempre`, `opcions.maryam`); D5 = (a); «Un altre exercici» is hidden with `?guia=`, so the set-order half of D5 has no effect; test PT3 in `tests/coherencia-maryam.test.js`; browser: 40 openings per level checked in Chromium |
| S10 | done (2026-12-21) | 134 | D6 = (a), `repetit` in `js/engine/passos.js`; Aran before/after table pending |
| S11 | done (2026-12-21) | 135 | D7–D10 answered; browser check pending |
| L4 | done (2026-12-21) | 136 | comments only, AST identical |
| D2 | done (2026-12-21) | 136 | docs only |
| D1 | done (2026-12-21) | (no bump) | docs + `tests/dialogs.js`; `ARCHITECTURE.md` core 12.9 KB + 11 annexes |

## 5. Backlog (not scheduled; do not start without David)

- `MS-DOS.md` §2.5: device-only checks (VoiceOver/NVDA, real phone with virtual keyboard, return from the activity layer,
  keyboard-only flow, `prefers-reduced-motion`, the day line with a progress bar).
- `TODO.md` §D: recu (David's review of the 108 new skill titles), then cb (return protocol, error codes, `ORIGENS`), then
  calc. cb and calc are sibling-repo work: ZIP order sibling first, guia after.
- `HANDOUT.md` §1: review blocks 3–5 of «L'Aran i la coherència tutorial», E9, the postponed points of the first review,
  texts never put to David (item 7), the January pilot (`docs/FASE2-GENER.md`), undoing the pilot simplifications
  (`PILOT_SIMPLE = false`, «Sèries», 6/9/12).

## 6. Decisions recorded (David, 2026-12-20)

- General order: P0 → P1 → P2 → P3 → P4/P5 → P6 (this file).
- The master plan lives here, `PLAN.md` at the repo root.
- `CHANGELOG.md`: an entry for every ZIP; ZIPs that change no served file use the heading `## Sense versió (date) — …`.

## 7. The road to a stable beta (review «Auditoria v101–v136», David, 2026-12-21)

Two independent audits of `8354378..0cc6a0d` (v101→v136) were compared and checked against the code; David answered the
26 points of the review artifact (claude.ai artifact 41d34db1-791c-41f2-838d-e18f7456daed; answers in its db `respostes/*`,
Claude's replies in `replica/*`): all **yes**. Findings in short: the refactors hold (golden with S10 off = v101 byte for
byte); the by-hand checks had drifted (three browser suites red, none in the gate); one real defect family: «of the season»
decided by date (`franja`, `fet`, `encaraNo`, `fetAbans`, `segurALaProva`, `errorOpcions`), while `codiric.js` and
`informe.js` already use the season number.

**Goal (David):** a stable beta before the January pilot = every check green (gate, nightly, `npm run a-ma`), no known
defect open, documents true, student texts reviewed by David, a version labelled «Beta 1»; after it, only fixes, each
with its test.

**Two lanes (David: no feature freeze).** The beta lane has priority. Rules: never two ZIPs at once (each built on the
`main` the previous one left; beta first); until ZIP 2 has landed, a feature touches neither `js/engine/` nor
`content/dialogs/` (data-only features, such as new topics or E9, may go on); every feature ZIP passes the gate (golden
included) and `npm run a-ma`; new student texts of features wait for the one sentence review before the beta.

**Comments (David, R4):** minimal comments; code that keeps growing must not be over-commented. ZIP 2 cleans the
comments of `js/` and `css/` with that measure (what a reader needs to use or change the code; no history, no restating).

| Step | ZIP | Points | Status |
| ---- | --- | ------ | ------ |
| 1 | ZIP 1, no bump | T1 `pinta-fixat` without `#franja`; T2 `escenaris.py` live output, S2 with motion, scenario 3 as today, minutes 7→6 (130/130); T3 `tests/navegador/comu.py`, `paraules.py` paused while `PILOT_SIMPLE`; T4 golden in the gate; T6 `npm run a-ma` + `tests/estat.js`; R1 fixtures without version + `tests/fixtures/registre.json`; R2 `scripts/operacions.mjs` refuses a dirty tree, ORIGEN `9cc23fd`; R3 stale docs; C1 CSP set equality; C2 strict `bump.mjs` | **done** |
| 2 | ZIP 2, version 137 | B1 strip by season number; B2 one helper `deLaTemporada` for every «of the season» (engine, `codiric`, `informe`); B3 `#prova` questions carry `intents`; V1 the S10 cases without a test; T2 scenario 3 again after B3; R4 comment cleanup (rule above); C3 dead code, `repetit` shadowing; E1 strip hidden in the DOS look; E2 keep 90 min, label to `templates.ca.js`; E4 a visible font credit line in the DOS footer; E3 `/prototip/*` CSP block so the mock works on the web | **done** (without R4, moved to 2b) |
| 2b | ZIP 2b, version 138 | R4: the comment cleanup of `js/` and `css/` alone (comments only: AST-identical, golden unchanged), so that it can be reviewed apart | **done** |
| 3 | ZIP 3, version 139 | U1 no typing dots: the next bubble appears empty at its final size, then fills (same timings; none under reduced motion); U2 one Apple-style switch «Estil MS-DOS 1988» (off = modern, default; track in the student's colour, `--v`; in the DOS look `[X] MS-DOS 1988`, and getting back to modern must be easy and obvious, David) | **done** |
| 4 | David, GitHub web | T5 nightly: `aran-fixat`, `pantalles-fixat`, `dos-fixat` + a Playwright job for the browser suites (YAML given by Claude) || **done** |
| 5 | ZIP 4, version 140 + David | V3 `tests/navegador/franja.py` (3 widths × 6 avatars × 3 states); V4 «Obrint» one at a time; V2 `tools/aran` fixed + the S10 table (no change on the weak path); real phone, screen reader, keyboard, web: David, artifact «Guia: comprovacions per a la beta» (`54c13faa-ba2c-4f5b-8be5-f922a7f21963`, 17 checks + D1 S10, D2 the strip's spoken %) | **done** (David's checks: CHANGELOG v141; phones are not a target) |
| 6 | ZIP 5, version 141 | every student text never reviewed: artifact «Guia: textos per revisar abans de la beta» (`be8d50e0-3a32-4002-98f0-7ffd550c0da0`), 6 of 41 changed; D2 spoken %, strip 17 px, the switch's knob | **done** |
| 6b | ZIPs 7–12 | David's audit decisions (CHANGELOG v142; details in `docs/AUDIT-v140.md`), one ZIP each: **7** P1 + E1 + C2 (**done**, version 143); **8** P3 (strip = days ≥ 10 min of the last 10 school days); **9** D2 + D1 (analyser); **10** C3 renames + C5 docs; **operacions** A3, A1, A2, C4 (texts to sentence review first, with I4); **E2** one file per topic before any new topic (David wants new topics before the pilot); **D3** design note + David's questions; **«No recordo res»** (David, 2026-12-22): in every level test opened by Maryam (operacions, Percentatges' «Aquest no el sé» renamed), a button that skips the question without using attempts and shows no solution; Maryam counts it as no information and asks the spare question of the same level (if that one is skipped too, or there is none, the level counts as not known); the return marks it (contract change, `tests/contracte-guia.json`: operacions and repas too) and the analyser shows how many each student skipped; texts to sentence review | open |
| 7 | after 6b | «Beta 1»: CHANGELOG, HANDOUT, a git tag | — |

