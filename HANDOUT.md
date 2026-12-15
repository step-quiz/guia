# HANDOUT — `guia` (tutor «Maryam»): cold-start briefing

Read this first, then `ARCHITECTURE.md`. Talk to David in Catalan; every `.md` stays in English.

## 0. START HERE — state on 2026-12-15, page version 65 (written for a brand-new session)

**Newest (version 68, not yet uploaded):** the analyser counts the «Ara no» (CHANGELOG v68); texts in the review
artifact «Maryam · Textos de la versió 68». **Version 67 (live):** «On s'equivoca» names the known slips of every step, under its step
(CHANGELOG v67). **Version 66 (live): A3 + D2** (CHANGELOG v66; decisions in `docs/FASE2-GENER.md` §3): operacions'
equations send, in guia mode, up to 2 samples of each wrong answer (`mostres`: equation text, slip tag, value written,
expected); the rich code keeps those of the last 14 days, at most 20; the analyser shows «Per comentar a classe» (the
5 most repeated slips, one example each, no names). Delivered as `GUIA-v66.zip` then `OPERACIONS-mostres.zip`
(operacions also gets `tests/navegador/prova-mostres.js` and the updated contract; repas only needs the new
`tests/contracte-guia.json`: `REPAS-contracte.zip`). New analyser texts (`NOMS_ERRADA`, the section's lines) are in
the sentence review artifact «Maryam · Textos de la versió 66».

**Before (version 65): the pedagogy review, first batch** (CHANGELOG; review artifact «Maryam · Pedagogia i
acompanyament», https://claude.ai/artifact/TApmEnvNWcyheGAJCR2W9f, slug `d3ecbbe1-a921-4096-b28d-114bd67f0a52`, db
`respostes/<id>` {decisio, comentari, quan} by David, `replica/<id>` {text} by Claude — 21 points, all answered;
decisions summarised in `docs/FASE2-GENER.md` §3). Delivered as three ZIPs, uploaded in this order: `GUIA-v65.zip`,
`OPERACIONS-passos.zip` (A1 step tags `PAS_*`/`DEN_*`, A2 the level of every equation, B1 1st/3rd/5th equation of the
set's level — all only with `?guia=`), `REPAS-pistes.zip` (A5 `pistes`/`opcions`/`resolucio`, only in guia mode). In
guia: the returns accept the new fields, the rich code keeps them, the analyser shows «Per a dilluns» (D3) and «On
s'equivoca» (D1) and minutes a week, «Força» counts weeks (C1). The step tags map to no Maryam code (B2, phase 2):
they decide nothing. **All three ZIPs are live (2026-12-15). Texts reviewed (2026-12-15): every guia sentence
approved as it is; the 5 A4 messages (4 changed by David, applied verbatim) went to operacions in
`OPERACIONS-missatges.zip`** (tags `PARENTESI_UN_TERME`, `PARENTESI_SUMA`, `PARENTESI_SIGNE`, `PARENTESI_MENYS`,
`REDUIR_SIGNES`, messages only with `?guia=`; David's later rules: typographic «−»; no SUMA under a bare minus; when
SUMA and SIGNE give the same value, only SIGNE, worded «Sembla ser que t'has equivocat quan has multiplicat (−2)·(−2).»
with the case's numbers; operacions README «Equacions amb la Maryam»). Maryam decides nothing
with those tags; the analyser names them (`NOMS_ERRADA`, version 66) in «Per comentar a classe» and, since 67, in «On
s'equivoca». **The review artifact
(done):** «Maryam · Textos de la versió 65»,
https://claude.ai/artifact/RJCAwcc7SHsi9srDWJm6Ae, slug `c4c1db47-2059-46a3-b54f-2faefbd63773` (33 sentences; db
`canvis/<id>` {clau, grup, original, nou, quan} only for changed ones, `<id>` = `clau` with `.` → `_`;
`comentaris/<grup>`; `replica/<id>` for Claude's answers). Keys: `T.exForcaAra|exForcaRecord|exObjectiu`
(`js/voice/templates.ca.js`, live drafts), `D.*` (`perADilluns` in `js/analisi/informe.js` and `dilluns`/`avis` in
`pagina.js`), `O.*` (`NOMS_PAS`, `NOMS_DEN` in `informe.js`; line labels and note in `pagina.js` `onSEquivoca`), `A4.*`
(drafts for operacions' distribute/simplify messages, not in code: once approved, an operacions ZIP that adds them,
ask David whether they show for everyone, like the denominators' messages, or only with `?guia=`). **Parallel work:** version 64 (Percentatges) came from another
session; check `js/versio.js` before bumping again.

**Newest (version 64): «Percentatges», block B** — the topic is offered in «Quin tema vols millorar?» with its own
level test, the menu has «Canviar de tema», and the maintenance visits offer the other topic (CHANGELOG; ARCHITECTURE
§4.1 «Choosing and changing topic»). On `main` (PR #5, merged 2026-12-15). Built on David's approved plan; the flow
choices Claude made on its own (told to David, not objected to; ask him before changing them): after «Canviar de
tema» the topic just left is not offered, so with two topics the other one starts at once; the topic choice comes in
the same session (or a new one the same day if it was over); a mastered topic is never offered; the maintenance offer
comes at every visit. **Texts: approved by David as they are (2026-12-15)** in «Maryam · Textos del canvi de tema»,
https://claude.ai/artifact/FDE6qsXhUXjmbaiKHNaxLQ, slug `7314f0aa-06e4-43c1-8c4b-5f7982131699` (8 sentences, no
change; db `canvis/<clau>` {clau, grup, original, nou, quan}, `comentaris/<grup>`, `replica/<clau>` (Claude's «Aprovada»);
keys `menu-canvi`, `canvi-pregunta`, `canvi-si` in
`js/voice/templates.ca.js` (+ the button's default text in `index.html`), `nou-tema*` in `manteniment.json`, `sim-*`
in `primer-dia.json` `actZeroPct`). For a later round: apply each `nou` verbatim (a template change needs a bump).
**Open after version 64:** (1) step 1's «Mira com es resol» of Percentatges, once David publishes his board
(`op.resolucio.fdp2`); (2) `docs/FASE2-GENER.md`: «freeze new features» until the January pilot — David chose to
build block B anyway; nothing else is planned before the pilot.

**Version 63: «Percentatges», block A** — the topic's content, engine rules and tests (CHANGELOG; ARCHITECTURE §4.1
«A topic's own rules»; plan and David's decisions: `docs/percentatges/GUIA-percentatges-plan.md`, its top paragraph
overrides the rest). operacions' side (`percentatges.html?prova=nivell`, «Aquest no el sé», `tipus=decimal`) is
live. Next, in order:
1. Done (2026-12-15): David reviewed the new texts in «Maryam · Textos de Percentatges»; his 14 changes are applied
   (13 in content, `zp-act` kept for block B in `docs/percentatges/GUIA-percentatges-plan.md`). The artifact, https://claude.ai/artifact/Man7WCvAw2aoAy2YrEFsKU,
   slug `a6ae1e73-5b88-4690-9337-cdbd3e894f17` (93 sentences; db `canvis/<clau>` {clau, grup, original, nou, quan},
   only changed ones; `comentaris/<grup>`; `replica/<clau>` for Claude's answers). Keys: `calc*` (node `calc` of
   capitol.json), `zp-act`/`tema-opcio` (drafts for block B), `nom-<n>`, `par-<k>`, `pre-<resource>`, `pregunta-7`
   (temes.json), `lab-<resource>` (labels), `sk-<skill>[-<i>]` (skills.json title/checks), `err-`/`errm-<CODE>`
   (errors.json alumne/missatge), `op-*` (operacions' `js/percentatges/strings.js`: a change there needs an operacions
   ZIP). On «Revisa artifact» apply each `nou` verbatim.
2. Done (version 64): block B (above).
3. Step 1's «Mira com es resol» once David publishes his board.
Facts: no calc worksheet fits step 4; the ÷100 code reuses operacions' `DECIMAL_5`.

**Version 62: B1 «tema acabat» + maintenance visits (`content/dialogs/manteniment.json`), E2 the level
test once, 3 a level, only evidence counts, E4 the code reminder and «encallat» (CHANGELOG). Version 61 began the strategy + pedagogy audit «Maryam i els cinc Aran»** (review artifact
https://claude.ai/artifact/KGvKgKbHYEEGnRg6ybeNqr, slug `93fd8367-a925-4ed6-9592-1528ac4e14ad`, db `respostes/<id>`
{decisio, comentari, quan} by David, `replica/<id>` {text} by Claude). **Read `docs/FASE2-GENER.md`**: what is done,
versions 61–62 (done), the pilot (E6) and phase 2 for the end of January.
**Every student-facing sentence (393, page version 61) is in the review artifact «Totes les frases de la Maryam»**,
https://claude.ai/artifact/5ihaT3fmKJi22jLomtF67E, slug `26370e34-e836-4d78-861e-64784c7669fd`: numbered, edited in
place; db `canvis/<id>` {clau, grup, original, nou, quan}, only for changed sentences (no doc = David accepts it as it
is). `clau` says where the text lives: `<dialog>:<node>.text|simple|alumne|senseNovetats|simpleSenseNovetats`,
`<dialog>:<node>.o<i>.text|simple|tomorrow` (option i, from 0), `<dialog>:<node>.r<i>.sim`,
`<dialog>:defaults.<k>.tomorrow`, `T.<key>` (`js/voice/templates.ca.js`; `T.vigia`, `T.antic`, `T.senseJs` also in
`index.html`), `E.<CODE>.missatge|alumne` (`content/errors.json`), `tema.<id>.paraules.<k>`, `tema.<id>.nivell<n>.nom|pregunta`,
`tema.<id>.prerequisits.<res>`, `tema.<id>.acompanya.nom`, `R.<id>.label` (`content/resources.json`). On «Revisa
artifact»: apply each `nou` verbatim, rebuild the mock (`python3 prototip/construeix.py`), bump, test, ZIP. It
replaces the older text artifacts below. Simulator of that audit: `tools/aran/` (README there). New texts to approve: B2 `malament`, B3 `alumne` texts,
`T.esperaAviat`, `T.esperaProva`, `T.repteDemana`, `T.repteFet`, `T.repteNo`, B5 `reinici` (text and `simple`);
version 62: `capitol:final.dominat`, `capitol:acabada.dominat`, every text of `manteniment.json`, `T.recordaCodi`,
`T.encallat`, `DEMA_ACABAT`.


Read §0, then `CLAUDE.md`, then `ARCHITECTURE.md` §2 (layers and modules), §4.1 (the series) and §12 (the screen).
The code is ground truth. The sections after this one are the long history (oldest first); §7 keeps the former §0
entries of versions 47–58 word for word. Finished audits and tracks are in `docs/arxiu/` (closed: do not plan from them).

**Product.** «Mates-PRO»: Maryam, a no-AI tutor at `guia.step-quiz.net` (mirror `step-quiz.github.io/guia/`), routes
3r–4t ESO students to activities of the sibling sites (`step-quiz/operacions` = step-quiz.net, `step-quiz/repas`), one
thing at a time. Not yet announced to students (`BETA = true` in `js/versio.js`; set false for the final version).
One topic offered so far, «Equacions»; «Percentatges» is in `content/temes.json` but not offered yet; the series (season = topic, chapter = a day's session that
counts) is ARCHITECTURE §4.1; each version's changes are in `CHANGELOG.md`.

**Technical audit of version 57** — 23 points, review artifact «Mates-PRO · Auditoria tècnica v56»,
https://claude.ai/artifact/CdGRfhY1RWwaHvAmwDZy2b, slug `5e24cea1-d521-41e3-99d2-b783df5efc3c`, db `respostes/<id>`
{decisio, comentari, quan} by David, `replica/<id>` {text} by Claude. David approved all but P2 («en parlem»). Order:
- **Version 58 (done):** B1–B5, N4, A2 (the contract with the siblings as test vectors, ARCHITECTURE §7.5; goes with
  `OPERACIONS-contracte.zip` and `REPAS-contracte.zip`).
- **Version 59 (done), cleanup only, no change of behaviour except N6:** A1 (`js/app.js` split: `js/vistes.js`, pure
  views tested with node in `tests/vistes.mjs`; `js/pestanyes.js`, which tab is Maryam; the tab's state in one block of
  `js/app.js`), N1 (no history in the comments of `js/`, `css/`, `index.html`), N2 (dead code out: `#capitol`, its CSS,
  templates and `pintaCapitol`; `.bandera-icona`; `.enllacos`; `#paraules`), N3 (docblocks above their functions), N5
  (6/9/12 only in `temporada.DURADES`: the menu draws its buttons from it), N6 (the first day no longer asks `calc` nor
  `itinerari`; how to ask them again: ARCHITECTURE §4 «Not asked any more»), N7 (finished audits to `docs/arxiu/`;
  David deletes the originals in GitHub's web UI, see below).
- **Version 60 (done):** A3 (`js/webs.js`, a module rather than `content/webs.json`: its three readers need it
  synchronously; the only list of the siblings' addresses, their GitHub copies and which return), A4 (closed seasons'
  sessions in short in `localStorage` too: two school years ~1.25 M characters → ~140 K), A5 + the nightly check of
  A2 (`scripts/germans.mjs`, `scripts/recu.mjs`, ARCHITECTURE §7.5). **David adds the workflow
  `.github/workflows/germans.yml` by hand** (text below), once `OPERACIONS-contracte.zip`, `REPAS-contracte.zip` and
  `GUIA-v60.zip` are live; until then it would fail. The whole audit is done except what David deferred.
- **Deferred by David:** P1, P3–P6 (a topic without a level test, choosing and changing topic, error codes per topic,
  tests per topic) wait until another agent has built «Percentatges» in operacions (`percentatges.html`, its worked
  examples in `resolucio.html`) and repas; P2 (a level test for percentatges in operacions) is that agent's work, then
  to be discussed.

**Topic «Percentatges»:** see the top of §0 (version 63).

**Open, to confirm with David** (gathered from the former §0, §7):
- Texts not yet approved: `repasAra` («Doncs comencem amb un repàs ràpid d'una cosa que ja domines.»); «Avui
  comencem amb una mica de {acompanyaNom}.», «Encara tenim temps: ara una mica de {acompanyaNom}.», tomorrow's «el
  primer capítol de la teva temporada»; «Ho farem com en una sèrie: avui ha començat la teva temporada {n}, de {de}
  capítols. Cada sessió serà un capítol.» and «Ho treballarem durant {de} sessions.»; `T.codiDiferent`,
  `T.memoriaTrencada`, `T.memoriaNova`, `T.senseCodi`, `T.retornIgnorat`, `T.exVictoria`; the analyser's two notices
  in `#estat` (teacher); `progres`, `progresEtiqueta`, `progresMarca`.
- The chapter sets opened by Maryam end with operacions' usual red «Intents esgotats» (not asked yet).
- Still open from the audits in `docs/arxiu/`: browser suites in automation (later, David); the 2027-28 calendar
  (David's dates, summer 2027); operacions should send its `nivell` (sibling side); ESLint warnings; the emoji of
  `js/ui/estetiques.js`; one clock (this computer's) for the day and for «Esports»' school year, and `HORES_CONTINUA`
  = 4 h (both choices of the lead session, to confirm); what is left of the known limitation of ARCHITECTURE §4
  (copies per step, `hist` uncapped).
- This conversation's Claude session is the lead for changes and commits of this repository (David, 2026-12-13).

**The nightly workflow** (David pastes it in GitHub: `step-quiz/guia` → Add file → Create new file →
`.github/workflows/germans.yml`; a red run is GitHub's e-mail to him):

```yaml
name: Germans (cada nit)
on:
  schedule:
    - cron: "23 2 * * *"
  workflow_dispatch:
permissions:
  contents: read
jobs:
  germans:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/checkout@v4
        with: { repository: step-quiz/operacions, path: germans/operacions }
      - uses: actions/checkout@v4
        with: { repository: step-quiz/repas, path: germans/repas }
      - uses: actions/checkout@v4
        with: { repository: step-quiz/recu, path: germans/recu }
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: node scripts/germans.mjs germans
```

**N7: the originals to delete by hand** (the upload workflow never deletes; give David the steps): `AUDIT-v37.md`,
`AUDIT-v38.md`, `AUDIT-MERGED-v39.md`, `TODO-v39.md`, `PEDAGOGY-TRACK.md` at the root, once `docs/arxiu/` holds them.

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
4. Test the site on his phone.

**Planning artifact** «TOP-Mates · Things to do»: https://claude.ai/artifact/D3E5PMcj582f4DA6ohEMj9, slug
`617d35a7-c953-45fa-9736-3f9b8aff9964`, db collection `tasques` {columna: ara|despres|idea|fet, ordre, titol, detall,
qui, repos, quan}. Keep it updated (every db_write on an existing doc needs `ifVersion`).

**Open work (propose first, David decides):** TODO.md §D — cb (return protocol), calc (fitxes); a 4t ladder with
2nd-degree equations once step-quiz.net has them; more topics (data only: temes.json + resources); BETA = false at
the end.

**How to work here.**
- Deliver ZIPs only (`GUIA-…zip`, `OPERACIONS-…zip`), paths from the repo root, built against the current
  `origin/main` (`git fetch; git reset origin/main` keeps the working tree, then zip `git status --short` files).
- Version bump (any served .js/.css change): `node scripts/bump.mjs` (every `?v=`, the footer, `VERSIO`,
  `escenaris.py`, the fingerprints of `tests/versions.json`); files changed again before upload: `--empremtes`.
  A new module of the page → its `<link rel="modulepreload">` in `index.html` (tests/ui.js checks the list).
- A new sibling site, or a new address of one: one line of `js/webs.js` (and its own return protocol, §7.4).
- The contract with operacions and repas (ARCHITECTURE §7.5): a change to the clock, the return or the level test's
  rule → `node scripts/contracte.mjs`, and the new `tests/contracte-guia.json` goes, unchanged, into both siblings'
  ZIPs.
- An inline `<script>` of index.html changed → its `sha256` in the CSP of `_headers` (tests/ui.js prints the value).
  The browser tests should run behind `_headers` (CSP on): a plain `http.server` ignores it.
- Tests: `node tests/run-all.js` (all must pass; about 3.5 minutes); lint `npm run lint` (0 errors), `npm run format`;
  browser (Python Playwright, serve the repo with `python3 tests/navegador/servidor.py . 8765 &` — it applies
  `_headers`, CSP included — in the SAME shell command, it does not survive between calls):
  `tests/navegador/escenaris.py`, `capitols.py`, `paraules.py`, `menu.py`.
  After a dialog change: `python3 prototip/construeix.py` (needs Graphviz `dot`).
- Upload gate: `unzip-upload.yml` runs `node tests/run-all.js` on the unzipped files; if it fails, nothing is kept,
  the ZIP is removed from `_uploads/` and the run ends red. So every ZIP must pass the tests. The workflow never
  deletes files: a file removed from the code must be deleted by hand in GitHub's web UI (give David the steps).
- **Every summer** (before the course starts): add the next school year as a new entry of `cursos` in
  `content/calendari.json` (David gives the dates and the Generalitat's poster; keep the old entries). Until then,
  the days after the last course count Monday to Friday. From 60 days before the last `fi`, `node tests/run-all.js`
  prints a loud warning (never a failure: the upload gate would then block every ZIP).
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
| `content/skills.json` | 128 skills, 65 internal `checks`. `title` (shown to students) was reviewed by David. Ids may be reordered (since version 44 no code depends on their order), but an id once used should stay: codes and saved models name skills by id. |
| `content/errors.json` | 38 error codes, each mapped to repas tax tags, operacions tags (`"<page>:<TAG>"`) and cb codes; `missatge` is student-facing (draft, being reviewed: §4b). |
| `content/resources.json` | 8 sibling activities used by the dialog, URL parameters verified in each sibling's code (field `verified`); `pausa` (the scale of active time, draft) and `minim` (repas). |
| `content/dialogs/primer-dia.json` | The first-day conversation, 55 turns, validated by David on the mock. **Source of truth for every text and edge.** Schema: `ARCHITECTURE.md` §3.5. |
| `prototip/maqueta.html` | Clickable mock, **built** from the dialog by `prototip/construeix.py` (embeds the JSON and the SVG map). Validation tool, not production code. Never edit its embedded data by hand. |
| `prototip/construeix.py`, `prototip/mapa.py` | Build the mock: run `python3 prototip/construeix.py` after every change to the dialog (needs Graphviz `dot`). |
| `prototip/aplica-textos.py` | Applies David's text edits (`{key: new text}`) to the dialog JSON, verbatim. |
| `js/engine/` (`model.js`, `mastery.js`, `conversation.js`, `temps.js`) | Pure engine, step 3 part 1; results from the siblings and active time, step 4. API in `ARCHITECTURE.md` §6. |
| `js/io/` (`store.js`, `codiric.js`, `launch.js`, `retorn.js`, `rellotge.js`) | Browser memory (`localStorage` «guia:v1») and the continuation code, step 3 part 2 (`ARCHITECTURE.md` §8); the return from the siblings and the page's clock, step 4 (§7). Ids of skills and errors are kept once used (codes and saved models name them); their order is free since version 44 (the short code of version 1 is gone). |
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
   2. ~~Storage (`js/io/store.js`) and the continuation code (`js/io/codec.js`)~~ (done). The history of every page version (12 → 37) is in `CHANGELOG.md`.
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

## 7. The former §0 (versions 47–58), word for word

Kept for reference; §0 is the current state. Paths of files now in `docs/arxiu/` are as they were.

The sections after this one are the long history (oldest first); read §0, then `CLAUDE.md`, then `ARCHITECTURE.md`
§4.1 (the series) and §12 (the screen). The code is ground truth.

**Product.** «Mates-PRO» (was «TOP-Mates»): Maryam, a no-AI tutor at `guia.step-quiz.net`, routes 3r–4t ESO students
to activities of the sibling sites (`step-quiz/operacions` = step-quiz.net, `step-quiz/repas`), one thing at a time.
Not yet announced to students (`BETA = true` in `js/versio.js`; set false for the final version).

**Current track: Maryam's pedagogy (David, 2026-12-13: «the key point of the project»).** Another session worked on
version 39 with a student simulator (four types: T1 many difficulties, T2 steady improvement, T3 already good, T4
answers at random) and delivered `GUIA_pedagogy.ZIP` + `OPERACIONS_pedagogy.ZIP`; its full account is
`PEDAGOGY-TRACK.md` (its «versions 40–44» are that track's own numbers, not this repository's). The ZIP could not be
uploaded over version 46 (23 of its 28 files had changed; the upload gate fails at «èxits: abans del curs»), so it is
being ported by hand. David's decisions on every point: review artifact «Mates-PRO · Agents A i B»,
https://claude.ai/artifact/W7raVwdHFYu4ZzmyEKL3NB, slug `ebce097a-47dd-40fa-a7dd-e9b88c7a154c`, db `respostes/<id>`
{decisio, comentari} by David, `replica/<id>` {text} by Claude. A plain-language account for humans, in Catalan:
the doc «Com pot funcionar bé la Maryam», https://claude.ai/artifact/M9AX3mj9mWc8BTK6BuoC6G.
- **Done, version 47** (U3: corrections first): the level of the day for a student who started at level ≥ 1, the final
  test as no set of the levels, the review worksheet's `learn`, a chapter = plan done or 15 minutes (CHANGELOG).
- **Done, version 48**: the rest of the track with David's changes (CHANGELOG): the level test of 3 a level
  (`totaloperations=15`), the prerequisites' detour (B4's texts), going down with the start corrected apart
  (`temporada.corregit`, B3), the spaced review at the end of the chapter whenever it is due (I5, «sempre que toqui»;
  B1, B2 «hold», C3, C4), sets at random (`rapida`). **Next for David: upload `OPERACIONS_pedagogy.ZIP`** to
  `step-quiz/operacions` (`_uploads/`), only once version 48 is live; then check a level test on the phone.
- **Done, version 49** (review «Mates-PRO · Versió 49», https://claude.ai/artifact/AcaknuLbymZ2zm8f3rcsgA, slug
  `4dda1508-9ffb-4c8b-a62d-3577f8d7e9af`, same db shape): I1, I2, I3, I4, I8, C7, C8 (CHANGELOG). To confirm with David:
  the text of `repasAra` («Doncs comencem amb un repàs ràpid d'una cosa que ja domines.»).
- **Done, version 50: the GitHub mirrors and the menu** (CHANGELOG). Was: «the GitHub mirrors» (David, 2026-12-13): when Cloudflare is blocked (the Spanish football
  league's dispute), David serves the sites from GitHub Pages: `https://step-quiz.github.io/guia/`, `/operacions/`,
  `/repas/`, `/llibre/`. A guia served there must open the siblings there, and accept their returns; operacions and repas
  return to the guia of their own domain (David's choice: by their own domain, no parameter). Three ZIPs.
- **Done, version 51**: the topic's words out of the chapter texts (CHANGELOG; ARCHITECTURE «Topics as data»).
- **Done, version 52** (review «Mates-PRO · Versió 52», https://claude.ai/artifact/5mbiANSVA1atwPfg2hGuon, slug
  `269eabce-9c92-4e43-a6d0-a198aab34721`, same db shape): the first day is chapter 0 only and goes on to chapter 1 at
  once; the level test 2 a level, no «Ara no»; sessions in the menu; the algebraic language beside the equations (D2);
  word problems with the student's yes (D3); «Enrere» an icon; no summary line (CHANGELOG). David's principle for
  everything next: **Maryam gets to work ASAP with the student**. Goes with `OPERACIONS-v52.zip` (2 a level). Texts
  not yet approved by David: «Avui comencem amb una mica de {acompanyaNom}.», «Encara tenim temps: ara una mica de
  {acompanyaNom}.», tomorrow's «el primer capítol de la teva temporada».
- **Done, version 53** (CHANGELOG): no one-answer topic turn and no season's turn before the test (the series is said
  on the first day's end screen); no «No sóc jo»; cards with one button «D'acord», no «Ara no»; the menu's length row
  named by «Sèries» and the topic; «Mira com es resol» opened with `guia=` and back with «Torna a la Maryam» (goes
  with `OPERACIONS-v53.zip`). To approve: «Ho farem com en una sèrie: avui ha començat la teva temporada {n}, de {de}
  capítols. Cada sessió serà un capítol.» and «Ho treballarem durant {de} sessions.».
- **Done, version 54** (CHANGELOG): the level test's card without a label; with `OPERACIONS-v54.zip`, the level test
  opened by Maryam shows only the equation, and its end is «Torna a la Maryam» at once in a neutral banner. The chapter
  sets opened by Maryam still end with the usual red «Intents esgotats» and «Veure resultats» (not asked yet).
- **Done, version 55** (CHANGELOG): no «Continuem ara?» / «Ho deixem per avui»: from the test straight to «Quanta
  estona…»; with `OPERACIONS-v55.zip`, every set opened by Maryam ends with «Torna a la Maryam» at once (neutral
  banner), and `resolucio.html` keeps `guia=` in its address.
- **Done, version 56** (CHANGELOG): equation sets opened with `maxintents=2`; with `OPERACIONS-v57.zip` they show no
  «Codi», «Mira com es resol» or «Sessió 1 de 1». (`OPERACIONS-v56.zip`: the worked example's introduction.)
- **Done, version 57** (CHANGELOG): the end screen («La sessió d'avui s'ha acabat…», «Portes fetes n de m sessions»,
  three plain buttons); the first day is session 1; a day goes on while its minutes are not used up (bug fixed).
- **Done, version 58** (CHANGELOG): the first block of the technical audit of version 57 (below): B1–B5, N4, and the
  contract with the siblings as test vectors (A2, ARCHITECTURE §7.5). Goes with `OPERACIONS-contracte.zip` and
  `REPAS-contracte.zip` (their copy of `tests/contracte-guia.json` and its test; repas' clock aligned: 59.5 s and the
  1000-pause cap).
- **Technical audit of version 57 (2026-12-14)**: 23 points, review artifact «Mates-PRO · Auditoria tècnica v56»,
  https://claude.ai/artifact/CdGRfhY1RWwaHvAmwDZy2b, slug `5e24cea1-d521-41e3-99d2-b783df5efc3c`, db `respostes/<id>`
  {decisio, comentari, quan} by David, `replica/<id>` {text} by Claude. David approved all but P2 («en parlem»). Order:
  version 58 = B1–B5, N4, A2 (done); **next, version 59** = cleanup only: A1 (split `js/app.js` into state, pure views
  tested with node, and tabs), N1 (history out of the comments), N2 (dead code), N3 (misplaced docblocks), N5 (one
  source for 6/9/12), N6 (stop asking `calc` and `itinerari` on the first day, documented for a later return; David:
  it may be useful to ask it at the start some day), N7 (archive finished audits to `docs/arxiu/`, trim this §0);
  **then version 60** = A3 (`content/webs.json`), A4 (closed seasons' sessions in short in storage, measured first),
  A5 + the nightly check of A2 (a workflow David pastes in GitHub's web UI). **Deferred by David:** P1, P3–P6 (a topic
  without a level test, choosing and changing topic, error codes per topic, tests per topic) wait until another agent
  has built «Percentatges» in operacions (`percentatges.html`, its worked examples in `resolucio.html`) and repas;
  P2 (a level test for percentatges in operacions) is that agent's work, then to be discussed.
- **Next: a second topic, «Percentatges»** (David will propose it; another agent builds its operacions side first). Already there: skills `pct.concepte`,
  `pct.calcul`, `pct.augments`, `pct.iva-interes`; step-quiz.net `percentatges.html` (`?nivell=1-3`, `tipus` calcul,
  variacio, invers, encadenats; guia mode returns its questions through game-core; its own «Mira com es resol»). To do:
  its ladder and `paraules` in temes.json, resources, a chapter 0 for it (a level test in operacions like
  `js/equacions/prova-nivell.js`, or a start without one), optionally its error codes in guia mode, tests per topic.
- Kept: no maths questions of her own (C1), P9 (C2), levels + gain with
  their origin (C5), the stall rule (C6). Declined: an exam date (I6), `?sol=0` in llibre (I7).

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

**Code audit (version 39) — the current plan of work.** `AUDIT-MERGED-v39.md` merges four independent audits of
version 39 and records **David's decision on every point** (all decided; review artifact «Mates-PRO · L'auditoria v39
en clar», https://claude.ai/artifact/6Sxby1d2Q5PqDmtNEoMS87, slug `2c1d8dd4-c801-4321-9580-799838dc3600`, db
`respostes/<id>` {decisio, comentari} by David, `replica/<id>` {text} by Claude). Its §7 is the order of work; done so
far: P1, P1i, B3 part 3, P2 + P6a (the workflow, edited by David in GitHub's web UI together with version 40); B1 +
B2 (version 41); B4 (version 42); B3 parts 1–2, code only (version 43: the 2027-2028 course is still to be added
when David has its dates); B6–B10, D5, P7 (version 44); B5 + D3 (version 45); C2, C1, C3, C4, P3, D1, D2, C5 (version 46). **The merged audit
is done.** Still open: P5 (browser suites in automation: later, David), the 2027-28 calendar (David's dates, summer
2027), D3's level (operacions should send its `nivell`: a sibling-side change), 29 ESLint warnings (use-before-define
in js/app.js, shadows, two complex functions), the emoji of `ui/estetiques.js` (ask David), the texts to review.
Two choices of the lead session to confirm with David: one clock (this computer's) for the day and for the school
year of «Esports» (it took the server's before, David's decision of 2026-12-11), and D1's 4 hours (`HORES_CONTINUA`).
**Known limitation D4** (not to be fixed: David): ARCHITECTURE.md §4, «Known limitation».
New texts to review with David: `T.codiDiferent` (student, v42); `T.memoriaTrencada`, `T.memoriaNova`, `T.senseCodi`
(student, v44); `T.retornIgnorat` (student, v45); the analyser's two notices in `#estat` (teacher, v41). Also to ask: the emoji of `ui/estetiques.js`. This conversation's Claude session is
the lead for changes and commits of this repository (David, 2026-12-13).

**Code audit (version 38).** `AUDIT-v37.md` (21 points) and its review artifact «Mates-PRO · Auditoria del codi
(versió 37)», https://claude.ai/artifact/2NUbQP2PKbvAxMjdguQybv, slug `0b18c341-6d97-4dbf-9b60-e9cd18394401` (db
`decisions/<id>` {resposta, comentari} by David, `replica/<id>` {text} by Claude). Done in version 38 (see
`CHANGELOG.md`): B1–B4, S1, S2, R1, R2, R4, C4, D1, D2, P2. Open: R3 (performance at the end of the year: later), C1–C3
(refactors), P1 (Cloudflare «Build command» `node tests/run-all.js`: the tests need only Node ≥ 18, not Graphviz), P3
(ESLint config), Q1, Q2. New student text to review: `T.exVictoria` «{n} exercicis ben resolts, sense ajuda» (B3).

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
- Version bump (any served .js/.css change): `node scripts/bump.mjs` (every `?v=`, the footer, `VERSIO`,
  `escenaris.py`, the fingerprints of `tests/versions.json`); files changed again before upload: `--empremtes`.
- The contract with operacions and repas (ARCHITECTURE §7.5): a change to the clock, the return or the level test's
  rule → `node scripts/contracte.mjs`, and the new `tests/contracte-guia.json` goes, unchanged, into both siblings'
  ZIPs.
  An inline `<script>` of index.html changed → its `sha256` in the CSP of `_headers` (tests/ui.js prints the value).
  The browser tests should run behind `_headers` (CSP on): a plain `http.server` ignores it.
- Tests: `node tests/run-all.js` (all must pass; it includes `tests/capitols.mjs`); browser (Python Playwright, serve the repo with
  `python3 tests/navegador/servidor.py . 8765 &` — it applies `_headers`, CSP included — in the SAME shell command,
  it does not survive between calls):
  `tests/navegador/escenaris.py` (90), `capitols.py` (59), `paraules.py` (9), `menu.py`.
  After a dialog change: `python3 prototip/construeix.py` (needs Graphviz `dot`).
- Upload gate (version 40, audit v39 P2): `unzip-upload.yml` runs `node tests/run-all.js` on the unzipped files; if
  it fails, nothing is kept, the ZIP is removed from `_uploads/` and the run ends red. So every ZIP must pass the tests.
  The workflow never deletes files: a file removed from the code must be deleted by hand in GitHub's web UI (give
  David the steps; audit v39 P6b).
- **Every summer** (before the course starts): add the next school year as a new entry of `cursos` in
  `content/calendari.json` (David gives the dates and the Generalitat's poster; keep the old entries). Until then,
  the days after the last course count Monday to Friday (version 43). From 60 days before the last `fi`, `node tests/run-all.js` prints a loud
  warning (never a failure: the upload gate would then block every ZIP).
- Every new student-facing text goes to a sentence-by-sentence review artifact (template: any of the two text
  artifacts above; its page reads `window["claude"]`, never an identifier named `claude`).
