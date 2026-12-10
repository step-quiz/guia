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
  are phrases the student uses to describe themselves («Començo, però m'embolico»), **never answers to maths
  questions**.
- **No question bank of its own.** A bank of 130 MCQ probes was built and **rejected** by David as a "low and
  downgraded" copy of step-quiz, with absurd distractors. It was deleted (git history: commit 67061bf). Do not
  reintroduce one. All measurement happens in a sibling site, which returns a score and error codes (return protocol,
  `ARCHITECTURE.md` §7).
- **Never overwhelming:** one question per screen. Start a "new conversation" when expectations need refreshing (§5.4).
- **Phase 1 has no AI**, but the layers (pure engine → intents → narrator → UI) must let phase 2 swap in an LLM
  narrator without touching the engine.

## 3. State of the repository (branch `claude/eloquent-pasteur-m6eocz`; `main` = what David merged)

| Path | Status |
|---|---|
| `ARCHITECTURE.md` | Design draft 0, complete. Source of truth for the design. |
| `content/skills.json` | 20 skills, 65 internal `checks`. `title` (shown to students) was reviewed by David. Ids are append-only: the codec depends on their order. |
| `content/errors.json` | 38 error codes, each mapped to repas tax tags and cb codes; `missatge` is student-facing (draft, not yet reviewed). |
| `prototip/maqueta.html` | Clickable mock of the first conversation (38 turns). Validation tool, not production code. |
| `prototip/mapa.py` | Draws `G` with Graphviz and embeds the SVG map in the mock. Run after every change to `G`. |
| `tests/run-all.js` (+ `tests/maqueta.js`) | Run with `node tests/run-all.js`. Expected output: «Tot correcte: 20 destreses…» and «Maqueta correcta: 38 torns…». |
| `.github/workflows/unzip-upload.yml`, `_uploads/` | The ZIP upload workflow, as in the siblings. |

There is no engine, UI, `resources.json` or `content/dialogs/` yet. The sibling repos are untouched.

## 4. The mock and its review loop (the current task)

- **Published artifact:** «Guia: maqueta del primer dia amb la Maryam», https://claude.ai/artifact/SCY5DWZWgTDRqk7G2ERJhT
  - slug `cc10cc14-c240-4bb4-ae68-25f32c5b037e`, version `1796940034-2cff`, owned by David's account. Republished on
    2026-12-10 because the previous artifact (slug `9c34987c-…`) was no longer reachable; its comments were not carried over.
  - Its contents are byte-identical to `prototip/maqueta.html` (checked).
  - Verified: the script parses; there is no identifier named `claude`; with `window.claude` stubbed, a scripted path
    runs to the end with 0 page errors; the graph check passes.
  - Comments and text edits save to the artifact db when it is available, else to `localStorage`
    (`guia-maq-<nodeId>`, `guia-maq-txt-<nodeId>`).
- **db:** capability declared as `{"db":{"rules":[{"path":"","read":"view","write":"admin"}]},"user":{}}`.
  - `comentaris/<nodeId>` and `comentaris/_general` hold `{torn, text, actualitzat}`, written by David.
  - `textos/<key>` holds `{torn, tipus, original, nou, actualitzat}`, written by David. Key `<nodeId>` (`tipus:"maryam"`)
    is his edit of Maryam's text `x`; key `<nodeId>-o<i>` (`tipus:"alumne"`) is his edit of the student's option label
    `o[i][0]`. The «Som-hi / Ara no» buttons of activity nodes and the violet simulated results are not editable. Only changed texts exist; reverting deletes the doc. No doc = David accepts the text as it is. In `fi`, `{dema}`
    is replaced by tomorrow's plan.
  - Markup allowed in every Maryam text (`fmt()` in the mock): `\n` = line break (a real newline typed in the field
    counts too, and `\n` followed by a real newline is one break); `\b`…`\b` = bold; `\u`…`\u` = underline (each mark
    toggles; they may combine; Ctrl/Cmd+B and Ctrl/Cmd+U wrap the selection). When copying an edit into `G`, normalise real newlines to `\n` and write the backslash
    escaped in the JS source (`"…\\n…"`). The future narrator must render the same markup.
  - `visites/<edgeKey>` holds `{de, a, primer}`: an edge David has walked (coverage panel, «Ves-hi» jumps to the start
    of an unwalked edge). Edge keys: `<node>-o<i>` (option), `<node>-r<i>` (activity result), `<node>-no` («Ara no»).
    Keys are positional: after reordering or removing options/results in `G`, delete the affected `visites` docs.
  - Texts compare equal when they differ only in real newline vs `\n` mark (`igual()`), so applied edits need no cleanup.
  - `replica/<nodeId>` and `replica/_general` hold `{text}`, written by Claude. The page shows them as «Resposta de Claude».
- **Map:** the section «Mapa del graf» at the bottom of the mock is an SVG drawn by `prototip/mapa.py` from `G`
  (Graphviz, branches as clusters, edges into `tancament` drawn as «→ tancament» stubs) and embedded between
  `<!-- mapa:inici -->` and `<!-- mapa:fi -->`. The page only colours it (walked = green, edited = orange, current =
  ring) and makes boxes clickable (jump to that turn). Branch membership is a hand list in `mapa.py` (`BRANQUES`);
  new nodes fall into «Altres» until added there.
- **Graph `G`:** a node is `{t, x, o | act}`, and an edge is `[label, target, fx]`. Activity results are simulated by
  David in a dashed violet box. Effects in `fx`:
  - `h`: hypothesis per skill, `sos`/`dec`;
  - `ev`: evidence, `ok`/`learn`/`gap:CODE`;
  - `calib`: self-report vs reality;
  - `dema`: tomorrow's plan;
  - `min`: chosen time.
- **When David writes «Revisa artifact»:**
  1. Read `comentaris` with `db_list` on the slug above.
  2. Read `textos` with `db_list`: each doc is an edit to apply verbatim to `G[id].x` or `G[id].o[i][0]`. Once applied and republished,
     the page ignores docs whose `nou` equals the current text, so they need no cleanup.
  3. Answer each comment in `replica/<sameId>`; apply the approved changes to `G` in `prototip/maqueta.html`.
  4. Redraw the map with `python3 prototip/mapa.py` (needs Graphviz `dot`), then run the tests: they fail if the
     embedded map is out of step with `G`.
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
- **What David is judging:** tone and length of Maryam's messages; whether the phrases are what real students would say;
  whether the descent (equations → integers → number line) matches his teaching.

## 5. Next steps (each needs David's OK first)

1. Mock validated → turn `G` into `content/dialogs/*.json` with the schema in `ARCHITECTURE.md` §3.5, plus a test that
   every edge stays inside the skill graph.
2. `content/resources.json`: the real sibling URLs. Known step-quiz params are `nivell`, `totaloperations` and
   `totalsessions`; `esvaiment=1&inici=0` gives the worked-example mode.
3. The pure engine (`js/motor/`), the codec, the narrator templates and a thin UI.
4. The `?tutor=` return in `operacions` and `repas`. Approved, but only behind the parameter.
5. Cloudflare Pages: David sets it up once `index.html` exists. After that, the teacher analyser (P2).

## 6. Working rules for David

- **Questions:** ask with AskUserQuestion: 2–4 short options, the recommended one first with «(Recomanat)».
- **Five or more open points:** a review artifact with decision buttons and autosave.
- **Student texts:** a sentence-by-sentence editable artifact.
- **Artifact code:** never use `claude` as an identifier, and test with `window.claude` stubbed before publishing.
- **Commit messages:** never include `[skip ci]`, `[ci skip]` or `[cf-pages-skip]`.
- **ZIPs:** paths start at the repo root.
- **Git steps:** give David numbered steps with copy-paste commands.
