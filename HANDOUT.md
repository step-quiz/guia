# HANDOUT — `guia` (tutor «Maryam»): cold-start briefing

Read this first, then `ARCHITECTURE.md`. Talk to David in Catalan; every `.md` stays in English.

## 1. What this is

David (maths teacher, Catalonia, ESO/Batxillerat) runs four static sites in the `step-quiz` org: `operacions`
(step-quiz.net: practice with step-by-step resolution), `repas` (repas.step-quiz.net: worksheets with error feedback),
`llibre` (llibre.step-quiz.net: textbook PDF viewer) and `calc` (calc.step-quiz.net: calculator fitxes). Two more are
read-only references: `step-quiz/recu` (curriculum map `assets/js/mapa.js`, the skill-graph backbone) and `step-quiz/cb`.
Students find them "too much". `guia` (planned at `guia.step-quiz.net`) is the single daily entry point. The tutor,
Maryam (after Maryam Mirzakhani), talks to the student every day. The student picks 20, 40 or 60 minutes, and Maryam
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
| `prototip/maqueta.html` | Clickable mock of the first conversation (36 turns). Validation tool, not production code. |
| `tests/run-all.js` (+ `tests/maqueta.js`) | Run with `node tests/run-all.js`. Expected output: «Tot correcte: 20 destreses…» and «Maqueta correcta: 36 torns…». |
| `.github/workflows/unzip-upload.yml`, `_uploads/` | The ZIP upload workflow, as in the siblings. |

There is no engine, UI, `resources.json` or `content/dialogs/` yet. The sibling repos are untouched.

## 4. The mock and its review loop (the current task)

- **Published artifact:** «Guia: maqueta del primer dia amb la Maryam», https://claude.ai/artifact/LHkuos8pjcVFezgqGgWcp5
  - slug `9c34987c-ef49-4fda-93ec-67038ec7576e`, version `1796932178-80f3`, owned by David's account.
  - Its contents are byte-identical to `prototip/maqueta.html` (checked).
  - Verified: the script parses; there is no identifier named `claude`; with `window.claude` stubbed, a scripted path
    runs to the end with 0 page errors; the graph check passes.
  - Comments save to the artifact db when it is available, else to `localStorage` (`guia-maq-<nodeId>`).
- **db:** capability declared as `{"db":{"rules":[{"path":"","read":"view","write":"admin"}]},"user":{}}`.
  - `comentaris/<nodeId>` and `comentaris/_general` hold `{torn, text, actualitzat}`, written by David.
  - `replica/<nodeId>` and `replica/_general` hold `{text}`, written by Claude. The page shows them as «Resposta de Claude».
- **Graph `G`:** a node is `{t, x, o | act}`, and an edge is `[label, target, fx]`. Activity results are simulated by
  David in a dashed violet box. Effects in `fx`:
  - `h`: hypothesis per skill, `sos`/`dec`;
  - `ev`: evidence, `ok`/`learn`/`gap:CODE`;
  - `calib`: self-report vs reality;
  - `dema`: tomorrow's plan;
  - `min`: chosen time.
- **When David writes «Revisa artifact»:**
  1. Read `comentaris` with `db_list` on the slug above.
  2. Answer each comment in `replica/<sameId>`.
  3. Apply the approved changes to `G` in `prototip/maqueta.html`.
  4. Run the tests.
  5. Republish the artifact with `publish_version`, using the live version as `base_version` (`get_artifact` gives it).
     The db declaration carries over.
  6. Commit.

  **Artifacts are private to the account that published them.** A session on another claude.ai account gets
  «not found» for this slug and cannot read or write its db. In that case, publish a new copy from
  `prototip/maqueta.html` with `publish_files` and declare the db again (`declare_capabilities`). Then use the new
  slug and give David the new link. The original artifact had no comments, so nothing is lost.
  Pushing to this repo also needs a GitHub connection with write access to the `step-quiz` org. Without it, deliver
  a ZIP for `_uploads/`.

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
