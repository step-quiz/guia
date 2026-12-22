# HANDOUT — `guia` (tutor «Maryam»): cold-start briefing

Audience: a new Claude session. Talk to David in Catalan; every `.md` is English. Read this file, then `CLAUDE.md`
(the rules), then `ARCHITECTURE.md` (how it works: §2 the layers, §4.1 the series, §12 the screen). **One fact, one
place:** this file says what there is, where it lives and what is open; `CLAUDE.md` holds the rules, `ARCHITECTURE.md`
(the core) and `docs/architecture/` (its annexes, by topic: the table at the end of the core says which) how it works today, `CHANGELOG.md` what each page version changed, `docs/temes/` David's decisions per topic. The code
is ground truth: where a document disagrees with it, fix the document.

## 0. State — page version 148 (2026-12-22). Master plan: `PLAN.md` (read it after this file)

- **Version 148 (2026-12-22):** D3, the teacher's link (`js/engine/encarrec.js`; made in the analyser; topic, optional level without test, a message once; the topic is locked until its season ends). Its new texts go to David's sentence review. Next: E2, then «Beta 1».
- **Version 147 (2026-12-22):** David's review «Guia: textos nous abans de la beta» applied (7 of 25 changed: I4's bad-day sentences, the strip's spoken name «Constància»); D3 designed with David (PLAN §7, built next). Next: D3, then E2, then «Beta 1».
- **Version 146 (2026-12-22):** D2 + D1 in the analyser («encallat» needs two days and an unknown level; «Per reconèixer»), C3 renames, C5 (this file and `PLAN.md` lighter: `docs/arxiu/`). Next: operacions A1 + A2 + C4, the sentence review of every new text, E2, D3 (PLAN §7 step 6b).

- **Product.** «Mates-PRO»: Maryam, a tutor without AI at `guia.step-quiz.net` (mirror `step-quiz.github.io/guia/`),
  talks to a 3r–4t ESO student every day and routes them, one thing at a time, to activities of the sibling sites.
  Not yet announced to students: `BETA = true` in `js/versio.js` (the footer shows «Versió N»; false for the final
  version).
- **Version 83**: Maryam in chat bubbles and the acknowledgement after a return (CHANGELOG v83, David's review
  «Bombolles i acusaments», slug `049984fd-dda2-4a32-a981-02014606b968`, closed).
- **Version 82** (`VERSIO` in `js/versio.js`): David's review UX/UI of version 81 applied (CHANGELOG v82; ARCHITECTURE
  §12 «The layout», «The student's world»). Version 72: `simulador.html`, the five Aran live for the teacher.
  Version 69 (a topic is only data, three new topics, the course not asked) needed operacions' ZIP of the same day.
- **Topics** (`content/temes.json`; one season = one topic):

| Topic (`id`) | Levels | Notes | Decisions |
|---|---|---|---|
| Equacions (`equacions`) | 1–7 | `acompanya`: algebraic language | ARCHITECTURE §4.1, CHANGELOG |
| Percentatges (`percentatges`) | 1–7 | | `docs/percentatges/` |
| Sistemes d'equacions (`sistemes`) | 1–3 | offered from Equacions level 4 (`requereix`) | `docs/temes/TOPIC-SISTEMES.md` |
| Sumar i restar fraccions (`fraccions-suma`) | 1–3 | | `docs/temes/TOPIC-FRACCIONS.md` |
| Multiplicar i dividir fraccions (`fraccions-producte`) | 1 | | `docs/temes/TOPIC-FRACCIONS.md` |
| Potències (`potencies`) | 1–5 | generic level test | `docs/temes/TOPIC-POTENCIES.md` |
| Teorema de Pitàgores (`pitagores`) | 1–4 | multiple choice, one attempt (`tria`) | `docs/temes/TOPIC-PITAGORES.md` |

## 1. Open — to do with David (propose first; he decides)

001. **Review «L'Aran i la coherència tutorial»** (`docs/arxiu/HANDOUT-estat-v143.md`, version 98, for the link; David's answers 2026-12-19: all «Sí, fes-ho»
   but B3 «No»). Blocks, each shown to David before its ZIP: **1** (v98, done) A1, A3, A4, A6, E2's filling minutes;
   **2** (v100, done) guia's messages and teacher: A2 (feedback against the previous set of the same step, and tomorrow's
   greeting), E1 (the teacher's notice after two days of «Ho deixem per avui» on a step: the step, the most repeated
   error, one real answer), E2's weekly active minutes in the analyser against the 35-minute line; **3** operacions,
   Percentatges first, step by step, human in the loop (David): B1 a guided set (faded worked example) that David
   tries alone with `guia=1` before Maryam uses it; then A5, one hint per step. **A5 note (David): «Aquest no el sé»
   stays in Percentatges only, for now**; **4** operacions: B2 «La idea» cards on the boards (no new repository; texts
   to David's sentence review first, Percentatges first), D1 mixed review (`&nivells=…`); **5** errades
   (errades.step-quiz.net, repository not in this session yet: ask David) C1–C3, flash lessons «1 de 3 té un error»,
   Equacions and Percentatges first. Known limit of A1/A3: a student whose test passed nothing (p = 0) has no step
   to repeat nor a mastered one to end on: B1 is meant for them.
01. **Review «Maryam · Coherència de tots els temes»**: done in version 97. Open for a later block: equations with
   several denominators (a new operacions level, board and tests, then a guia step; David, 2026-12-19).
1. **Open with David** (details and links: `docs/REVISIO-PROPOSTES.md`, «Pending»): E9, which repas questions go to
   each level (artifact https://claude.ai/artifact/ThxE7CWVcpy3dQzPZvw2p5, a draft is live meanwhile); the first
   review's postponed points (D1–D4, T3 for the four older tests, T4, T5, F2, X5, X6, A1, A4) and the comparison doc's edits R1–R3; a fade-in on
   the sibling pages too (operacions and repas, behind `?guia=`), offered, not asked yet. After the pilot: undo the
   pilot's simplifications (`PILOT_SIMPLE = false`, uncomment «Sèries» and 6/9/12 in `index.html`).
2. **15–20 topics are coming** (David). «Quin tema vols millorar?» is a cloud of post-its since version 70 (CHANGELOG);
   with many more topics, check on a phone that it still reads at a glance (the mock-up's «Com amb 15 temes»).
3. **Later, per the decision records:** suggest «Sumar i restar fraccions» when Equacions stalls (F5); a systems-only
   problems block in repas (S4); word problems with fractions (E6); Sistemes' pair check, graph and special systems
   (A4); Percentatges step 1's «Mira com es resol» once David publishes his board (`op.resolucio.fdp2`).
4. **The January pilot and phase 2:** `docs/FASE2-GENER.md`.
5. **Older open points:** a 4t ladder (2nd-degree equations) once step-quiz.net has them; cb (return protocol) and calc
   (worksheets), `TODO.md` §D; browser suites in automation; ESLint warnings; one clock (this computer's) for the day
   and for the school year, and `HORES_CONTINUA` = 4 h (to confirm); the known limitation of ARCHITECTURE §4.
6. **`simulador.html`** (version 72): its own texts (the page's, not Maryam's: the topic screen, the persona
   labels `nom`/`descripcio` of `js/simulacio/persones.js`, the teacher's lines above each phone, the step-quiz.net
   tab) were never put to David's sentence review. When operacions changes a generator, refresh the copies:
   `node scripts/operacions.mjs ../operacions` (then a guia ZIP; `vendor/operacions/` is never edited by hand).

## 2. Where things are

| Path | What |
|---|---|
| `index.html`, `css/guia.css`, `js/main.js` → `js/app.js` | The page and its wiring (state, views, actions). `js/vistes.js`: pure views; `js/pestanyes.js`: which tab is Maryam. |
| `js/ui/postit.js` | The topics' choice as a cloud of post-its (§12 of ARCHITECTURE). |
| `js/engine/` | The pure engine (no DOM, tested with node): `conversation.js` (turns), `temporada.js` (the barrel of the season: `base`, `tanca`, `desviacions`, `repas`, `reptes`, `passos`), `model.js`, `mastery.js`, `exits.js`, `dies.js` (dates, only here), `temps.js` (active minutes, only here). |
| `js/io/` | `store.js` (`localStorage` «guia:v1»), `codiric.js` (the continuation code), `launch.js`, `retorn.js` (the return from the siblings), `rellotge.js`. |
| `js/ui/`, `js/voice/` | The screen, menu, progress bar; `templates.ca.js`: the screen's texts; `narrator.js`. |
| `js/analisi/`, `analitzador.html` | The teacher's analyser (reports from continuation codes). |
| `js/webs.js` | The only list of the siblings' addresses. |
| `content/temes.json` | The topics (its `note` is the schema). |
| `content/resources.json` | 130 sibling activities, each URL checked in the sibling's code (`verified`). |
| `content/skills.json`, `content/errors.json`, `content/recu.json` | 137 skills (ids never reused); 48 error codes; the curriculum map. |
| `content/dialogs/` | `primer-dia.json` (chapter 0, 11 turns), `capitol.json` (chapters, 61), `manteniment.json` (after a topic, 14). |
| `content/calendari.json` | School years (holidays do not count as days away). |
| `prototip/` | The clickable mock, built: `python3 prototip/construeix.py` (needs Graphviz `dot`) after any dialog or topic change. |
| `tests/` | `npm test` (fast tier, ~10 s), `npm run test:full` (everything); browser walks in `tests/navegador/`. |
| `scripts/` | `bump.mjs` (versions), `contracte.mjs` (the contract with the siblings), `germans.mjs` + `recu.mjs` (nightly check, workflow `germans.yml`). |
| `tools/aran/` | The five simulated students of the audit «Maryam i els cinc Aran» (its README); the personas live in `js/simulacio/persones.js`. |
| `simulador.html`, `js/simulacio/`, `css/simulacio.css` | The teacher's simulation: the five Aran live on the real engine (ARCHITECTURE §13). |
| `vendor/operacions/`, `scripts/operacions.mjs` | Verbatim copies of step-quiz.net's exercise generators (the simulation's statements) and the script that refreshes them. |
| `docs/` | `temes/` (decision records), `percentatges/`, `FASE2-GENER.md` (the pilot), `arxiu/` (closed; the former handout and architecture). |

Sibling repositories (`step-quiz/<name>` on GitHub; clone them beside this one): `operacions` (step-quiz.net: sets with step-by-step resolution;
level tests `?prova=nivell`), `repas` (worksheets with error feedback), and, read-only, `recu` (the curriculum map),
`cb`. A sibling is changed only behind `?guia=` (CLAUDE.md).

## 3. Reviews with David

- **Many points to decide** → a review artifact: each point with an id, buttons («Sí, fes-ho», «No», «Més endavant»,
  «En parlem»), a comment; db `respostes/<id>` = `{decisio, comentari, quan}` by David, `replica/<id>` = `{text}` by
  Claude, shown under the point.
- **Student texts** → a sentence-by-sentence review: every sentence an editable field; db `textos/<id>` (or `canvis/`
  in older ones) = `{original, nou, quan}`, only for changed sentences (none = approved as it is),
  `comentaris/<group>`, `replica/<id>`.
- **«Revisa artifact»:** read the db (`db_list`), answer every point or changed sentence in `replica`, do what David
  approved (a text: its `nou` verbatim), rebuild the mock, bump, test, ZIP; then update the decision records of the
  topics it touched (`docs/temes/README.md`).
- **The page's code** never names an identifier `claude` (`window["claude"]`); test it with `window.claude` stubbed
  before publishing.
- **Latest reviews** (2026-12-21/22): decisions «Auditoria v140: què en penso», slug
  `d0893ba2-8cb8-4262-80dd-974b7aa536bc`; checks «Guia: comprovacions per a la beta», slug
  `54c13faa-ba2c-4f5b-8be5-f922a7f21963`; texts «Guia: textos per revisar abans de la beta», slug
  `be8d50e0-3a32-4002-98f0-7ffd550c0da0`, and «Guia: textos nous abans de la beta», slug
  `072e0ce9-79b0-4a8d-b81a-34222c20afc3`; the link's texts «Guia: textos de l'enllaç del professor», slug
  `1b217cc7-c113-421e-8a66-8d63a4e94725` (open: apply on «Revisa artifact»; all three db `canvis/<id>` {original, nou, t}). Older ones (versions 65–81, with the
  id → place map of a text review): `docs/arxiu/HANDOUT-estat-v143.md`.
- **Planning:** «TOP-Mates · Things to do», https://claude.ai/artifact/D3E5PMcj582f4DA6ohEMj9, slug
  `617d35a7-c953-45fa-9736-3f9b8aff9964`, db `tasques` {columna: ara|despres|idea|fet, ordre, titol, detall, qui,
  repos, quan}; every `db_write` on an existing doc needs `ifVersion`.

## 4. How to deliver

- **ZIPs only**, one per repository (`GUIA-…zip`, `OPERACIONS-…zip`), paths from the repo root, built against the
  current `origin/main`: `git fetch` first; if `main` moved, rebuild on it. Zip the files of `git status --short`
  (new files too). David uploads them to `_uploads/`; the workflow `unzip-upload.yml` runs `npm run test:full` on
  the result and keeps nothing if it fails, so every ZIP must pass it. It never deletes: a file removed from the code
  is deleted by hand in GitHub's web UI (give David the steps). Say the order when there are several ZIPs (a sibling's
  first when guia needs it).
- **Do not explain** to David how to upload a ZIP or write a commit message (he asked); give numbered copy-paste steps
  for anything else in git.
- **Engine or dialog refactors** (`OPTIMIZATION.md`): also `npm run golden` (~9 s): the golden node-path traces must come
  out byte-identical (`ARCHITECTURE.md` §10). It is not in `run-all.js`.
- **While iterating:** `npm test` (fast tier, ~10 s). **Before a ZIP:** `npm run test:full` (all lines must pass; with
  `CAPITOLS_RAPID=1`, as the upload gate runs it, about 80 s; without it the walk of every path of `tests/capitols.mjs`
  adds minutes and is left to the nightly run), `npm run lint` (0 errors),
  `npm run format` for `js/`; the browser walks (Python Playwright), with the server started in the same shell command:
  `(python3 tests/navegador/servidor.py . 8765 > /tmp/serv.log 2>&1 &); sleep 1.5; python3 tests/navegador/escenaris.py`
  (also `capitols.py`, `paraules.py`, `menu.py`), then `pkill -f "servidor.py . 8765"`. The server applies `_headers`.
- **The contract with operacions and repas** (ARCHITECTURE §7.5): a change to the clock, the return or the level
  test's rule → `node scripts/contracte.mjs`; the new `tests/contracte-guia.json` goes, unchanged, into both siblings'
  ZIPs.
- **Every summer**, before the course starts: the next school year as a new entry of `cursos` in
  `content/calendari.json` (David gives the dates; keep the old entries). From 60 days before the last `fi`,
  the test runner prints a loud warning (never a failure).

## 5. Direction learned the hard way (do not undo)

- **A dialogue, not a quiz.** The student's answers are phrases about themselves («Ho he fet a classe, però no ho
  recordo massa bé»), never answers to maths questions; Maryam never asks where the difficulty is: an activity finds it.
- **No question bank of its own.** One was built (130 multiple-choice probes) and rejected by David as a low copy of
  step-quiz with absurd distractors (git: commit 67061bf). Every measurement happens in a sibling site and comes back.
- **Phase 1 has no AI**; the layers (pure engine → intents → narrator → screen) let phase 2 swap in an AI narrator
  without touching the engine (ARCHITECTURE §9).

## DOS style («MS-DOS 1988»)
Optional look (`guia:estil`, `html[data-estil="dos"]`): `js/ui/estil.js` (persistence), `js/ui/dos.js` (pure renderer: same views and `data-acc` as `screen.js`, drawn on an 8×16 character grid), `js/ui/dosPantalla.js` (shell: menu bar, status bar, block cursor, dialogs, «Obrint l'activitat…»), `css/dos.css` (all rules scoped; the activity layer `.capa` is untouched). Tests: `tests/dos.js`. Decisions: `docs/estil-dos.md`.
