# CLAUDE.md — guia

## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## This repository

**Guia (tutor «Maryam»)** — the single daily entry point for students to all Step Quiz sites (`step-quiz.net`,
`repas`, `llibre`, `calc`, `cb`, `recu`). Every day the student says how much time they have (15 / 30 min) and
gets one thing at a time: a short conversation, activities from the sibling sites, a short close. Memory lives in the
browser, portable by a continuation code. Phase 1 has no AI; the code is built so that phase 2 can add it.
**Target devices (David): PC, laptop and tablet.** Phones are not a target: no phone-only work or checks (a phone must
still work, as the narrow layouts already do).

**Read first:** `HANDOUT.md` (cold-start briefing: state, open work, next step), then `PLAN.md` (the master plan: what comes
next, in which ZIP, and the CHANGELOG rule: every ZIP gets an entry, `## Sense versió (date)` when no served file changes), then `ARCHITECTURE.md` (design
reference, the core of 13 KB; the rest is in `docs/architecture/`, found by the «Where the rest lives» table: read only the annex of
your task; the code is ground truth). The site is `index.html` + `css/` + `js/` (ES modules: serve it with
`python3 -m http.server`); `content/skills.json` is the skill graph (algebraic language → linear equation → linear
systems); `content/dialogs/primer-dia.json` is the first-day conversation, and `prototip/maqueta.html` is built from it
(`python3 prototip/construeix.py`).
- **Versioning:** any change to a served `.js`/`.css` needs a new `VERSIO`: `_headers` serves them as immutable for a
  year, keyed by `?v=`. **One command: `node scripts/bump.mjs`** (every `?v=` in `index.html`, `analitzador.html` and
  every import between modules in `js/`, the footer «Versió N», `js/versio.js`, `tests/navegador/escenaris.py`, and
  the fingerprints of `tests/versions.json`). Files changed again after the bump, before that version is uploaded:
  `node scripts/bump.mjs --empremtes`. `tests/versions.js` fails if a served file changed while `VERSIO` did not;
  `tests/ui.js` checks every `?v=`. A changed inline `<script>` in an HTML file needs its new `sha256` in the CSP of
  `_headers` (`tests/ui.js` gives it).
- **Code conventions:** identifiers are Catalan, comments English. **Minimal comments** (David, 2026-12-21: the code keeps
  growing): only what a reader needs to use or change the code, no catalogue of a module's functions, no restating what
  the code says; a module header is a few lines. Comments say *why* and the invariants, never the
  project's history (no audit ids, page versions or dates: that is `CHANGELOG.md`'s and git's); a rule that is a
  decision of David's may say so («David's decision»), so that nobody changes it without asking (`tests/estat.js` fails on a
  page version, a date or a review id in a comment of `js/` or `css/`). Lint and format
  (dev-only, nothing installed): `npm run lint` (ESLint 9, `eslint.config.mjs`: 0 errors expected), `npm run format`
  (Prettier on `js/`; tests, CSS and HTML are left as they are). `npm test` = fast tier (~10 s), `npm run test:full` = every test (see «Tests» below).
- **Entry point:** `index.html` → `js/main.js` → `arrenca()` of `js/app.js` (the wiring: state, views, actions);
  `js/ui/` holds the screen (`screen.js`), menu, progress bar, answers' widths and choreography; dates are in
  `js/engine/dies.js` only, active minutes in `js/engine/temps.js` only.
- **Student texts:** the dialog's in `content/dialogs/`, the screen's in `js/voice/templates.ca.js` (and the three
  copies in `index.html` that must show without JavaScript). Every text Claude writes or changes on its own goes to
  David's sentence-by-sentence review, **on the page itself, `?frases=1`, never in an artifact** (David, 2026-12-25; `HANDOUT.md` §3). Never the generic masculine («junts»; `tests/dialogs.js`), and no
  details of what is new in the next exercise: «una equació més complexa» (David).

- **Axioms:** never overwhelming (one question per screen); Maryam converses and routes, she never asks maths
  questions of her own: every measurement happens in a sibling site and comes back (`ARCHITECTURE.md` §3.3, §3.5);
  deterministic engine, replaceable narrator; no backend, no personal data; the engine is pure (no DOM) and tested
  with node.
- **Process:** propose before implementing and wait for David's OK. Many open points → review artifact; texts for
  students → he reads them on the page, `?frases=1`, and pastes the JSON (this overrides the artifact of his older preferences).
- **Questions to David:** always with the multiple-choice dialog (AskUserQuestion).
- **Hover (UI rule, as in the siblings):** every clickable control reacts on hover with a thick pure-black border and
  a light-grey background, without moving anything (a 1–1.5 px `box-shadow` over the border).
- **Sibling sites** are changed only behind `?guia=` (return protocol, `ARCHITECTURE.md` §7): without that parameter
  they must behave exactly as before. Every activity Maryam opens hides «Codi», «Mira com es resol» and «Sessió 1 de
  1» (David, always: operacions `js/guia.js` + `css/shared.css`, its CLAUDE.md). And **always two attempts a question** (David, «SEMPRE», every topic now or to come): every operacions
  activity that returns has `maxintents=2` in `content/resources.json` (`tests/resources.js`), and operacions forces 2
  with `?guia=` whatever the address says (`js/config.js` `INTENTS_GUIA`). The question «positiu, negatiu o zero?» of Nombres enters and Potències has one (David, 2026-12-30;
  `docs/temes/TOPIC-ENTERS.md`): missed, the sign is said and the value asked, and the exercise does not count. **The other exception** (David, 2026-12-18,
  review «Encaix de repas» E3): repas's **multiple-choice questions** (`repas/preguntes.html`, resources with
  `opcions: true`) have ONE attempt, since with four options a second try is a guess among three (25 % vs 50 % by
  chance). They never make a level mastered nor take it away (only "hold"/"learn", `conversation.efectesDe`); the
  tests are `tests/opcions.mjs` and `tests/resources.js`. **And operacions' multiple-choice page** (David, 2026-12-18, topic «Teorema de
  Pitàgores»): `triangle-rectangle.html` gives ONE attempt with `?guia=` too (its `APP_CONFIG.opcions`); its resources
  say `tria: true` and `maxintents=1`, and its sets count as any set.
- **Hint first, solution on the last attempt (David, 2026-12-21, permanent, EVERY operacions activity):** with
  `?guia=`, while an attempt is left the error message is a hint that **does not state the result**; the full
  explanation, with the solution, appears only when the attempts are exhausted. Hint texts are David's (or go through
  his sentence-by-sentence review). Implemented in Potències levels 4 and 5 (operacions `PISTES`,
  `tests/potencies-pistes.test.js`); existing activities are not changed without his OK.
- **Pilot (David, 2026-12-18, version 90):** «Sèries» and the choice of 6/9/12 sessions are commented out, not
  deleted (`index.html`, `PILOT_SIMPLE` in `js/app.js`); keep them so until David ends the pilot (`tests/navegador/paraules.py`, all about «Sèries», says it is paused while
  `PILOT_SIMPLE` is true). Browser suites: `npm run a-ma` (below).
- **Topics are only data** (David: 15–20 to come): **one file per topic**, `content/temes/<id>.json` (its entry under
  `tema`, the resources only it uses under `recursos`, URLs checked in the sibling's code; the field meanings are the
  `note` of `content/temes/index.json`, whose `ordre` is the order they are offered in; shared resources in
  `content/temes/recursos.json`) and, if needed, new skills. `content/temes.json` and `content/resources.json` are
  **built** from that folder by `node scripts/temes.mjs` (never edit them by hand; `tests/temes-fonts.mjs` fails when
  they are stale; then `python3 prototip/construeix.py`, whose new script hashes `tests/ui.js` gives for `_headers`);
  `node scripts/nou-tema.mjs <id> "<Títol>"` starts a topic. Never a dialog edit, never a topic's name in a dialog. `tests/temes.js` checks the data, `tests/temes-temporada.mjs`
  lives a whole season of each topic. A new rule of a topic is a new field: first in `tests/temes.js`, documented in
  the note, read by the engine for every topic.
- **`simulador.html`** (the teacher's simulation of the five Aran, ARCHITECTURE §13) drives the real engine; it must
  never write the student's storage. `vendor/operacions/` holds verbatim copies of step-quiz.net's generators: never
  edit them, refresh them with `node scripts/operacions.mjs <operacions checkout>`.
- **Coherence with the siblings (David, 2026-12-18, every topic now or to come):** a topic is taught by four voices at
  once: Maryam's ladder (`content/temes.json`), the operacions activity each step opens, its board «Mira com es
  resol» (`resolucio.html`) and repas (worksheets and `preguntes.html`), plus the prerequisites and Maryam's own
  messages (`content/errors.json`). Before a topic enters (or a step changes), check that they teach the **same
  order** and the **same method with the same words**, and that nothing a step asks is taught nowhere. The checklist
  is in `docs/temes/README.md` («Coherence with the siblings»); its findings go to David as a review artifact, and
  `tests/coherencia.mjs` holds the checks that can be automated.
- **Decisions live in the repository** (David, V4, «sempre ho farem així»): every review artifact ends by updating the
  decision record of each topic it touched, `docs/temes/TOPIC-*.md`, in the same ZIP (method: `docs/temes/README.md`).

Tests (from the repository root). Iterate with the fast tier; **before delivering a ZIP run the full tier** (and `npm run lint`):

```
npm test              # fast tier, ~10 s: skips the slow tests, shortened walk of capitols.mjs
npm run test:full     # every test (= node tests/run-all.js --full); the upload gate and the nightly run use it
```

The two tiers say which one ran. `CAPITOLS_RAPID=1 npm run test:full` skips only the walk of every path of
`tests/capitols.mjs` (minutes), as the upload gate does; the nightly run walks it.

`tests/golden.mjs` (`npm run golden`, ~6 s): golden node-path traces of the engine, compared byte for byte with
`tests/fixtures/golden.json`. It is a slow entry of `run-all.js`, so the full tier and the upload gate run it (David,
2026-12-21). Rewrite a fixture (`node tests/golden.mjs --escriu`, or `--escriu` of the test that owns it) only for a change of
behaviour that was meant, in the same ZIP, with its entry in `tests/fixtures/registre.json` (the version each fixture holds)
and, in the CHANGELOG, how many cases changed.

Before delivering a ZIP that touches `js/`, `css/`, `content/` or `index.html`, also run `npm run a-ma`
(`scripts/a-ma.mjs`): the pinning tests outside the gate (`aran-fixat`, `pantalles-fixat`, `dos-fixat`) and every browser
suite (`tests/navegador/*.py`, Playwright for Python and Chromium; the local server is started if needed), with a table of
results. The suites take several minutes: a sandbox that cuts long commands runs them a few at a time, by name
(`npm run a-ma -- escenaris`). Helpers shared by the suites live in `tests/navegador/comu.py`: import them, never `exec` a
slice of another script.
