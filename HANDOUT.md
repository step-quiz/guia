# HANDOUT — `guia` (tutor «Maryam»): cold-start briefing

Read this first, then `ARCHITECTURE.md`. Talk to David in Catalan; every `.md` stays in English.

## 0. START HERE — state on 2026-12-12, page version 37 (written for a brand-new session)

The sections after this one are the long history (oldest first); read §0, then `CLAUDE.md`, then `ARCHITECTURE.md`
§4.1 (the series) and §12 (the screen). The code is ground truth.

**Product.** «Mates-PRO» (was «TOP-Mates»): Maryam, a no-AI tutor at `guia.step-quiz.net`, routes 3r–4t ESO students
to activities of the sibling sites (`step-quiz/operacions` = step-quiz.net, `step-quiz/repas`), one thing at a time.
Not yet announced to students (`BETA = true` in `js/versio.js`; set false for the final version).

**The series (David's metaphor, ARCHITECTURE §4.1) — steps 1–6 all done (versions 25–35).**
- Season = one topic (only «Equacions» now, `content/temes.json`: ladder of levels 0–6, each with `nom`, `practica`,
  `resolucio`; topic `prova`, `consolida`). Chapter 0 = level test at step-quiz.net (`?prova=nivell`).
- `content/dialogs/primer-dia.json`: first day, profile, topic, chapter 0, choice of 6/9/12 chapters, new school year.
  `content/dialogs/capitol.json`: every chapter (nodes of type `pla`: `temporada.planifica` picks the activity by
  level; «Mira com es resol» for a new level; one set per 15 minutes; final test in the last chapter; `acabada` says
  «Ara ja resols …» without level numbers). `conversation.triaDialeg` picks the dialog.
- A chapter = ≥ 15 active minutes + ≥ 1 activity, one a day; more sessions that day = «director's cut».
  14 days without a chapter → `aturada`. End screen: the avatar's little animation (`js/ui/festa.js`) for a new chapter.
- Header line «Temporada 1 · Equacions · Capítol 4 de 9» (`#capitol`); progress bar top right (`#progres`: stopwatch
  icon, active minutes / minutes chosen, mark at 15 min, yellow highlights where each activity finished).
- Teacher's analyser `analitzador.html`: seasons, levels, gain, detailed CSV per session, «Copia el darrer codi».
- Rich code `TM2.…` (`js/io/codiric.js`): closed seasons travel in short (C3).

**Pending for David (remind him; also in the planning artifact «TOP-Mates · Things to do», task «Artifacts per
revisar»).** Each is a review artifact with autosave; when he says «Revisa artifact», read its db, apply, answer in
its `replica` collection:
1. «Mates-PRO · Textos del pla del capítol» — https://claude.ai/artifact/966idn4GtbhiAJSM7YpR27, slug
   `417f5a13-f8d8-485e-b7a0-1bb6add2c228` (34 sentences: turns of capitol.json + resource labels). db: `canvis/*`
   `{clau, grup, original, nou}`, `comentaris/<grup>`, `replica/*`. Keys: node id, `<node>-simple`, `<node>-o<i>`,
   `<node>-dema`, `vist-fet`/`vist-no` (results' `sim` of «Mira com es resol»), resource ids (labels).
   Note: `reinici`/`fiReinici` still mention «capítol 0», like the sentence David removed in v37 as intimidating:
   suggest removing it there too.
2. «Mates-PRO · Textos del final de temporada» — https://claude.ai/artifact/CB6GxEGWvCLnZHWJADx5bq, slug
   `5a7d36bc-c214-4864-8b86-fd28d6f7812c` (16: nodes `final`, `acabada`, `complet` + levels' `nom`). Same db shape.
3. The 108 new skill titles — https://claude.ai/artifact/SKM2fsGn8Uz6zEiFXhtx9s.
4. Not yet in any review: templates `progres`, `progresEtiqueta`, `progresMarca` (js/voice/templates.ca.js).
5. Test the site on his phone (v36 fixed the stale-module bug; v37 the needless vertical scroll: `100svh`).

**Planning artifact** «TOP-Mates · Things to do»: https://claude.ai/artifact/D3E5PMcj582f4DA6ohEMj9, slug
`617d35a7-c953-45fa-9736-3f9b8aff9964`, db collection `tasques` {columna: ara|despres|idea|fet, ordre, titol, detall,
qui, repos, quan}. Keep it updated (every db_write on an existing doc needs `ifVersion`).

**Open work (propose first, David decides):** TODO.md §D — recu (done), cb (return protocol), calc (fitxes); a 4t
ladder with 2nd-degree equations once step-quiz.net has them; more topics (data only: temes.json + resources);
BETA = false at the end.

**How to work here.**
- Deliver ZIPs only (`GUIA-…zip`, `OPERACIONS-…zip`), paths from the repo root, built against the current
  `origin/main` (`git fetch; git reset origin/main` keeps the working tree, then zip `git status --short` files).
- Version bump (any served .js/.css change): `sed -i 's/?v=OLD/?v=NEW/g; s/Versió OLD/Versió NEW/g' index.html
  analitzador.html $(grep -rl '?v=' js)` + `VERSIO` in js/versio.js + the version string in tests/navegador/escenaris.py.
- Tests: `node tests/run-all.js` (all must pass); browser (Python Playwright, serve the repo with
  `python3 -m http.server 8765 --bind 127.0.0.1` in the SAME shell command, it does not survive between calls):
  `tests/navegador/escenaris.py` (81), `capitols.py` (45), `paraules.py` (9), `menu.py`.
  After a dialog change: `python3 prototip/construeix.py` (needs Graphviz `dot`).
- Every new student-facing text goes to a sentence-by-sentence review artifact (template: any of the two text
  artifacts above; its page reads `window["claude"]`, never an identifier named `claude`).

## 1. What this is

David (maths teacher, Catalonia, ESO/Batxillerat) runs four static sites in the `step-quiz` org: `operacions`
(step-quiz.net: practice with step-by-step resolution), `repas` (repas.step-quiz.net: worksheets with error feedback),
`llibre` (llibre.step-quiz.net: textbook PDF viewer) and `calc` (calc.step-quiz.net: calculator fitxes). Two more are
read-only references: `step-quiz/recu` (curriculum map `assets/js/mapa.js`, the skill-graph backbone) and `step-quiz/cb`.
Students find them "too much". `guia` (live at `guia.step-quiz.net`, not yet announced to students) is the single daily entry point. The tutor,
Maryam (after Maryam Mirzakhani), talks to the student every day. The student picks 15, 30 or 45 minutes, and Maryam
proposes one thing at a time, routing the student to activities in the sibling sites.

## 2. Non-negotiable direction (learned the hard way)

- **Dialogue, not a quiz.** The student's path is a subgraph of a large graph of possible conversations. The options
  are phrases the student uses to describe themselves («Ho he fet a classe, però no ho recordo massa bé»), **never
  answers to maths questions**. Maryam never asks the student where their difficulty is («On t'embolices?»): a
  diagnostic activity finds it.
- **No question bank of its own.** A bank of 130 MCQ probes was built and **rejected** by David as a "low and
  downgraded" copy of step-quiz, with absurd distractors. It was deleted (git history: commit 67061bf). Do not
  reintroduce one. All measurement happens in a sibling site, which returns a score and error codes (return protocol,
  `ARCHITECTURE.md` §7).
- **Never overwhelming:** one question per screen. Start a "new conversation" when expectations need refreshing (§5.4).
- **Phase 1 has no AI**, but the layers (pure engine → intents → narrator → UI) must let phase 2 swap in an LLM
  narrator without touching the engine.

## 3. State of the repository (`main`; work arrives as ZIPs that David uploads to `_uploads/`)

| Path | Status |
|---|---|
| `ARCHITECTURE.md` | Design reference; the code is ground truth and the document follows it. §12: the screen. |
| `index.html`, `css/guia.css`, `js/app.js`, `js/ui/`, `js/voice/`, `js/versio.js`, `_headers` | The site: the first day works end to end (step 3 part 3). Needs a web server (`python3 -m http.server`). `ARCHITECTURE.md` §12. |
| `content/skills.json` | 20 skills, 65 internal `checks`. `title` (shown to students) was reviewed by David. Ids are append-only: the codec depends on their order. |
| `content/errors.json` | 38 error codes, each mapped to repas tax tags, operacions tags (`"<page>:<TAG>"`) and cb codes; `missatge` is student-facing (draft, being reviewed: §4b). |
| `content/resources.json` | 8 sibling activities used by the dialog, URL parameters verified in each sibling's code (field `verified`); `pausa` (the scale of active time, draft) and `minim` (repas). |
| `content/dialogs/primer-dia.json` | The first-day conversation, 41 turns, validated by David on the mock. **Source of truth for every text and edge.** Schema: `ARCHITECTURE.md` §3.5. |
| `prototip/maqueta.html` | Clickable mock, **built** from the dialog by `prototip/construeix.py` (embeds the JSON and the SVG map). Validation tool, not production code. Never edit its embedded data by hand. |
| `prototip/construeix.py`, `prototip/mapa.py` | Build the mock: run `python3 prototip/construeix.py` after every change to the dialog (needs Graphviz `dot`). |
| `prototip/aplica-textos.py` | Applies David's text edits (`{key: new text}`) to the dialog JSON, verbatim. |
| `js/engine/` (`model.js`, `mastery.js`, `conversation.js`, `temps.js`) | Pure engine, step 3 part 1; results from the siblings and active time, step 4. API in `ARCHITECTURE.md` §6. |
| `js/io/` (`store.js`, `codec.js`, `launch.js`, `retorn.js`, `rellotge.js`) | Browser memory (`localStorage` «guia:v1») and the continuation code, step 3 part 2 (`ARCHITECTURE.md` §8); the return from the siblings and the page's clock, step 4 (§7). **`skills.json` and `errors.json` are append-only**: codes refer to their order. |
| `tests/run-all.js` (+ `resources.js`, `dialogs.js`, `maqueta.js`, `engine.js`, `io.js`, `retorn.js`, `ui.js`) | Run with `node tests/run-all.js`; exit code 0. Eight lines: «Tot correcte…», «Recursos correctes…», «Converses correctes…», «Maqueta correcta…», «Motor correcte…», «Retorns correctes…», «Pantalla correcta…», «Memòria i codi correctes…» (the last four come from async tests, in any order). |
| `.github/workflows/unzip-upload.yml`, `_uploads/` | The ZIP upload workflow, as in the siblings. |

The first day works end to end on `index.html`, served at `guia.step-quiz.net` (Versió 3 from the step-4 ZIP of
2026-12-11, which also carries version 2, never uploaded). Maryam's side of the return is done (`ARCHITECTURE.md` §7);
the sibling repos are still untouched: their step-4 ZIPs are next (§5). Missing after that: the rich code, the
analyser, «Èxits aconseguits», the planner, review and epochs.

## 4. The artifacts and their review loops

- **Preview of the site:** «Guia: la Maryam (previsualització)», https://claude.ai/artifact/LDMarFaM463D5Km1cTLgjb
  (slug `9b973eb0-503f-4d46-9a25-39de4ea4bb9a`, version `1796977046-67e5`, Versió 3). The site's served files with the same paths: `index.html`,
  `css/guia.css`, every `js/**/*.js` except `js/package.json`, `content/dialogs/primer-dia.json`,
  `content/resources.json`, `content/skills.json`, `content/errors.json`; plus a `claude:search` meta added only to
  the published copy of `index.html`. Republish with `publish_files` (same paths) after any change to them. `#prova`
  at the end of its link shows the violet test box. No db.
- **The mock** (below): for reviewing a dialog turn by turn.

- **Published artifact:** «Guia: maqueta del primer dia amb la Maryam», https://claude.ai/artifact/SCY5DWZWgTDRqk7G2ERJhT
  - slug `cc10cc14-c240-4bb4-ae68-25f32c5b037e`, version `1796977038-59e9`, owned by David's account. Republished on
    2026-12-10 because the previous artifact (slug `9c34987c-…`) was no longer reachable; its comments were not carried over.
  - Its contents are byte-identical to `prototip/maqueta.html` (checked). David validated the conversation on
    2026-12-10 (since then: turns `obert`, `pocs`, `repasBe`, `probQue`, the time guard, no «Tens calculadora?»; their
    texts are in «Per revisar»); the loop below stays available for later rounds (new dialogs, text tweaks).
  - Verified: the script parses; there is no identifier named `claude`; with `window.claude` stubbed, a scripted path
    runs to the end with 0 page errors; the graph check passes.
  - Comments and text edits save to the artifact db when it is available, else to `localStorage`
    (`guia-maq-<nodeId>`, `guia-maq-txt-<nodeId>`).
- **db:** capability declared as `{"db":{"rules":[{"path":"","read":"view","write":"admin"}]},"user":{}}`.
  - `comentaris/<nodeId>` and `comentaris/_general` hold `{torn, text, actualitzat}`, written by David.
  - `textos/<key>` holds `{torn, tipus, original, nou, actualitzat}`, written by David. Key `<nodeId>` (`tipus:"maryam"`)
    is his edit of Maryam's text (`nodes[id].text` in the JSON); key `<nodeId>-o<i>` (`tipus:"alumne"`) is his edit of
    the student's option `nodes[id].options[i].text`. The «Som-hi / Ara no» buttons of activity nodes and the violet simulated results are not editable. Only changed texts exist; reverting deletes the doc. No doc = David accepts the text as it is. In `fi`, `{dema}`
    is replaced by tomorrow's plan.
  - Markup allowed in every Maryam text (`fmt()` in the mock): `\n` = line break (a real newline typed in the field
    counts too, and `\n` followed by a real newline is one break); `\b`…`\b` = bold; `\u`…`\u` = underline (each mark
    toggles; they may combine; Ctrl/Cmd+B and Ctrl/Cmd+U wrap the selection). `prototip/aplica-textos.py` normalises real newlines to the `\n` mark. The future narrator
    must render the same markup.
  - `visites/<edgeKey>` holds `{de, a, primer}`: an edge David has walked (coverage panel, «Ves-hi» jumps to the start
    of an unwalked edge). Edge keys: `<node>-o<i>` (option), `<node>-r<i>` (activity result), `<node>-no` («Ara no»).
    Keys are positional: after reordering or removing options/results in the dialog, delete the affected `visites` docs.
  - Texts compare equal when they differ only in real newline vs `\n` mark (`igual()`), so applied edits need no cleanup.
  - `revisar/<nodeId>` holds `{motiu, fet}`, written by Claude **every time Claude changes a student-facing text on its
    own** (David asked not to have to hunt for them). The page lists the pending ones at the top («Per revisar», with
    «Ves-hi» and «Està bé», which sets `fet: true`) and rings them on the map.
  - `replica/<nodeId>` and `replica/_general` hold `{text}`, written by Claude. The page shows them as «Resposta de Claude».
- **Resources:** the page also embeds `content/resources.json` (`id="recursos"`) and shows each activity's real URL.
- **Map:** the section «Mapa del graf» at the bottom of the mock is an SVG drawn by `prototip/mapa.py` from the dialog
  (Graphviz, branches as clusters, edges into `tancament` drawn as «→ tancament» stubs) and embedded between
  `<!-- mapa:inici -->` and `<!-- mapa:fi -->`. The page only colours it (walked = green, edited = orange, current =
  ring) and makes boxes clickable (jump to that turn). Branch membership is a hand list in `mapa.py` (`BRANQUES`);
  new nodes fall into «Altres» until added there.
- **Graph `G`:** the page builds its own compact graph from the embedded JSON (`fxDe()`): a node is `{t, x, o | act}`,
  an edge `[label, target, fx]`. Activity results are simulated by David in a dashed violet box (the `sim` texts).
- **When David writes «Revisa artifact»** (read every artifact that has pending answers: the mock below and the
  review artifact of §4b, if any):
  1. Read `comentaris` with `db_list` on the slug above.
  2. Read `textos` with `db_list`; write the changed ones as `{id: nou}` to a file and run
     `python3 prototip/aplica-textos.py <file>`. Once applied and republished, the page ignores docs whose `nou`
     equals the current text, so they need no cleanup.
  3. Answer each comment in `replica/<sameId>`; apply the approved changes to `content/dialogs/primer-dia.json`.
  4. `python3 prototip/construeix.py` (embeds the dialog, redraws the map), then `node tests/run-all.js`: the tests
     fail if the page holds a stale copy of the dialog or of the map.
  5. Republish the artifact with `publish_files` (`prototip/maqueta.html` as `index.html`), using the live version as
     `base_version` (`get_artifact` gives it). The db declaration carries over.
  6. Write a short summary in `replica/_general`, update the version in this file, and commit (or deliver a ZIP).

  **Artifacts are private to the account that published them.** A session on another claude.ai account gets
  «not found» for this slug and cannot read or write its db. In that case, publish a new copy from
  `prototip/maqueta.html` with `publish_files` and declare the db again (`declare_capabilities`). Then use the new
  slug and give David the new link. Comments, text edits and coverage in the old db do not carry over: ask David to
  finish any pending review there first.
  Pushing to this repo also needs a GitHub connection with write access to the `step-quiz` org. Without it, deliver
  a ZIP for `_uploads/`, built from the current `origin/main` (a ZIP overwrites whole files).

  If the artifact has gone, `publish_files` with `prototip/maqueta.html` creates a new one. Declare the db again
  (`declare_capabilities`).
- **4b. Review of step 3:** «Guia: revisió del pas 3», https://claude.ai/artifact/H4PaPBVMCPFZif9fphQLqa (slug
  `820b5cd0-3cd6-4b1f-91bb-ea5e3984c2a5`, version `1796970126-3c1f`, db declared like the mock's). One page: 9
  decisions (A1–A5, B1–B4, all answered and applied 2026-12-11: A1 A2 A3 B1 B2 B3 B4 yes, A4 no, A5 David published
  the site himself), what was already fixed, and 121 sentences that the mock does not show (the screen's templates,
  the dialog's plans and, for B4, the 38 `missatge` of `errors.json`). Built by `/home/claude/revisio/dades.mjs`
  (session scratch, not in the repo). Pending: David's pass over the sentences, chiefly «Missatges d'error».
  - `decisions/<id>` `{resposta: "si" | "no" | "despres" | "parlem" | null, comentari}`: David's answer.
  - `textos/<clau>` `{grup, clau, original, nou, on}`, only for changed sentences: `T.<key>.<i>` is sentence i of
    `T.<key>` in `js/voice/templates.ca.js` (sentences joined with one space); `P.<n>` is a plan, and `on` lists every
    place of `content/dialogs/primer-dia.json` that holds it (apply it to all of them); `P.repte` is
    `defaults.challengeUp`; `E.<CODE>.<i>` is sentence i of `errors.<CODE>.missatge` in `content/errors.json`. A change to `T.vigia`, `T.antic` or `T.senseJs` goes to `index.html` too.
  - `grups/<grup>` `{comentari}`; Claude answers in `replica/<id>` (decision) or `replica/g:<grup>` (group).
  - «Revisa artifact»: read the three collections, answer each point in `replica`, do what was approved (each
    approved decision says what it changes), bump `VERSIO` if a served file changes, rebuild and republish the
    preview, the mock (`construeix.py`) and this page if its data changed, run the tests, deliver one ZIP.
- **4c. Step 4:** «Guia: el pas 4, com ho farem», https://claude.ai/artifact/RVgLJuG5gSRuji8pTSLg2V (slug
  `c65c64a6-7abf-438c-ab6d-e75ab025e6da`, version `1796975883-daea`, same db shape as §4b). 11 decisions, all answered
  2026-12-11 (A1 with his sentence for the old tab; B2–B3: the new messages only in «mode guia»; the rest yes) and
  answered in `replica`; group `nous` = 5 new screen templates (`T.<key>.0`) for his review.
- **4d. Rich code and achievements:** «Guia: el codi ric i els èxits», https://claude.ai/artifact/GbQpVHWaPieU1LaKWAsTXs
  (slug `7e470c02-26e7-43cd-ad82-50e185672326`, version `1796975923-97aa`). His idea (a code that carries everything; a
  teacher analyser; «Èxits aconseguits» for the student). Answered 2026-12-11: one long code, copy-paste only and
  never shown on screen (A1); active time with a scale per activity (B1 → B4, the draft scale, accepted); progress by
  skill and by errors that stop (B2); regularity with the school calendar (B3: he will pass his Google Sheet as CSV);
  analyser (C1); «Èxits» optimistic but honest (C2), six own aesthetics: stage (k-pop), epic cinema, school of magic,
  stadium, manga, arcade — generic, no real names or images, no random rewards (C3); no transparency line (C4);
  order: step 4 → rich code → analyser → «Èxits» (D1). B4 (the draft scale) accepted by David on 2026-12-11.
- **4e. The look of «mode Maryam»:** «Guia: estètica del mode Maryam», https://claude.ai/artifact/3tGYTbf5ciMHUWUsunNvVd
  (Design canvas, slug `175ac9b5-a0f8-402d-8911-77b107f6f388`). Rows A Clara, B Suau, C Pissarra; David chose A, in
  violet and black (no blue: the siblings use it), and wants a Chinese character as Maryam's icon. Top row: three
  violet-and-black versions and the icon board. **Decided 2026-12-11** (green note on the canvas): light mode =
  version 1 (light violet ground, black frames), dark mode = version 3, icon = 力 (esforç) only. **Done in version 4**: `css/guia.css` rewritten to V1/V3 (system fonts; 力 drawn as an SVG path, `ICONA` in `js/ui/screen.js`, also the favicon in `index.html`), plus TODO A (turn choreography, `js/app.js`) and TODO B (16 student colours, `js/ui/colors.js`). Browser checks: `/home/claude/proves/ui/escenaris.py` (69, run with reduced motion) and `/home/claude/proves/ui/anim_colors.py` (14: timings, ignored clicks, colours, dark violet).
- **What David is judging:** tone and length of Maryam's messages; whether the phrases are what real students would say;
  whether the descent (equations → integers → number line) matches his teaching.

**Planning artifact («TOP-Mates · Things to do»)**: https://claude.ai/artifact/D3E5PMcj582f4DA6ohEMj9 (slug
`617d35a7-c953-45fa-9736-3f9b8aff9964`, db collection `tasques`, one doc per task: `columna` ara | despres | idea | fet,
`ordre`, `titol`, `detall`, `qui` David | Claude, `repos`, `quan` for done ones). **Keep it up to date** (db_write) every
time a task is finished or a new one appears; David adds ideas there (`columna: "idea"`, `qui: "David"`): read them.

## 5. Next steps (each needs David's OK first)

1. ~~Mock validated → `content/dialogs/primer-dia.json` + `tests/dialogs.js`~~ (done 2026-12-10; the mock reads it).
2. ~~`content/resources.json`~~ (done 2026-12-10): activities point to a `resource` id; findings in
   `ARCHITECTURE.md` §3.2. David decided: no worked-example mode (only `prioritat` has `esvaiment`), Maryam points to
   «Mira com es resol» instead; no question counts promised for `repas`.
3. In three parts, delivered one by one (David approved 2026-12-10):
   1. ~~The pure engine (`js/engine/`)~~ (done: conversation, model, mastery; `defaults.noMatch` added to the dialog).
   2. ~~Storage (`js/io/store.js`) and the continuation code (`js/io/codec.js`)~~ (done). **Rich code (version 2, `js/io/codiric.js`, ARCHITECTURE §8.2): done in page version 12**, with «Vull fer una mica més» and `content/calendari.json`. **Version 36** (David, 2026-12-12): **bug on David's phone** («The requested module './exits.js' does not provide an export named 'numero'», phase html): his browser ignored the import map, asked for `/js/engine/exits.js` with no `?v=` and used a copy cached for good (`_headers`: /js immutable) from before version 25. Reproduced with Playwright (map stripped + a stale plain copy): fails at v35, works now. Fix: **every import between modules carries `?v=VERSIO` itself** (tests/ui.js checks it; the map stays as a second guard; CLAUDE.md has the bump command). Progress bar: a stopwatch icon instead of «N de M min» (still the aria-valuetext), and the activities as yellow highlights on the bar itself, where each one finished (`minut` of each done item, in active minutes; as a video's timeline). **Version 35** (David, 2026-12-12): the session's progress bar, top right (`#progres`, `pintaProgres` in js/app.js, css «.progres»): today's active minutes (`temporada.minutsSessio`) over the minutes chosen, a mark at 15 minutes when the session can be a chapter, a dot per activity finished; redrawn at every step and every 20 s; hidden until the minutes are chosen. The short code (C3, ARCHITECTURE §8.2): the sessions of a closed season travel in short (`resumSessio`: `resum: true`, counts, no `done`); the analyser, «Èxits» and `minutsSessio` read them. New texts `progres*` (to review). Browser: `capitols.py` (45). **Version 34** (David, 2026-12-12): the series, step 6: the analyser (ARCHITECTURE §4.1 «The analyser»): `informe` gives `temporades` (closed and under way: levels at the start and now, top, gain %, chapters, director's cuts, minutes, questions) and `detall` (one line per session; sessions keep `capitol` since this version); the class table adds Temporada · Nivell · Guany; each report a «Temporades» table and «Copia el darrer codi»; several codes with the same name: only the most recent work counts (`darrerCodi`); «Descarrega el detall per sessió (CSV)» (`detallCsv`); the summary CSV gains the season's columns. The short code (C3) waits for David's decision. **Version 33** (David, 2026-12-12): the series, step 5: the end of the season (ARCHITECTURE §4.1 «The end of the season»): `pla` step `final` (the level test in the last chapter, or once all is mastered), effect `{ final: "prova" }`, `novetats` and the turn `acabada` («Ara ja resols …»; `senseNovetats`), the season closes as `acabada` when that session ends, `startNoSeason` (primer-dia → `curs`); levels' `nom` and the topic's `prova` in temes.json. New student texts to review: artifact «Mates-PRO · Textos del final de temporada». Browser: `capitols.py` (39). Next: step 6, the analyser. **Version 32** (David, 2026-12-12): the series, step 4 complete: the chapter's plan (ARCHITECTURE §4.1 «The chapter's plan», §3.5 the `pla` node): `content/dialogs/capitol.json` (22 turns, the dialog of every chapter; `triaDialeg`; `aturada` moved there), `temporada.nivellActual` / `planifica`, levels with `practica` / `resolucio` and the topic's `consolida` in `content/temes.json`, 8 new resources (with a `label`: «Mira com es resol» ×4, equations of one step, of two steps, levels 3 and 4), `catalogue` keeps old codes' plans (the first dialog first). Operacions ZIP «OPERACIONS-formes» (`?formes=un-pas|dos-passos`, guia mode only). New student texts: the turns of `capitol.json` and the resources' labels, to review. Browser: `capitols.py` (33). **Version 31** (David, 2026-12-12): the «PRO» sticker of the header takes the student's colour (`var(--v)`, white text; it was pink). **Version 30** (David, 2026-12-12): the series, step 4 of 6 (ARCHITECTURE §4.1 «Chapters since page version 30»): a finished session becomes a chapter, a director's cut or nothing (`tancaSessio`, `model.avui.capitol`, `minutsActius` in the session); the end screen says so and, for a new chapter, plays the avatar's animation once (`js/ui/festa.js`; designs approved by David in the review artifacts «Mates-PRO · Animacions de capítol», slug `b8eeb321-c6d5-4a13-b82b-d835f2bd1617`, and «Mates-PRO · Esports: 5 propostes», slug `993d4460-917a-4e08-9552-be9e60fc54b1`: Esports = E1, the swinging medal); `#capitol` «Temporada 1 · Equacions · Capítol 4 de 9» above Maryam's words; stopped season (node `aturada`, effect `repren`) and new school year (node `cursNou`, `curs-nou`); `{temporada}` in dialog texts. New student texts (templates `capitol*`, `fet*`; nodes `aturada`, `cursNou`): approved by David as they are (review artifact «Mates-PRO · Textos del pas 4», slug `2215043c-5ad0-4034-bbac-d62cff30267a`). Pending in step 4: the planner by level. Browser check: `/home/claude/proves/ui/capitols.py` (26). **Version 29** (David, 2026-12-12): the header in design «B · Adhesiu» (Design canvas «Mates-PRO · Estètica del rètol», https://claude.ai/artifact/MWmYKAegkb7NPLgVr9dSJg): thick black edge, hard shadow, the day's line icon (SVG, `ICONES_DIA` in js/app.js; no more emojis) on a yellow circle, «Mates» 800 + «PRO» pink sticker turned −6°; the rest of the page unchanged. The avatar is no longer in the header (`#avatar-cap` and `pintaAvatar` gone): it will be the chapter's little animation (proposals: review artifact «Mates-PRO · Animacions de capítol»). The menu starts at 92 px on wide screens. No webfont: system-ui 800 (Bricolage Grotesque of the mock-up could be vendored, OFL). **Version 28** (David, 2026-12-12): the product is called **«Mates-PRO»** now (was «TOP-Mates»: page titles, header, templates `titol`/`marca`, the analyser's CSV name; artifact titles of before keep the old name); the top bar is fixed to the window and 3 px (was 6 px in the flow: it scrolled away halfway and looked «irregular»), in Maryam's page and the analyser. Hover on the answers: a 20% grey ground (#CCC; dark mode: the card lightened 20%) with the text in its own colour (was #666 with white text); the thick border stays. **Version 27**: the series, step 3 of 6: chapter 0 is measured: activity `actZero` → step-quiz.net's level test (`op.equacions.prova`; operacions ZIP «OPERACIONS-prova-nivell»: `js/equacions/prova-nivell.js`), each question returns `nivell` (retorn.js accepts it, the rich code keeps it as 8th array element), `nivellDeProva` gives the level; result conditions `{ nivell: { min } }` and `{ font: "alumne" }`, effect `{ temporada: { zero: "prova" } }`; all 5 levels → z6 (the word problem, self-check); a student-reported return → the self-check ladder. Browser: escenaris.py builds the level test's return (`fes_prova`). **Version 26**: the series, step 2 of 6: profile (4t: Matemàtiques A/B; calculator), the topic («Equacions»), the start of season 1 and chapter 0 (provisional self-check ladder z1–z6), the recommended length and the choice of 6/9/12, all in primer-dia; `startSeason`/`startChapter` for returning students (node `continua`); «Paraules» in the menu's «Aparença» (model.vocab, `simple` texts); the «Esports» avatar says «CURS · · · {curs}». Browser checks: `/home/claude/proves/ui/escenaris.py` (81) and `paraules.py` (9). **Version 25**: the series, step 1 of 6 (ARCHITECTURE §4.1; David's review artifact «TOP-Mates · Sèrie, temporades i capítols», slug `162c78cd-9089-4e48-af2e-89c17b29c4c9`, db `respostes/*`, `general/comentari`, `replica/*`): model schema 2 (`profile.itinerari`, `vocab`, `temporada`, `historial`; store migrates 1 → 2; a schema-1 rich code decodes as 2), pure `js/engine/temporada.js` (seasons, chapter 0, 6/9/12, chapters of ≥ 15 active minutes, one a day + director's cut, stopped seasons, school year, normalized gain, close to the history), `content/temes.json` (Equacions ladder 0–6), `tests/temporada.mjs`. Nothing visible yet. **Version 24**: the watchdog (index.html) reloads the page once by itself when the first screen has not been drawn after 6 s (`sessionStorage` «guia:reintent», forgotten when a real turn is drawn; never on the error view, or the dying page would forget it and reload every 6 s), and only then shows «Torna a carregar», with a detail: the phase reached (`<html data-fase>`: html → codi → dades → memoria) and the modules that never answered (`performance` entries vs the modulepreload links). `json()` gives up after 10 s. Cause of David's report (stuck at «Un moment…» mid-conversation after Chrome's «Lloc web per a ordinador» on his phone) not reproduced here (Android mobile → desktop, same storage, three points of the conversation): the detail will say where it stops. **Version 23**: maths in Maryam's texts on a piece of squared paper (David, 2026-12-11, after the notebook of `step-quiz/errades`): the mark `\m…\m` (js/voice/narrator.js, the mock's `fmt`, tests/dialogs.js) → `span.quad` (css/guia.css: white paper, 12 px pale-blue grid, blue ink, Patrick Hand from vendor/fonts, OFL; dark paper in dark mode), inline in the sentence (variant A, chosen over a big block on its own line). Used in the four maths expressions of primer-dia. **Version 22**: recu's whole map in the graph (108 new skills, 128 in all; `content/recu.json` snapshot; ARCHITECTURE §3.1); the v1 code reads only the first 20 (`SKILLS_V1`). Titles pending David's review. **Version 21** (review artifact «Pauses i ben feta», slug `1ec13294-84b1-4ddf-9577-d75d23792eb1`, db `decisio/*` and `replica/*`): the pause scale (`pausa` in content/resources.json) set by David — 3 min for conversa, enters, llenguatge algebraic and distributiva; 4 for equacions n1/n2 and both repas sheets; **«well done» = first or second attempt, no help** (`INTENTS_BONA = 2`); `bona` is recomputed on reading, so the whole history follows. **Version 20**: no blinks — Maryam's icon and name are kept from turn to turn (`pinta` keeps the `.qui` node); the chosen answer gets `.triada` (accent tint, ✓), the others go down and out, then the whole turn leaves together (`#torn.marxa`); no hover under a still mouse on a new turn (`.quiet-hover`); hover fades in 0.18 s; «Som-hi» only darker. Final view: «Mira els teus èxits» first. Loading: `modulepreload` for every module, the calendar fetched with the rest, and `_headers` keeps /js/* and /css/* for good (they always go with ?v=; analitzador.html has its own import map): first screen 1.7 s → 1.1 s on simulated 4G. **When bumping VERSIO, replace ?v= in index.html AND analitzador.html.** **Version 19**: texts reviewed by David (artifact «TOP-Mates · revisió de textos», slug `a587ca70-9902-4c26-86a3-f98149e9dc21`); `errors.json` gains `alumne` (plain name for «Superació»); `{curs}` from the server's Date header (`cursEscolar` in js/app.js); **import map in index.html: every module with `?v=N`** (David's phone was stuck at «Un moment…»: a cached old module lacked an export); tests/ui.js checks the map; the watchdog (`#vigia`, 6 s) offers «Torna a carregar» and shows the error. **Version 18**: «Estil» → «Avatar»; the avatar's icon, soft, right of TOP-Mates (`#avatar-cap`); «Codi copiat» on the button itself, green; type scale «B» in `css/guia.css` (`--f-conversa` 19 / `--f-secundari` 16 / `--f-menu` 14 / `--f-peu` 12; phones 17/15): **every new text uses one of these four**; a single option fades in 0.3 s. **Version 17**: turn timings 0.4 / 0.5 / 0.4 / 0.6 / 0.3 s (single option still 0.6 s); the left column has 10 px of room on every side (rings and shadows never cut); an open menu outlines the whole column (`.peu.obert`) and ☰ looks pressed; «Versió N» back in the bottom bar, at the right. **Layout of version 16 (David, 2026-12-11)**: from 760 px wide, «TOP-Mates» fixed at the window's top-left and the ☰ menu just below it (left column, 250 px), Maryam's column to its right; phones keep header above and menu below. Maryam's name 18 px, her words 19 px (17 on phones). Answers as wide as their text, with the «imant» (js/app.js `grups`: answers within 78% of the widest of their group take its width; redone on resize). Hover on answers: #666 ground, white text. CC badge #666. **Footer menu (page version 15)**: ☰ «Menú» folds/unfolds everything; groups «La meva feina» (Els meus èxits, El meu codi, Començar de nou) and «Aparença» (Color, ✦ Estil: one choice panel at a time; no «Amaga» buttons); Escape folds; a «feina» item folds the menu. `BETA` in `js/versio.js`: **set it to false for the final version** (David: no «Versió N» then). Browser check: `/home/claude/proves/ui/menu.py`. **Teacher's analyser done**: `analitzador.html` (guia.step-quiz.net/analitzador.html; `js/analisi/informe.js` pure + `js/analisi/pagina.js`, `css/analitzador.css`, `tests/informe.mjs`). Everything stays in the teacher's browser. «Superació» and the analyser's «superat» share `superada()` (js/engine/exits.js: ≥ 2 times, then ≥ max(5, 2 × usual gap) clean questions). «Èxits» done in page version 13 (`js/engine/exits.js`, `js/ui/estetiques.js`, `css/exits.css`, `tests/exits.mjs`; footer «Els meus èxits» + ✦ next to «Color»). Next: the analyser. Earlier plan was: the analyser, then «Èxits» (design: artifact https://claude.ai/artifact/1qj5ENNe4b3t5co4np7Aa7, slug `06cda11b-c8f1-4b57-bc51-6e039ed94a84`, db `revisio/*` and `replica/*`: all six aesthetics kept; five kinds Força, Victòria, Superació, Esforç, Objectiu; sports icons only for sports).
   3. ~~The screen (`index.html`)~~ (done, with a preview artifact). Until step 4, the student says how an activity
      went (`font: "alumne"`, kept as hypotheses).
   Review of step 3 (§4b): decisions applied (version 2); still open, David's pass over its sentences.
4. Step 4, «Torna a la Maryam» (artifact §4c), three ZIPs, one per answer:
   1. ~~guia~~ (done 2026-12-11, version 3): the parameter is `guia=` (David: «mode guia»), `js/io/retorn.js`,
      the clock, the old tab, the fallback, C2, C3, «Bona feina!». **«Well done» = first or second attempt, no help**
      (version 21; `INTENTS_BONA` in `js/io/retorn.js`). The scale of active time was set by David in version 21.
   2. **Next:** `operacions` (B1–B5, `ARCHITECTURE.md` §7.4): button, record, tags, messages only in mode guia.
   3. `repas` (C1): the fixed button and the record across its pages.
   Then the rich code, the analyser and «Èxits» (§4d, D1), and the restyle once David picks the look (§4e).
5. ~~Cloudflare Pages~~ (done by David: `guia.step-quiz.net` is live, not yet announced to students).
   Rejected (A4): no extra «shared computer» line under the code.

## 6. Working rules for David

- **Questions:** ask with AskUserQuestion: 2–4 short options, the recommended one first with «(Recomanat)».
- **Five or more open points:** a review artifact with decision buttons and autosave.
- **Student texts:** a sentence-by-sentence editable artifact.
- **Artifact code:** never use `claude` as an identifier, and test with `window.claude` stubbed before publishing.
- **Commit messages:** never include `[skip ci]`, `[ci skip]` or `[cf-pages-skip]`.
- **ZIPs:** paths start at the repo root.
- **Git steps:** give David numbered steps with copy-paste commands, **except for uploading a ZIP to `_uploads/` and
  the commit message: he knows how (he asked not to be told again, 2026-12-10)**. Deliver one ZIP per answer, built
  against the current `origin/main`, and say only what it holds.
- **Make his work easy.** Never send him looking for something: every text Claude changes on its own goes to the
  mock's «Per revisar» list (`revisar/<node>`); a review is one artifact with everything in it.
