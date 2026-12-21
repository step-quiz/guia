# OPTIMIZATION — `guia` (tutor «Maryam»): code and documentation optimization plan

Cold-start briefing for a Claude with no memory of the review that produced it. Every item below was **proposed in a
review artifact and approved by David** (answers recorded in §1). Nothing here is speculative: each task says what to
change, where, in what order, and how to prove nothing else changed.

**Plan revision: R34 (2026-12-21).** This file is a living tracker: its revision number goes up every time a task is
marked done (§1b). The figures in §2 and §5 describe the repo **as it was at R0**; once a task is done, its section is
history and the code is ground truth.

All figures were measured on **2026-12-19, page version 101** (`js/versio.js`). Line numbers drift: re-`grep` before
editing, and re-measure before trusting a number.

---

## 0. Read this first

1. Read `CLAUDE.md` (rules; the common block at its top binds), then `HANDOUT.md` §4 (how to deliver) and §5
   (direction learned the hard way — do not undo), then the parts of `ARCHITECTURE.md` named by the task you are on.
   `ARCHITECTURE.md` is the 13 KB core since D1 (2026-12-21); the rest is in `docs/architecture/` (the table at the end of the core
   maps each § to its file): read only the annex you need.
2. Working agreement with David (user), from `CLAUDE.md` and his preferences:
   - Talk to him in **Catalan**. Code identifiers are Catalan, code comments English, every `.md` for Claude English.
   - **Propose before implementing; wait for his OK** when a task leaves a real design choice (§6 lists them).
   - Questions to him: always with the multiple-choice dialog (`AskUserQuestion`), grouped (up to 4 per dialog,
     2–4 short options each, recommended option first, marked «(Recomanat)»). Context in text only before the dialog.
   - **5 or more points to decide at once → a review artifact**, not a long chat message.
   - Git/GitHub operations are given as numbered copy-paste blocks with a line of explanation per step. He is a
     mathematician and C programmer (HTML/CSS/JS/Git level 6/10). He does **not** need upload mechanics explained
     (`HANDOUT.md` §4).
3. Delivery is **ZIP only** (§7). One ZIP per task step; root of the ZIP = root of the repo, no wrapping folder.
4. **Every time you finish an improvement, mark it as done in a new revision of this file** (§1b), in the *same ZIP*
   that delivers the improvement. No improvement is finished until the file says so.
5. These tasks are **behavior-preserving refactors** (plus tooling and docs). No student-visible behavior changes. If
   you find a bug on the way, report it to David; do not fix it inside a refactor ZIP.

---

## 1. Decisions already taken (David's answers)

| ID | Topic | Decision |
|----|-------|----------|
| A1 | Split `js/engine/temporada.js` (1267 lines, 79 `export` lines) | **Yes.** 5–6 modules in `js/engine/`; one module per ZIP; tests between steps. |
| A2 | Rules split between JSON dialogs and JS | **Yes — the expensive option:** move **all decision logic to JS**; JSON keeps only **text and connections**. |
| A3 | Dialog vocabulary grows by accretion | **Yes.** Test that fails on any undocumented node key; evaluate grouping the `segueix*` family into one object. |
| L1 | `conversation.ves()`: one loop, four mechanisms | **Yes.** One function per mechanism + a node-lookup helper. |
| L2 | 14 functions in `js/` over ESLint `complexity` 30 | **Yes — all 14**, not only the worst three. |
| L3 | `app.js` `arrenca()` does ~8 jobs | **Yes.** Split into `pintaMarca`, `connectaEsdeveniments`, `carregaContingut`, `carregaMemoria`; `arrenca` = index. |
| L4 | Chronicle comments in `js/` | **Yes — one single pass** (not gradual). Rule + reason stay; who/when goes to `CHANGELOG.md`. |
| L5 | One-letter globals (`D`, `DS`, `R`, `C`, `P`, `T`) | **Yes — glossary, not renaming** (David: «més ràpid i eficient»). |
| Q1 | Slow tests | **Yes.** `npm test` = fast tier (< 10 s); `npm run test:full` = everything, for ZIP uploads and a nightly run. |
| Q2 | Lint not at the gate | **Yes.** Fix the 2 errors now; add lint (errors only) to the upload workflow. |
| Q3 | `tests/run-all.js` repeats 20 blocks | **Yes.** A list of tests and a loop. |
| D1 | `ARCHITECTURE.md` is 125 KB | **Yes.** Core < 20 KB + linked annexes per topic. |
| D2 | §2 layer diagram is stale | **Yes.** Redraw from the real folders; extend the dependency rule to every layer. |
| D3 | Reference to a file outside the repo | **Remove the reference** (do not add the test). |

### 1b. Progress log (update this on every finished improvement)

**Status values:** `TODO` · `IN PROGRESS` (some sub-steps shipped) · `DONE` · `DROPPED` (David cancelled it; say why).

| ID | Status | Page version | ZIP | Date | Notes (sub-steps, deviations, what to know next) |
|----|--------|--------------|-----|------|-------------------------------------------------|
| Q3 | DONE | 101 (no bump) | `GUIA-Q3-v101.zip` | 2026-12-19 | `tests/run-all.js` now has a `TESTS` list (10 `.js` + 20 `.mjs`, same order and labels as before) and one loop. **No `VERSIO` bump and no `CHANGELOG` entry**: nothing served changed (`tests/` is not served; `tests/versions.js` stayed green) and `CHANGELOG.md` is one entry per page version. Entries are `{ file, label }`; **`slow` is not there yet — Q1 adds it** (a field nothing reads would mislead). `.js` entries have no label (a CommonJS failure is an uncaught exception, as before). Facts for Q1/later proofs: sequential run on the claude.ai sandbox with `CAPITOLS_RAPID=1` = **78 s**, 31 stdout lines, rc 0, before and after; `tests/codiric.mjs` prints «37 KB» or «38 KB» at random (`Math.random`) and the `.mjs` lines come out in varying order, so diff stdout **sorted and ignoring that figure**. |
| Q1 | DONE | 101 (no bump) | `GUIA-Q1-v101.zip` | 2026-12-19 | **Workflow side done by David and verified on `main`:** `unzip-upload.yml` step «Executa les proves» runs `npm run test:full` (env `CAPITOLS_RAPID: "1"` and `continue-on-error: true` kept); `.github/workflows/tests-nit.yml` created (02:47 UTC, `npm run test:full`, no `CAPITOLS_RAPID`, so it walks every path). The lint step is added by Q2's hand edit (§8). `npm test` = fast tier (28 of 30 tests, **7 s** measured), `npm run test:full` = `node tests/run-all.js --full` (30 tests, 77 s with `CAPITOLS_RAPID=1`). Both print which tier ran (`▶` at the start, `✓` on exit, only if all passed). Decisions (David, 2026-12-19): **Q1-a** keep `CAPITOLS_RAPID=1` in the upload gate; **Q1-b** only `engine.js` and `promeses.mjs` are `slow` (sequential: 54.5 s and 16.2 s; `io.js` 2.4, `simulacio.mjs` 2.3, `percentatges.mjs` 1.2, the rest < 1 s); **Q1-c** deviation from the plan: `capitols.mjs` is **not** `slow` — the fast tier sets `CAPITOLS_RAPID=1` (0.1 s) and still runs it; only the full tier without that variable walks every path (> 285 s in the claude.ai sandbox, the run was cut). The full tier never touches `CAPITOLS_RAPID`. Docs updated: `CLAUDE.md`, `README.md`, `HANDOUT.md` (§4 and others), `ARCHITECTURE.md` §10. |
| Q2 | DONE | 101 (no bump) | `GUIA-Q2-v101.zip` | 2026-12-19 | **Code shipped (the 2 `prefer-const` of `tests/coherencia.mjs:87,102` → `const`; `npx --yes eslint@9 . --quiet` exits 0; full lint = 0 errors, 75 warnings, unchanged; `test:full` green). Workflow side done by David and verified on `main`: `npx --yes eslint@9 . --quiet` is the last line of the `run` of the step «Executa les proves» in `unzip-upload.yml` (same step as `npm run test:full`, so a lint failure also discards the ZIP) and the last step of `tests-nit.yml`. The lint line of the gate has not run on a real ZIP yet: its first run is the next ZIP (if a ZIP is rejected for lint, the step log says so). The header comment of `unzip-upload.yml` (~L20) still says «node tests/run-all.js»: cosmetic, optional.** Test-only change: no bump, no `CHANGELOG` entry. |
| D3 | DONE | 101 (no bump) | `GUIA-D3-v101.zip` | 2026-12-19 | `ARCHITECTURE.md` §7.2 «By message first»: the sentence «Checked end to end at the real origins: `/home/claude/proves/ui/creuat_c.py` (12 checks).» deleted, nothing put in its place (the paragraph now ends «…plan B, the address below, unchanged.»). `grep -rn creuat_c .` matches only `docs/arxiu/` **and this file** (the plan text quotes the name). Docs-only: no bump, no `CHANGELOG` entry. **Phase 0 (Q3, Q1, Q2, D3) is complete.** Next: Phase 1 — A3, then the golden node-path traces (§5, A2 proof). |
| A3 | DONE | 101 (no bump) | `GUIA-A3-v101.zip` | 2026-12-19 | `tests/dialogs.js`: per-type allow-list `NODE_KEYS` (fails naming node and key) + a doc check that every allowed key has a row in the new **«Node keys» table of `ARCHITECTURE.md` §3.5**. The vocabulary is **26 keys, not 24**: the 24 used by the three dialogs plus `skill` and `activity` (the schema gives them to `self`/`activity`, which no dialog uses yet). **No JSON edited.** The `segueix*` grouping is evaluated in §5 A3 («Evaluation») and left to A2-b: recommendation *do not group now*. **D1 must retarget the doc check** (see §5 D1). Tests/docs only: no bump, no `CHANGELOG` entry. **Next: G1 (below), then L1.** |
| G1 | DONE | 101 (no bump) | `GUIA-G1-v101.zip` | 2026-12-19 | `tests/golden.mjs` + `tests/fixtures/golden-v101.json` + script `npm run golden` (~9 s). **6063 sessions** from 292 starts (every topic × starting level × the 9 situations × 3 days, the first day, the maintenance visits), seeded (mulberry32); per session the node path and a hash chained over every screen item and every model state. **Byte-identical to the fixture is the proof for L1, A1 and A2 (run it after each).** Coverage 81 of 86 nodes (the 5 never reached are the ones `tests/promeses.mjs` already calls unreachable by design: `primer-dia:seguim/cursNou/dades/pocs`, `capitol:complet`). Proved: red for an engine constant (`TANDES_FLUIXES`), for a dialog connection and for a student-visible text; **green** for a pure reordering of the keys of `nouModel()` (hash uses sorted keys) and identical across runs, time zones and working directories. **Deviations:** (1) the plan said to *reuse* the walkers of the existing tests; they are scripts, not modules, and extracting them would have meant editing `promeses.mjs`, so `golden.mjs` is a **frozen copy of its skeleton, minus the invariants** (the fixture must not move when that test is edited); (2) **it is not wired into `run-all.js`**: a feature that changes behaviour would be rejected by the upload gate until the fixture is rewritten; the wiring question is for David (§6, G1-a). Fixture is 1.1 MB. Tests/docs only: no bump, no `CHANGELOG` entry. **Next: L1.** |
| L1 | DONE | 102 | `GUIA-L1-v102.zip` | 2026-12-19 | `js/engine/conversation.js` only (plus the bump to 102). `ves` complexity 46 → **14**. New: `exigeixNode(D, to)` (the one throw «conversa: el torn … no existeix»; returns the node; the name `node` was taken), `esMecanisme`, `mecanismeSiJaSap`, `mecanismeCondicio`, `mecanismeSegueix`, `mecanismePla` (each returns the next node id or `null`; chained with `??` in the old order siJaSap → cal → segueix, then pla) and `recorreMecanismes` (the loop and the `k > 20` guard, 12); `mecanismePla` is 11, the rest ≤ 5. **Collapsed `fix, acceptada` into `{ fix, acceptada = false } = {}`** (the plan said optional): `tria` (~L774) is the only caller that passes them. Comments moved verbatim (L4 rewrites them once, later). **Proof:** `npm run golden` «Golden correcte» before and after (6063 sessions, byte-identical to the v101 fixture); `test:full` green; lint 0 errors, warnings 75 → 74 (`complexity` 19 → 18; in `js/` 14 → 13). **Facts for later ZIPs:** (1) **`npm run format` is `prettier --write .`**, and at v101 **15 files of `js/` (plus `scripts/`, `tools/`) were already not Prettier-clean** (`conversation.js` among them): running it rewrites them all. I did **not** run it: I reverted it once it had run, and formatted only the new code (`npx prettier@3 --check`). §7.1 step 3 is corrected below; the question of formatting those files in a ZIP of their own is §6 F1. (2) The old loop never checked that `siJaSap`'s target exists (a missing one would have been a `TypeError` after the loop); kept as it was. `tests/dialogs.js` does not check it either (the one use, `primer-dia:seguim`, exists): a dialog-test gap to report, not a refactor's business. **Next: A1 — it needs David's OK on the list of modules first (§6 A1-a), so propose it before writing code.** |
| A1 | DONE | 108 | `GUIA-A1-base-v103.zip`, `GUIA-A1-tanca-v104.zip`, `GUIA-A1-desviacions-v105.zip`, `GUIA-A1-repas-v106.zip`, `GUIA-A1-reptes-v107.zip`, `GUIA-A1-passos-v108.zip` | 2026-12-19 | **All 6 modules done: `base` (v103), `tanca` (v104), `desviacions` (v105), `repas` (v106), `reptes` (v107) and `passos` (v108); `temporada.js` is a barrel (169 lines: the header comment and the re-exports).** `passos`: 14 declarations, `js/engine/passos.js` 377 lines (imports `entre` from `dies` as the local `dies`, 9 names of `base`, `capitolDe` of `tanca`, 6 of `desviacions`, 3 of `repas`, 3 of `reptes`); the barrel re-exports its 9 public names (`quedenTandes`, `MANTENIMENT`, `DIES_PROBLEMES`, `repetit`, `millora`, `pissarres`, `DIES_TRANQUIL`, `diaTranquil`, `planifica`); `resten`, `MINUTS_TANDA`, `TREU_TRANQUIL`, `reserva` and `PASSOS` stay private; barrel = the same 79 names; golden «Golden correcte» before and after; `test:full` green; lint 0 errors, 71 warnings unchanged (`no-shadow` of `darrera`/`repetit` and `no-use-before-define` of `pissarres` move with `PASSOS`, now in `passos.js`). **Prettier:** the file is formatted (the 5 hunks of `temporada.js` were in this code); the syntax tree before and after `prettier --write` was compared with acorn: identical. `temporada.js` is Prettier-clean now, so §6 F1 is 14 files, not 15. The intermediate import lines of `temporada.js` went with the moved code; it imports nothing for itself. **Next: A2 — it needs David's OK on the design first (§6 A2-a, A2-b): propose it with `AskUserQuestion` before writing code.** **Below, the notes of step 5 (`reptes`).** `reptes`: 16 declarations, `js/engine/reptes.js` 173 lines (imports `copia` from `model`, `estat as estatDe` from `mastery`, `entre` from `dies` as the local `dies`, `nivellActual`, `nivellPartida`, `totsFets` from `base` and `opcionsAvui`, `repasDe`, `repasPendent` from `repas`); `temporada.js` 665 → 524, it imports from `reptes` the 3 names `PASSOS`/`planifica` use (`acompanyant`, `enPausa`, `escalfament`) and re-exports the 14 public ones; `acompanyant` and `enPausa` became exports of `reptes.js` and are **not** re-exported; **the count discrepancy of step 4's note is settled: `reserva` stays in `temporada.js`** (it uses `resten` and `MINUTS_TANDA`, which stay with the steps), which makes `reptes` 16 and `passos` 14 as the plan counted; barrel = the same 79 names; golden «Golden correcte» before and after; `test:full` green; lint 0 errors, 71 warnings unchanged. **Below, the notes of step 4 (`repas`).** `repas`: 8 declarations, `js/engine/repas.js` 112 lines (imports `entre` from `dies` as the local alias `dies`, and `nivellPartida`, `totsFets` from `base`); `temporada.js` 728 → 665, it imports from `repas` the 5 names `PASSOS` and `escalfament` still use and re-exports the 7 public ones (`plaRepas` became an export of `repas.js` and is **not** re-exported); barrel = the same 79 names; golden «Golden correcte» before and after; `test:full` green; lint 0 errors, 71 warnings unchanged (same three rules). The comment block shared by `DIES_ESCALFA` and `OPCIONS_SESSIO` went whole with `OPCIONS_SESSIO` (it describes the questions of the review and of the warm-up); `DIES_ESCALFA` stays in `temporada.js` with a one-line pointer until `reptes`. **Below, the notes of step 3 (`desviacions`).** `desviacions`: 12 declarations, `js/engine/desviacions.js` 176 lines (imports `copia` from `model` and `nivellPartida`, `totsFets` from `base`; no `dies`); `temporada.js` 894 → 728, it imports from `desviacions` the 6 names `PASSOS`/`planifica` still use and re-exports the 12 public ones; barrel = the same 79 names; golden «Golden correcte» before and after; `test:full` green; lint 0 errors, warnings 72 → 71 (`no-use-before-define` 15 → 14: `desviacio` is no longer used before its definition in `PASSOS`; `no-shadow` 39 and `complexity` 18 unchanged). **`A1-PROPOSAL.md` is not in the repository**, so the 12 were deduced from §5 A1 (the edges and the names) and checked by the code: see §5 A1 «Step 3». **Below, the notes of step 2 (`tanca`) and step 1 (`base`).** `tanca`: 18 declarations, `js/engine/tanca.js` 218 lines (imports `model`, `dies` as `import { entre }` + the local alias `const dies = entre`, and `base`); `temporada.js` 1267 → 1074 → 894; it imports from `tanca` only `capitolDe` and re-exports the 17 public names; barrel = the same 79 names; golden «Golden correcte» before and after; `test:full` green; lint 0 errors, warnings 74 → 72 (`no-shadow` 41 → 39: `compta` and `feta` are no longer top-level names of `temporada.js`, so the locals of `millora` and `reserva` do not shadow anything; no code changed). **Below, the notes of step 1 (`base`).** **Left: none (A1 is DONE).** (the list and the layers are in §5 A1 «As built»). Barrel: `temporada.js` imports from `base.js` the 12 names the rest of the file uses and re-exports the 18 public ones; `Object.keys` of the barrel = the same 79 names as at v102. **Proof:** `npm run golden` «Golden correcte» before and after (6063 sessions); `test:full` green; lint 0 errors, 74 warnings before and after (`temporada.js` keeps its 3 `no-use-before-define` and 4 `no-shadow` — the 4 + 3 of §5 A1 were the other way round —: none of them is in `base.js`). **Deviation from the proposal:** `base.js` has 25 declarations, not 26, and imports only `model.js`: `dies` (alias of `entre`) is used by no function of `base`, so it stays in `temporada.js` until the modules that use it take `entre` themselves (§6 A1-c). The ZIP also touches `index.html` and `simulador.html` (one `modulepreload` line each). Facts for the next ZIPs: see §5 A1 «As built». |
| A2 | IN PROGRESS | 111 | `GUIA-A2-cal-v111.zip` | 2026-12-20 | **Design agreed with David (2026-12-20): A2-a = named handle + named exits; A2-b = `segueix*` disappears (a rule with arguments), not grouped.** **Families 1 and 2 of 4 shipped (R17: family 2 = `siJaSap` → rule `jaSap`, page version 112, `GUIA-A2-jasap-v112.zip`, cumulative: it carries family 1 because `GUIA-A2-cal-v111.zip` was in `_uploads` but not extracted on `main` — still v110 — when it was built; **if the v111 ZIP was rejected by the gate, read the log of the step «Executa les proves» before anything else**).** Family 2: rule `jaSap` in `REGLES` (side effect `fixaInicial` inside it, exit `jaSap`), `mecanismeSiJaSap` deleted, `provaNivell` (the only node) carries `regles`; `regles` is now allowed on `pla`; `tests/dialogs.js` validates `regles` on **every** node type (it sat inside the options branch, so a `pla` node escaped: found by a red proof that stayed green); vocabulary **24 keys**. Left: (3) `segueix*`, (4) `pla`. **Family 1 (v111):** **`cal` + `sino` → `regles`** (6 nodes: `capitol` `triaDia`, `prioritat`, `problemes`, `tancament`; `manteniment` `nouTema`; `primer-dia` `tancament`). Engine: `condicio()` became the registry **`REGLES`** in `conversation.js` (name → `({ m, escala, ctx, args })` → `null` = the turn stays, or the **name of an exit**; the five conditions use the helper `siNo` and the exit `sino`); `mecanismeCondicio` became `mecanismeRegles` (walks `nd.regles` in order, first exit wins; unknown rule or missing exit throws), in the same place of the chain (`siJaSap` → `regles` → `segueix` → `pla`). **Deviation from the plan text, forced by a node, not a design change:** the plan said `"rule": …` + `"exits": …` (one rule per node); it is an **ordered list** `regles: [{ regla, args?, sortides }]` because `nouTema` will carry two rules (`altreTema` and `segueix`) when family 3 lands, and `siJaSap` + `pla` share `provaNivell`. Key names are Catalan like the rest (`regles`, `regla`, `args`, `sortides`). Tests: `tests/dialogs.js` has a table `REGLES` (name → exits it may leave by; an entry must hold exactly those, each naming another node), `NODE_KEYS.choose` lost `cal`/`sino` and gained `regles` (**25 keys**), the edges include the exits; `ARCHITECTURE.md` §3.5 row `regles` replaces `cal` + `sino` (table and prose); `prototip/maqueta.html` rebuilt with `python3 prototip/construeix.py` (Graphviz `dot` is in the sandbox; only the embedded dialog changed, the map did not). **Proof:** golden byte-identical (6063 sessions); `test:full` green (`CAPITOLS_RAPID=1`); lint 0 errors, **71 warnings = unchanged** (a first draft with `REGLES` defined after its first use added a `no-use-before-define`; the registry now stands above `esMecanisme`); `tests/dialogs.js` red for an unknown rule, a wrong exit name, an exit naming no node and the old `cal` key. **Left (2 families, one ZIP each, in this order; the list keeps the numbers):** (2) DONE (v112); (3) `segueix`/`segueixOpcio`/`segueixSino` → rule `segueix`, `args: { passos, opcio }`, exit `sino` (then delete `mecanismeSegueix` and the 3 keys; `seguira` stays as the rule's helper); (4) `pla`: `pas`/`buit`/`buitTandes` → rule `pla`, `args: { pas }`, exits `buit` and `tandes`; **read `n.pas` in `js/vistes.js:93` and `tests/dialogs.js` (`PASSOS`, `final()`, the `prova` check) when it moves**. `araNo`, `sensAraNo` and `saltaSiUna` are not routing at entry (they act when a turn is shown or declined): decide them with family 4 and **ask David if the answer is not obvious** (§6 A2-c). The old loop condition `esMecanisme` and the 20-step guard stay until the last family. **Parallel work warning:** David edits the repo at the same time (versions 109 and 110 were UI: `screen.js`, `app.js`, `index.html`, `css/guia.css`, `OBSERVACIONS-v105.md`); `git fetch` before building each ZIP, because a ZIP overwrites every file it contains (the bump touches 32). |
| L2 | DONE | 130 | `GUIA-L2-vista-v119.zip`, `GUIA-L2-enunciats-v120.zip`, `GUIA-L2-informe-v121.zip`, `GUIA-L2-informe2-v122.zip`, `GUIA-L2-falla-v123.zip`, `GUIA-L2-efectes-v124.zip`, `GUIA-L2-retorn-v125.zip`, `GUIA-L2-diu-v126.zip`, `GUIA-L2-fesla-v127.zip`, `GUIA-L2-vistahtml-v128.zip`, `GUIA-L2-pinta-v129.zip`, `GUIA-L2-dibuixa-v130.zip` | 2026-12-20 | **15 of 15 done (`dibuixa` in v130, pinned first by the new `tests/dos-fixat.mjs`; `pinta` in v129, pinned first by the new browser test `tests/navegador/pinta-fixat.py`; `vistaHTML` in v128, pinned first by the new `tests/pantalles-fixat.mjs`; `fesla` in v127, pinned first by the new `tests/aran-fixat.mjs`; `diu` in v126, pinned first by the new `tests/diu.mjs`; `retorn` in v125, pinned first by the new `tests/retorn-motor.mjs`; `efectesDe` in v124, pinned first by the new `tests/efectes.mjs`; `falla` in v123, pinned first by the check «límits i tipus de cada família de camps» of `tests/retorn.js`; `deixemDosDies`, `opcionsDe`, `onSEquivoca` in v122, six hand-made groups of cases added to `tests/informe-fixat.mjs`): `ves` (by L1, 46 → 14), `vista` (v119, 51 → under 30), the `enunciats.js` arrow (v120, 48 → table `ENUNCIATS` of eleven functions, pinned first by `tests/enunciats.mjs`, 157 cases), `informe` (v121, 45 → six section functions, pinned first by `tests/informe-fixat.mjs`, 100 cases).** Left (1, `dibuixa` of `js/ui/dos.js` included in the 15): `dibuixa`. §4's order still puts L2 after A1 and A2. |
| L3 | DONE | 131 | `GUIA-L3-L5-v131.zip` | 2026-12-20 | `arrenca` (`js/app.js`) = an index of 7 functions in the original order: `connectaMenu`, `pintaMarca`, `connectaEsdeveniments`, `carregaContingut` (returns false after showing the error), `carregaMemoria`, `pintaPrimera` (false after showing the error), `connectaEntrada`. **Deviation from the plan's 4 names:** 3 more, because the original interleaves menu wiring, brand and listeners, and attaches the last listeners only after the first screen; a 4-function split would have reordered side effects. Lines moved verbatim (sorted-lines check). Proof: start trace (listeners, `data-fase`, `fetch`, timers, `replaceState`, final screen text) identical to v130 in 4 scenarios (modern, DOS, content unreadable, bad hash); `test:full` 36/36, golden, `aran-fixat`, `pantalles-fixat`, `dos-fixat`, `pinta-fixat.py`, `estil-dos.py`, `final-viewport.py` green; lint 0 errors, 61 warnings, `no-shadow` 7 (unchanged). |
| L5 | DONE | 131 | `GUIA-L3-L5-v131.zip` | 2026-12-20 | Glossary block at the top of `js/app.js`; 1-line pointer at the imports of `C`/`T` in `js/vistes.js`, `js/simulacio/aran.js`, `js/ui/{screen,dos,progres,menu}.js`, `js/voice/acusament.js`; `ARCHITECTURE.md` §2.1 (same table; it moves with the core when D1 is done). Rows re-checked at v130: `D`/`DS`/`R` at `app.js:78–80`; `C` also in `vistes.js` and `aran.js`; `P` only in `app.js` and `tests/vistes.mjs` (unrelated local `P` in `simulacio/pagina.js`); `R` has an unrelated local in `ui/festa.js`; in `tests/*` `T` is `temporada.js`. No renaming. |
| L4 | DONE | 136 | `GUIA-L4-v136.zip` | 2026-12-21 | Comments only; AST identical (50 files). |
| D2 | DONE | 136 (no bump) | `GUIA-D2.zip` | 2026-12-21 | §2 redrawn from the import graph. |
| D1 | DONE | (no bump) | `GUIA-D1.zip` | 2026-12-21 | `ARCHITECTURE.md` 135.8 → 12.9 KB (core: §0–§2, the table of annexes, summaries of §3 and §7); the rest moved verbatim to 11 files of `docs/architecture/` by topic (D1-a); `tests/dialogs.js` reads `content-model.md`; every old heading exactly once; no dead files. |

**Revision log** (newest first; one line per revision):

- R34 (2026-12-21) — D1 `DONE`, docs and one test only (`GUIA-D1.zip`, no bump): `ARCHITECTURE.md` split into a 12.9 KB core and 11 annexes in `docs/architecture/` (D1-a = by topics, David); `tests/dialogs.js` retargeted and tried by hand. Every task of §1b is DONE; what remains is the definition of done (§9) and G1-a.
- R33 (2026-12-20) — L3 and L5 `DONE` in version 131 (`GUIA-L3-L5-v131.zip`). Header revision corrected (it said R31 while the log was at R32). **Seen, not fixed (out of scope):** the §1b row of A2 still says `IN PROGRESS` although `PLAN.md` §4 and `HANDOUT.md` §0 say A2 was done in v117.
- R32 (2026-12-20) — L2 `DONE`: `dibuixa` (`js/ui/dos.js`, 43 → 6) turned into a table `DIBUIXOS` (`GUIA-L2-dibuixa-v130.zip`, page version 130), pinned first by the new `tests/dos-fixat.mjs` (564 views; by hand, not in `run-all.js`), 255 of 257 mutations caught (2 equivalent) and 60 000 random views identical to version 129. 15 of 15 done. Next: L3+L5.
- R31 (2026-12-20) — L2 `IN PROGRESS`: `pinta` (`js/app.js`, 42 → under 30) split by region of the screen (`GUIA-L2-pinta-v129.zip`, page version 129), pinned first by the new `tests/navegador/pinta-fixat.py` (284 DOM snapshots, 4 looks; by hand, not in `run-all.js`), 18 of 18 mutations of the old code caught. 14 of 15 done; 1 left: `dibuixa` (43, `js/ui/dos.js`). Next: `dibuixa`.
- R30 (2026-12-20) — L2 `IN PROGRESS`: `vistaHTML` (`js/ui/screen.js`, 34 → 2) turned into a table of one renderer per kind of view (`GUIA-L2-vistahtml-v128.zip`, page version 128), pinned first by the new `tests/pantalles-fixat.mjs` (563 screens hashed; by hand, not in `run-all.js`), 137 of 137 mutations of the new code caught. 13 of 15 done; 2 left: `pinta` (42, `js/app.js`), `dibuixa` (43, `js/ui/dos.js`). Next: `pinta`.
- R29 (2026-12-20) — L2 `IN PROGRESS`: `fesla` (`js/simulacio/aran.js`, 32 → 9) split by step (`GUIA-L2-fesla-v127.zip`, page version 127), pinned first by the new `tests/aran-fixat.mjs` (210 walks hashed, frames and daily model; by hand, not in `run-all.js`), 54 of 54 mutations of the new functions caught. 12 of 15 done; 3 left: `vistaHTML` (34), `pinta` (42), `dibuixa` (43). Next: `vistaHTML`.
- R28 (2026-12-20) — L2 `IN PROGRESS`: `diu` (`js/engine/conversation.js`, 34 → 1) split by family of placeholder (`GUIA-L2-diu-v126.zip`, page version 126), pinned first by the new `tests/diu.mjs` (66 cases through `torn`), 59 of 59 mutations of the new functions caught and 700 000 random inputs identical to version 125. 11 of 15 done; 4 left: `fesla` (32), `vistaHTML` (34), `pinta` (42), `dibuixa` (43). Next: `fesla`.
- R27 (2026-12-20) — L2 `IN PROGRESS`: `retorn` (`js/engine/conversation.js`, 37 → 10) split by path (`GUIA-L2-retorn-v125.zip`, page version 125), pinned first by the new `tests/retorn-motor.mjs` (the golden left 13 of its 29 conditions at one side only; 67 of 70 mutations of the old function caught, the 3 left equivalent) and by 700 000 random inputs identical to version 124. Two guards that can never be false (`if (m.convo)`, `if (seg.convo)`) are kept and reported. 10 of 14 done; 5 left. Next: `diu` (`js/engine/conversation.js`; golden).
- R26 (2026-12-20) — L2 `IN PROGRESS`: `efectesDe` (`js/engine/conversation.js`) split by rule (`GUIA-L2-efectes-v124.zip`, page version 124), pinned first by the new `tests/efectes.mjs` (37 mutations of the old function: all caught) and by 300 000 random inputs identical to version 123. 9 of 14 done; 6 left. Next: `retorn`, then `diu` (`js/engine/conversation.js`; golden).
- R25 (2026-12-20) — L2 `IN PROGRESS`: `falla` (`js/io/retorn.js`) split by family of fields (`GUIA-L2-falla-v123.zip`, page version 123), pinned first by a new check of `tests/retorn.js` (the old one left 31 of 57 mutations unnoticed; the new one, 2 equivalent of 58) and by 200 000 random payloads identical to version 122. 8 of 14 done; 7 left. Next: `efectesDe`, `retorn`, `diu` (`js/engine/conversation.js`; golden).
- R24 (2026-12-20) — L2 `IN PROGRESS`: `deixemDosDies`, `opcionsDe` and `onSEquivoca` split (`GUIA-L2-informe2-v122.zip`, page version 122), pinned first by 20 hand-made cases (`tests/informe-fixat.mjs`, 120 cases). 7 of 14 done; 8 left. Next: `falla` (`js/io/retorn.js`).
- R23 (2026-12-20) — L2 `IN PROGRESS`: `informe` split (`GUIA-L2-informe-v121.zip`, page version 121), pinned first by `tests/informe-fixat.mjs`. 4 of 14 done; 11 left. Next: `deixemDosDies`, `opcionsDe`, `onSEquivoca` (the rest of `informe.js`).
- R22 (2026-12-20) — L2 `IN PROGRESS`: the `enunciat` arrow of `js/simulacio/enunciats.js` split (`GUIA-L2-enunciats-v120.zip`, page version 120), pinned first by `tests/enunciats.mjs`. 3 of 14 done; 12 left. Measured complexity today: `pinta` 42 (was 31), `dibuixa` 43, `vistaHTML` 34. Next: `informe`.
- R21 (2026-12-20) — L2 `IN PROGRESS`: `vista` split (`GUIA-L2-vista-v119.zip`, page version 119). 2 of 14 done (`ves`, `vista`); `dibuixa` (`js/ui/dos.js`, from v113) was missing from the list, so 13 are left. Next: the `enunciats.js` arrow, `informe`.
- R20 (2026-12-20) — F1 `DONE`: Prettier over the 18 files not clean (`GUIA-F1-format-v118.zip`, page version 118; golden identical). Next: L2.
- R19 (2026-12-20) — A2 `DONE`: fourth family, `pla` → rule `pla` (`GUIA-A2-pla-v117.zip`, page version 117); A2-c answered by David (`araNo` an exit of the rule; `sensAraNo`, `saltaSiUna` stay flags). Next: F1.
- R18 (2026-12-20) — A2 `IN PROGRESS`: third family, `segueix*` → rule `segueix` (`GUIA-A2-segueix-v116.zip`, page version 116). Next: family 4 (`pla`).
- R17 (2026-12-20) — A2 still `IN PROGRESS`: second family, `siJaSap` → `jaSap` (`GUIA-A2-jasap-v112.zip`, page version 112, cumulative with v111). Next: family 3 (`segueix*`).
- R16 (2026-12-20) — A2 `IN PROGRESS`: design answered by David (§6 A2-a, A2-b); first family `cal`/`sino` → `regles` (`GUIA-A2-cal-v111.zip`, page version 111); §5 A2 «Design taken» added. Next: A2 family 2 (`siJaSap`).
- R15 (2026-12-19) — A1 `DONE`: sixth and last module, `passos.js` (`GUIA-A1-passos-v108.zip`, page version 108); §5 A1 «Step 6» added; F1 corrected to 14 files. Next: A2 (needs David's design OK).
- R14 (2026-12-19) — A1 still `IN PROGRESS`: fifth module, `reptes.js` (`GUIA-A1-reptes-v107.zip`, page version 107); §5 A1 «Step 5» added.
- R13 (2026-12-19) — A1 still `IN PROGRESS`: fourth module, `repas.js` (`GUIA-A1-repas-v106.zip`, page version 106); §5 A1 «Step 4» added.
- R12 (2026-12-19) — A1 still `IN PROGRESS`: third module, `desviacions.js` (`GUIA-A1-desviacions-v105.zip`, page version 105); §5 A1 «Step 3» added.
- R11 (2026-12-19) — A1 still `IN PROGRESS`: second module, `tanca.js` (`GUIA-A1-tanca-v104.zip`, page version 104); `GUIA-A1-base-v103.zip` was on `main` (v103) before it.
- R10 (2026-12-19) — A1 `IN PROGRESS`: first module, `base.js` (`GUIA-A1-base-v103.zip`, page version 103); §5 A1 «As built» added; §6 A1-a recorded.
- R9 (2026-12-19) — L1 `DONE` (`GUIA-L1-v102.zip`, page version 102); `ves` also counts as 1 of 14 for L2, so L2 is `IN PROGRESS`; §5 L1 and §7.1 corrected; question F1 added to §6.
- R8 (2026-12-19) — G1 `DONE` (`GUIA-G1-v101.zip`). Carries R7 too if the A3 ZIP had not reached `main` yet.
- R7 (2026-12-19) — A3 `DONE` (`GUIA-A3-v101.zip`); row **G1** (golden node-path traces) added to the log, next to do.
- R6 (2026-12-19) — D3 `DONE`; Phase 0 complete. Carries R5 too (the R5-only ZIP was never uploaded).
- R5 (2026-12-19) — Q2 `DONE`: the ZIP is on `main` (`97a8df6`), David confirmed both lint steps, checked on `main`.
- R4 (2026-12-19) — Q2 code shipped (`GUIA-Q2-v101.zip`), `IN PROGRESS` until the lint steps of §8 are confirmed. Carries R3 (Q1 `DONE`) too, because the R3-only ZIP never reached `main`.
- R3 (2026-12-19) — Q1 `DONE`: David confirmed both workflow edits (§8.1, §8.2), checked on `main`.
- R2 (2026-12-19) — Q1 code and docs shipped (`GUIA-Q1-v101.zip`), `IN PROGRESS` until the workflow edits of §8 are confirmed; §5 Q1, §6 and §8.1 corrected to the decisions taken.
- R1 (2026-12-19) — Q3 done (`GUIA-Q3-v101.zip`); this file added to the repository; plan text corrected for tests-only ZIPs (no bump) and for `slow` arriving with Q1.
- R0 (2026-12-19) — plan written from the review artifact; nothing implemented.

**Rules for updating this file:**

1. **When.** The moment an improvement is implemented *and proven* (its «Prove» step of §5 passed, `npm run test:full`
   green, lint at 0 errors, ZIP built). Never before; never «will do». A half-finished task is `IN PROGRESS` with the
   finished sub-steps named (A1: each module; A2: each mechanism family; L2: «n of 14», naming the functions left).
2. **How.** Edit *this file* in the same ZIP as the code: set the row's Status, Page version (`VERSIO` of that ZIP), ZIP
   name, date (ISO) and a one-line note; add a line to the revision log; **raise the revision number** in the header
   (`R0` → `R1` → …). Keep the file name and path; git keeps the older revisions.
3. **Deviations are recorded here too.** If the implementation differs from the plan (another module split, another
   design chosen with David, a threshold adjusted, a task dropped), write it in the Notes column and correct the text of
   the affected §5 section so the next Claude does not follow a plan that no longer holds.
4. **Facts discovered on the way** that the next task needs (a measured time, a renamed helper, a cycle avoided) go in
   Notes, not only in chat.
5. **Pick up from the log.** A cold-start Claude starts at the first row that is not `DONE`, respecting §4's order,
   and re-measures any figure before trusting it.
6. Also add the usual `CHANGELOG.md` entry for the version (rule 3.7); **since 2026-12-20 a ZIP with no bump gets one too,
   headed `## Sense versió (date)` (`PLAN.md` §2: it overrides the «no CHANGELOG entry» notes of the rows above)**; this file tracks the *plan*, `CHANGELOG.md` the
   *releases*. Do not put this tracking into code comments (L4 would remove it).

---

## 2. Repository facts you need

### 2.1 Layout (real, `js/`)

```
js/main.js            entry: imports app.js, calls arrenca()
js/app.js             wiring: tab state, actions, start-up (arrenca at ~L891–1038)
js/vistes.js          pure: model → what the screen shows (tests/vistes.mjs)
js/pestanyes.js       pure: which tab is Maryam, message-return (ORIGENS)
js/webs.js            the sibling sites (single list)
js/versio.js          VERSIO
js/engine/            pure, no DOM: conversation.js, temporada.js, model.js, mastery.js, temps.js, dies.js, exits.js
js/io/                store.js, codiric.js, launch.js, marc.js, rellotge.js, retorn.js
js/voice/             narrator.js, templates.ca.js (export T), acusament.js
js/ui/                screen.js, menu.js, progres.js, imant.js, coreografia.js, colors.js, estetiques.js, festa.js, gest.js, postit.js
js/analisi/           informe.js, pagina.js   (analitzador.html — the teacher's analyser)
js/simulacio/         alumne.js, aran.js, enunciats.js, pagina.js, persones.js   (simulador.html)
content/              skills.json, temes.json, resources.json, errors.json, recu.json, calendari.json, dialogs/{primer-dia,capitol,manteniment}.json
tests/                run-all.js + ~30 test files (*.js are CommonJS, *.mjs are ES modules); tests/navegador/*.py = Playwright
scripts/              bump.mjs, contracte.mjs, operacions.mjs, recu.mjs, germans.mjs
.github/workflows/    unzip-upload.yml (upload gate), germans.yml (nightly sibling check)
```

`ARCHITECTURE.md` §2 shows `analisi/informe.js`, `exits.js` and `estetiques.js` under `js/io/`, and lists `ui/` and
`temps.js` twice: it is stale (task D2). Trust the folders, not the diagram.

### 2.2 The versioning machinery (touches every served `.js`/`.css` change)

`_headers` serves `/js/*` and `/css/*` as **immutable for a year**, keyed by `?v=N`. Therefore:

- Any change to a served `.js`/`.css` — **comment-only changes included** — needs a new `VERSIO`. A ZIP that touches
  **no served file** (only `tests/`, `scripts/`, `*.md`, `.github/`-by-hand) needs **no bump and no `CHANGELOG` entry**
  (Q3 was shipped so, at v101); it is still marked in §1b with the `VERSIO` it was built on.
- **One command: `node scripts/bump.mjs`** rewrites every `?v=N"` (and `?v=N'`) in `index.html`, `analitzador.html`,
  `simulador.html` and every `.js` under `js/` (imports between modules included), the footer «Versió N», `js/versio.js`,
  `tests/navegador/escenaris.py`, and the fingerprints of `tests/versions.json`.
  `node scripts/bump.mjs --empremtes` refreshes only the fingerprints (use it when files change again after the bump,
  before that version is uploaded; never for a published version).
- `tests/versions.js` fails if a served file changed while `VERSIO` did not; `tests/ui.js` checks every `?v=`.
- **Every new module must be imported with the `?v=<current VERSIO>` suffix**, exactly like the existing imports
  (`import … from "./x.js?v=101";`). `scripts/bump.mjs` walks `js/` recursively, so new files and subfolders are
  picked up automatically. `tests/empremtes.mjs` fingerprints them. **A new module under `js/` that the page loads also needs
  its `<link rel="modulepreload" href="js/…?v=N">` in `index.html` and in `simulador.html`** (`tests/ui.js` compares them with the
  imports of `js/main.js` and of `js/simulacio/pagina.js`; found by A1's first module); `analitzador.html` has none. The HTML
  changes, so run `node scripts/bump.mjs --empremtes` after editing it.
- An inline `<script>` changed in any HTML file needs its new `sha256` in the CSP of `_headers` (`tests/ui.js` prints
  it). None of the tasks below should touch inline scripts.

### 2.3 Tests, measured

`node tests/run-all.js` = the skill-graph/error-catalog checks inline in `run-all.js`, then `require` of the `.js` tests
and `import()` of the `.mjs` ones (20 near-identical `import().catch(…)` blocks). Slow files — sequential figures from
the review, and a *parallel, loaded* re-measurement on 2026-12-19 (inflated; **re-measure sequentially** with the loop in
§7.3):

| File | Review (sequential) | Re-measured (30 in parallel) |
|------|--------------------|-----------------------------|
| `tests/capitols.mjs` | > 95 s | > 280 s (killed at my 280 s timeout) |
| `tests/engine.js` | 67 s | 170 s |
| `tests/promeses.mjs` | 20 s | 70 s |
| `tests/io.js`, `simulacio.mjs`, `percentatges.mjs` | — | 22 s, 20 s, 14 s (borderline; decide after a sequential run) |
| everything else | — | < 10 s each (most ~1 s) |

Facts that matter for Q1:

- `tests/capitols.mjs:117`: `CAPITOLS_RAPID=1` skips the walk of every path (the 15/30/45-minute loop). **`unzip-upload.yml`
  already sets `CAPITOLS_RAPID: "1"`** for its test step, so today's upload gate is *not* the full suite.
- `tests/promeses.mjs` reads `PROMESES_N` (walks per start, default 40), `PROMESES_NOMES`, `PROMESES_MAI`.
- The upload gate runs `node tests/run-all.js`; **if it fails, nothing from the ZIP is kept** and the ZIP is removed.
- `HANDOUT.md` §4 and `CLAUDE.md` say «Before a ZIP: `node tests/run-all.js` (about 5 minutes)». Both must be updated
  by Q1 (see Q1).
- If your shell kills commands after ~300 s (claude.ai sandbox), run each slow test in its **own foreground call**
  instead of the whole suite.

### 2.4 Lint, measured (`npx --yes eslint@9 .`)

2 errors + 75 warnings: `no-shadow` 41, `complexity` 19, `no-use-before-define` 15.

- Errors: `prefer-const` at `tests/coherencia.mjs:87` and `:102`.
- 19 `complexity` warnings = **14 in `js/`** (task L2) + 5 in `tests/` (out of scope unless David asks:
  `tests/resources.js:13` 103, `tests/dialogs.js:60` 49, `tests/temes.js:64` 44 and `:145` 40, `tests/promeses.mjs:127` 39).
- Config: `eslint.config.mjs`, `complexity` threshold 30, `no-shadow` warn.
- `npm run lint` = `npx --yes eslint@9 .`; `npm run format` = Prettier 3 on `js/` (tests, CSS, HTML are left as they are).

### 2.5 Persisted data: node ids are a contract

`model.convo.node` and `model.convo.path` hold **dialog node ids** and are saved in the browser and in the continuation
code (`js/io/store.js`, `js/io/codiric.js`). **Never rename or delete a node id** in `content/dialogs/*.json` as part of
a refactor; if a task seems to need it, stop and propose a migration (`store.js` has schema versions) to David.

---

## 3. Rules for every task

1. **Behavior-preserving.** Same inputs → same outputs → same node paths. Prove it (each task gives the proof).
2. **Do not touch student text.** Anything a student sees (dialog `text`, `js/voice/templates.ca.js`, the three copies
   in `index.html`) goes through David's sentence-by-sentence review. In L4/L5 edit *comments*, never string literals.
3. **Keep the pilot's commented-out code.** «Sèries» and the 6/9/12-session choice are commented out on purpose
   (`index.html`, `PILOT_SIMPLE` in `js/app.js`) until David ends the pilot. Rewriting comments (L4) must leave
   *commented-out code* alone.
4. **Keep David's-decision markers** where `CLAUDE.md` wants them: a rule that is a decision of David's may say
   «David's decision», so nobody changes it without asking. Remove the *chronicle* around it (dates, versions, audit ids,
   quoted chat), not the marker.
5. **Engine purity.** `js/engine/` never imports `io`, `voice` or `ui` and touches no DOM, clock or randomness
   (`tests/engine.js` checks its imports). New modules go inside `js/engine/` and obey the same.
6. **Sibling sites and `vendor/operacions/`** are never edited here.
7. **Docs travel with code.** If a task changes structure, update `ARCHITECTURE.md`/`HANDOUT.md`/`README.md` in the
   same ZIP (`CLAUDE.md`: «if code and a document disagree, fix the document»). Add the `CHANGELOG.md` entry for the
   new version (newest first; follow the existing entry style).
8. **Commit messages** never contain `[skip ci]`, `[ci skip]` or `[cf-pages-skip]`.
9. **Workflows cannot be shipped in a ZIP** (`.github/` is ignored on extraction). Whenever a task needs a workflow
   change, give David the exact YAML/lines and the GitHub-web steps (§8).

---

## 4. Execution order and why

```
Phase 0  tooling / safety net      Q3 → Q1 → Q2 → D3
Phase 1  characterization          A3 (vocabulary test) + G1 (golden node-path traces, §5)
Phase 2  code structure            L1 → A1 (one module per ZIP) → A2 → L2 → L3 + L5
Phase 3  comments                  L4 (single pass; after code has stopped moving)
Phase 4  docs                      D2 → D1 (last: they must describe the final structure)
```

Rationale:

- Q3/Q1/Q2 first: every later refactor needs fast feedback and a lint gate.
- L1 before A1/A2: `ves()` is the engine of the dialog walk; A2 reshapes it and is much easier on four small mechanisms.
- A1 before A2: A2's new decision tables land in the right module (the plan-steps module) instead of being written into
  a 1267-line file and moved again.
- L4 after the structural work: code moves carry their comments; rewrite them once, in place.
- D2/D1 last; but each earlier ZIP still fixes the doc lines it falsifies (rule 7). D2 then re-verifies the whole
  picture instead of patching it piecemeal.

Ship each numbered step as its own ZIP, with its own `VERSIO` bump and `CHANGELOG` entry **when it touches a served
file** (§2.2), and a green `test:full`.

---

## 5. Task specifications

### Q3 — `tests/run-all.js`: a list and a loop  *(DONE in R1 — kept as history; the code is ground truth)*

**State.** After the inline checks and the `require` of 9 CommonJS tests, 20 blocks
`import("./x.mjs").catch((e) => { console.error("✗ <label>: " + (e && e.message)); process.exit(1); })`.

**Do.** One array of entries `{ file, label }` (**`slow` is added by Q1**); CommonJS files are `require`d, `.mjs` files `import()`ed; a
failed import prints `✗ <label>: <message>` and exits 1. **Keep every existing Catalan label verbatim** (e.g.
`capítols`, `preguntes d'opcions`, `tema acabat`, `núvol de temes`) — they are what David reads on a failure. Keep the
calendar-renewal warning block and the inline graph/error-catalog checks untouched. Adding a test becomes one line.

**Prove.** Run before and after; the set of test files executed and the exit status are identical (diff the stdout
lines modulo timing). Break one test on purpose and see that the label and exit code are as before.

**Pitfall.** CommonJS tests run synchronously on `require`; the `.mjs` imports are fire-and-forget promises that overlap.
Preserve "any failure → exit 1" without making the run order-dependent.

### Q1 — fast tier / full tier

**Do.**
- `run-all.js` accepts a full mode (`--full` flag; or env, your choice — be consistent). Default = **fast tier**: skip
  entries with `slow: true`. **As built:** `slow` = `engine.js`, `promeses.mjs` only; `capitols.mjs` stays in the fast tier
  with `CAPITOLS_RAPID=1` set by the tier (David, Q1-c).
- `package.json`: `"test": "node tests/run-all.js"` (fast), `"test:full": "node tests/run-all.js --full"`.
- The fast tier must still print which tier ran, and the full tier must say it ran everything (so nobody mistakes a fast
  green for a full green).
- Update the text that promises «run-all, ~5 minutes» → `CLAUDE.md` («Tests» block), `HANDOUT.md` §4 («Before a ZIP»),
  `ARCHITECTURE.md` §10. New rule to write there: **iterate with `npm test`; before delivering a ZIP run
  `npm run test:full`** (and `npm run lint`).

**Workflow side (David, by hand; §8).** Change the upload gate step from `node tests/run-all.js` to `npm run test:full`,
and add a **nightly full run** (new workflow; there is none today — `germans.yml` is a different job). See §8 for YAML.

**Decided (§6, Q1-a):** the upload gate keeps `CAPITOLS_RAPID=1`; the nightly run does not set it, so it walks every
path of `capitols.mjs`.

### Q2 — lint at the gate

**Do now.** Fix `prefer-const` at `tests/coherencia.mjs:87` and `:102` (a `let` never reassigned → `const`). Run
`npm run lint`: **0 errors** (warnings stay warnings; do not promote any rule, do not mass-fix `no-shadow`).
**Then** (David, §8): add to `unzip-upload.yml`, next to the tests step, `npx --yes eslint@9 . --quiet`
(`--quiet` = errors only). Order matters: ship the 2-error fix ZIP **before** David edits the workflow, or the gate
will reject the very ZIP that fixes it.

**Prove.** `npx --yes eslint@9 . --quiet` exits 0.

### D3 — dangling reference  *(DONE in R6 — kept as history)*

`ARCHITECTURE.md` (around line 962, §7.2, «By message first») ends with
«Checked end to end at the real origins: `/home/claude/proves/ui/creuat_c.py` (12 checks).» — a file that is not in the
repository, so the cross-origin check cannot be reproduced. David chose **remove the reference** (do not add the test
under `tests/navegador/`). Delete that sentence; do **not** replace it with another claim of end-to-end verification
unless an existing test (`tests/retorn.js`, `tests/navegador/`) truly covers it. Leave `docs/arxiu/` alone (history).
`grep -rn "creuat_c" .` should then match only `docs/arxiu/` (and this file, which quotes the name). Do this *before* D1 so the annex that receives §7 is clean.

### A3 — freeze the dialog vocabulary  *(DONE in R7 — kept as history; the code is ground truth)*

**State.** `tests/dialogs.js` validates `type`, `pas`, effect keys and reachability, but **not the set of node keys**.
The three dialogs use 24 distinct node keys between them (`capitol.json` alone: 19):
`alumne, araNo, buit, buitTandes, cal, dominat, millora, options, pas, results, saltaSiUna, segueix, segueixOpcio,
segueixSino, senseNovetats, sensAraNo, siJaSap, simple, simpleSenseNovetats, sino, temes, text, type, valora`.
`ARCHITECTURE.md` §3.5 documents them in prose.

**Do.**
1. Add to `tests/dialogs.js` (or a new test file wired in `run-all.js`) an allow-list **per node `type`** and a check:
   any node key outside it fails, naming the node id and the key. Second check: every allowed key appears (in backticks)
   in `ARCHITECTURE.md` §3.5 (or, after D1, its annex), so the vocabulary can never grow undocumented.
2. **Evaluate** (do not implement here) grouping `segueix`, `segueixOpcio`, `segueixSino` into one object, e.g.
   `segueix: { pas: […], opcio, sino }`. Fold that evaluation into the A2 proposal: A2 may delete the whole family.

**Prove.** Test is green on today's JSON; adding a bogus key to a node makes it red with a useful message. **No JSON is
edited in this ZIP.**

**As built (R7).** `tests/dialogs.js` has `NODE_KEYS`, the keys each node `type` may carry (`TEXT_KEYS` + `VARIANTS` +
`SEGUEIX` + the type's own); a node key outside its type's list fails with «`<id>`: «`<key>`» is not a key of a `<type>`
node (allowed: …)». The union of the lists (`VOCABULARI`) is **26 keys: the 24 above plus `skill` and `activity`**. At the
end of the file, every key of `VOCABULARI` must stand alone in backticks in the **«Node keys» table of `ARCHITECTURE.md`
§3.5** (added by this task, 26 rows; the check reads from the line `### 3.5 ` to the next heading, fenced blocks excluded).
Decisions taken while building (no design choice for David): types with no node today get the keys the schema and the
checks already give them; `end` takes only `TEXT_KEYS` (`type text simple valora`); the text variants (`dominat`, `alumne`,
`senseNovetats`, `simpleSenseNovetats`, `millora`) are allowed on every type but `end`, because `conversation.diu` reads
them on any node with words (used today on `say` and `pla`). Keys of an option, a result or `defaults` are **not** frozen
(out of scope). Proved: green on today's JSON; red (exit 1, message naming node and key) for an invented key, for a valid
key on the wrong type (`buit` on a `say`), and for a row deleted from the table; lint unchanged (0 errors, the same 2
warnings in this file); `test:full` green.

**Evaluation of the `segueix*` grouping (step 2; for A2-b, not implemented).** Today the family is on 7 nodes: 6 `say` in
`capitol.json` (`segueix` is `["resolucio","practica"]` on 5 and `["practica"]` on 1; `segueixOpcio` never set) and 1
`choose` in `manteniment.json` (`nouTema`, `segueixOpcio: 1`). It is read in 4 places of `conversation.js` (the `ves` loop
condition and body, `seguira` twice), validated in `tests/dialogs.js` and documented in §3.5. *For* grouping into
`segueix: { pas, opcio?, sino }`: 3 keys become 1, and «`segueixSino` without `segueix`» becomes unrepresentable (the
key-without-key check disappears). *Against*: it edits 7 nodes and `ves` just when L1 and A2 reshape them, and it is redone
if A2 takes shape (i) (named handle + named exits: `segueix` becomes a rule, `segueixSino` an exit) or (ii) (the table
lives in JS), because in both the family disappears as JSON keys. **Recommendation: do not group now; settle it inside A2
(A2-b).**

### G1 — golden node-path traces  *(added in R7, DONE in R8 — kept as history; the code is ground truth)*

The proof for L1, A1 and A2 (A2's «Prove» below says how; this is the task that builds it). Write a script that, for each
of the three dialogs, each topic of `content/temes.json` and a fixed set of seeds, replays the walk that
`tests/promeses.mjs`, `tests/temes-temporada.mjs` and `tests/capitols.mjs` use, and saves the sequence of `convo.path` ids
(and the final model) to a fixture under `tests/fixtures/`. After every later engine ZIP it must reproduce the fixture
**byte-identical**. Reuse those tests' own walkers rather than writing a second one; the walk must not depend on the
clock or on `Math.random` unseeded (`tests/codiric.mjs` does, see Q3's notes). Keep the script as a test wired into
`run-all.js` if David agrees (ask with `AskUserQuestion`); also keep `tests/primer-dia.mjs` against
`tests/fixtures/primer-dia-v51.json` green. A tests-only ZIP: no bump.

**As built (R8).** `tests/golden.mjs` (header comment = the manual). `node tests/golden.mjs` compares with
`tests/fixtures/golden-v101.json` and, if it differs, prints the first differences (the step where a path separates, or
«same path, but what the student sees or the model differs» when only the hash moved); `--escriu` rewrites the fixture,
**only for a behaviour change that was meant**; `GOLDEN_N` (walks per start, default 8; the first day has 40) is for
`--escriu` only. Why 8: with 3 the walks missed 8 nodes, with 8 they reach every node the walks of `promeses.mjs` can
(81 of 86), and the fixture stays at 1.1 MB (answers are stored as indexes, `(2)`, not as words: the words are in the
hash). Deviations from the plan are in the §1b row (frozen copy instead of reuse; not wired into `run-all.js`).
**Use it:** after every ZIP that touches `js/engine/` or `content/dialogs/` (§7.1); a ZIP that changes behaviour on purpose
(none of the plan's tasks should) rewrites the fixture and says so. The browser walks of §7.2 are a separate proof.

### L1 — `conversation.ves()`  *(DONE in R9 — kept as history; the code is ground truth)*

**State.** `js/engine/conversation.js:376` `ves(D, model, to, ctx, fix, acceptada = false)`: complexity 46, 6
parameters, the same `if (!D.nodes[to]) throw new Error(...)` three times (plus one at the top), and one `for` loop that
handles four mechanisms: `pla` (plan chooses an activity), `cal` (condition → `sino`), `siJaSap`, `segueix*`
(`seguira()` tries the answer on a copy). After the loop: the no-time rule (`noHiCap`, `defaults.noTime`), the
`acabaSessio` end, and `saltaSiUna`. `ves` is **recursive** (directly, and through `seguira` and `tria`).

**Do.**
- One function per mechanism, each returning the next `to` (or "stop here" plus any mutation of the copied model);
  `ves()` only decides which mechanism applies and keeps the `k > 20` guard.
- A helper that throws when a node is missing. **Name collision:** `conversation.js:360` already defines
  `const node = (D, model)`; the review's suggested name `node(D, to)` cannot be reused. Pick a distinct name (e.g.
  `exigeixNode(D, to)`), keep one error message format (`conversa: el torn ${to} no existeix`).
- Optionally collapse `fix, acceptada` into one options object **only if** every call site (grep `ves(`) is updated and
  the semantics of the default `acceptada = false` are preserved.

**Prove.** `npm run test:full` green; ESLint `complexity` for every new function ≤ 30 (aim ≤ 15); node-path golden traces
(A2 proof) identical.

**As built (R9).** `exigeixNode` + `esMecanisme` + `mecanismeSiJaSap` / `mecanismeCondicio` / `mecanismeSegueix` / `mecanismePla` +
`recorreMecanismes` + `ves` (all in `js/engine/conversation.js`, from ~L366). A mechanism returns the id of the node to go on
from, or `null` (for `mecanismePla`: «the plan was set, stop here»); `recorreMecanismes` chains the first three with `??` (the old
order: `siJaSap`, `cal`, `segueix`), then breaks at a node that is not `pla`, then calls `mecanismePla`. `ves` keeps the no-time
rule (`noHiCap`, `defaults.noTime`), `acabaSessio` and `saltaSiUna`. `fix, acceptada` became `{ fix, acceptada = false } = {}`.
Complexities: `ves` 14, `recorreMecanismes` 12, `mecanismePla` 11, the others ≤ 5. Deviations: none from the plan; the one
optional item (the options object) was done. Docs: `ARCHITECTURE.md` §3.5 has a paragraph on it, `CHANGELOG.md` v102,
`HANDOUT.md` §0.

### A1 — split `js/engine/temporada.js` (one module per ZIP)  *(DONE in R15 — kept as history; the code is ground truth)*

**State.** 1267 lines, 79 `export` lines: season cycle, levels, plan steps (`PASSOS` table at ~L473 and
`planifica` at ~L692), spaced review (`INTERVALS_REPAS`, `repasDe`, `repasPendent`, `escalfament`, …), deviations
(`fluixes`, `desviacio`, `encallat`, …), challenges and choices (`repte`, `triaToca`, `prioritatToca`, `preguntaToca`, …),
close (`tancaSessio`, `fixaFinal`, `guany`, `tanca`). Importers: `conversation.js`, `app.js`, `vistes.js`, `ui/menu.js`,
`ui/progres.js`, `analisi/informe.js`, `simulacio/aran.js`, and **12 test files that do `import * as T from
"../js/engine/temporada.js"`** (plus `tests/contracte.js` loading `nivellDeProva`).

**Do.**
1. Draw the real internal dependency graph first (which functions/consts call which). Propose the 5–6 modules to David
   (e.g. `temporada` core/levels, `passos`, `repas`, `desviacions`, `reptes`, `tanca`) **with a list of which exports go
   where** — the review's names were indicative, the code decides.
2. Keep `js/engine/temporada.js` as a **barrel**: it re-exports everything from the new modules. External importers and
   the 12 tests keep working unchanged; retargeting them is optional and **not part of this task**.
3. One new module per ZIP, in dependency order (leaves first), `test:full` between steps.
4. New modules import siblings with the `?v=<VERSIO>` suffix; no `io`/`voice`/`ui` imports.

**Pitfalls.** Cycles between new modules: top-level `const`s in a cycle hit the temporal dead zone (functions hoist,
`const`s do not). The `no-use-before-define` and `no-shadow` warnings in `temporada.js` (4 + 3) may disappear or move;
do not "fix" them by changing behavior. Constants with David's-decision comments (`MINUTS_CAPITOL`, `PER_NIVELL_PROVA`,
`TRIA_CADA`, …) travel with their comments intact.

**Prove.** `test:full` green after each ZIP; the barrel exports the **same set of names** as before (script: compare
`Object.keys(await import("…/temporada.js"))` before/after); golden traces identical.

**As built (R10, in progress).** *Verified at v102 with acorn (throwaway script, not in the repo):* 94 top-level
declarations + 2 re-exports (`cursEscolarDe`, `minutsSessio`) = 96, 79 exported. Every declaration but `dies` has a module
in the proposal (`A1-PROPOSAL.md`: `base` 25, `tanca` 18, `desviacions` 12, `repas` 8, `reptes` 16, `passos` 14) and the
module graph has **no cycle**: `base` ← `tanca`, `desviacions`, `repas` ← `reptes` ← `passos`. Edges: `tanca` → `base`
(`feta`, `nivellConegut`, `nivellPartida`); `desviacions` → `base` (`nivellPartida`, `totsFets`); `repas` → `base`
(`nivellPartida`, `totsFets`); `reptes` → `repas` (`opcionsAvui`, `repasPendent`, `repasDe`) and `base` (`totsFets`,
`nivellPartida`, `nivellActual`); `passos` → `base`, `repas`, `reptes`, `desviacions`, `tanca`. `tests/engine.js`
checks the imports of **every** `.js` in `js/engine/`, so each new module is covered without touching the test.

*Step 1 — `base.js` (v103):* the declarations moved verbatim with their comments (a new file, so Prettier-clean; the 5
Prettier hunks of `temporada.js` are the ones it had at v102, now 150 lines higher). The file header says it is the leaf.
Seven private names became exports of `base.js` for the other modules and are **not** re-exported by the barrel: `feta`,
`fet`, `fetAbans`, `encaraNo`, `darrera`, `totsFets`, `tandesAvui`. `temporada.js` got, after its imports, one comment line,
an `import { … } from "./base.js?v=N"` of the names the rest of it still uses and an `export { … } from "./base.js?v=N"` of
the 18 public ones. **Each next step adds the same two blocks for its module and removes the names it no longer needs to
import**; the imports disappear when the last module is out and only re-exports are left.

*Step 2 — `tanca.js` (v104):* the 18 declarations of the proposal moved verbatim; `allarga` stays private (only
`tancaSessio` uses it). The header carries the alias `const dies = entre;` with its comment (A1-c: each module that needs
`dies` has its own alias of `entre`; `temporada.js` keeps its own while `PASSOS`, `diaTranquil`, `repasPendent` and
`escalfament` stay there). `tanca.js` imports `copia`, `entre`, and `feta`, `nivellConegut`, `nivellPartida` from `base.js`.
**The name-based dependency list over-reports** (a local variable with the name of a top-level one counts): the barrel's
import line of the first run had `feta`, `nivellConegut` and `compta` that were not used (`no-unused-vars` error), so
after moving a module **prune the imports with `npx --yes eslint@9 js/engine` until it is clean**.

*Pitfalls met, for the next steps:* (1) `estatDe` (`mastery.js`) is used only by `repte`, so it moves to `reptes.js` with
it, and `temporada.js` drops that import then; `copia` and `entre` stay imported by `temporada.js` while any function that
uses them stays. (2) `escalfament` and `DIES_ESCALFA` go to `reptes` (not to `repas`): that is what removes the
`repas ↔ reptes` cycle. (3) `PASSOS` mentions a *local* variable `darrera` and `repetit`: `no-shadow` stays as it is until
`passos` imports them (`temporada.js` has 3 `no-use-before-define` and 4 `no-shadow` today: `repetit`, `darrera`, `compta`, `feta` shadowed by locals of `PASSOS`, `millora` and `reserva`; not fixed by changing behaviour). (4) **Every new module needs its `modulepreload` line in `index.html` and `simulador.html`** (§2.2): `test:full` fails with «modulepreload ≠ els mòduls de js/» until it is there; put it before `temporada.js`'s line, then `node scripts/bump.mjs --empremtes`. (5) The proof of the barrel is
`Object.keys(await import(".../temporada.js"))` sorted, compared with the list taken **before** the step.

*Step 3 — `desviacions.js` (v105):* the 12 declarations moved verbatim, each with its comment block: `TANDES_FLUIXES`,
`DIES_DESVIACIO`, `TANDES_EMBRANZIDA` (with the «Pedagogy step 2» comment that sat above them), `fluixes`, `desviacio`,
`comprovat`, `centesimes`, `baixat`, `errorOpcions`, `SESSIONS_ENCALLAT`, `SESSIONS_FLUIXES`, `encallat`. **`A1-PROPOSAL.md`
is not in the repo** (it lived in the chat of the earlier steps): the list was reconstructed from the edge in the paragraph
above («`desviacions` → `base` (`nivellPartida`, `totsFets`)»), from the name of the module and from the code; it came out as
exactly 12, as the plan counted, and `desviacio` is the only thing `centesimes` and `errorOpcions` call inside the group, so
the module has no edge but `model` and `base`. Moved to `temporada.js` **nothing**; `temporada.js` imports back only the six names that
`PASSOS` and `planifica` use (`desviacio`, `encallat`, `fluixes`, `SESSIONS_FLUIXES`, `TANDES_EMBRANZIDA`, `TANDES_FLUIXES`)
and re-exports the 12. Left in `temporada.js` on purpose: `dies` (alias of `entre`), `resten`, `MINUTS_TANDA`,
`quedenTandes`, `MANTENIMENT`, `DIES_PROBLEMES`, `PASSOS`, … the next modules take them. `copia`, `nivellPartida` and
`totsFets` stay imported by `temporada.js` (other functions use them: `eslint` found no unused import). The 5 Prettier
hunks of `temporada.js` are the same 5 as at v104 (none in the new code). **For step 4 (`repas`):** the 8 declarations
that the plan gives it are, by name and position, `INTERVALS_REPAS`, `repasDe`, `repasPendent`, `OPCIONS_SESSIO`,
`repasFetAvui`, `opcionsAvui`, `recursRepas`, `plaRepas` (between the old L572 and L661; `DIES_ESCALFA`, `escalfament` go to
`reptes`, pitfall 2; **`OPCIONS_SESSIO` shares one comment block with `DIES_ESCALFA`** — the warm-up's — and `opcionsAvui` uses it, so
split that block by name when moving) — **verify the list against the code before moving** (`repasPendent` uses `dies`, so `repas.js` takes
`entre` with its own alias, A1-c; `reptes` → `repas` is the edge for `opcionsAvui`, `repasPendent`, `repasDe`).

*Step 4 — `repas.js` (v106):* the 8 declarations moved verbatim: `INTERVALS_REPAS`, `repasDe`, `repasPendent`, `OPCIONS_SESSIO`,
`repasFetAvui`, `opcionsAvui`, `recursRepas`, `plaRepas` — the list of step 3's note was right as it stood. `plaRepas`
was private; it is now `export` in `repas.js` (`PASSOS` calls it three times) and the barrel does not re-export it (like the
7 names of step 1). The comment block that sat above `DIES_ESCALFA` + `OPCIONS_SESSIO` went with `OPCIONS_SESSIO`;
`DIES_ESCALFA` stayed with a one-line comment. `repas.js` has its own `const dies = entre;` (A1-c); `temporada.js` keeps
its own while `PASSOS`, `diaTranquil` and `escalfament` use it. `temporada.js` still imports `nivellPartida` and `totsFets`
from `base`. The 5 Prettier hunks of `temporada.js` are the same as at v105 (none in the new code). **For step 5
(`reptes`):** the region from `DIES_ESCALFA` to `preguntat` has **17** declarations (`DIES_ESCALFA`, `escalfament`, `repte`,
`demanaRepte`, `TRIA_CADA`, `TRIA_IGUAL`, `triaToca`, `triat`, `acompanyant`, `reserva`, `PRIORITAT_CADA`, `prioritatToca`,
`prioritzat`, `PREGUNTA_PAUSA`, `enPausa`, `preguntaToca`, `preguntat`), the plan says 16 for `reptes` and 14 for `passos`
(and the region of `PASSOS` has 13 + the `dies` alias = 14): one name sits on the other side of the count (or the plan counted
`dies` in `passos`). It does not change the design; decide it with the edges (`reptes` → `repas`: `opcionsAvui`, `repasPendent`,
`repasDe`; → `base`: `totsFets`, `nivellPartida`, `nivellActual`; `estatDe` of `mastery.js` moves with `repte`) and say which
way it went. `escalfament` calls `triaToca` (inside the same module) and `repasPendent`/`opcionsAvui`/`repasDe` (from `repas`).
Check what `PASSOS` and `planifica` import from `reptes` before moving (pitfall 3: the `no-shadow` of `darrera`/`repetit`).

*Step 5 — `reptes.js` (v107):* the 16 declarations moved verbatim, in their old order: `DIES_ESCALFA`, `escalfament`, `repte`,
`demanaRepte`, `TRIA_CADA`, `TRIA_IGUAL`, `triaToca`, `triat`, `acompanyant`, `PRIORITAT_CADA`, `prioritatToca`, `prioritzat`,
`PREGUNTA_PAUSA`, `enPausa`, `preguntaToca`, `preguntat`. **The discrepancy flagged by step 4 (17 names in the region, 16 in the
plan) is `reserva`:** it calls `resten` and `MINUTS_TANDA`, which `quedenTandes` (a step's business) also uses and which are
`passos`'s, and nothing in `reptes` calls it, so it stays in `temporada.js` for step 6 (`passos` = 13 names of the `PASSOS`
region + `reserva` = 14, with `dies` not counted, as the plan counted). `acompanyant` and `enPausa` became exports of
`reptes.js` (`PASSOS` calls both, `planifica` the second) and are not re-exported by the barrel. `temporada.js` now imports
only `entre` (for its `dies`), the 9 names of `base` it still uses (`CALC_VEGADES`, `darrera`, `encaraNo`, `fet`, `fetAbans`,
`maxim`, `nivellActual`, `nivellPartida`, `tandesAvui`), 6 of `desviacions`, 3 of `repas` (`plaRepas`, `repasFetAvui`,
`repasPendent`) and 3 of `reptes`; `copia`, `estatDe`, `totsFets`, `opcionsAvui` and `repasDe` are no longer imported there.
*What is left in `temporada.js` for step 6:* the header comment, `dies`, `resten`, `MINUTS_TANDA`, `quedenTandes`, the long
comment of the steps, `MANTENIMENT`, `DIES_PROBLEMES`, `PASSOS`, `repetit`, `millora`, `pissarres`, `DIES_TRANQUIL`,
`TREU_TRANQUIL`, `diaTranquil`, `planifica`, `reserva` (14 declarations, ~330 lines after the imports). When step 6 is done
`temporada.js` is **only** the header comment, the re-exports of `dies.js`/`temps.js` and the barrel (the §9 goal «a thin
barrel over 5–6 modules»); the imports from the other modules then disappear except the ones `passos.js` needs itself. Prune
the unused imports with `npx --yes eslint@9 js/engine`, as in the earlier steps. The 5 Prettier hunks of `temporada.js` are the
same 5 as at v106: they fall in `PASSOS`/`planifica`, so they move to `passos.js`, **a new file that must then be
Prettier-clean**: format those hunks by hand while moving (§7.1 step 3).

*Step 6 — `passos.js` (v108):* everything left after the imports of `temporada.js` moved as one block, in its old order: `dies`
(alias of `entre`, A1-c), `resten`, `MINUTS_TANDA`, `quedenTandes`, the comment of the steps, `MANTENIMENT`, `DIES_PROBLEMES`,
`PASSOS`, `repetit`, `millora`, `pissarres`, `DIES_TRANQUIL`, `TREU_TRANQUIL`, `diaTranquil`, `planifica`, `reserva` — the 14
declarations of the plan (not counting the alias). The long comment of the steps sits **above `MANTENIMENT`'s own comment**,
as in the old file (it described `PASSOS` and ended up two comments above it): moved as it was; L4 will tidy it. `temporada.js`
dropped the 5 `import` statements that only the moved code used and the one of `entre`; its two `export … from` of `dies.js` and
`temps.js` stay, and so does the header comment (the API list of the season: it is still true and is the entry point of the
barrel). Nothing is left to the order of evaluation: the module graph has no cycle (`base` ← `tanca`, `desviacions`, `repas` ←
`reptes` ← `passos`). **A test gap found by this step:** `tests/ui.js` (the `simulador.html` check) followed only `import` statements, and `passos.js` is reached only through the barrel's `export … from`, so it failed with «modulepreload ≠ els mòduls de js/simulacio/pagina.js» although the page was right; the regex now takes `import` and `export` (`tests/ui.js`, one line, shipped in this ZIP). **Facts for A2:** the decision logic of the plan lives now in one file, `js/engine/passos.js`
(`PASSOS`, ~160 lines, and `planifica`), next to the mechanisms of `conversation.js` (L1); the helpers it calls are in
`desviacions.js`, `repas.js` and `reptes.js`. `tests/engine.js` checks the imports of every `.js` of `js/engine/`, so `passos.js` is
covered; `tests/versions.js`, `tests/ui.js` and `tests/empremtes.mjs` needed the `modulepreload` line and the fingerprints (done).

### A2 — decision logic to JS; JSON = text + connections

**State.** What happens at a point of the conversation is spread over **three places**: the dialog JSON (conditions
`cal`/`sino`, `siJaSap`, `segueix*`, `buit`/`buitTandes`, `araNo`/`sensAraNo`, `saltaSiUna`, text variants `millora`,
`dominat`, `senseNovetats`, `simple*`; about 23 `"pas"` occurrences across the dialogs — re-count), the `PASSOS`
table in `temporada.js` (what each plan step decides), and the loop of `ves()` that joins them (`condicio()` maps the
names `valoracio, tria, prioritat, pregunta, altreTema`). To know what happens today you must read all three.

**Target.** `content/dialogs/*.json` contain only: node ids, `type`, texts (including text *variants*), answers with
their `to`, effects/`results` as data, and static connections. **Every rule that decides *whether* a node is shown,
*which* successor is taken, *which* text variant is said, or *what* a plan step does lives in JS** (the plan-steps
module from A1 plus the `conversation` mechanisms from L1).

**Procedure.**
1. Classify every key of the vocabulary (`NODE_KEYS` in `tests/dialogs.js`, 26 keys; the table in `ARCHITECTURE.md` §3.5) as **(a) text**, **(b) static connection**, or
   **(c) decision**. Only (a) and (b) may stay in JSON.
2. Produce the **table «step → where it lives → what it decides»** — this is the cheap option from the review and
   is needed anyway; put it in `ARCHITECTURE.md` (§3.5/§4.1 or its annex after D1).
3. **Propose the design to David before coding** (§6, A2-a): how a JSON node refers to a JS rule without coupling
   JSON to JS internals — the two candidate shapes are (i) a node carries only a *named handle* (`"rule": "tria"`) and
   a map of *named exits* (`"exits": {"yes": "n12", "no": "n13"}`), with JS mapping handle → predicate and choosing the
   exit by name; (ii) the successor decision table lives wholly in JS keyed by node id. Compare: where a content author
   (David) edits, how `tests/dialogs.js` still validates reachability, effect on `segueix*` grouping (A3), and cost.
4. Implement in small ZIPs (e.g. one mechanism family per ZIP). Update `tests/dialogs.js` reachability
   (`tests/dialogs.js:122–124` currently derives edges from `buit`, `buitTandes`, `sino`, `segueixSino`, `araNo`,
   `temes.to`) and A3's allow-list **deliberately** in the same ZIP as each schema change.

**Design taken (R16, David's answers A2-a/A2-b).** A node that decides carries `regles: [{ regla, args?, sortides }]`,
in order. `regla` names an entry of `REGLES` (`js/engine/conversation.js`), which holds the logic and returns `null` (the
turn stays; the next rule is tried; with none left the node is the one to say, choose or plan) or the name of an exit;
`sortides` maps exit names to node ids (the connections, which stay in the JSON, so the graph is still read and edited
there and `tests/dialogs.js` still derives reachability from the JSON alone). `args` holds a rule's data parameters. The
test's table `REGLES` lists the exits each rule may leave by; the engine throws for an unknown rule or a missing exit.
End state of the vocabulary: text keys, `options`, `temes`, `skill`, `activity`, `results`, `regles` (+ the three open
flags of §6 A2-c). Rules to land, one family per ZIP: (1) conditions `valoracio`, `tria`, `prioritat`, `pregunta`,
`altreTema`, exit `sino` — **DONE, v111**; (2) `jaSap` — **DONE, v112**; (3) `segueix`; (4) `pla` (the step in `args.pas`). The table «step →
where it lives → what it decides» (procedure step 2) goes into `ARCHITECTURE.md` §3.5 when family 4 lands, when every
rule has a name.

**Hard constraints.** Node ids are persisted (§2.5): untouched. Student text untouched (rule 3.2). Topics stay
«only data» (`CLAUDE.md`: a topic is its entry in `content/temes.json`; never a topic name in a dialog).

**Prove — golden node-path traces** (built by G1, R8: `npm run golden`). *Before touching anything* (Phase 1), write a one-off script that, for each of the
three dialogs, each topic in `content/temes.json` and a fixed set of seeds, replays the walk used by
`tests/promeses.mjs` / `tests/temes-temporada.mjs` / `tests/capitols.mjs` and saves the sequence of `convo.path` ids
(and the final model) to a fixture. After each A2 (and A1/L1) ZIP, the same script must reproduce the fixture
**byte-identical**. Keep the script (as a test, if David agrees) — it is the proof for the whole engine refactor.
Also `tests/primer-dia.mjs` against `tests/fixtures/primer-dia-v51.json` must stay green.

### L2 — the 14 functions over complexity 30 in `js/`

All 14, measured with `complexity` ≥ 31 (`npx --yes eslint@9 js`):

| Cx | Function | Location | Split hint (read the code; these are starting points) |
|----|----------|----------|--------|
| 51 | `vista` | `js/vistes.js:164` | one function per view type; `vista` dispatches |
| 48 | arrow | `js/simulacio/enunciats.js:152` | **done in v120** (table `ENUNCIATS`) |
| 46 | `ves` | `js/engine/conversation.js:376` | **done by L1** |
| 45 | `informe` | `js/analisi/informe.js:715` | **done in v121** (six section functions) |
| 43 | `deixemDosDies` | `js/analisi/informe.js:652` | **done in v122** |
| 41 | `falla` | `js/io/retorn.js:113` | **done in v123** (one validator per field family; `tests/retorn.js` pinned first) |
| 38 | `efectesDe` | `js/engine/conversation.js:955` | **done in v124** (`tests/efectes.mjs` pinned first) |
| 37 | `retorn` | `js/engine/conversation.js:829` | **done in v125** (`tests/retorn-motor.mjs` pinned first) |
| 36 | `vistaHTML` | `js/ui/screen.js:149` | per view type → HTML |
| 35 | `opcionsDe` | `js/analisi/informe.js:222` | **done in v122** |
| 34 | `diu` | `js/engine/conversation.js:309` | per turn type |
| 32 | `onSEquivoca` | `js/analisi/informe.js:480` | **done in v122** |
| 32 | `fesla` (generator) | `js/simulacio/aran.js:280` | per phase of the walk |
| 31 | `pinta` | `js/app.js:420` | per screen region |

**Method.** Start with the three worst (`vista`, `enunciats` arrow, `informe`), then the rest. Within a file, extract by
*case* (a table or a `switch` of small functions), not by arbitrary line ranges. Before splitting a function with thin
test coverage, **pin its behavior**: `vistes.js` (pure) has `tests/vistes.mjs`; `informe.js` has `tests/informe.mjs`;
for the others add a characterization test that feeds representative inputs and compares to a fixture recorded from the
*current* code, then refactor.

**Prove.** `npx --yes eslint@9 js` reports **0 `complexity` warnings**; `test:full` green; browser walks (§7.2) pass for
`vistaHTML`/`pinta` (they render). Re-run `npm run format`.

### L3 + L5 — `app.js`: `arrenca()` and the glossary  *(DONE in R33 — kept as history; the code is ground truth)*

**State.** `js/app.js` `export async function arrenca()`, ~148 lines (L891–1038): DOM labels, listeners, JSON loading,
memory (model load/continuation), notices, return from an activity.

**Do (L3).** Split into `pintaMarca`, `connectaEsdeveniments`, `carregaContingut`, `carregaMemoria`; `arrenca` calls them
in order and nothing else. **Preserve the order of awaits and side effects exactly** (content before memory before first
paint; listeners attached before the first user action can fire). Module-level state (`let D, DS, R, …`) stays where it is.

**Do (L5, glossary — not renaming).** A comment block at the top of `app.js` (and a one-line pointer where the names
are imported in other files), plus a short glossary in the new `ARCHITECTURE.md` core (D1). Contents:

| Name | Meaning | Where |
|------|---------|-------|
| `D` | the dialog on screen (`model.convo.dialog`); also the dialog parameter of every `conversation.js` function | `app.js:65`, `engine/conversation.js` |
| `DS` | the dialogs by id: `primer-dia`, `capitol`, `manteniment` | `app.js:66` |
| `R` | the resources by id (`content/resources.json`); `ctx.R` inside the engine | `app.js:67` |
| `C` | `import * as C` of `engine/conversation.js` | `app.js`, `vistes.js`, `simulacio/aran.js` |
| `P` | `import * as P` of `pestanyes.js` (**different** local `P = PERSONES[…]` in `simulacio/pagina.js`) | `app.js:24` |
| `T` | the screen's sentences (`voice/templates.ca.js`); **in `tests/*` `T` is the `temporada.js` namespace** | `ui/*.js`, `vistes.js`, `app.js` |

Verify each row against the code before writing it (these were read on v101). Renaming is explicitly **not** in scope.

**Prove.** `test:full` + the browser walks; lint (`no-shadow` count must not increase). L3 and L5 touch the same file:
ship together.

### L4 — chronicle comments, single pass

**State.** In `js/`: ~122 lines mention «David»; ~75 reference audits/reviews/versions (`audit B1`,
`review «…», S1`, `version 98`, dated decisions). `CLAUDE.md` already forbids this style («Comments say *why* and the
invariants, never the project's history»), so the pass enforces an existing rule.

**Rewrite each such comment as «rule + reason».**
- Remove: dates, `version N`, audit/review ids (`E2`, `B1`, `A3`, `P5`, `S1`, …), session stories, quoted chat.
- Keep: the invariant, the *why*, and a bare **«David's decision»** where nobody should change the rule without asking
  (`CLAUDE.md` convention).
- Before deleting a historical fragment, check `CHANGELOG.md` already records it (`grep` the audit id / version); if
  not, add one line to the current entry rather than lose it. Do not bloat the 121 KB file.
- **Scope:** `js/` only (not `tests/`, not `CHANGELOG`, not content JSON). Leave commented-out pilot code (rule 3.3).

**Mechanical proof that only comments changed** (do this; it is cheap). Parse every `js/**/*.js` before and after with
`acorn` (`npx --yes acorn` or `npm i acorn` in a temp dir; `ecmaVersion: 2023, sourceType: "module"`), serialize the AST
**without positions/comments** (`JSON.stringify(ast, (k, v) => (k === "start" || k === "end" ? undefined : v))`) and
assert the two are byte-identical for every file. Then `npm run format`, `test:full`, `node scripts/bump.mjs`.

Single ZIP (one bump) — David chose «passada única». If the diff is too large to review, split by *folder* (still one
version bump for the whole series, `--empremtes` between ZIPs of the same unpublished version).

### D2 — correct the §2 layer diagram

**State.** The diagram misplaces `analisi/informe.js`, `exits.js`, `estetiques.js` under `js/io/`; lists `ui/` and
`temps.js` twice; the rule `ui → voice → engine ← io` ignores `analisi/`, `simulacio/`, `vistes.js`, `pestanyes.js`,
`webs.js`, `app.js`.

**Do.**
1. Generate the **actual import graph** with a throwaway script (parse `import … from "…"` specifiers across `js/`;
   map each file to its folder/layer; print the layer→layer edge set). Write the diagram and rule *from that output*,
   after A1 has created the new engine modules.
2. Redraw §2 from the real folders (`engine/`, `io/`, `voice/`, `ui/`, `analisi/`, `simulacio/`, plus top-level
   `app.js`, `vistes.js`, `pestanyes.js`, `webs.js`, `versio.js`, `main.js`); every file in exactly one place, no
   duplicates, status tags (`[done]`, `(later)`) kept only where still true. Extend the dependency rule to **all**
   layers as a list of allowed edges.
3. *Propose* (do not implement) turning that rule into a test next to `tests/engine.js`'s import check; if David says
   yes, it is a separate ZIP.

### D1 — split `ARCHITECTURE.md` (125 KB → core < 20 KB + annexes)

**Measured section sizes:** §0 2.2 KB · §1 2.6 · §2 5.1 · §3 18.0 · **§4 47.8** · §5 5.5 · §6 2.0 · §7 16.2 · §8 4.9 ·
§9 0.6 · §10 3.6 · §11 0.3 · §12 11.5 · §13 4.6.

**Do.**
- **Core `ARCHITECTURE.md` (< 20 KB)**: purpose, repository/deployment (§0–§1), layers + dependency rule (§2, from D2),
  the **axioms** (never overwhelming; Maryam converses and routes and never asks maths of her own; deterministic engine,
  replaceable narrator; no backend/no personal data; pure engine — `CLAUDE.md` «Axioms»), a **summary** of the content
  model (§3) and of the return protocol (§7), the one-letter glossary (L5), the step table from A2, and an **annex index
  with a «§ → file» map**.
- **Annexes** in `docs/architecture/` by topic, e.g.: content model (§3), learner model & series (§4 — 47.8 KB; split
  again, e.g. memory vs seasons/chapters), engine decisions + intents (§5–§6), return protocol (§7), continuation code
  (§8), tests (§10), screen (§12), simulation (§13), plus phase-2 hooks (§9) and content (§11) where they fit.
- **Keep section numbers unchanged inside the annexes.** Code comments, tests and docs cite «ARCHITECTURE §4.1», «§3.5»,
  «§7.5», «§13»… (`tests/dialogs.js`, `tests/resources.js`, `tests/contracte.js`, `scripts/contracte.mjs`,
  `js/**`). The «§ → file» map in the core makes every such citation resolvable. `grep -rn "ARCHITECTURE" js tests scripts`
  and confirm none **reads** the file (`readFileSync` of it) — they should only cite it; if one reads it (A3's doc check),
  update it to read the annex. **A3's check** (`tests/dialogs.js`, the block before the final `if (errors.length)`) opens
  `ARCHITECTURE.md` and looks for the line `### 3.5 `: when §3.5 (with its «Node keys» table) moves to an annex, point it at that
  file; it must still fail if a key has no row.
- Keep **the file name `ARCHITECTURE.md`** (cited by `CLAUDE.md`, `HANDOUT.md`, `README.md`). Update `CLAUDE.md` and
  `HANDOUT.md` pointers (`Read first`) and the `docs/` index if there is one.
- Move text verbatim; do not rewrite content during the move (one reviewable change); fix only what other tasks already
  require. Relative links must resolve (script a link check).

**Prove.** `wc -c ARCHITECTURE.md` < 20480; every old `## N` / `### N.M` heading still exists exactly once somewhere
under `docs/architecture/` or in the core; link check passes; `test:full` green (A3's doc check included).

---

## 6. Points to ask David (with `AskUserQuestion`, grouped)

| ID | Question | Options |
|----|----------|---------|
| Q1-a | Upload gate and `CAPITOLS_RAPID` | **ANSWERED: keep `CAPITOLS_RAPID=1` in the gate** (as today) |
| Q1-b | Fast-tier boundary after the sequential measurement | **ANSWERED: none of them** (only `engine.js`, `promeses.mjs`) |
| A1-a | The proposed list of modules and which exports go where | **PROCEEDED ON THE PROPOSAL** (`A1-PROPOSAL.md`, 6 modules): David sent it with «continua amb A1» on 2026-12-19; not a separate answer to the dialog. If he wants another split, say so before the next ZIP: `base.js` is a leaf and moves nothing else |
| A1-b | `base.js` mixes levels and «what has been done»: a 7th leaf `fets.js`? | **Taken as the proposal recommends: no, one `base.js`** (~240 lines, both groups are leaves). David may reverse it: it is a move of 9 functions |
| A1-c | `dies` (a private alias of `entre`) is used by several modules | **Taken as the proposal recommends:** each module that needs it imports `entre` from `dies.js` itself (`import { entre as dies }` where that keeps the code identical); `base.js` does not export an alias |
| A2-a | Design of «JSON = text + connections» | **ANSWERED (2026-12-20): named handle + named exits** (recommended option) |
| A2-b | `segueix*` grouping (A3 follow-up) | **ANSWERED (2026-12-20): disappears with A2** (rule `segueix` with arguments and one exit) |
| A2-c | What to do with `araNo`, `sensAraNo`, `saltaSiUna` (not routing at entry) | **ANSWERED (2026-12-20, David): the plan's proposal.** (was: OPEN, for family 4.** Proposal to bring then: `araNo` → an exit of the `pla` rule; `sensAraNo` and `saltaSiUna` stay as node flags read when the turn is shown, unless a better shape appears |
| G1-a | Wire `tests/golden.mjs` into `run-all.js` (the upload gate)? | **Recommended: not during the plan** (run by hand, §7.1); wire it when the plan ends only if David wants a permanent guard, with the rule that a behaviour change rewrites the fixture |
| F1 | **DONE (v118).** `npm run format` would reformat 14 `js/` files (15 at v101; `temporada.js` became clean with A1) (plus `scripts/`, `tools/`) that are not Prettier-clean at v101 | **Recommended:** a ZIP of its own, formatting only, before L2 (behaviour-preserving; one bump; golden identical); until then every ZIP formats only the code it adds · or leave them as they are |
| D1-a | Annex layout | **ANSWERED (2026-12-21, David): by topics, `docs/architecture/`, as proposed** (11 files; §4.1 cut in three at paragraph boundaries) |

Everything else is already decided in §1.

---

## 7. Per-ZIP checklist

### 7.1 Before building the ZIP

1. `git fetch`; build on the current `origin/main` (rebuild if `main` moved).
2. Code compiles/loads: `node tests/run-all.js` (after Q1: `npm test`) while iterating. **If the ZIP touches `js/engine/` or
   `content/dialogs/`: `npm run golden` must print «Golden correcte» (G1).**
3. `npm run lint` → **0 errors**. **Do not run `npm run format` as it stands:** it is `prettier --write .` and at v101 it reformats 15 files of `js/` (plus `scripts/`, `tools/`) that were already not clean, which a refactor ZIP must not do (§6 F1). Format only the code you add: `npx --yes prettier@3 --check js/<file>.js`, and apply by hand the hunks of `prettier` that fall inside your new code.
4. If any served `.js`/`.css` changed: `node scripts/bump.mjs` (or `--empremtes` for the same unpublished version).
   If none did, no bump (§2.2).
5. `CHANGELOG.md` entry (only when the version was bumped); docs updated (rule 3.7); **`OPTIMIZATION.md` marked up (§1b): status row, revision log line,
   new revision number.**
6. **`npm run test:full`** (after Q1; before Q1: `node tests/run-all.js` with `CAPITOLS_RAPID` unset if you can, else say
   you used it). Report the result to David in Catalan.
7. ZIP = `git status --short` files (new ones too), paths from the repo root, **no wrapping folder**, no `.github/`.
   Name: `GUIA-<task>-v<N>.zip`.

### 7.2 Browser walks (Python Playwright; needed for L2/L3/L5 and anything that renders)

```
(python3 tests/navegador/servidor.py . 8765 > /tmp/serv.log 2>&1 &); sleep 1.5; python3 tests/navegador/escenaris.py
# also capitols.py, paraules.py, menu.py, eines.py, vel.py
pkill -f "servidor.py . 8765"
```

The server applies `_headers`. If Playwright or its browsers cannot be installed in your environment, say so and give
David the exact commands to run in his Codespace instead; do not skip silently.

### 7.3 Measure the tiers sequentially (Q1)

```
for f in tests/*.js tests/*.mjs; do
  [ "$(basename "$f")" = run-all.js ] && continue
  s=$(date +%s.%N); CAPITOLS_RAPID=1 node "$f" >/dev/null 2>&1; rc=$?
  printf "%7.1f s rc=%s %s\n" "$(echo "$(date +%s.%N)-$s" | bc)" "$rc" "$f"
done | sort -rn | head -15
```

Note: some test files may be designed to run only through `run-all.js` (shared state). If one misbehaves standalone, time
it through `run-all.js` with the others stubbed out instead of drawing conclusions from the failure.

---

## 8. What David must do by hand (workflows)

`.github/` inside a ZIP is ignored; these are edited in GitHub's web UI. Give him numbered steps each time.

1. **Upload gate** — `.github/workflows/unzip-upload.yml`, step «Executa les proves»: replace
   `node tests/run-all.js` by `npm run test:full` (keep `continue-on-error: true` and the `CAPITOLS_RAPID: "1"` env: Q1-a answered «keep»). Add, in the same job and with the same «if it fails, nothing of the ZIP is kept» logic, a
   lint step: `npx --yes eslint@9 . --quiet`. Do this **after** the Q2 fix ZIP is merged.
2. **Nightly full run** — new file `.github/workflows/tests-nit.yml` (copy the action pins from `unzip-upload.yml`):

```yaml
name: Proves completes (cada nit)
on:
  schedule:
    - cron: "47 2 * * *"
  workflow_dispatch:
permissions:
  contents: read
jobs:
  proves:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm run test:full
      - run: npx --yes eslint@9 . --quiet
```

   It commits nothing, so the «no skip tags» rule is moot; it needs no sibling checkouts unless `tests/germans.mjs`
   fails without them (the upload gate does not check them out and passes — verify, don't assume).
3. **Files removed from the code are never deleted by the workflow** (`unzip-upload.yml` never deletes): when a task
   leaves a dead file (e.g. after D1 moves text, or A1 renames), list it for David to delete by hand in the web UI.

---

## 9. Definition of done (whole plan)

- `npm test` < 10 s; `npm run test:full` green; both documented; the upload gate runs `test:full` + lint-errors.
- `npm run lint`: 0 errors; **0 `complexity` warnings in `js/`**; no new `no-shadow`.
- `temporada.js` is a thin barrel over 5–6 `js/engine/` modules; `ves()` and `arrenca()` are index functions.
- Dialog JSON contains only text and connections; the 26-key (or reduced) vocabulary is frozen by a test and
  documented; a «step → where it lives → what it decides» table exists.
- No audit ids, versions, dates or quoted chat in `js/` comments (except bare «David's decision» markers).
- `ARCHITECTURE.md` < 20 KB core + annexes; §2 matches the folders and states the rule for every layer; the dangling
  reference is gone; the one-letter glossary is documented.
- Golden traces / characterization tests prove behavior identical to v101 at every step.
- Every row of the §1b progress log is `DONE` (or `DROPPED` with a reason), and the file's revision number reflects the
  last of them.
