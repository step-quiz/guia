# Architecture annex — Phase 2 hooks, tests and content

Sections: §9, §10, §11. Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

## 9. Phase 2 hooks (AI) [P4]

- `narrator.js` interface: `render(intent, ctx) → Promise<{text, options}>`. The LLM implementation receives the intent,
  the dialog turn and anonymised context (skill ids, error codes, never names), and must return the same shape.
- `interpret(text, turn) → {errorCode|null, correct|null}` for free-text answers; phase 1 has no free text.
- Worker: Cloudflare Pages Function `/api/narrate`, key as a Pages secret, rate limit per anonymous id, timeout →
  template fallback. Socratic "No ho entenc" chat per skill, as in `tutor-div`.

## 10. Tests

The runner is `tests/run-all.js`: the skill-graph and error-catalog checks inline, then the `TESTS` list (file, and for
an ES module `.mjs` the Catalan `label` printed as `✗ <label>: <message>` when it fails). A `.js` test is `require`d, an
`.mjs` one is `import`ed without waiting (they overlap). A new test is one line of that list. Two tiers: `npm test` is the
fast one (~10 s: it skips the entries marked `slow` — `engine.js`, `promeses.mjs` — and sets `CAPITOLS_RAPID=1`);
`npm run test:full` (`--full`) runs every entry and leaves `CAPITOLS_RAPID` as the environment has it. Both print which
tier ran, so a fast green is never taken for a full one. Iterate with the fast tier; run the full one before a ZIP.

`tests/golden.mjs` (`npm run golden`, ~6 s) is a `slow` entry of `run-all.js`, so it runs in the full tier and in the
upload gate (since the review «Auditoria v101–v136», T4). It replays seeded walks of the three
dialogs (every topic, starting level and situation of a season, and the maintenance visits: 6064 sessions) and compares,
byte for byte, with `tests/fixtures/golden.json` (the version it holds: `tests/fixtures/registre.json`) the node path of each session
and a hash of everything the student is shown and of the model at every step (keys sorted, so the order objects are
built in does not matter). It says «the same as before», not «right»: run it after every behaviour-preserving change to
`js/engine/` or `content/dialogs/`, and rewrite the fixture (`node tests/golden.mjs --escriu`) only for a change of
behaviour that was meant, in the same ZIP, with its entry in `tests/fixtures/registre.json` and the number of sessions that
changed in the CHANGELOG (as `tests/informe-fixat.mjs` already required). The other pinning tests (`aran-fixat`,
`pantalles-fixat`, `dos-fixat`, `tests/navegador/pinta-fixat.py`) stay outside the gate, because any change of a text
breaks them: `npm run a-ma` (`scripts/a-ma.mjs`) runs them and every browser suite in one command.

`npm run test:full` (all must pass; the upload gate runs it): the skill graph and the error catalog, then `tests/ui.js` (the narrator's marks
and escaping, every view of the screen, every template used and none missing, the copies in `index.html`, `VERSIO`
in sync, the activity addresses), `tests/resources.js` (ids, host
per app, no `guia=`, skills exist, `llibre`/`calc` never return, a scale `pausa` for every resource that returns,
`minim`), `tests/temes.js` (every topic's data: fields, resources of the right kind, levels with skills of their own,
the level test and its scale, `requereix`), `tests/temes-temporada.mjs` (a whole season of every topic, all right and
all wrong), `tests/primer-dia.mjs` and `tests/canvi-tema.mjs` (the first day, choosing and changing topic, the
`requereix` gate) and `tests/dialogs.js` (every dialog:
schema, every target exists, every node reachable from `start` and able to reach an end, skills and error codes exist,
every skill stays inside the prerequisite closure of the dialog's top skills, text marks paired, `@activitat` only in
the turns of `noMatch` and `pocs`, nothing after `score min 0`) and `tests/maqueta.js`
(the mock's script parses, no identifier named `claude`, the embedded dialog is an exact copy of the file, the map is
up to date) `tests/io.js` (codes: 400 simulated students over up to 5 sessions, each continuing from its own code; length;
typos; store: broken JSON, unknown schema, full or missing storage), `tests/capitols.mjs` (every path of `capitol.json` for 15/30/45 minutes, every starting level, an
ordinary and a last chapter: no loops, «complet» only with every level mastered, `@activitat` reopens the same
activity), `tests/contracte.js` (§7.5: the vectors are up to date and hold for guia's code), `tests/germans.mjs` (the nightly check of §7.5 on fake checkouts), `tests/simulacio.mjs` (§13: every Aran on every
topic to the end of its first season, deterministic, the statements there, `vendor/operacions/` as the script copies
it), `tests/vistes.mjs` (`js/vistes.js`
and `js/pestanyes.js` are pure; the view of a first visit, an activity with its offer, the waiting view, the end on
its day and «Hola de nou!» on another; which tab is Maryam; a result by message only from the sibling it names), `tests/retorn.js` (§7: round trip of a
result, 23 malformed results rejected, the «well done» rule, the mapping of errors.json — every code a dialog
branches on can come back from its activity's site —, translation, a result from the button to the engine, the
page's clock) and `tests/engine.js` (engine modules are pure; every path of every dialog — the old first day of
`tests/fixtures/primer-dia.json` too — walked by the engine to an end with the intended result chosen at each activity; the rules of `coincideix`
(ties), `noMatch` and «Practiquem-ho» once, the time guard, version-1 models, «Ara no», profile, calibration,
self-report, results from a sibling, too few questions, the problems' question, the session's times, active time,
challenge and mastery). Other files of `tests/` cover the days, the achievements, the analyser, the rich code, the
versions and fingerprints, the contract with the siblings (§7.5) and the seasons. Lint: `npm run lint` (ESLint 9, 0
errors), `npm run format` (Prettier on `js/`).

**In a real browser** (Python Playwright, by hand before each delivery; the server `tests/navegador/servidor.py`
applies `_headers`, the CSP included): `tests/navegador/escenaris.py` (the whole page, two tabs included: a result
coming back, the old tab stepping aside, a result never counted twice, a forged one ignored), `capitols.py`,
`paraules.py`, `menu.py`, `frases.py` (the sentence review)…: all of them, `npm run a-ma -- --navegador`.

## 11. Content

The skills (`content/skills.json`, with their student-facing titles and checks), the activities
(`content/resources.json`), the topics (`content/temes.json`; both built from `content/temes/`, one file per topic, by
`scripts/temes.mjs`) and the dialogs (`content/dialogs/`) are the source; no
copy of them lives here (§3, §4.1). Every student-facing text is David's to approve, sentence by sentence (`HANDOUT.md`
§3).
