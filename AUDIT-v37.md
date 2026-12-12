# AUDIT — `guia` (Mates-PRO), page version 37 — 2026-12-12

Cold-start brief for a Claude session. Audit of the whole repository at `VERSIO = 37`. Talk to David in Catalan;
this file stays in English. Everything marked **verified** was reproduced, not inferred from reading.

Review artifact with David's decisions: «Mates-PRO · Auditoria del codi (versió 37)»,
https://claude.ai/artifact/2NUbQP2PKbvAxMjdguQybv, slug `0b18c341-6d97-4dbf-9b60-e9cd18394401`.
- db `decisions/<id>` `{resposta: "si" | "no" | "despres" | "parlem" | null, comentari, actualitzat}` (David's answer).
- db `replica/<id>` `{text}`: Claude's answer, shown under the point as «Resposta de Claude».
- On «Revisa artifact»: `db_list decisions`, answer every point in `replica/<id>`, do what was approved (`si`), bump
  `VERSIO` if a served file changes, run all tests, deliver one ZIP (paths from the repo root).
- These artifacts are private to the account that published them. If this slug is unreachable, republish the page and
  declare `{"db":{"rules":[{"path":"","read":"view","write":"admin"}]},"user":{}}`.

## 0. Baseline (what is fine, no action)

- The engine is truly pure (no DOM, no clock). `tests/engine.js` walks 493 224 complete paths without error.
- `js/io/retorn.js` `llegeix` is strict (token, sizes, ranges) and rejects anything unexpected.
- The student screen escapes every text (`narrator.esc`/`html`, `screen.tx`, `textContent` in `pintaCapitol`).
- Codes v1: CRC-16 + canonical re-encoding check. `store.js` never throws and migrates schema 1 → 2.
- Tests: `node tests/run-all.js` → 12 green lines (~23 s). Browser: `escenaris.py` 81/81, `capitols.py` 45/45,
  `paraules.py` 9/9, `menu.py` OK. ESLint with core rules (`no-undef`, `no-unused-vars`, `no-use-before-define`,
  `no-shadow`…): 0 errors, 15 warnings, all in `js/app.js`.

## 1. Bugs

### B1 — severe — 15-minute chapter: «Sí, en faig més» → «Ja domines tots els passos» and an endless loop (verified)

Repro (engine, node): season under way, `nivellInicial = 5` (today's level 6 = `repas.full5.problemes`, `minim: 3`),
`avui.minutes = 15`. Return 2 questions → node `pocs` → option «Sí, en faig més» (`@activitat`) → node `complet`
(«Ja domines tots els passos d'aquesta temporada!») → «Que bé!» → `final` (null) → `veure` (null) → `practica` (null) →
`complet` again, for ever. Same class of failure, milder, with `consolida` (`repas.full5.primer_grau`): «En faig més»
skips to `practica2`.

Three causes:
1. `conversation.retorn` pushes the short visit to `avui.done` **before** the `minim` check; `tandesAvui` (temporada.js)
   counts it as a set, so `tanda()` is false with `limit = 1`.
2. `tria` with `to === "@activitat"` → `ves(pla node)` deletes `convo.pla` and **re-plans** instead of reopening the
   same activity (for `consolida`, `fet()` is now true too).
3. In `content/dialogs/capitol.json`, `practica.buit = "complet"` conflates «no level left» (`n > maxim`) with «no set
   left today».

Proposal: (1) keep the chosen plan next to `convo.activitat` (e.g. `convo.plaActivitat`) and reuse it on `@activitat`,
no re-planning; (2) a visit that ended in `pocs` does not count as a set; (3) `complet` only when every level is
mastered (separate the two «empty» cases, e.g. a distinct `buit` for «no set today» → `tancament`); (4) new test (P2).

### B2 — medium — «Hola de nou!» says we will repeat the first-day conversation (stale text)

Every returning student on a later day gets the `benvinguda` view with template `aprenent` (`js/voice/templates.ca.js`):
«Encara estic aprenent a preparar les sessions següents. De moment, podem tornar a fer la conversa del primer dia.»
False since page version 32: «D'acord, comencem» → `triaDialeg` → `capitol` («Continuem la teva temporada
d'equacions»). Proposal: a new template for a season under way; keep the current one for no season. New student text →
sentence-by-sentence review artifact.

### B3 — medium — «Victòria: … resolts a la primera» is false since version 21

`bona` = solved at the first **or second** attempt, no help (`INTENTS_BONA = 2`). But `T.exVictoria` = «{n} exercicis
resolts a la primera, sense ajuda»; the analyser shows «Bé a la 1a» / «bé a la primera» (`pagina.js`) and «Bé a la
primera %» (`informe.js` CSV headers). Contradicts David's C2 («optimistic but honest»). Options: A) change the texts
(«ben resolts, sense ajuda») — recommended; B) make Victòria count only `intents === 1`. David picks in the comment.

### B4 — minor — rich code: on the day a season closes, the new season's sessions lose their detail too

`codiric.compacta` summarises sessions by date: `tancada(historial, day)` = `inici ≤ day ≤ fi`. If a season closes and
another starts the same day («Vull fer una mica més» after `acabada`, `curs-nou`, «Prefereixo tornar a començar»),
the new season's sessions of that day are also turned into `resumSessio` (no `done`, no questions). Verified with a
node script. Proposal: stamp each session with its season number when it ends (`sessio.temporada = n`) and summarise by
number; sessions without it keep the date rule.

## 2. Security

### S1 — severe — analyser: a crafted code runs script in the teacher's browser (verified)

A TM2 code is just deflate + base64url of JSON: anyone can craft one. `js/analisi/pagina.js` interpolates
code-derived fields without `esc`: `t.n`, `t.fets`, `t.capitols`, `t.talls`, `num(t.nivell)`, `num(t.maxim)` (from
`model.historial` via `informe`), both in the class table and in `fitxa`. Repro: `historial[0].capitols =
'<img src=x onerror="document.title=\'XSS\'">'` → in Chromium the page title became «XSS». Impact: script on
`guia.step-quiz.net` with access to every code the teacher pasted.

Proposal: (1) escape every interpolation in `pagina.js`, numbers included (one helper, e.g. a tagged template that
escapes by default); (2) validate the decoded model in `descodificaRic` (types, ranges, `YYYY-MM-DD` days; else
`illegible`); (3) CSV: prefix `'` to cells starting with `= + - @` (formula injection); (4) tests with crafted codes.

### S2 — improvement — security headers in `_headers`

None today. A CSP would have stopped S1 even with an escaping hole. Proposal: `Content-Security-Policy` with
`script-src 'self'` + hashes of the four inline scripts of `index.html` (colour, import map, error log, watchdog),
`connect-src 'self'`, `frame-ancestors 'none'`; `X-Content-Type-Options: nosniff`;
`Referrer-Policy: strict-origin-when-cross-origin`. `tests/ui.js` checks the hashes match the scripts.

## 3. Robustness

### R1 — medium — a saved model that does not fit new content blocks the page for ever (verified)

`app.js comenca` only checks that `convo.node` exists. Any engine exception at start-up (e.g. `convo.pla.resource`
renamed in a later `resources.json` → `torn` throws «recurs desconegut») leaves the page at «La pàgina no s'ha pogut
carregar bé» (`#vigia`, «fase: memoria»), also after reloads. Verified in Chromium. The only exit is «Començar de nou»,
which wipes everything. Proposal: `try/catch` around `actual()`; on failure drop `convo` and `pending` (as already done
when the node is missing), show `benvinguda`, keep the rest of the model.

### R2 — minor — an engine error during a click leaves a blank screen

In `pas()` the turn has already faded out (`.marxa`) when the engine runs; an exception draws nothing and leaves the
model half-done. Proposal: `try/catch` in `pas()`: `model = hist.pop()` and show the `error` view with the detail.
Together with R1.

### R3 — minor — end of year: every click deep-copies ~712 KB several times (measured)

A full school year (179 sessions × 3 activities × 10 questions) is ~712 KB of JSON; `copia` (JSON round trip) takes
4.6 ms here (~20 ms on a modest phone). One step makes 5–8 copies (`aplica`, `temporada`, `ves`, `tancaSessio`,
`registra`…), then `JSON.stringify` to `localStorage`, and pushes the whole model to `hist` for «Enrere» (~30 steps ×
712 KB ≈ 20 MB). Proposal: copy once per step (inner functions mutate that copy); `hist` keeps only what changes
(`convo`, `avui`, `pending`, `dema`, `temporada`, touched skills). Now or later, David decides.

### R4 — minor — `descodificaRic` inflates everything before checking the size

`MAX_BYTES` (8 MB) is checked after full decompression: a small crafted code (deflate bomb) can take tens of MB before
being rejected, analyser included. Proposal: count bytes while streaming and abort past the limit. Together with S1.

## 4. Clean code

### C1 — the active-minutes computation exists three times

`temporada.minutsSessio`, the inline loop in `informe()` and `exits.minutsPerDia` do the same (Maryam's page with
`pausaConversa`, each activity with its `pausa`, `resum` sessions via `minutsActius`). Counting questions including
`resum` sessions is repeated in four places (exits, informe ×3). Proposal: one function each in `temps.js`, used by
all three modules.

### C2 — date arithmetic in five places

`avui()` in `app.js` and `pagina.js`; `cursEscolar` (app.js, server clock via `desfase`) vs `cursEscolarDe`
(temporada.js, local day) — can disagree; `informe.seguent` duplicates `exits.diaMes`; `temporada.js` imports
`exits.js` only for `numero`. Proposal: `js/engine/dies.js` (`numero`, `text`, `seguent`, `diaSetmana`,
`cursEscolarDe`), one clock source for the day.

### C3 — `app.js` is too big

~800 lines, ~15 module-level mutable variables; mixes conversation, menu, colours, progress bar, animation; ESLint
`no-use-before-define` on `LS`, `VOCABS`, `R`, `temes`, `pausaConversa`, `model`; `actual()` has side effects (creates
the session with `nova` and saves). Proposal: split `js/ui/menu.js`, `js/ui/progres.js`; one state object; `actual()`
pure, the new session as an explicit step. No visible change; browser tests confirm.

### C4 — the import map no longer does anything

Since version 36 every import carries `?v=N`; the map's keys have no `?v`, so they never match. 22 lines × 2 HTML files
to bump each release. `modulepreload` stays (it speeds loading). Proposal: remove the map from `index.html` and
`analitzador.html`, adapt `tests/ui.js` — or David keeps it as a second guard.

## 5. Documentation (code is ground truth: fix the docs)

### D1 — medium — ARCHITECTURE and some comments describe older code

- §1: modules import without `?v` and `_headers` sends `no-cache` for every file — false since v20 (`/js/*`, `/css/*`
  immutable) and v36 (imports carry `?v`). Same in the `js/versio.js` comment.
- §2: `planner.js` «(later)» — the planner is `temporada.planifica`.
- §12: watchdog 10 s (it is 6 s); «no planner yet» for `benvinguda`.
- `js/engine/exits.js` header: «first attempt» and «last 5 questions» (rule is ≤ 2 attempts and
  `max(5, 2 × usual gap)`).
Proposal: fix in the same ZIP as the code fixes.

### D2 — improvement — HANDOUT carries 37 versions of history in one paragraph

HANDOUT §5 item 3.2 is a single ~10 000-character line of version history; §3 has stale figures (41 turns, 8
resources, 20 skills). Costly context for a cold start. Proposal: move the history to `CHANGELOG.md` (English, one
entry per version); HANDOUT keeps only the current state and open work.

## 6. Tests and deployment

### P1 — improvement — Cloudflare publishes even when tests fail

Every `main` commit is published. Proposal: in Cloudflare Pages set *Build command* `node tests/run-all.js`, *Build
output directory* `/` (repo root). A failing test stops the deploy and the previous version stays live (~25 s). David
must change it in the Cloudflare dashboard: give him numbered steps.

### P2 — improvement — the test that would have caught B1

`tests/engine.js` walks every first-day path but not `capitol.json` with the three lengths and short returns.
Proposal: for 15/30/45 minutes and every starting level, walk `capitol.json` (including `pocs` and `obert`) and assert:
`@activitat` reopens the same resource; `complet` only with every level mastered; no path returns to the same turn
without progress.

### P3 — minor — ESLint planned but not configured

ARCHITECTURE §10 plans ESLint/Prettier as in `operacions`. Core rules (`no-undef`, `no-unused-vars`,
`no-use-before-define`) already find things (today 0 errors, 15 warnings in `app.js`). Proposal: add
`eslint.config.mjs` with those rules; dev-only, nothing served.

## 7. Design questions (not bugs: David decides)

### Q1 — 15 minutes: no second attempt after a bad set

P5 (one set per 15 minutes chosen) overrides P4 (try again after «Mira com es resol»): with 15 minutes, `repeteix`
gets null → `deixem` («Ho deixem per avui») right after watching the solution. Proposal: allow that second set at 15
minutes too; the time guard (`defaults.noTime`) still stops it if it does not fit.

### Q2 — a student can forge a result

The `guia=` token is visible in the activity's address; with it a student can build a `#r1.` address with «all
correct». Without a server this cannot be fully prevented; levels are formative. Proposal: accept as is; if it ever
grades, the final test is taken in class (as B5 already says).

## 8. Evidence (session scratch, not in the repo)

- B1: node script driving `conversation.js` with `content/` (15 min, level 6, 2 questions back).
- S1: crafted TM2 pasted into `analitzador.html` under Playwright Chromium; `document.title` changed.
- R1: `localStorage["guia:v1"]` with `convo.pla.resource = "op.equacions.ja-no-hi-es"`; page stuck after 14 s.
- R3: synthetic full-year model, `copia` timed ×100.
- B4: `compacta()` on two same-day sessions straddling a season boundary.
