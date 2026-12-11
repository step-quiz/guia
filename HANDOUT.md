# HANDOUT — `guia` (tutor «Maryam»): cold-start briefing

Read this first, then `ARCHITECTURE.md`. Talk to David in Catalan; every `.md` stays in English.

## 1. What this is

David (maths teacher, Catalonia, ESO/Batxillerat) runs four static sites in the `step-quiz` org: `operacions`
(step-quiz.net: practice with step-by-step resolution), `repas` (repas.step-quiz.net: worksheets with error feedback),
`llibre` (llibre.step-quiz.net: textbook PDF viewer) and `calc` (calc.step-quiz.net: calculator fitxes). Two more are
read-only references: `step-quiz/recu` (curriculum map `assets/js/mapa.js`, the skill-graph backbone) and `step-quiz/cb`.
Students find them "too much". `guia` (planned at `guia.step-quiz.net`) is the single daily entry point. The tutor,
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
| `content/errors.json` | 38 error codes, each mapped to repas tax tags and cb codes; `missatge` is student-facing (draft, not yet reviewed). |
| `content/resources.json` | 8 sibling activities used by the dialog, URL parameters verified in each sibling's code (field `verified`). |
| `content/dialogs/primer-dia.json` | The first-day conversation, 38 turns, validated by David on the mock. **Source of truth for every text and edge.** Schema: `ARCHITECTURE.md` §3.5. |
| `prototip/maqueta.html` | Clickable mock, **built** from the dialog by `prototip/construeix.py` (embeds the JSON and the SVG map). Validation tool, not production code. Never edit its embedded data by hand. |
| `prototip/construeix.py`, `prototip/mapa.py` | Build the mock: run `python3 prototip/construeix.py` after every change to the dialog (needs Graphviz `dot`). |
| `prototip/aplica-textos.py` | Applies David's text edits (`{key: new text}`) to the dialog JSON, verbatim. |
| `js/engine/` (`model.js`, `mastery.js`, `conversation.js`) | Pure engine, step 3 part 1. API in `ARCHITECTURE.md` §6. |
| `js/io/` (`store.js`, `codec.js`, `launch.js`) | Browser memory (`localStorage` «guia:v1») and the continuation code, step 3 part 2. `ARCHITECTURE.md` §8. **`skills.json` and `errors.json` are append-only**: codes refer to their order. |
| `tests/run-all.js` (+ `resources.js`, `dialogs.js`, `maqueta.js`, `engine.js`, `io.js`, `ui.js`) | Run with `node tests/run-all.js`; exit code 0. Seven lines: «Tot correcte…», «Recursos correctes…», «Converses correctes…», «Maqueta correcta…», «Motor correcte…», «Pantalla correcta…», «Memòria i codi correctes…» (the last three come from async tests, in any order). |
| `.github/workflows/unzip-upload.yml`, `_uploads/` | The ZIP upload workflow, as in the siblings. |

The first day works end to end on `index.html`. Missing: the return protocol (step 4), the planner, review and
epochs (§5 of `ARCHITECTURE.md`). The sibling repos are untouched.

## 4. The artifacts and their review loops

- **Preview of the site:** «Guia: la Maryam (previsualització)», https://claude.ai/artifact/LDMarFaM463D5Km1cTLgjb
  (slug `9b973eb0-503f-4d46-9a25-39de4ea4bb9a`, version `1796944790-7a17`). The site's served files with the same paths: `index.html`,
  `css/guia.css`, every `js/**/*.js` except `js/package.json`, `content/dialogs/primer-dia.json`,
  `content/resources.json`, `content/skills.json`, `content/errors.json`; plus a `claude:search` meta added only to
  the published copy of `index.html`. Republish with `publish_files` (same paths) after any change to them. `#prova`
  at the end of its link shows the violet test box. No db.
- **The mock** (below): for reviewing a dialog turn by turn.

- **Published artifact:** «Guia: maqueta del primer dia amb la Maryam», https://claude.ai/artifact/SCY5DWZWgTDRqk7G2ERJhT
  - slug `cc10cc14-c240-4bb4-ae68-25f32c5b037e`, version `1796944791-da3d`, owned by David's account. Republished on
    2026-12-10 because the previous artifact (slug `9c34987c-…`) was no longer reachable; its comments were not carried over.
  - Its contents are byte-identical to `prototip/maqueta.html` (checked). David validated the conversation on
    2026-12-10; the loop below stays available for later rounds (new dialogs, text tweaks).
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
  `820b5cd0-3cd6-4b1f-91bb-ea5e3984c2a5`, db declared like the mock's). One page: 9 decisions (A1–A5, B1–B4), what
  was already fixed, and 75 sentences that the mock does not show (the screen's templates and the dialog's plans).
  - `decisions/<id>` `{resposta: "si" | "no" | "despres" | "parlem" | null, comentari}`: David's answer.
  - `textos/<clau>` `{grup, clau, original, nou, on}`, only for changed sentences: `T.<key>.<i>` is sentence i of
    `T.<key>` in `js/voice/templates.ca.js` (sentences joined with one space); `P.<n>` is a plan, and `on` lists every
    place of `content/dialogs/primer-dia.json` that holds it (apply it to all of them); `P.repte` is
    `defaults.challengeUp`. A change to `T.vigia`, `T.antic` or `T.senseJs` goes to `index.html` too.
  - `grups/<grup>` `{comentari}`; Claude answers in `replica/<id>` (decision) or `replica/g:<grup>` (group).
  - «Revisa artifact»: read the three collections, answer each point in `replica`, do what was approved (each
    approved decision says what it changes), bump `VERSIO` if a served file changes, rebuild and republish the
    preview, the mock (`construeix.py`) and this page if its data changed, run the tests, deliver one ZIP.
- **What David is judging:** tone and length of Maryam's messages; whether the phrases are what real students would say;
  whether the descent (equations → integers → number line) matches his teaching.

## 5. Next steps (each needs David's OK first)

1. ~~Mock validated → `content/dialogs/primer-dia.json` + `tests/dialogs.js`~~ (done 2026-12-10; the mock reads it).
2. ~~`content/resources.json`~~ (done 2026-12-10): activities point to a `resource` id; findings in
   `ARCHITECTURE.md` §3.2. David decided: no worked-example mode (only `prioritat` has `esvaiment`), Maryam points to
   «Mira com es resol» instead; no question counts promised for `repas`.
3. In three parts, delivered one by one (David approved 2026-12-10):
   1. ~~The pure engine (`js/engine/`)~~ (done: conversation, model, mastery; `defaults.noMatch` added to the dialog).
   2. ~~Storage (`js/io/store.js`) and the continuation code (`js/io/codec.js`)~~ (done).
   3. ~~The screen (`index.html`)~~ (done, with a preview artifact). Until step 4, the student says how an activity
      went (`font: "alumne"`, kept as hypotheses).
   Still open: the review of step 3 (§4b): the decisions there, then the texts of the screen.
4. The `?tutor=` return in `operacions` and `repas`. Approved, but only behind the parameter.
5. Cloudflare Pages: `index.html` exists, so David can set up `guia.step-quiz.net` whenever he decides (a question in
   the review of step 3). After that, the teacher analyser (P2).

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
