# HANDOUT — `guia` (tutor «Maryam»): cold-start briefing

Audience: a new Claude session. Talk to David in Catalan; every `.md` is English. Read this file, then `CLAUDE.md`
(the rules), then `ARCHITECTURE.md` (how it works: §2 the layers, §4.1 the series, §12 the screen). **One fact, one
place:** this file says what there is, where it lives and what is open; `CLAUDE.md` holds the rules, `ARCHITECTURE.md`
(the core) and `docs/architecture/` (its annexes, by topic: the table at the end of the core says which) how it works today, `CHANGELOG.md` what each page version changed, `docs/temes/` David's decisions per topic. The code
is ground truth: where a document disagrees with it, fix the document.

## 0. State — page version 174 (2027-01-02). Master plan: `PLAN.md` (read it after this file)

- **No AI for now** (David, 2027-01-01): MaryamH (`docs/MARYAMH.md`) is paused for the legal work it brings. guia stays static: no accounts, no server. The pupil copies the code and sends it through a Google Form of the
  school (the answers' sheet: date, e-mail, code); **never a link to that form here, the site and the repository are public.** **What comes now** (`PLAN.md` §0, his decisions and the four steps): he tells Maryam what to do with each pupil by one link for
  the class, from what he sees in a much better analyser. One step at a time: **steps 1 to 3 are done (versions 168 to 173); he has started step 4 («Comença pas 4», 2027-01-02), which goes out in six small ZIPs, 4a to 4f (`PLAN.md` §0). 4a is version 174: he has to try it; do not start 4b before. What pupils see must not change from 11 to 25 January (his calendar, D1): 174 goes up before the 11th or in February, he decides.**
- The pilot starts on 11 January. The examples of the slips are corrected (`docs/MARYAMH.md` §3: what was learned of his style; offer him to add it to his skill `estil-textos-mates`).
- **Version 174 (2027-01-02):** when a slip comes for the second time, Maryam shows its example at the end of the set (`js/engine/exemple.js`, turn `exempleErrada`), the more basic slip first; it travels in the code among the teacher's instructions (`sola`), and the table counts it as tried. One new sentence for him to read (`analitzador.html?frases=1`).
- **Version 173 (2027-01-01):** in the table, what came of last week's instruction, and the next proposal follows from it (`js/analisi/efecte.js`); who has not opened the link; and «Vull que el meu professor m'ho expliqui a classe», an answer more when a pupil leaves an activity (`explica` in the session), with the equation they had on the screen (operacions tells it: `guia-pas`).
- **Version 172 (2027-01-01):** the class's link: one for everybody, each browser opens only its own part (`js/io/enllac.js`), and Maryam starts the session with the instruction (`js/engine/indicacio.js`); the 13 examples, in his words (`content/temes/equacions.json` `exemples`); «Com ho veurà l'alumne», from the analyser (`/?mira=`).

- **Product.** «Mates-PRO»: Maryam, a tutor without AI at `guia.step-quiz.net` (mirror `step-quiz.github.io/guia/`),
  talks to a 3r–4t ESO student every day and routes them, one thing at a time, to activities of the sibling sites.
  Not yet announced to students: `BETA = true` in `js/versio.js` (the footer shows «Versió N»; false for the final
  version).
- **Topics** (`content/temes.json`; one season = one topic):

| Topic (`id`) | Levels | Notes | Decisions |
|---|---|---|---|
| Equacions (`equacions`) | 1–7 | starts with `primera`; `acompanya`: algebraic language | `docs/temes/TOPIC-EQUACIONS.md`, ARCHITECTURE §4.1, CHANGELOG |
| Percentatges (`percentatges`) | 1–7 | starts with `primera` | `docs/percentatges/` |
| Sistemes d'equacions (`sistemes`) | 1–3 | starts with `primera`; offered from Equacions level 4 (`requereix`) | `docs/temes/TOPIC-SISTEMES.md` |
| Sumar i restar fraccions (`fraccions-suma`) | 1–3 | starts with `primera` | `docs/temes/TOPIC-FRACCIONS.md` |
| Multiplicar i dividir fraccions (`fraccions-producte`) | 1 | starts with `primera` (two steps, one level) | `docs/temes/TOPIC-FRACCIONS.md` |
| Potències (`potencies`) | 1–5 | starts with `primera` | `docs/temes/TOPIC-POTENCIES.md` |
| Teorema de Pitàgores (`pitagores`) | 1–4 | starts with `primera`; multiple choice, one attempt (`tria`) | `docs/temes/TOPIC-PITAGORES.md` |
| Nombres enters (`enters`) | 1–5 | starts with `primera`; hints and two attempts an operation, the sign one (operacions `js/enters/`) | `docs/temes/TOPIC-ENTERS.md` |
| La recta (`recta`) | 1–4 | starts with `primera`; the step player | `docs/temes/TOPIC-RECTA.md` |
| Equacions de 2n grau (`equacions-2`) | 1–4 | starts with `primera`; offered from Equacions level 4; two attempts a step | `docs/temes/TOPIC-EQUACIONS-2.md` |

## 1. Open — to do with David (propose first; he decides)

001. **Review «L'Aran i la coherència tutorial»** (`docs/arxiu/HANDOUT-estat-v143.md`, version 98, for the link; David's answers 2026-12-19: all «Sí, fes-ho»
   but B3 «No»). Blocks 1 (v98) and 2 (v100) done (CHANGELOG). Open, each shown to David before its ZIP: **3** operacions,
   Percentatges first, step by step, human in the loop (David): B1 a guided set (faded worked example) that David
   tries alone with `guia=1` before Maryam uses it; then A5, one hint per step. **A5 note (David): «Aquest no el sé»
   stays in Percentatges only, for now**; **4** operacions: B2 «La idea» cards on the boards (no new repository; texts
   to David's sentence review first, Percentatges first), D1 mixed review (`&nivells=…`); **5** errades
   (errades.step-quiz.net, repository not in this session yet: ask David) C1–C3, flash lessons «1 de 3 té un error»,
   Equacions and Percentatges first. Known limit of A1/A3: a student whose test passed nothing (p = 0) has no step
   to repeat nor a mastered one to end on: B1 is meant for them. **Since v158** Equacions and Percentatges
   (since v162, every topic) start with the flexible first activity, which explains, leaves exercises half solved and ends on one
   done: ask David whether B1 is still wanted.
01. **Review «Maryam · Coherència de tots els temes»**: done in version 97. Open for a later block: equations with
   several denominators (a new operacions level, board and tests, then a guia step; David, 2026-12-19).
1. **Open with David** (details and links: `docs/REVISIO-PROPOSTES.md`, «Pending»): E9, which repas questions go to
   each level (artifact https://claude.ai/artifact/ThxE7CWVcpy3dQzPZvw2p5, a draft is live meanwhile); the first
   review's postponed points (D1–D4, T3 for the four older tests, T4, T5, F2, X5, X6, A1, A4) and the comparison doc's edits R1–R3; a fade-in on
   the sibling pages too (operacions and repas, behind `?guia=`), offered, not asked yet. After the pilot: the rest of the
   pedagogical audit of version 165; undo the pilot's simplifications (`PILOT_SIMPLE = false`, uncomment «Sèries» and 6/9/12 in `index.html`).
2. **15–20 topics are coming** (David, some before the pilot): each one starts with `node scripts/nou-tema.mjs`
   (§2). «Quin tema vols millorar?» is a cloud of post-its: with many more topics, check on a laptop and a tablet that
   it still reads at a glance (the mock-up's «Com amb 15 temes»).
3. **Later, per the decision records:** suggest «Sumar i restar fraccions» when Equacions stalls (F5); a systems-only
   problems block in repas (S4); word problems with fractions (E6); Sistemes' pair check, graph and special systems
   (A4); Percentatges step 1's «Mira com es resol» once David publishes his board (`op.resolucio.fdp2`).
4. **The January pilot and phase 2:** `docs/FASE2-GENER.md`; the AI: `docs/MARYAMH.md` (its §9 is the calendar).
5. **Older open points:** cb (return protocol) and calc
   (worksheets), `TODO.md` §D; ESLint warnings; one clock (this computer's) for the day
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
| `js/io/` | `store.js` (`localStorage` «guia:v1»), `codiric.js` (the continuation code), `enllac.js` (the class's link), `launch.js`, `retorn.js` (the return from the siblings), `rellotge.js`. |
| `js/ui/`, `js/voice/` | The screen, menu, progress bar; `templates.ca.js`: the screen's texts; `narrator.js`. |
| `js/analisi/`, `analitzador.html` | The teacher's analyser: the table of the week from his Form's sheet, the instruction proposed for each student, the reports, the class exercise on paper. |
| `js/webs.js` | The only list of the siblings' addresses. |
| `content/temes/` | One file per topic (`<id>.json`: `tema` + its own `recursos`), `index.json` (`ordre`, the fields' `note`), `recursos.json` (shared), `tema.schema.json` (for editors). `node scripts/nou-tema.mjs` starts one. |
| `content/temes.json`, `content/resources.json` | **Built** from `content/temes/` by `node scripts/temes.mjs` (182 activities, each URL checked in the sibling's code, `verified`); never edited by hand. |
| `content/skills.json`, `content/errors.json`, `content/recu.json` | 143 skills (ids never reused); 56 error codes; the curriculum map. |
| `content/dialogs/` | `primer-dia.json` (chapter 0, 11 turns), `capitol.json` (chapters, 72), `manteniment.json` (after a topic, 16). |
| `content/calendari.json` | School years (holidays do not count as days away). |
| `prototip/` | The clickable mock, built: `python3 prototip/construeix.py` (needs Graphviz `dot`) after any dialog or topic change. |
| `tests/` | `npm test` (fast tier, ~10 s), `npm run test:full` (everything); browser walks in `tests/navegador/`. |
| `scripts/` | `bump.mjs` (versions), `contracte.mjs` (the contract with the siblings), `germans.mjs` + `recu.mjs` (nightly check, workflow `germans.yml`). |
| `tools/maryamh/` | `causa.mjs`: how many wrong answers a cause must explain (`docs/MARYAMH.md` §8). |
| `tools/indicacions/` | `prova.mjs`: prototypes of the teacher's instructions by a code (`PLAN.md` §0): one link for a class, an equation typed by him, what Maryam would open next. |
| `tools/aran/` | The five simulated students of the audit «Maryam i els cinc Aran» (its README); the personas live in `js/simulacio/persones.js`. |
| `simulador.html`, `js/simulacio/`, `css/simulacio.css` | The teacher's simulation: the five Aran live on the real engine (ARCHITECTURE §13). |
| `vendor/operacions/`, `scripts/operacions.mjs` | Verbatim copies of step-quiz.net's exercise generators (the simulation's statements, the class paper's equations) and the script that refreshes them. |
| `docs/` | `temes/` (decision records), `percentatges/`, `FASE2-GENER.md` (the pilot), `MARYAMH.md` (the AI: decisions, design, calendar), `arxiu/` (closed; the former handout and architecture). |

Sibling repositories (`step-quiz/<name>` on GitHub; clone them beside this one): `operacions` (step-quiz.net: sets with step-by-step resolution;
level tests `?prova=nivell`), `repas` (worksheets with error feedback), and, read-only, `recu` (the curriculum map),
`cb`. A sibling is changed only behind `?guia=` (CLAUDE.md).

## 3. Reviews with David

- **Many points to decide** → a review artifact: each point with an id, buttons («Sí, fes-ho», «No», «Més endavant»,
  «En parlem»), a comment; db `respostes/<id>` = `{decisio, comentari, quan}` by David, `replica/<id>` = `{text}` by
  Claude, shown under the point.
- **Student texts** → on the page itself, **`https://guia.step-quiz.net/?frases=1`** (David, 2026-12-25: «Per revisar les frases, no vull un
  artifact. Vull un mode especial del web»; `docs/architecture/screen.md`, «The sentence review»): a box under each sentence, also in the
  activities Maryam opens; he changes what he wants and pastes in the chat the JSON of «Copiar les frases»: `{ frases, versio,
  canviades: [{ web, lloc, original, nova }] }`. Not in it = approved. `web`: the repository; `lloc`: where he saw it (`dialog:node #id`
  here; the page and its parameters in a sibling); `nova: ""`: take it out. **A repeated sentence comes once and its change goes to every copy** (`canvia` in `js/frases.js`: he sees them all change). Apply each `nova` **verbatim** where the text is written (find `original`: the
  dialogs with their marks and {words}, `templates.ca.js`, the sibling's strings; a generated statement → its template) and check the
  same sentence elsewhere; then the mock, bump, tests, ZIP. Tell him the address of what is new, and `&prova=1` to jump ahead. (Before: artifacts, db `textos/<id>`, `canvis/<id>`.)
- **«Revisa artifact»:** read the db (`db_list`), answer every point in `replica`, do what David approved, rebuild the mock, bump,
  test, ZIP; then update the decision records of the topics it touched (`docs/temes/README.md`).
- **The page's code** never names an identifier `claude` (`window["claude"]`); test it with `window.claude` stubbed
  before publishing.
- **Latest review** (2026-12-24): «Primera activitat flexible», slug `ad5e41d3-a2cd-4aa7-935a-4001135d1ce7` (db `respostes`, `replica`);
  to try the activity alone, both topics, slug `360fad26-fbeb-41fb-9169-8a44b7575b1e` (operacions' files, no Maryam); its first texts, slug
  `5d9b3360-4d1e-48c7-93fb-5e5db8b2b6d1` (db `canvis`: all applied; the rest, with `?frases=1`).
- **Reviews before** (2026-12-21/22): decisions «Auditoria v140: què en penso», slug
  `d0893ba2-8cb8-4262-80dd-974b7aa536bc`; checks «Guia: comprovacions per a la beta», slug
  `54c13faa-ba2c-4f5b-8be5-f922a7f21963`; texts «Guia: textos per revisar abans de la beta», slug
  `be8d50e0-3a32-4002-98f0-7ffd550c0da0`, and «Guia: textos nous abans de la beta», slug
  `072e0ce9-79b0-4a8d-b81a-34222c20afc3` (approved as they are; db `canvis/<id>` {original, nou, t}); the new
  topics, «Maryam · Temes nous», slug `1acedf92-e816-4110-be57-d00a3a128d03`, and their texts, «Maryam · Textos dels temes
  nous», slug `5c33c0e4-9c55-4992-a10a-b5896590592f` (both rounds applied, versions 150 and 151). Older ones (versions 65–81, with the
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
