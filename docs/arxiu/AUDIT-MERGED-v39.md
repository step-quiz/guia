# AUDIT-MERGED — `guia` (Mates-PRO), page version 39 — 2026-12-12

Cold-start brief for a Claude session. This file **supersedes** `AUDIT-v2.md`, `AUDIT-v3.md`, `AUDIT-v4.md` and the
in-chat audit "A0" (all four written independently by Claude sessions against the same `guia-main.zip`, `VERSIO = 39`),
and **records David's decisions** on every point (taken in a review artifact on 2026-12-12; the PENDING ones and the
open sub-questions were settled on 2026-12-13 in a second review artifact, «Mates-PRO · L'auditoria v39 en clar»,
https://claude.ai/artifact/6Sxby1d2Q5PqDmtNEoMS87, slug `2c1d8dd4-c801-4321-9580-799838dc3600`, db `respostes/<id>`).

**Status log** (keep updated): version 40 (2026-12-13) did P1, P1i, B3 part 3, P2 and P6a; version 41 did B1 and
B2 (the identity predicate is `inicis` / `mateixAlumne` in `js/engine/model.js`); version 42 did B4
(`model.queFerAmbCodi`); version 43 did B3 parts 1–2 (code only: the 2027-28 dates are still to be added; David,
2026-12-13); version 44 did B6, B7, B8, B9 (but the B5 part), B10, D5, P7. B6 note: the check of saved models is
`store.usable` (lenient), not `modelValid`, which rejects work saved by older versions. Version 45 did B5 (design
(a): tokens saved when the link is drawn, `model.ofertes`) and D3 (`act` in resources.json; limit: operacions does
not send the level, so `nivell=` edits are still not caught — a sibling-side change). Version 46 did C1, C2, C3,
C4, P3, D1 (with a 4-hour rule so that a session crossing midnight still ends normally, as the v38 B1 test
requires), D2 and C5 (D4 documented as a known limitation). **All decided items are done**; P5 stays «later». Talk to David in Catalan;
this file stays in English. `AUDIT-v37.md` is an earlier audit and is cited only where still relevant.

**Rules of engagement**

- **The audits changed no code.** Per `CLAUDE.md`, David's decisions below *are* the approval for every item
  marked yes. Nothing is pending any more (2026-12-13).
- David is a maths teacher (C programmer, algorithm design; HTML/CSS/JS/GitHub level 6/10). For operations such as
  commit, push, workflow edits, `_upload` ZIPs, give detailed explanations and copy-paste blocks. ZIPs for `_upload` must
  have the repo root as ZIP root. Never put `[skip ci]`, `[ci skip]` or `[cf-pages-skip]` in commit messages.
- Any served `.js`/`.css` change bumps `VERSIO` (command in `CLAUDE.md`). Docs change in the same commit as behaviour.
- Line numbers below are as reported by the auditors at v39; **re-locate by symbol name** before editing.

Source labels: **A0** = in-chat audit (ran Chromium); **v2**, **v3**, **v4** = the three files. Evidence labels:
**[verified]** reproduced by executing code (by at least one auditor); **[re-verified]** also re-run during the merge;
**[read]** from source only; **[not run]** inference (no browser).

---

## 1. Consensus verdict

Four independent audits agree:

- Code is clean, clearly above average for a no-build static site. Strengths to **preserve**: pure engine (no DOM,
  storage or clock; injected `ctx`), layering `ui → voice → engine ← io`; no runtime dependencies, no build step, no
  backend; strict validation of sibling returns (`retorn.falla`), `codiric.modelValid`, size-bounded inflate (8 MB),
  escaping at every HTML sink including numbers, CSP with script hashes and a test over them; exhaustive path walks
  (493,224 first-day paths, 14,524 chapter paths, 1,213 code round-trips); mutation checks on the suite fail correctly
  (v3: `INTENTS_BONA`; v4: escaping, mastery, token regex, stop threshold). `Cross-Origin-Opener-Policy` is intentionally
  **not** set (it would break the `window.opener` return channel) — do not add it.
- No severe bug on the student's main path. The two severe items of `AUDIT-v37.md` (endless loop in 15-minute chapters;
  script injection in the analyser) appear fixed; not re-exercised by all auditors.
- Structural debt: `app.js` (866 lines, ~15–20 module-level `let`), duplicated minutes/date logic, no gate before
  publishing, docs one version behind.

Baseline measured by the auditors: `node tests/run-all.js` (Node 22) green in ~26–31 s; browser suites
(`tests/navegador/`, served with the `_headers` CSP via `servidor.py`): `escenaris` 81/81, `paraules` 9/9, `menu` OK,
`capitols` 50/51 (see P1). ESLint 9 with core rules: 0 errors, ~49–62 warnings (mostly `catch (e)` bindings,
use-before-define, shadows, complexity).

Not covered by any audit: sibling repos (sender side of the return protocol), CSS in depth, accessibility, `prototip/`
internals, semantic quality of student-facing text, `ARCHITECTURE.md` line-by-line consistency, Cloudflare dashboard
settings (v37 P1: cannot be seen from the repo).

## 2. Decision register (David, 2026-12-12)

| ID | Topic | Decision |
|---|---|---|
| B1 | Analyser: name glued to previous code | **yes** |
| B2 | Analyser: same label merges students | **yes** |
| B3 | Calendar expires 2027-06-21 | **yes — all three parts** (data/array + fallback + expiry warning); part 3 = **warning only, never a failure** (B3c, 2026-12-13) — done v40 |
| B4 | "Older code" heuristic | **yes** |
| B5 | New-tab / long-press loses the return | **yes — register it at the return** (see caveat in B5) |
| B6 | Unreadable stored model overwritten / not validated | **yes** |
| B7 | `__proto__` / unknown keys in a code | **yes** |
| B8 | No `CompressionStream` | **yes — notice only** (no uncompressed fallback format) |
| B9 | Small robustness items | **yes — one robustness version** |
| B10 | Legacy v1 codec | **yes — option A: delete `codec.js`**; "nobody has v1 codes" |
| P1 | Fix `capitols.py` 50/51 | **yes**, plus `inert` during the guard (P1i, 2026-12-13) — done v40 |
| P2 | Test gate in workflow | **yes — a failing ZIP is discarded, run ends red** — done v40 |
| P3 | Hash manifest / `bump` script | **yes** (2026-12-13), as the recommended default in §5 |
| P4 | What Cloudflare publishes (`dist/`, `noindex`, maqueta) | maqueta: **leave as is**; `noindex`: **no — search engines may list the site now** (2026-12-13); no `dist/` |
| P5 | Browser tests in automation | **later** (after C1/C2) |
| P6 | Pin Actions by SHA / stale files | SHA: **yes, with P2** — done v40; stale files: **manual deletion, guided step by step** |
| P7 | `LICENSE`, `.gitignore` | **yes** |
| D1 | Half-finished conversation never expires | **yes — close it** (not discard) |
| D2 | Mastery ignores gaps | **yes — changes the spec** |
| D3 | Return not checked against activity | **yes** |
| D4 | Compact closed seasons / cap `hist` | **no — do NOT implement** |
| D5 | `rel="opener"` on non-returning resources | **yes** |
| C1 | Split `app.js` | **yes** (separate behaviour-neutral versions) |
| C2 | One `dies.js`, one `temps.js` | **yes — do this BEFORE C1** |
| C3 | ESLint / Prettier / `package.json` / `npm test` | **yes** |
| C4 | History out of code comments | **yes** |
| C5 | Docs to v39 | **yes**; do **not** split `ARCHITECTURE.md` (2026-12-13) |

## 3. Work items — DECIDED: yes (with evidence and fix)

### B1 — Analyser glues a name line onto the previous code · medium · A: v2 (high), v4 (medium) · [re-verified]

`js/analisi/informe.js`, `trobaCodis` (~l. 26–58). To support e-mail-wrapped codes, any line matching
`^[A-Za-z0-9_-]+$` after a code line is taken as a continuation. An unaccented one-word name matches. The format
"name alone on the line before the code" is documented in the help text of `analitzador.html`. A, v3 missed this.

Observed (re-run during the merge): `Anna⏎TM2.A…⏎Biel⏎TM2.B…⏎Carla⏎TM2.C…` → code 1 ends `…Biel`, code 2 ends `…Carla`,
code 3 has no name. With a blank line before each name it works (the only layout `tests/informe.mjs` covers). Also
reported (v2): `Anna: <code> gràcies` and `Anna: <code>.` → illegible; a signature line after a code → illegible;
`>`-quoted lines → name becomes `>` [read]. `Núria⏎…⏎Martí⏎…` works only because of the accents.

Fix (checksum-driven, deterministic; v2 proposal, consistent with v4's "try with and without"): zlib is self-delimiting
and checksummed, so decoding tells where a code ends. `trobaCodis` stays pure and returns, per `TM2.`, the first token
`TM2\.[A-Za-z0-9_-]+` plus an ordered list of candidate continuation chunks; the async caller (`pagina.js` already
decodes asynchronously) appends chunks one at a time until `descodificaRic`/`modelValid` succeeds (cap the attempts);
unconsumed chunks stay name candidates for the next code. Cheap heuristic only as a pre-filter (v4): a short line
(< 40 chars) directly followed by a `TM2.` line is a name; wrapped pieces are 60–76 chars.
Tests: the three-student layout above, wrapped codes, trailing text/punctuation, signature line, `>`-quoted mail.

### B2 — Two students with the same label are merged · medium · v2 only · [verified by v2]

`informe.darrerCodi` (~l. 283–297) and `pagina.js` (~l. 85) group by the text before the code. Two "Marc", or two e-mails
both introduced by "Aquí tens el meu codi:", yield one report; the status line shows the reduced count with no warning.

Fix: group by identity. Every finished session in a rich code carries `inici` (ms timestamp; `resumSessio` keeps it);
two codes are the same student if their `inici` sets intersect. Same label with disjoint histories → keep both, suffix
"(2)", and say so in `#estat`. Codes without `inici` (version-1 sessions) → fall back to the label and warn.
**Implement together with B1 and share the identity predicate with B4.**

### B3 — School calendar holds one course only · medium, certain failure in Sept 2027 · A0, v2, v4 · [verified ×3]

`content/calendari.json` covers 2026-09-08 … 2027-06-21; `exits.lectiu` (~l. 85–89) returns `false` outside it.
Reproduced: sessions 17, 18, 21 Jun 2027 then four school days in Sept 2027 → `ratxes` stays `{ara: 3, record: 3}`;
three consecutive weekdays in Sept 2027 → `{ara: 0, record: 0}` and no "Força" achievement (with `cal = null`, the
documented Monday–Friday fallback, the same input gives 3/3). Analyser regularity is wrong the same way. `ratxes` also
caps the forward walk at 800 calendar days from the first session (`exits.js` ~l. 110; same in `informe.js` ~l. 74),
so histories longer than ~2.2 years stop counting recent days in `record`.

David approved all three parts:
1. `calendari.json` becomes an array of courses (update for 2027-28 over the summer; add to the yearly checklist in
   `HANDOUT.md`).
2. For dates after the last known course (plus the summer) fall back to Monday–Friday instead of "never"; iterate over
   the set of worked days instead of the fixed 800 cap.
3. `run-all.js` prints a loud warning (or fails) when the real date is within ~60 days of the last `fi`.

### B4 — "Older code" guard compares only `nSessions` · medium · v2, v3 · [read]

`app.js` ~l. 613 (`envia`): `(model.nSessions || 0) > (r.model.nSessions || 0)`. With equal counts but different
histories (two computers) the pasted code silently replaces local work; with a larger count of a different history it
silently wins. Fix: ask unless the local history is contained in the code's (same `inici`-set predicate as B2, plus
"local `avui` has finished activities"); for v1 codes (no `inici`) compare `(last day, nSessions)` lexicographically
(`darrerDia()` already computes the day). Add cases to `tests/navegador/capitols.py`.

### B5 — Opening the activity without the "Som-hi" click loses the result · medium-low · A0 [verified in Chromium]; v4, v2 [read]

`model.pending` is set only by the click on "Som-hi". With long-press → "open in new tab" (or the context menu), the
student does the activity, presses "Torna a la Maryam", and the return with the correct token is discarded; the screen
does not change or explain. Click, Ctrl-click and middle-click work. (Related, v2 B7: "← Enrere" after "Som-hi" drops
`pending`; the return from the already-open tab is ignored with no message.)

**David chose: register it at the return.** **Caveat for the implementer:** a return can only be accepted if the token
can be validated without the click. Before coding, read how the `guia=` token is generated and stored (v3 notes it is
40 bits from `crypto.getRandomValues`, visible in the activity URL) and pick one design: (a) issue and persist the token
when the activity link is *rendered* (so `pending` exists before any click), or (b) accept a return whose `app`/`act`
match the node's expected activity and whose token is well-formed, recording it idempotently. Either way keep the
existing checks (origin allow-list, size cap 60 000, strict `llegeix`, once-per-token), and show a notice whenever a
return is still ignored. Tell David which design you chose and why (plain language). Add a browser test (the
A0 experiment: open the link without clicking, post the return). Interacts with D3.

### B6 — Stored model that cannot be read is overwritten; content not validated · low · v2, v3, v4 · [read]

`store.carrega()` returns `null` for broken JSON **and** for an unknown (newer) schema (e.g. after rolling back a
deploy); `app.js` (~l. 839) then uses `nouModel()` and `nova()` → `desa()` overwrites `guia:v1`. It also only checks
`schema`; a model with wrong data (`skills: null`) makes `comenca()` fall into the error view on every load.
Fix: run a lenient `modelValid` on `store.carrega()` merged over `nouModel()` (test against existing fixtures first so
valid in-progress models are not rejected); before the first write copy the unreadable raw string to
`guia:v1:bak`; for a newer schema do not write at all and tell the student.

### B7 — Hand-made code can set the model prototype / smuggle keys · low · v3, v4 · [verified ×2]

`descodificaRic` ends with `Object.assign(buit, m, {...})` (`codiric.js` ~l. 227). `JSON.parse` makes `__proto__` an
own key; `Object.assign` triggers the setter, so `model.polluted === "yes"` (global `Object.prototype` is **not**
polluted). Any other unknown top-level key (up to 8 MB) is accepted, persisted and re-exported. Fix: copy only the keys
of `buit`/`nouModel()` (whitelist) and/or reject `__proto__`/`constructor` in `modelValid`; cases in
`tests/codiric.mjs`. Repro in Appendix A.

### B8 — Rich code needs `CompressionStream`, nothing checks · low · A0, v4 · [read]

`codiric.js` ~l. 98 (`DecompressionStream`) and ~l. 199 (`CompressionStream`); needs Safari 16.4+/Firefox 113+. The
page loads (the `nomodule` guard does not trigger); the copy field is empty/hidden ("Copia el codi" disabled), so the
student cannot save or read progress. **David chose the notice only:** detect both constructors at start-up and show a
clear message. Do **not** add an uncompressed fallback format.

### B9 — Robustness items, one version · low · v2, v3, v4 · [read]

- `rep()` (`app.js` ~l. 226/851) is outside `pas()`'s error handling: if `C.retorn` throws, start-up aborts, the hash
  is already removed (the watchdog reload recovers, the result is lost) and `missatge` sends no ack. Wrap like `pas`
  and show the notice (same family as v37 R2).
- `ACCIONS.anat` (~l. 500–506) reads `D.nodes[model.convo.node]` and `C.activitat(...)` before `pas()`, after `.marxa`
  was added; an exception there leaves a blank screen. Move inside the `pas((m) => …)` callback.
- `desa()` always calls `anotaTemps()`, so `avui.rellotge` keeps growing after `avui.fi`; the progress bar can exceed
  the stored session minutes.
- `(r && r.pausa) || 3` in three places turns `pausa: 0` into 3 → use `??`.
- `omple()` (`narrator.js` ~l. 38) and `posaVars()` (`app.js` ~l. 103) use `k in vars` (matches inherited keys) →
  `Object.hasOwn`.
- `json()` (`app.js` ~l. 164–175) clears its 10 s timer before `r.json()` reads the body (6/12 s watchdog covers it) —
  trivial; fix opportunistically.
- "← Enrere" after "Som-hi" drops `pending` (see B5).
- Small cleanups (v4): `FESTES` (`ui/festa.js`) exported and unused; `creaStore(storage, schema = 2)` repeats `SCHEMA`;
  `nivellDeProva` `per.get(x) || per.set(x, []).get(x)` one-liner; `ui/estetiques.js` uses emoji although v29 removed
  emoji from the header; `cursEscolarDe("2099-12-01")` → `"2099-00"` (asserted as expected in `tests/temporada.mjs`).

### B10 — Delete the legacy v1 codec (option A) · low · A0 (delete), v3 (lazy), v2 (move encoder to tests) · [ran]

`comenca()` calls `catalogue()` (`codec.js` ~l. 36) inside the content-loading `try`; it throws with more than 127
error codes or 255 plans (now 38 and 21). A content edit crossing the limit would show the error page to every student.
**David: nobody has a v1 code → delete `codec.js`** (decoder and encoder). Consequences to handle:
- remove the `catalogue()` call from `comenca()` and every import of `codec.js`;
- delete/adapt tests that exercise the v1 codec (the "1,213 round-trips" test and any test using `codec.codifica` as a
  fixture builder; `codiric` tests must stay);
- the "append-only" constraint on `skills.json`, `errors.json` and plans disappears: update `CLAUDE.md`,
  `ARCHITECTURE.md`, `HANDOUT.md` accordingly;
- the version-1 date helpers `codec.dia/data` (`Date.UTC`) go away with it, which helps C2;
- a v1 code pasted later must give a clear "old code, cannot be read" message instead of an error screen
  (rich-code decoder rejects non-`TM2.` input — verify).

### P1 — `tests/navegador/capitols.py` 50/51 is a test defect · all four auditors · [verified by A0 and v2]

Check "codi més antic, «Sí»: el fa servir" (`capitols.py` ~l. 187–193): `wait_for_selector("[data-acc=usaCodi]")`, then
`wait_for_timeout(500)`, then `click`. `app.js` ignores clicks inside the turn for `ENTRA_OPCIONS = 900` ms (`quiet`
set in `pinta`, checked in `clic` ~l. 643). Playwright treats the `opacity: 0` fade-in as clickable, so the click is
swallowed; `nSessions` stays 5. A0: fails at 300/500 ms, saves correctly at 800/1000/1500 ms. v2: 51/51 with 1200 ms.
The preceding **«No» check passes vacuously** (view unchanged either way).
Fix: wait ≥ 1000–1200 ms at both places **or** create the context with `reduced_motion="reduce"`; assert that the view
actually changed after «No». Robust variant (v3): have `pinta` set `arrel.dataset.preparat = "1"` when the guard
expires (removed in `pinta`) and let the Python helpers `wait_for_selector("#torn[data-preparat]")`. v3 U1
(accessibility): the options exist and are focusable at `opacity: 0` during the guard, so keyboard/AT users can
activate them with no effect → set `inert` (or `aria-hidden` + `tabindex=-1`) until the guard expires, or replay the
first click. David approved P1; the `inert` extension was proposed but not separately answered — include it only if it
is a few lines and does not alter visible behaviour, and say so.

### P2 — Test gate in `unzip-upload.yml` · all four · [read]

`unzip-upload.yml` commits straight to `main`; Cloudflare publishes `main`; nothing runs the tests (v37 P1 still open;
Cloudflare build command cannot be read from the repo). Add, between "Descomprimeix els ZIP de _uploads/" and "Desa
els canvis":

```yaml
      - name: Executa les proves
        run: node tests/run-all.js
```

It must live in this workflow (commits made with `GITHUB_TOKEN` do not trigger other workflows). **David decided: if
the tests fail, discard the changes and end red, as for a broken ZIP** — the previous version stays live. Node ≥ 18 is
needed (`CompressionStream`); runtime is a few seconds to ~30 s. David edits workflows in the GitHub web UI (ZIPs skip
`.github/`): give him the full YAML and click-by-click steps. Check how the existing broken-ZIP branch discards changes
and reuse it. Note (v4): the workflow never deletes files removed in a newer ZIP (see P6).

### P7 — `LICENSE` and `.gitignore` · v2 · [read]

The footer states MIT for code and CC BY-NC-SA for content, but there is no `LICENSE`; no `.gitignore` either. David
said yes. Write them per the footer's statement; if the exact wording, year or holder is unclear, ask in Catalan.

### D1 — A half-finished conversation never expires · design · v2 · [read]

`vistaDe` resumes the same turn on any later day (documented). `avui.day` stays old: the header shows today's chapter
while `tancaSessio` credits the old day, minutes of two days add up, `inicia` is not run (school-year rollover and the
14-day stop skipped). **David: close it** (not discard): if `avui.day` is not today and nothing is `pending`, close the
old session (credit it to its own day) and start fresh. Note `vistaDe()` also mutates `model.convo` in place
(~l. 291) against the "never change the model you get" rule — fix when touching it.

### D2 — Mastery ignores gaps between successes · design · v2 · [verified; code re-read]

`mastery.js`: `diesOk = new Set(s.ev.filter(e => e.r === "ok").map(e => e.day)); if (diesOk.size >= 2) return
"mastered"`, so `ok, gap, gap, gap, ok` → `mastered`. **David approved the change:** count only "ok" days after the last
"gap". This **changes the spec** (`ARCHITECTURE.md` §5.1 says "two different days"): update ARCHITECTURE/HANDOUT and
the tests (including the `domino` single-day branch, which should use the same post-gap window). Run the mutation
checks afterwards to confirm the suite still guards mastery.

### D3 — A return is not checked against the activity · design · v2 · [read]

`rep` checks token, pending node and app, never `ret.act`. Changing `nivell=` in the activity URL while keeping
`guia=` credits an easier set to the higher level. David approved. Declare the expected `act` in `resources.json` and
compare in `retorn`/`rep`; reject mismatches with the notice. Related to v37 Q2 (results are forgeable by design — the
`guia=` token is visible in the URL and a code is only deflate + base64, Adler-32 is not a signature; **nothing from the
analyser must be graded**). Coordinate with B5 (if returns are accepted without a click, `act` is the only binding to
the activity).

### D5 — `rel="opener"` on non-returning resources · low · v3 · [read]

`screen.js` ~l. 49 gives every activity link `rel="opener"`; resources with `returns: false` (`llibre`, `calc`,
`op.resolucio.*`) never post anything but receive a live `window.opener`. Pass `returns` into `obre()` and emit
`rel="noopener"` when false. Keep the "one host per site" check in `tests/resources.js`.

### C1 — Split `app.js` · all · [read]

866 lines, ~15–20 module-level `let`; `LS`, `VOCABS`, `ACCIONS.color`, `model`, `codiPendent` are used before being
defined and only work because `comenca()` runs last (at import time, so Node cannot import `app.js`); `actual()` and
`vistaDe()` have side effects; exports `grups` and `cursEscolar` have no importer (and `grups` no test); the only
coverage of this wiring is the manual Playwright suite. Target: `js/ui/menu.js`, `js/ui/progres.js`,
`js/ui/coreografia.js`, `js/ui/imant.js` (`grups`/`imant`), one `estat` object, `comenca()` behind an explicit
`arrenca()` called from a tiny `main.js`. **Order (David): C2 first, then C1.** Behaviour-neutral versions; the browser
suites must stay green. Oversized functions to cut (C2 of v2): `informe()` (160 lines, complexity 59) → time /
questions / errors / seasons; `retorn` (44) → accumulate partial / match result / no match; `ves` (42); `planifica`
(37) → table `pas → function`.

### C2 — One date module, one minutes function (do before C1) · all · [read]

Active minutes computed in `temporada.minutsSessio` (~l. 150), `exits.minutsPerDia` (~l. 136) and an inline loop in
`informe()` (~l. 85), each with its own `|| 3` default and treatment of short sessions → one `temps.minuts()` (e.g.
`engine/temps.js`). Date arithmetic in `app.js` (`diaDe`/`avui` ~l. 41–46, `cursEscolar` ~l. 183), `pagina.js` ~l. 19,
`exits.js` (`numero`, `diaMes`), `informe.seguent` (~l. 237, duplicates `exits.diaMes`), `temporada.cursEscolarDe`
(~l. 296), `codec.dia/data` (disappears with B10) → one `js/engine/dies.js` and **one clock decision**: `cursEscolar`
uses the server offset `desfase` while everything else uses the local clock, so around midnight or with a wrong
phone clock the footer's school year and `triaDialeg`'s can disagree. Pure refactor; characterise with tests first.

### C3 — Lint, format, scripts · all · [read]

No ESLint config, no root `package.json` (`js/package.json` only declares `"type": "module"`), 50 lines > 160 columns
(max 551). Add a flat ESLint config (`no-undef`, `no-unused-vars` incl. `catch` bindings, `no-use-before-define`,
`no-shadow`, `eqeqeq`, `prefer-const`, `no-var`, complexity), Prettier, and `npm test` → `node tests/run-all.js`.
Reminder: ESLint/Prettier are dev-only; do not introduce runtime dependencies or a build step for the site itself.
Also (A0): `tests/run-all.js` mixes CJS and ESM; `node:test` would give per-test reports and parallelism (optional).

### C4 — Project history inside code comments · v2 · [read]

~86 lines in `js/` cite David, dates, version numbers or audit ids. Keep the *why* and invariants; history belongs in
git and `CHANGELOG.md`. Do it as its own comment-only version (no behaviour change; still bumps `VERSIO` because served
files change). Identifiers are Catalan, comments English — add one line to `CLAUDE.md` for newcomers (v4).

### C5 — Documentation to v39 · all · [read]

- `CHANGELOG.md` stops at version 38; `HANDOUT.md` §0 still says 38. Add the v39 entry.
- `HANDOUT.md` §3 says 20 skills / 8 resources / 41 turns; tests report **128 / 17 / 55**.
- `TODO-v39.md` says "Read `AUDIT-v38.md`", which is not in the repo (only `AUDIT-v37.md`): restore it or re-point to
  `CHANGELOG.md` §38 and `AUDIT-v37.md`. Item 1 of that TODO is resolved by P1 (test defect).
- `README.md`: says siblings' return button "comes next" (A0, v2) and describes the tests as covering only "the engine
  and `js/io/`" (v3); `TODO.md` §C marks the return as done (check before editing).
- `TODO.md`: describes keyboard shortcuts (1, 2…) that do not exist; item A cites a scratch path
  `/home/claude/proves/ui/escenaris.py` (real: `tests/navegador/escenaris.py`).
- `ARCHITECTURE.md` ~l. 61 still says "a general `planner.js` [S1] (later)" (v37 D1).
- A comment in `tests/ui.js` mentions an import map that no longer exists.
- Record in docs: the calendar yearly checklist (B3), the mastery change (D2), the B10 removal, and the known
  limitation D4 below.
- `ARCHITECTURE.md` is 67 KB and `HANDOUT.md` 26 KB: splitting `ARCHITECTURE.md` into `docs/` was suggested (v3).
  **Unanswered by David as a separate question — ask before doing it.**

## 4. Decided: NO

### D4 — Do not compact local history; do not cap `hist` · v3 R1 · [ran by v3]

Measured by v3: a full-school-year model is ~541 KB; one `copia` costs 8.9 ms in Node (more on a phone); each step makes
5–8 copies plus a `JSON.stringify` to `localStorage`; `pas()` pushes the whole previous model onto `hist` (`app.js`
~l. 478) uncapped; the TM2 code already summarises closed seasons via `resumSessio` but `localStorage` keeps them in
full, so a student who keeps one browser for 4 ESO years approaches the ~5 MB quota (`store.desa` then returns `false`
and only a notice is shown). **David declined the proposal (compaction of closed-season sessions + `hist` cap).**
Do not implement either part. Document it as a **known limitation** in `HANDOUT.md`/`ARCHITECTURE.md` with the
numbers above, so a future session does not rediscover it as a new bug. If David later wants a cheaper mitigation,
the "one `copia` per step" idea (v3 R1c) changes no stored data and could be offered separately.

## 5. P3–P6 — explained to David in plain Catalan and decided on 2026-12-13

P3: yes (recommended default below). P4: leave the maqueta as it is; **no `noindex`** (David wants search engines to
list the site now); no `dist/`. Note: the GitHub repository is public, so hiding files from the site would protect
nothing. P5: later. P6: pin by SHA with P2 (done, v40); stale files are deleted by hand, with step-by-step instructions
for David each time (needed first for B10's `js/io/codec.js`).

- **P3 — Manifest of hashes + `bump` script** (all four auditors). Problem: `_headers` serves `/js/*` and `/css/*` as
  `immutable` for a year, keyed by `?v=`; nothing detects a changed `.js`/`.css` without a `VERSIO` bump (`tests/ui.js`
  checks that the `?v=` strings agree with each other, not that they changed). A forgotten bump means students keep the
  old file until they clear the cache. Today the bump is manual (`sed` over ~45 places + `versio.js` + `escenaris.py`
  + CSP hash). *Recommended default:* commit `tests/versions.json` = `{version, sha256 per served js/css}`; `run-all.js`
  fails if a hash changes while `VERSIO` does not; add `scripts/bump.mjs` doing the sed + hash update, and give David a
  one-line command. Also (v4) the `modulepreload` list in `index.html` uses absolute `/js/…` paths while the module
  script is relative (fine at the site root only).
- **P4 — What Cloudflare publishes** (A0, v3, v4). The whole repo root is public: `CLAUDE.md` (personal working
  notes), `HANDOUT.md`, `ARCHITECTURE.md`, `AUDIT-v37.md`, `tests/`, `prototip/maqueta.html` (190 KB); `index.html` has
  no `noindex`. v3 B1 [read + hash check ran; browser behaviour **not run**]: `_headers` applies one CSP to `/*` with
  `script-src 'self'` + four hashes (all from `index.html`); `maqueta.html` has one executable inline script (not
  hashed) plus three `application/json` blocks, and no `/prototip/` block exists in `_headers` (re-verified), so on the
  deployed site the mock is most likely dead (works only from `file://`/`http.server`). `tests/ui.js` checks hashes
  of `index.html` and `analitzador.html` only. Options: (1) `construeix.py` writes the logic to `prototip/maqueta.js`
  loaded with `src`; (2) a `/prototip/*` block that detaches the policy with `! Content-Security-Policy` (Cloudflare
  merges header values from several matching rules, so a second plain line would be *added*); (3) stop publishing
  `prototip/`. Structural fix (A0, v4): a build step copying only served files to `dist/` (Cloudflare build output
  directory), which would also let the test gate run on direct commits. *Recommended default:* ask David whether the
  maqueta must stay public; if not, option (3) plus `noindex`; consider `dist/` later. Extend `tests/ui.js` to every
  `*.html` in the repo. Verify in a real browser before closing.
- **P5 — Browser suite in automation** (v2, v3). Playwright suites are not in `run-all.js`; `app.js` wiring is covered
  only manually; they use fixed sleeps. *Recommended default:* `run-all.js --browser` when Playwright is present, the
  `data-preparat` flag from P1, and move pure logic (`vistaDe`, the code-replacement predicate from B4, return
  acceptance) into modules testable from Node — this largely falls out of C1/C2.
- **P6 — Actions pinned by SHA / stale files** (v4). `actions/checkout@v7` is pinned by tag, not by SHA (low risk: job
  holds `contents: write` only on this repo; confirm the tag exists); the workflow overwrites files but never deletes
  those removed in a newer ZIP, so stale files can accumulate (info-ZIP strips `../`, zip-slip covered).
  *Recommended default:* pin by SHA when next editing the workflow for P2; for stale files, give David an occasional
  manual cleanup procedure rather than auto-delete (deleting is riskier).

## 6. Conflicts and corrections between the audits

- **B1 severity:** v2 high, v4 medium → treat as **medium** (the documented layout with a blank line works; the failure
  is silent). A0 and v3 did not find it.
- **Calendar:** A0, v2, v4 found it; v3 did not.
- **v4 states "there is no CI file in the repository"** and later cites `unzip-upload.yml`; the ZIP excludes
  `.github/`, so no auditor saw the workflow itself. Treat P2 as written from `CLAUDE.md` and the audits' descriptions;
  read the real file in the GitHub UI before editing.
- **Browser behaviour is unverified for most items:** only A0 ran Chromium (reproduced P1 and B5). v3 and v4 inferred
  P1 by reading; v3's maqueta CSP claim (P4) is inference.
- **Corrections found on 2026-12-13 (lead session):** `AUDIT-v38.md` *is* in the repository (C5 said it was not:
  David uploaded it on 2026-12-13, after the audits); `js/engine/temps.js` already exists (`tempsActiu`), so C2's
  `minuts()` goes there; the GitHub repository is public (affects P4); the upload workflow never deletes files, so
  B10 needs a manual deletion of `js/io/codec.js` in the GitHub web UI; B3 part 3 must not fail the tests, or the P2
  gate would block every upload near the calendar's end.
- **`AUDIT-v37.md` carry-over (v4):** C1, C2, C3, P3 and Q2 still open; C4 (import map) closed; P1 not verifiable.

## 7. Suggested order of work

1. ~~**P1** and **P2**~~ — done in version 40 (with P1i, B3 part 3, P6a).
2. ~~**B1 + B2**~~ (done in version 41), ~~**B4**~~ (done in version 42).
3. ~~**B3**~~ (done in versions 40 and 43; still to add: the 2027-2028 course when David has its dates).
4. ~~**B6, B7, B8, B9**~~ (version 44); ~~**B5 + D3**~~ (version 45).
5. ~~**B10** (delete `codec.js`), **P7**, **D5**~~ (version 44; `js/io/codec.js` deleted by hand in GitHub).
6. ~~**C2** → **C1** → **C3** → **C4**~~ (version 46, one upload; suites green after each step).
7. ~~**D1, D2**~~ (version 46).
8. **C5** docs, continuously (at least the v39/v40 CHANGELOG and the new known-limitation text for D4).
9. **P3–P6** only after a plain-language session with David.

Each version: one change set, bump `VERSIO`, update docs in the same commit, give David the exact copy-paste commands
and the ZIP layout (root = repo root). Never put `[skip ci]`-style tags in commit messages.

## Appendix A — reproductions (from the repo root, Node ≥ 18)

B1 (name glued; the merge re-run printed `…AAAABiel` and `…AAACarla`):

```js
import { trobaCodis } from "./js/analisi/informe.js";
const c = (n) => "TM2." + "A".repeat(n);
console.log(trobaCodis(["Anna", c(20), "Biel", c(30), "Carla", c(25)].join("\n")));
```

B3 (calendar):

```js
import { ratxes } from "./js/engine/exits.js";
import fs from "node:fs";
const cal = JSON.parse(fs.readFileSync("content/calendari.json"));
const m = { sessions: ["2027-09-13", "2027-09-14", "2027-09-15"].map((day) => ({ day, done: [] })), avui: null };
console.log(ratxes(m, cal, "2027-09-15"));  // { ara: 0, record: 0 }
console.log(ratxes(m, null, "2027-09-15")); // { ara: 3, record: 3 }
```

B7 (`__proto__`; prints `undefined yes undefined`):

```js
import zlib from "node:zlib";
import { descodificaRic } from "./js/io/codiric.js";
import { nouModel } from "./js/engine/model.js";
const raw = '{"v":2,"m":{"__proto__":{"polluted":"yes"},"skills":{},"sessions":[],"profile":{},"vocab":"serie","historial":[],"goal":{"kind":"obert"},"calib":{"agree":0,"total":0},"nSessions":0}}';
const r = await descodificaRic("TM2." + zlib.deflateSync(Buffer.from(raw)).toString("base64url"), nouModel);
console.log(r.error, r.model.polluted, ({}).polluted);
```

Mutation checks (copy of the project; each followed by `node tests/run-all.js`, expected exit 1) — v4:
`sed -i 's/"<": "&lt;", //' js/voice/narrator.js`; `sed -i 's/diesOk.size >= 2/diesOk.size >= 1/' js/engine/mastery.js`;
`sed -i 's/{8}\$\//{7}$\//' js/io/retorn.js`; `sed -i 's/DIES_ATURADA = 14/DIES_ATURADA = 15/' js/engine/temporada.js`.
Re-run after D2 (mastery changes) and keep a test that fails when the post-gap rule is removed.

Inline-script hash check vs `_headers` (P4): see `AUDIT-v3.md` §8 (Python snippet over `index.html`,
`analitzador.html`, `prototip/maqueta.html`).
