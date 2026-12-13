# AUDIT — `guia` (Mates-PRO), `VERSIO = 38` — 2026-12-12

Cold-start brief for a Claude session. Talk to David in Catalan; student-facing text is Catalan.
Read `CLAUDE.md`, `HANDOUT.md`, `ARCHITECTURE.md` first. Propose before implementing; wait for David's OK.

`AUDIT-v37.md` findings fixed in v38 are not repeated here. Items still open from it are listed in §6.

## 0. Scope, baseline, evidence levels

- Read: all of `js/`, both dialogs, `content/{resources,temes,calendari}.json`, `_headers`, the workflow, the HTML
  shells. Not reviewed line by line: `css/`, `prototip/maqueta.html`, `prototip/mapa.py`, most test sources,
  `skills.json`, `errors.json`, `recu.json`. Sibling sites are not in this archive.
- Baseline: `node tests/run-all.js` passes (~23 s). Browser: `escenaris` 81/81, `capitols` 45/45, `paraules` 9/9,
  `menu` OK.
- **[V]** = reproduced (node against the engine, or headless Chromium). **[R]** = from reading only.

## 1. Verdict

Good code, well above what a project of this size usually has. Weak spot: **time** (sessions that span days, season
end, school-year change, slow networks). The suite walks dialog paths exhaustively but almost never varies the clock,
durations or partial data, which is where the new bugs are.

Strengths:

- `engine/` is pure and immutable-by-copy; day and clock are injected. This made every engine bug below
  reproducible in a few lines.
- Clear layering `ui → voice → engine ← io`; content is data (dialogs, topic ladder, resources).
- Strict input parsing for `#r1` (`retorn.falla`), escaping by default on the student screen, CSP with script hashes.
- Comments explain *why* and point to decisions.

Weaknesses:

- `app.js` (841 lines) mixes boot, tab arbitration, return protocol, progress bar, animation, menu and actions,
  with ~15 module-level mutable variables.
- Duplicated rules that already diverge (B7, B8).
- Dialog ↔ engine contract is stringly typed (`when`, `effects`, `pas`); `results[].sim` doubles as test-box label
  **and** student button text for non-returning resources.
- Comments carry version history and dates that belong in `CHANGELOG.md`; 77 JS lines exceed 140 columns; no
  formatter, linter or type check.

## 2. Bugs, by priority

| ID | Sev. | Ev. | Summary |
|----|------|-----|---------|
| B1 | high | V | A session finished on a later day never shows the end screen or the code |
| B2 | high | V | The season's last chapter normally does not count; season closes at N−1 of N |
| B3 | high | V* | One question is enough for 100 % (mastery) and to pass a level of the level test |
| B4 | medium | V | School calendar covers one course only: streaks and regularity become 0 afterwards |
| B5 | medium | V | Level 6: Maryam announces a worked solution that does not exist |
| B6 | medium | V | Slow network: the "page did not load" banner stays over a working page |
| B7 | medium | V | Analyser misattributes sessions on the day one season closes and the next starts |
| B8 | low | V | "Overcome error" rule differs between student and teacher |
| B9 | low | V | Saved model of a newer schema, or corrupt, is silently overwritten |
| B10 | low | V | One crafted code aborts the whole class report |
| B11 | low | V | Double click on «Analitza» duplicates every student |
| B12 | low | V | «No ho he pogut veure» counts as a finished activity |

### B1 — session resumed on a later day

`app.js:299`: the `final` view requires `model.avui.day === avui()`, else `benvinguda`. `avui.day` is the day the
session **started**.

Repro (Chromium, fake clock): day 1 stop at «Com creus que t'ha anat?»; day 2 reload → same turn; answer it →
«Hola de nou!», no `#copia`. The student never gets the continuation code. Also triggers across midnight.

Same root cause, engine-verified: the session, its `fets` entry and its minutes are stored under the start day
(finished 2026-11-09, recorded 2026-10-05). By reading: `usats`, `minutes` and `done` of the old day are reused, and
`aturada` / `curs-nou` checks are skipped because `inicia` is not called.

Fix:

1. Minimal: decide the end view from the day of `avui.fi`, not `avui.day`.
2. Proper (David decides, `ARCHITECTURE.md` says "the same turn, even on another day"): an engine function that, for
   a stale session without `pending`, archives what was done under its own day (same record as `ves` at an end node)
   and starts today's session. Define separately what a stale `pending` return does.
3. Test: clock-advancing cases in `tests/navegador/`.

### B2 — last chapter

`capitol.json`: `final` → `acabada` → `tancament` → `fi`. Nothing else is planned after the level test. With the
catalogue estimate (8 min) plus conversation the session has ~9 active minutes, below `MINUTS_CAPITOL = 15`, even if
the student chose 30 or 45. `conversation.js:155` closes the season anyway.

Repro: 6-chapter season with 5 done, choose 30 or 45, return the test with 8 min → `capitol.estat = "no"`,
`historial = acabada 5/6`. The student sees «Temporada acabada!» and then, on the end screen, «Avui no compta com a
capítol».
A test lasting long enough would count, so the outcome depends on the student's speed.

Options (ask David): (a) a completed final test makes the chapter count regardless of minutes (recommended: smallest
change); (b) keep planning activities after `acabada` until 15 min; (c) keep the season open until the chapter
counts. Add the assertion to `tests/capitols.mjs`.

### B3 — partial returns

- `conversation.js:325`: `pocs` applies only to resources with `minim`, and only the two repàs resources have it.
  For any operacions resource, 1 correct question → score 1.0 → `ok`; on two days → `mastered` (verified).
- `temporada.nivellDeProva`: a level passes if every **received** question of it is `bona`. One question of level
  *k* passes level *k* (verified). This sets `nivellInicial` / `nivellFinal`, hence recommended length and gain.

\*V for the engine. **Check first** in `operacions` whether «Torna a la Maryam» can be pressed before the set ends;
if it cannot, this is defence in depth only.

Fix: `minim` on operacions sets (3 of 5, to confirm with David); do **not** add it to `op.equacions.prova` (it stops
early by design); in `nivellDeProva` require `per.get(l).length >= 2`.

### B4 — calendar

`exits.lectiu` returns `false` outside `cal.inici..cal.fi` (2026-09-08 … 2027-06-21). Three consecutive school days
in September 2027 give `{ara: 0, record: 0}`. Affects «Força», «Objectiu» and the analyser's regularity, including
past courses once the file is replaced by next year's.

Fix: `calendari.json` holds a list of courses; a day outside every course falls back to Mon–Fri or is skipped
explicitly (David decides for summer). Make a test warn when today is past the last `fi`.

Related: both loops in `ratxes` stop after 800 calendar days (`exits.js:90`, `:97`), so streak and record truncate
after ~2.2 years of a series that "never ends" (verified: 2000-day input gives 571).

### B5 — level 6 has no `resolucio`

`temes.json` level 6 has `practica` only. After a bad set: `malament` says «Mirem com es resol una equació d'aquest
pas», `reveure` is empty → goes straight to `deixem` (15 min) or `repeteix` (30 min).

Fix: route to `malament` only when the level has `resolucio` (e.g. a `buit`-style condition on that node) or give
`malament` an alternative text. New student text → sentence-by-sentence review artifact.

### B6 — watchdog vs. slow load

`index.html` fires at 6 s; `json()` in `app.js` allows 10 s. Content arriving after 7 s: one automatic reload, then
`#vigia` is shown and **stays visible** after the app draws.

Fix: in `pinta`, when setting `data-llest`, hide `#vigia` (not for the `error` view); raise the watchdog above the
fetch timeout, or restart it on each `data-fase` change. A changed inline script needs a new CSP hash.

### B7 — season attribution in the analyser

v38 stamps `sessio.temporada` and `codiric.tancada` uses it, but `informe.js` still assigns by date range
(`delPeriode` l.160, `detall.temporada` l.220). On a boundary day the session's questions and minutes are counted in
**both** seasons and the detail CSV shows the old number.

Fix: one helper `temporadaDe(sessio, temporades)` preferring `sessio.temporada`, date only as fallback.

### B8 — `superada` inputs

`exits.superat` counts occurrences per activity. `informe` uses the global count `n` across activities with the
position of the last activity. Same data: student gets no «Superació», teacher sees `superat: true`, despite the
comment "the same rule". Fix: export one per-activity function from `exits.js` and use it in both.

### B9 — unreadable saved model

`store.carrega` returns `null` for a newer schema or broken JSON; `comenca` then uses `nouModel()` and `desa`
overwrites the data (e.g. after a deployment rollback). Fix: copy the raw string to `guia:v1:bak` before writing;
refuse to write over `schema > SCHEMA`.

### B10 — analyser robustness

`modelValid` does not run `sessioBona`-level checks on `m.avui`, which `informe` treats as a session.
`avui.feeling = {toString: null, valueOf: null}` is accepted and `informe` throws; `analitza` has no `try`, so the
status stays at «Llegint N codis…» and nobody gets a report. Not an XSS (escaping holds).
Fix: validate `avui` fully; `try/catch` per student around `informe`.

### B11 — re-entrancy

`analitza` resets `files` before its `await`s; two runs push into the same array. Fix: disable the button, or build
a local array and assign at the end with a run counter.

### B12 — `answer: "no"`

For `llibre` and `resolucio`, `retorn` pushes `{answer: "no"}` to `done`, so it satisfies "≥ 1 activity finished"
and marks the worked example as seen (`fet()`). Fix: ignore `answer === "no"` in `compta` and `fet`.

## 3. Smaller robustness points [R]

- `envia` (`app.js:595`): pasting an older code replaces newer local progress without asking. Compare last session
  day / `nSessions` and confirm. This is real data loss and cheap to prevent.
- `comenca` calls `rep(ret)` outside any `try` (`app.js:826`), after the hash was already removed: an engine
  exception leaves «Un moment…» and the result is lost.
- `clic`: the delayed action is not cancelled if `pinta` runs meanwhile (return message, other tab). Keep the timer
  id and `clearTimeout` it in `pinta`.
- `missatge` calls `reclama` before `rep` validates the token; claim only on success.
- `screen.obre` gives `rel="opener"` to every resource; use it only when `returns`.
- `darrerCodi` groups by name: two students called «Anna» become one. Group only when histories are compatible, or
  warn visibly.
- The return is not checked against the activity opened (`ret.act` vs. the resource URL). Cheap check; see Q2 of v37.

## 4. Improvements, in the order I would do them

1. **ZIP 1**: B1 (minimal), B2, B5, B6, B7, B8, B11, and the import confirmation.
2. **After checking `operacions`**: B3.
3. **Tests**: a "calendar fuzzer" — random sequences of days (gaps, midnight, course change), durations, partial and
   empty returns, asserting invariants: every finished session shows a code; a finished N-chapter season has N
   chapters; teacher and student rules agree; no session is counted in two seasons.
4. **P1 of v37** (Cloudflare build command `node tests/run-all.js`): highest value per effort still open.
5. `// @ts-check` + JSDoc typedefs for `model`, dialog node and intent, with `tsc --noEmit` as a dev-only check;
   would catch shape errors such as B10. A JSON schema for dialogs.
6. Split `app.js` into `ui/progres.js`, `ui/menu.js`, `ui/coreografia.js`, `io/pestanyes.js`, `io/missatge.js`.
7. One `engine/dies.js` for all date arithmetic and one `minuts(sessio, R)` for active time (C1, C2 of v37).
8. `tests/run-all.js`: `await` the `.mjs` imports in sequence (today their output order is not deterministic).

## 5. Questions for David (use AskUserQuestion)

1. B2: option (a), (b) or (c)?
2. B1: keep "resume the same turn on another day", or close the old session and start today's?
3. B3: `minim` for operacions sets: 3 (recommended) or 5?
4. Level 2 reuses `op.resolucio.equacions1`, so it never shows its own worked example if level 1 did this season.
   Intended?

## 6. Still open from v37 (per `HANDOUT.md`; not re-argued here)

R3 (deep copies and storage growth), C1–C3 (duplication, dates, `app.js` size), P1 (tests gate the deploy),
P3 (ESLint), Q1 (no second attempt at 15 min), Q2 (forgeable results).

## 7. Delivery rules (from `CLAUDE.md`)

Any served `.js`/`.css` change bumps `VERSIO` everywhere (command in `CLAUDE.md`); run all tests; update the
documents that describe changed behaviour; ZIP with paths from the repo root, uploaded to `_uploads/`; no
CI-skip tags in commit messages.
