# PLAN — `guia` (tutor «Maryam»): master plan of the pending work

Audience: a cold-start Claude. Talk to David in Catalan; every `.md` is English. This file is the **index and the
order**: it owns *what comes next and in which ZIP*. It owns no detail. Each stream keeps its own tracker, which owns
the *how* and the per-step status:

| Stream | File | Owns |
| ------ | ---- | ---- |
| M — MS-DOS look | `MS-DOS.md` | closing version 113 (unverified when released) |
| O — David's five observations | `OBSERVACIONS.md` | steps S1…S11 (guia + operacions) |
| R — code/doc optimization | `OPTIMIZATION.md` | tasks Q/A/L/D, progress log §1b |
| (backlog) | `TODO.md` §D, `HANDOUT.md` §1 | recu / cb / calc, review blocks, pilot |

Read order for a cold start: `HANDOUT.md` → `CLAUDE.md` → **this file** → the tracker of the step you are on.
The code is ground truth; where a document disagrees with it, fix the document. Plan revision: **P2 (2026-12-20)** (§0 handoff added; I1/P0.5 done).

## 0. Immediate work — cold-start handoff (2026-12-20; update or delete each item as it is done)

**State:** `main` = page version 113 (+ the docs ZIPs `GUIA-PLAN` and `GUIA-P0`, no bump). Full tier 31/31, lint 0 errors / 75
warnings, `tests/navegador/estil-dos.py` 29/29 (measured 2026-12-20). Nothing is half-built: no branch, no pending code.

**Setup (do it first, ~2 min).** `git clone https://github.com/step-quiz/guia` (the github.com *page* fetched by a web tool may be
a stale cache; read files from `raw.githubusercontent.com/step-quiz/guia/main/<file>`). `git fetch` and compare `js/versio.js`
with 113 before building any ZIP (David edits in parallel). Tests: `CAPITOLS_RAPID=1 npm run test:full` (~2 min, in the
foreground), `npx --yes eslint@9 . --quiet`. Browser scenarios: `python3 tests/navegador/servidor.py . 8765 &` and
`sleep 1` and the script **in the same shell command**; Chromium works in the sandbox (`estil-dos.py` runs); other scenarios may
stop at `[data-acc=anat]` (known, David runs them). Sandbox traps: a command over 300 s is killed with no output; background
processes die when the command returns; **never `pkill -f servidor.py`** (it matches and kills your own shell).

**Order (David's decision):** 1) ~~P0.5~~ (done) · 2) P1 (S3, then S4) · then P2…P6 of §3. One ZIP per step, shown to David first.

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

### I2 — P0.1 (David, by hand; ask him if not confirmed)
guia.step-quiz.net shows «Versió 113»; ☰ → Estil → «MS-DOS 1988» persists after reload; the last `unzip-upload.yml` run kept
the commit. If a ZIP was rejected, read the log of the step «Executa les proves» before anything else.

### I3 — P1/S3: «Copia el codi» on every end screen (guia only; behaviour change; V; golden unchanged)
Spec: `OBSERVACIONS.md` §2 S3 and §1 Change 4 (it **reverses review decision C7**; say so in CHANGELOG, ARCHITECTURE §12 and
the comment above `codi()`). Files: `js/ui/screen.js` `case "final"` (`codi(true)` today rendered only when `v.recorda`),
`js/app.js` (`ompleCodi` early return, ~L399), `css/guia.css` (flex row with `.fi-ep`, `flex-wrap`, card `max-width: 390px`),
`js/ui/dos.js` (the DOS view must keep action parity: `tests/dos.js` checks it), `js/simulacio/aran.js:403` presses `{ acc: "copia" }`
(keep it working). One `#copia` only; when `v.recorda` keep the note `T.recordaCodi` but no second button; keep `T.copia`/`T.copiat`,
`guia:copiat`, the textarea fallback, the hover rule (thick black border + light-grey background). **Ask first (dialog):** D1 —
keep the label «Copia el codi» (recommended) or reword (then sentence review before writing). Prove: `node scripts/bump.mjs`,
`npm run test:full`, `npm run lint`, `npm run golden` unchanged, `tests/ui.js` (new inline-script hashes go in `_headers`),
a check that `descodificaRic` accepts the copied `TM2.` code (`tests/io.js` round trip), browser walk at 360 px. Docs:
README/ARCHITECTURE §12, CHANGELOG `## Version 114`, `OBSERVACIONS.md` status table (S3 done), `PLAN.md` §4, `HANDOUT.md` §0.
Update the DOS renderer too if the end view changes.

### I4 — P1/S4: end-screen layout in the viewport (after S3 is on `main`)
Spec: `OBSERVACIONS.md` §2 S4. Goal: at first render every answer, including the dashed button (`T.repteDemana`), is fully
inside the viewport at 1366×768, 1280×720, 390×844 and 360 px, and nothing interactive is under `.llicencia`
(`position: fixed; bottom: 6px`; `--llic-reserva` 52 px, `css/guia.css` ~L28, 373, 550, 564–565). Tools in order: freed height
(S1+S3); `--llic-reserva` as bottom padding of `main` at all widths; scroll the stack into view after rendering `final`
(instant under `prefers-reduced-motion`); only then tighten margins. Touch targets stay ≥ 44 px. New browser check in
`tests/navegador/` (bounding boxes of `.opcions button` and the dashed button inside `innerHeight`, not intersecting
`.llicencia`), also in DOS mode.

### After I4
Continue with P2 (`OPTIMIZATION.md` §1b; A2 family 3 first). Each step: its tracker row, `PLAN.md` §4 and a CHANGELOG entry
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
4. **Golden is the contract of stream R**: `npm run golden` must say «Golden correcte» after every engine/dialog ZIP.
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
| S5 | flash when an activity opens (measure with CPU throttling ×4 first, then the head-snippet fix, audit every `returns: true` page) | **D2** global vs behind `?guia=` | — |
| S6+S7 | no repeated green result (S6) + stretchy parentheses (S7), **same ZIP** | D2 (S6, S7), **D3** CSS/SVG brackets vs KaTeX *with a render of both* | S5 *soft* (same repo, same D2) |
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
| P0.1 | pending (David) | 113 | verify deployment |
| P0.2, P0.3, P0.4 | done | 113 | full tier 31/31, lint 0 errors; `estil-dos.py` 29/29; docs fixed |
| P0.5 | done | 113 | 12 points, all «keep»; docs only (`MS-DOS.md` §2.6, `docs/estil-dos.md`) |
| S1, S2 | done | 109, 110 | `OBSERVACIONS.md` |
| S3, S4 | pending | | P1 |
| A2 families 1, 2 | done | 111, 112 | |
| A2-3, A2-4, F1, L2 (13 left), L3+L5 | pending | | P2 |
| S5 … S9 | pending | | P3 |
| S10 | pending | | P4 |
| S11 | pending | | P5 |
| L4, D2, D1 | pending | | P6 |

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
