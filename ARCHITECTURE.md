# ARCHITECTURE — `guia` (tutor: Maryam)

How the site works today: the cold-start technical reference. The code is ground truth and this file follows it.
What each page version changed is `CHANGELOG.md`; the state, open work and where things are, `HANDOUT.md`; David's
decisions per topic, `docs/temes/`. Bracketed ids ([D1], [A4]…) are the decisions of David's first design review
(«Tutor Step Quiz: decisions de disseny»); other decisions say «David's decision».

## 0. Purpose

Students find the Step Quiz sites "too much": they do not know where to start. The tutor is the single entry point.
Every day the student opens it, says how much time they have (15 / 30 / 45 min), and gets **one thing at a time**: a
short conversation, then a sequence of activities taken from the sibling sites, then a short close. The tutor remembers
what was done, what is missing and what the student wants, and the next day's proposal follows from that.

Design axioms (non-negotiable):

1. **Never overwhelming.** One question, one sentence block, one button per screen. No lists of 7 questions. [D1, P1]
2. **Deterministic core, replaceable voice.** The engine decides *what* happens; a narrator decides *how it is said*.
   Phase 1: template narrator. Phase 2: LLM narrator through a Cloudflare Worker, swapped in without touching the
   engine (pattern taken from `step-quiz2/tutor-div`: Python decides the control flow, the model only talks). [P4]
   **Rules for any AI voice** (David's decision), binding before phase 2 starts: (1) the AI only puts words to the engine's facts and decisions, and takes none; (2) it never gives the
   answer to an exercise nor solves it, only hints the sibling site already has; (3) it is off by default, the teacher
   switches it on for each group and can switch it off; (4) no free chat: the student only chooses among options;
   (5) everything it says can be read afterwards in the student's code. Why: in Bastani et al. (2024), free access to a
   chat improved practice but worsened results once it was taken away; a version that gave hints avoided most of that.
3. **No backend, no personal data.** State in `localStorage`; portable by a continuation code. No names. [A4]
4. **Not knowing everything is fine.** The diagnostic only needs *a place to start*, refined as sessions go. [D1]
5. **The engine is pure.** No DOM, no `fetch`, no `Date.now()` inside engine modules: inputs in, decisions out. All of
   it runs under `node tests/`.

Scope: 3r–4t ESO students; the topics are `content/temes.json` (§4.1). The skill graph may descend to 1r–2n ESO and to
primary-level roots (e.g. dividing by 1000, km↔cm) because deep gaps are real [S1].

## 1. Repository and deployment [A1]

- Repo `step-quiz/guia`, Cloudflare Pages on every `main` commit, domain `guia.step-quiz.net`.
- Same conventions as siblings: static HTML/CSS/JS, `_uploads/` + `unzip-upload.yml`, `CLAUDE.md` with the common
  Step Quiz block, no `[skip ci]` in any commit message.
- Versioning (as in `calc`): `VERSIO` in `js/versio.js`; `index.html` loads `css/guia.css?v=N` and `js/app.js?v=N`
  and its footer says «Versió N» (`tests/ui.js` checks they agree). Any change to a served `.js`/`.css` bumps all
  of them, and **every import between modules carries `?v=N` too** (a phone that ignored an import map once used a
  stale cached module). `_headers` keeps `/js/*` and `/css/*` for good (`immutable`: a new version is a new address)
  and sends `no-cache` for the rest (HTML, JSON). No import map; `index.html` lists every module as `modulepreload`;
  `simulador.html` too (§13). Imports into `vendor/` carry no `?v=`: it is served `no-cache`, and the copies there
  import one another without it (one address, one module).
- Security headers: `_headers` sends a `Content-Security-Policy` (only the site's own
  scripts, plus the four inline scripts of `index.html` by their `sha256` hash; no inline handlers), `nosniff` and a
  referrer policy. `tests/ui.js` checks every inline script's hash and that no HTML has an `on…=` attribute.
- No request to any other server (no web fonts, no CDN), as in `calc`: the page only loads its own files.
- **The GitHub Pages copies** (David's decision). When Cloudflare does not serve step-quiz.net (the
  Spanish football league's dispute with Cloudflare), David uses the sites from GitHub Pages: `https://step-quiz.github.io/guia/`,
  `/operacions/`, `/repas/`, `/llibre/`. A Maryam served from `step-quiz.github.io` opens the siblings there
  (`js/io/launch.js` `mirall`: `https://step-quiz.net/` → `…github.io/operacions/`, `repas.` → `/repas/`, `llibre.` →
  `/llibre/`) and accepts results from the origin `https://step-quiz.github.io` from either sibling, by the `app` the
  result names (`js/pestanyes.js` `ORIGENS`; every address of the siblings and their copies is in `js/webs.js`); everywhere else the addresses are those of `content/resources.json`. The
  siblings send the result back to the Maryam of their own domain (operacions `js/guia-pur.js` `destiDe`/`origenDe`,
  repas `js/guia.js` the same), never to an address taken from the link. `_headers` (the CSP) does
  not apply on GitHub Pages. The two copies keep separate memories (a browser keeps one per site): a student who
  changes copy carries the work with «El meu codi» / «Carregar un codi».

## 2. Layers

```
content/   (JSON, hand-authored, reviewed by David)      ← what exists
  temes.json         the topics: ladders of levels, words, level tests, rules (§4.1); its `note` is the schema
  skills.json        skill graph (nodes + prerequisite edges)
  resources.json     catalog of activities in sibling sites, per skill [R2]
  errors.json        error-code catalog (shared vocabulary) [A3]
  dialogs/*.json     conversation graph: the tutor's own content [D1]: primer-dia (chapter 0), capitol, manteniment
  calendari.json     the school years (§4); recu.json: the curriculum map's skills (scripts/recu.mjs)

js/engine/ (pure ES modules, no DOM)                      ← what to do
  model.js           learner model + effects of the dialogs on it (aplica), calibration   [done]
  mastery.js         skill state from evidence [S3]                                       [done]
  conversation.js    walks a dialog over the model; emits intents (§6)                    [done]
  temps.js           active time of a record { visible, pauses } with a scale (§7.3)      [done]
  temporada.js       the barrel: re-exports the public names of the season modules below, so importers do not change [done]
  passos.js          the chapter's plan by level: a table of steps (PASSOS), planifica, the day's minutes (on every module below; §4.1, §5) [done]
  base.js            the season's levels, its start and what has been done: the leaf (§4.1) [done]
  tanca.js           chapters, registering and closing a session, the stop, the season's end (on base.js; §4.1) [done]
  desviacions.js     the stalled level, the detours to a prerequisite, the student stuck (on base.js; §4.1) [done]
  repas.js           the spaced review of the mastered levels and its multiple-choice questions (on base.js, dies.js; §4.1, §5.2) [done]
  reptes.js          the warm-up, the challenge, the day's choices and the level's question (on base.js, repas.js; §4.1) [done]
  dies.js            every day computation («YYYY-MM-DD»: numero, desplaca, entre, cursEscolarDe) [done]
  temps.js           also minutsSessio: the only count of a session's active minutes        [done]
  review.js          spaced repetition scheduler [S2]                                     (later)
  epochs.js          decides when to open a "new conversation" (re-check goals) [D1]      (later)
  (js/package.json marks js/ as ES modules for node; the browser ignores it)

js/main.js           the page's entry point: imports js/app.js and calls arrenca()
js/app.js            the wiring: the tab's state (one block at its top), actions, start-up (arrenca), and the side
                     effects of a view (vistaDe: save, the token of the activity on screen, its offer noted)
js/vistes.js         what the screen shows for a model: prepara, vista, vistaExits, ANAT, simula — pure, every
                     input in `e` (no DOM, storage, clock or chance), tested with node (tests/vistes.mjs)
js/pestanyes.js      which tab is Maryam: reclama (localStorage "guia:pestanya"), altra (the storage event),
                     retornDeMissatge (a result posted by a sibling, by ORIGENS) — pure, tested with node
js/webs.js           the sibling sites (app, origin, GitHub copy, whether it returns) and Maryam's own addresses: the
                     only list, read by launch.js (copies), pestanyes.js (ORIGENS), retorn.js (APPS) and the tests
js/ui/               screen.js (views → HTML), menu.js (the ☰ menu), progres.js (progress bar),
                     imant.js (answers' widths), coreografia.js (timings), colors.js, estetiques.js, festa.js

js/io/                                                     ← side effects, thin
  store.js           localStorage, versioned key, try/catch, quota handling; closed seasons in short (§4) [done]
  codiric.js         the rich code, version 2: everything, copy-paste only (§8.2)           [done]
  (engine) exits.js  «La meva evolució»: Força (weeks), Victòria, Superació, Esforç, Objectiu (pure)  [done]
  (ui) estetiques.js the six looks of the achievements, chosen next to «Color»; css/exits.css [done]
  analisi/informe.js the teacher's analyser, pure: finds TM2 codes in pasted text, facts, CSV  [done]
  analisi/pagina.js  analitzador.html: class table (sortable, CSV), class errors, one report per student [done]
  launch.js          activity address + token (guia=) from resources.json                 [done]
  retorn.js          reads, checks and translates what a sibling sends back (§7) (pure)    [done]
  rellotge.js        a page's clock: visible time and pauses (§7.3) (pure)                [done]

js/voice/                                                  ← how it is said
  narrator.js        phase 1: renders the marks of a text as safe HTML (html, pla, omple) [done]
  templates.ca.js    every sentence of the screen that is not in a dialog                 [done]
  (phase 2) llm.js   intent → text; falls back to the dialog's text on any error

js/ui/                                                     ← one thing at a time
  screen.js          one view → HTML: Maryam's message + 1 to 5 choices, an activity card, the code [done]
  colors.js          the student's accent colour: 16 colours, localStorage "guia:color" (TODO B) [done]
  map.js             the skill map that lights up [S5]                                    (later)

js/app.js            wires the layers, keeps the model, saves after every step (§12)      [done]
js/versio.js         VERSIO (§1)                                                          [done]

simulador.html, js/simulacio/ (the teacher's simulation of the five Aran, §13), vendor/operacions/ (step-quiz.net's
generators, verbatim copies)                                                              [done]
```

Dependency rule: `ui → voice → engine ← io`. The engine never imports `io`, `voice` or `ui` (`tests/engine.js`
checks its imports). `app.js` wires them.

### 2.1 One-letter names

Kept short on purpose, not renamed. The block at the top of `js/app.js` is the same list; the files that import `C` or
`T` point to it.

| Name | Meaning | Where |
| ---- | ------- | ----- |
| `D` | the dialog on screen (`model.convo.dialog`); also «the dialog» passed to a function (`torn(D, R, model)`) | `js/app.js`, `js/engine/conversation.js`, `js/vistes.js`, `js/simulacio/aran.js` |
| `DS` | the dialogs by id: `primer-dia`, `capitol`, `manteniment` | `js/app.js` |
| `R` | the resources by id (`content/resources.json`); the `R` parameter of the conversation functions. `js/ui/festa.js` has an unrelated local `R` (a random integer) | `js/app.js`, `js/engine/` |
| `C` | `import * as C` of `js/engine/conversation.js` | `js/app.js`, `js/vistes.js`, `js/simulacio/aran.js` |
| `P` | `import * as P` of `js/pestanyes.js`. `js/simulacio/pagina.js` has an unrelated local `P` (a person of `PERSONES`) | `js/app.js`, `tests/vistes.mjs` |
| `T` | the screen's sentences (`js/voice/templates.ca.js`). **In `tests/*`, `T` is usually the `js/engine/temporada.js` namespace** (`tests/acusament.mjs`: the sentences) | `js/ui/*.js`, `js/vistes.js`, `js/voice/acusament.js`, `js/app.js` |

## 3. Content model

### 3.1 Skill graph — `content/skills.json` [A2]

```json
{ "id": "alg.eq1.dos-membres",
  "title": "Equacions (nivell 3)",
  "curs": "3eso", "sentit": "algebraic",
  "recu": ["3eso-alg-equacions"],
  "prereq": ["alg.eq1.dos-passos", "alg.reduir"],
  "domain": "algebra",
  "checks": ["Resoldre equacions amb termes en x als dos membres: 3x − 4 = x + 6.",
             "Resoldre equacions que tenen termes semblants per reduir abans de transposar.",
             "Reconèixer una equació sense solució o amb infinites solucions."] }
```

- `title` is **student-facing and shown verbatim** (today only in the mock's «Què pensa la Maryam» panel; later on the
  skill map and in the end-of-session summary «Avui has millorat: …»). Plain words for a 2n–4t ESO student.
  Changing it changes no behaviour.
- `checks` are **internal** (never shown to students; later visible in the teacher view [P2]). They say what
  mastering the skill means. Each check must be covered by at least one sibling activity in `resources.json`, and the
  planner chooses activities so that, over the sessions, every check gets measured. Changing a check changes which
  activities are needed.
- The engine uses only `id`, `prereq`, `domain` and the resource links: no text is ever parsed.

- `recu`: the backbone is `recu/assets/js/mapa.js` (the departmental *Repartiment de continguts ESO 2025-26*,
  course → sentit → saber). A tutor skill is a **finer** node inside one saber; every skill points to its saber(s), so
  course-level reports and the teacher analyser can aggregate. **The graph covers recu's whole map from 1r to 4t**:
  133 skills, 2–4 per saber, every saber except reading comprehension
  (sentit «lectora», transversal) has at least one. `content/recu.json` is a snapshot of the map's sabers (id, curs,
  sentit, titol); `tests/run-all.js` checks both directions. 4t: a skill shared by Matemàtiques A and B points to both
  sabers (`4eso-apl-…` and `4eso-aca-…`); logarithms, trigonometry, variance, variations and Newton's binomial are B
  only. Only the skills of the topics' ladders have resources so far; the rest are the map Maryam will grow into.
- `domain`: coarse entry areas used by the first conversation ("aritmètica", "àlgebra", "mesura", "geometria",
  "estadística"…). The first diagnostic only chooses a domain and a starting node, never the whole map [D1].
- Edges point to prerequisites. The graph is a DAG (test). Roots may be primary-level skills.

### 3.2 Resource catalog — `content/resources.json` [R2, S4]

132 resources, checked by `tests/resources.js` (and, per topic, `tests/temes.js`). Every URL parameter is verified in
the sibling's code; `verified` records what it does there. Two attempts a question with Maryam (`maxintents=2`), but
for multiple-choice questions: repas' (`opcions: true`, never make a level mastered) and operacions'
`triangle-rectangle.html` (`tria: true`, page version 93: its sets count as any set), ONE attempt (David).

```json
{ "id": "op.equacions.n2",
  "app": "operacions",
  "url": "https://step-quiz.net/equacions.html?nivell=2&totaloperations=5&totalsessions=1",
  "skills": ["alg.eq1.dos-membres"],
  "role": "practice",
  "minutes": 8,
  "returns": true,
  "pausa": 5,
  "verified": "nivell=2 «La x als dos costats» …" }
```

`pausa` (minutes, every resource that returns): the scale of active time, §7.3. `minim` (optional, repas): fewer
questions than this say too little, so Maryam asks for some more once (decision C2). Top level: `pausaConversa`, the
scale of Maryam's own page. The URL never carries `guia=` (launch adds it). Facts of the siblings' code that shape the
dialogs (each topic's own: its `verified` fields and its decision record): `operacions` reads `totaloperations` (1–10) and `totalsessions` (1–5) everywhere; `equacions` has
`nivell` 1–5 (1 = x on one side, including ax + b = c; 2 = x on both sides; 3 parentheses; 4–5 denominators) and
no pure one-step level; `enters` has no levels (difficulty grows with the question); `expressions-algebraiques` needs
`tipus=distributiva` to practise only parentheses; the worked-example mode `esvaiment=1` exists only in
`prioritat`, so the dialogs rely on the «Mira com es resol» link that every step-by-step activity shows; `repas`
opens a whole block (`full.html?full=5&bloc=…`) and cannot limit the number of questions, so Maryam asks for 5
(«fes-ne 5», decision C2) and `minim` (3) says when too few came back; `llibre` opens a unit with `#udN` (2n ESO unit 4 = equations).
`role` follows the agreed split [S4]:

| app | role | returns a result |
|---|---|---|
| `repas` | `measure` (feedback per wrong option, error tags) | yes [R1] |
| `operacions` (step-quiz.net) | `practice` (step by step; «Mira com es resol» when blocked) | yes [R1] |
| `llibre` | `explain` (when the student says "no ho vaig entendre" / "no ho he fet mai") | no: «Ho has fet?» only [R3] |
| `calc` | `calc` (when the error is a calculator error, or before a computation-heavy skill) | no [R3] |
| `cb` | `apply` (real competency-test items; has its own `errors.json`) | later |
| `recu` | content source: its curricular map is the backbone of the skill graph | n/a |

The catalog lives in this repo at first; later each sibling may export its own `cataleg-tutor.json` and a test will
check that every URL still exists [R2].

### 3.3 Measurement is delegated (no question bank of its own)

The tutor never asks maths questions of its own. Every mathematical measurement happens in a sibling site, which
already does it better (`repas`: 1029 items with diagnostic distractors; `step-quiz.net`: step by step; `cb`: real
competency items), and comes back through the return protocol (§7) with a score and error codes. A first draft of a
tutor-owned MCQ bank was written and discarded on review: it duplicated the siblings at a lower quality, and its
padding options ("No es pot saber") were not real misconceptions. Do not reintroduce one.

### 3.4 Error catalog — `content/errors.json` [A3]

Codes `<AREA>_<misconception>` (`ENT_`, `ALG_`, `EQ_`, `SIS_`, `GEN_`), in the style of `tutor-div`. Each entry has
`nom` and `desc` (internal), `missatge` (**shown to the student** when Maryam comments on a returned result: one short sentence, e.g. «Has fallat les dues restes d'un negatiu»),
and three mapping lists, `repas` (tags of `repas/tools/tax`), `operacions` and `cb` (codes of `cb/errors.json`), so
that results coming back from those sites land in the same vocabulary (`js/io/retorn.js`, `index`/`tradueix`).
`operacions` entries are `"<page>:<TAG>"` because each activity of step-quiz.net has its own catalogue
(`expressions-algebraiques`: `js/expressions-algebraiques/errors.js`: `DIST_MENYS` →
`ENT_MENYS_PARENTESI`, `SIGNE_TERME` → `ENT_DISTRIB_SIGNE`, `SIGNE_PRODUCTE` → `ENT_REGLA_SIGNES`, `DIST_NOMES_PRIMER`
→ `ALG_DISTRIB_INCOMPLETA`, `SEMBLANTS_NO` → `ALG_TERMES_NO_SEMBLANTS`, `EXP_NO_SUMA` → `ALG_POTENCIA_PRODUCTE`;
`equacions:AILLAR_SIGNE`/`DIVIDIR_SIGNE`, `enters:RESTA_NEGATIU`, `llenguatge-algebraic:TRADUCCIO_ORDRE`/
`TRADUCCIO_OPERACIO` are the tags operacions adds in guia mode, §7.4). A tag may stand for two codes
(repas `PARENTESI_NO_DISTRIBUIT`, `SIGNE_QUOCIENT`, `DISTRIBUCIO_INCOMPLETA`): it counts for both, and the dialog
decides (§3.5, `code`). `tests/retorn.js` checks that every code a dialog branches on can come back from the site
its activity opens. A gap is stored as **(skill, error code)**, not just "skill failed".

### 3.5 Conversation graph — `content/dialogs/*.json` [D1]

This is the tutor's own content. Maryam **converses and routes**: the options the student picks are **ways of
describing themselves**, never answers to a maths question. A conversation is a graph of nodes (Maryam's turns) and
edges (the student's choices, or the outcome of an activity); one student's path through it is a **subgraph**.

A node is one of:

- `say` — one short message, one button («D'acord»).
- `choose` — one question about the student, 2–5 short phrases (never emoji faces) [S5]: «Jo sé resoldre aquesta
  equació», «Ho he fet a classe, però no ho recordo massa bé», «No sé com es resol aquesta equació».
- `self` — the four self-report answers taken from `repas` (`domino`, `oblidat`, `no_entes`, `mai`) about one skill;
  each option carries its `report`.
- `activity` — Maryam proposes one sibling activity («5 exercicis d'enters, uns 8 minuts»); the student accepts or
  declines; on return, the edges branch on the score and the error codes (§7).
- `goto` — jump by condition on the learner model (planned: not in the schema yet).

Each `choose`/`self` edge carries **hypotheses**: it raises or lowers the suspicion of a gap in some skills (e.g.
«No sé com es resol aquesta equació» → suspect `alg.eq1.dos-membres`, `alg.eq1.dos-passos`). Maryam never asks the
student to locate their own difficulty («On t'embolices?»): a struggling student cannot answer that, so locating it is
the job of a diagnostic activity (`repas` explains every error). An `activity` node turns a hypothesis
into evidence. The skill graph says where the conversation may descend (from equations to integers) and the
conversation never leaves it.

Example path (first day): «Què esteu fent a classe?» → *Resolem equacions* → «Quan veus una equació com
3x − 4 = x + 6, què et passa?» → *Ho he fet a classe, però no ho recordo massa bé* → activity: 6 short equations on
`repas`, which explains every error → returns mostly `ENT_SIGNE_SUMA` → «Ja ho veiem: l'embolic no és amb les
equacions, sinó amb els signes dels nombres negatius. Vols que ho practiquem 10 minuts?» → integer practice on
step-quiz.net, with «Mira com es resol» if the student gets stuck.

**File schema** (first file: `content/dialogs/primer-dia.json`, 41 turns, validated by David on the mock; checked by
`tests/dialogs.js`):

```js
{ id: "primer-dia",                       // = file name
  title, start: "inici",
  skills: ["alg.eq1.parentesis", "alg.eq1.problemes"],   // top skills: every skill the dialog touches must be one
                                                          // of them or one of their prerequisites (transitively)
  defaults: { decline: { to: "tancament", tomorrow },     // «Ara no» on any activity
              noMatch: { to: "obert", tomorrow },         // a return that matches no result
              noTime: { to: "tancament", tomorrow },      // the next activity does not fit in today's minutes
              pocs: { to: "pocs" },                       // a return with fewer questions than the resource's minim
              tomorrow,                                   // plan used when no edge set one
              challengeUp },                              // appended to the plan after effect challenge: "up"
  nodes: { "<id>": {
    type: "say" | "choose" | "self" | "activity" | "pla" | "end",
    text,                                   // Maryam's words; marks \n (line break), \b…\b (bold), \u…\u (underline),
                                            // \m…\m (maths on squared paper, span.quad);
                                            // in the end node, {dema} = tomorrow's plan
    skill,                                  // self only: the skill the self-report is about
    options: [{ text, to, apart?, report?, effects? }],   // say: 1; choose/self: 2–5; self: report ∈ domino/oblidat/no_entes/mai
    activity: { resource, label, minutes, purpose },   // activity only; resource = id in resources.json, which
                                                        // holds url and returns; label says «uns <minutes> minuts»
    results: [{ when, to, sim, effects? }],               // activity and pla only; first match wins
    pas, buit, buitTandes? } } }            // pla only: the step of the chapter's plan and where to go when it has
                                            // nothing to offer; buitTandes: where to go when only today's sets are
                                            // used up (P5), instead of buit; pas ∈ prova (chapter 0's level test),
                                            // resolucio, reveure, practica, seguent, consolida, final, desvia, baixa,
                                            // comprova, embranzida, repas, repasAra, calc, exit; araNo?: where «Ara no» goes instead of
                                            // defaults.decline; sensAraNo: no «Ara no» at all
// a choose node may carry `regles: [{ regla: "tria", sortides: { sino } }]`: it is shown only when the rule leaves it in
// place, else the talk goes on at the exit's node (a condition's exit is `sino`; the rules are `conversation.js` REGLES);
// `temes: { to }` in place of options: one answer per topic of content/temes.json (§4.1); `saltaSiUna`:
// with one answer shown, it is taken by itself; a `pla` node may carry the rule `jaSap` (exit `jaSap`: where to go
// when the student already masters what it offers); an option may carry `siBe: { to, min, preguntes }` (go to `to` first when today's questions are ≥ min well
// done, at least `preguntes`) and `dialeg` (its `to` is a turn of another dialog, same session); D.startDocent: the
// turn a season's student who was never asked who teaches them starts at, once; D.startTema, startSeason,
// startNoSeason, startNewYear: the turns a conversation starts at.
// Version 99 («Maryam keeps her word», after «Sí, amb calma» ended a session): a say or choose node whose words promise
// what comes next today carries the rule `segueix` (`regles: [{ regla: "segueix", args: { passos: [pas…], opcio? },
// sortides: { sino } }]`: the plan's steps it announces, the answer that keeps it, default 0, and where the talk goes
// instead): `conversation.ves` tries that answer on a copy (`seguira`) and shows the node only if it really reaches an
// activity of one of those steps today (a plan set, not cut by the time), else goes to `sino`. And an answer to
// `@activitat` (the student accepted the same activity again) is never cut by the minutes chosen (`ves`, `acceptada`).
```

**Node keys** — the whole vocabulary of a node, frozen by `tests/dialogs.js` (`NODE_KEYS`: a key outside its type's list
fails the test, naming the node; a new key needs its row here in the same change). Only node keys are frozen: the keys of
an option, a result or `defaults` are not. 23 of the 24 keys are used by today's three dialogs; `skill` and `activity`
belong to the types `self` and `activity`, which no dialog uses yet.

| Key | Node types | What it holds |
|-----|------------|---------------|
| `type` | all | The node kind: `say`, `choose`, `self`, `activity`, `pla`, `end`. |
| `text` | all | Maryam's words, with the marks and placeholders of the schema above. |
| `simple` | all | The same words in the plain vocabulary (`model.vocab === "simple"`, §4.1). |
| `valora` | all | `true`/`false`: whether this turn already judges the result an activity just returned, so that the acknowledgement (`js/voice/acusament.js`) does not say it twice. Required on every node a `results[].to` leads to. |
| `dominat` | `say`, `choose`, `self`, `activity`, `pla` | Wording used instead of `text` when every level of the topic is mastered. |
| `alumne` | `say`, `choose`, `self`, `activity`, `pla` | Wording used instead of `text` when the student only reported the result (no praise). |
| `senseNovetats` | `say`, `choose`, `self`, `activity`, `pla` | What `{novetats}` says when the season gained no level (never a failure). |
| `simpleSenseNovetats` | `say`, `choose`, `self`, `activity`, `pla` | `senseNovetats` in the plain vocabulary. |
| `millora` | `say`, `choose`, `self`, `activity`, `pla` | The sentence that fills `{millora}` ({abans}, {ara}, {total}) when a weak set did better than the one before. |
| `options` | `say`, `choose`, `self` | The student's answers (`say`: 1; `choose`/`self`: 2–5). |
| `temes` | `choose` | `{ to }`, in place of `options`: one answer per topic of `content/temes.json`. |
| `saltaSiUna` | `say`, `choose` | With one answer shown, the talk takes it by itself. |
| `regles` | `say`, `choose`, `pla` | The node's rules, in order: `[{ regla, args?, sortides }]`. A rule (a name of `conversation.js` `REGLES`, which holds the logic) either leaves the node in place or names one of its exits, and `sortides` maps each exit to the node to go on from; the first rule that leaves wins. A condition (`tria`, `prioritat`, `pregunta`, `valoracio`, `altreTema`) leaves by `sino` when it does not hold; `jaSap` (a `pla` node: the level test of a new season, when the sets have already shown the levels) fixes the season's start from what Maryam knows and leaves by `jaSap`. `tests/dialogs.js` (`REGLES`) lists each rule's exits. |
| `skill` | `self` | The skill the self-report is about. |
| `activity` | `activity` | `{ resource, label, minutes, purpose }` (the resource holds url and returns). |
| `results` | `activity`, `pla` | The outcomes of the activity, `{ when, to, sim, effects? }`; the first match wins. |
| `araNo` | `activity` | Where «Ara no» goes instead of `defaults.decline` (on a `pla` node: the exit `araNo` of its rule `pla`). |
| `sensAraNo` | `activity`, `pla` | No «Ara no» at all (the level test). |

A **`pla`** node (the chapters, `content/dialogs/capitol.json`; chapter 0's level test) has no activity of its own: when the
conversation reaches it, `temporada.planifica(model, pas, escala, R)` chooses one from `content/temes.json` (each level
names its `practica` and, if any, its `resolucio`; the topic its `consolida`), kept in `model.convo.pla`; with nothing
to offer, the conversation goes on to `buit` (and on, while those are `pla` too), or to `buitTandes` when the only
thing missing is time for another set today (`temporada.quedenTandes`). «Sí, en faig més» (`pocs`) and «Practiquem-ho»
(`obert`) reopen the very activity the plan had chosen (`convo.plaActivitat`), never a new plan; a visit that brought
too few questions is marked `parcial` in `avui.done` and is not a set of its own, and finishing it is not stopped by
the time guard (`tests/capitols.mjs` walks every path of `capitol.json`). Its results branch on `answer`
(`resolucio`, `reveure`: «Mira com es resol», no return) or `score` (a set of questions); a set of the plan is evidence
on the level's skills by itself (`ok` from 80 %, else `gap`; a hypothesis if the student only said how it went).

`conversation.ves` is the one move of the conversation to a node. It walks the turns that decide by themselves
(`recorreMecanismes`, stopping after 20 chained ones) with one function per mechanism, tried in this order:
`mecanismeRegles` (`regles`, the rules of `REGLES`: `segueix`, and `pla` for a `pla` node, which carries `args: { pas }` and the exits `buit`, `tandes`, `araNo`); each returns the node to go on from, or `null` when it has nothing to say. `exigeixNode` is the only
place that throws for a node that does not exist. After the walk come the time guard (`noHiCap`), the close of the
session and `saltaSiUna`. Its last argument is `{ fix, acceptada }` (the activity to open again, and whether the student
accepted it).

- `when`: `{ score: { min } }` (the share of questions well done, §7.2; `{ score: { min: 0 } }` takes every return,
  so it can only be the last result, test), `{ code }` (holds when that code is among the most frequent of the
  return: with a tie, the first result that names one of them wins), or `{ answer: "fet" | "no" }` for activities
  that do not return (`llibre`, `calc`: «Ho has fet?»).
  `sim` is the outcome as the mock (and the screen's `#prova` box) shows it. For a resource that does not return,
  `sim` is also what the student answers to «Ho has fet?», so it is student-facing there.
- `effects`: `hyp` `{skill: "suspect" | "claims"}`; `ev` `{skill: "ok" | "learn" | "gap:<CODE>"}` (the engine also writes
  "hold" for a spaced review of 2 of 3, never a dialog; calibration is
  not an effect: the engine works it out, §5.1); `tomorrow` (a noun phrase that fits «La propera sessió treballarem …»);
  `sessionMinutes` (15/30/45); `profile` `{docent}` (`curs`, `calc` and `itinerari` are in the model but not
  asked: §4 «Not asked any more»); `feeling` (be/encallat/dificil/facil); `challenge: "up"`.
- `apart`: UI only; the option is shown set apart (the fourth close answer asks for a change of strategy, not a
  degree of difficulty).
- `defaults.noMatch { to, tomorrow }`: where a return that matches no `when` goes: the turn `obert` («Ho tinc
  apuntat. Vols practicar-ho una mica més ara, o ho deixem per a la propera sessió?»). Its option `to: "@activitat"`
  reopens the activity that just returned (allowed only in the `noMatch.to` node, test). Once only: a second return of
  the same activity that matches nothing goes to `decline.to`.
- `defaults.noTime { to, tomorrow }`: the time guard (§6). `to` must not be an activity (test).
- `defaults.pocs { to }`: a return with fewer questions than the resource's `minim` (repas, where the student
  chooses how many) goes to the turn `pocs` («Amb tan pocs exercicis no puc saber com t'ha anat. En fas alguns
  més?», decision C2), whose «Sí, en faig més» (`@activitat`) reopens the activity; the second visit adds its questions
  to the first. Still too few after that, or no question at all: as «Ara no».
- A spaced review all well done is praised plainly («Encara te'n recordes. Molt bé!», `repasBe`; David's decision: no
  patronizing phrase).
- No sample numbers in the texts («Totes bé!», «Algunes no t'han sortit»). «La propera
  sessió», never «Demà»: the student may not come back the next day. Each result may only record evidence on the resource's skills or
  their prerequisites (test).

**Clickable mock (validation, not production code):** `prototip/maqueta.html` embeds this file (and the skill titles)
and builds its own compact graph `G` from it; `prototip/construeix.py` does the embedding and redraws the SVG map. It
can be published as a claude.ai artifact so David can walk paths, edit texts and comment on each turn.

The student may close at any time; the conversation resumes where it was (§12). (A hard stop after N turns was designed
and never applied.) Phase 2 lets the student also write free text, which an LLM maps onto the
same edges; the graph structure stays.

## 4. Learner model (the memory)

One JSON object, key `guia:v1` in `localStorage`, with `schema` for migrations. What cannot be read is never written
over: broken JSON or a wrong frame (`store.usable`, lenient: containers only, so that
work saved by older versions is never taken for broken) is copied once to `guia:v1:bak` and the page starts afresh
with `T.memoriaTrencada`; what loads is the model checked, over a blank one (a field no older version saved comes
with its blank value); a newer `schema` (a deploy rolled back) is not written over at all (`T.memoriaNova`).
A browser without `CompressionStream` (Safari < 16.4, Firefox < 113) cannot make a code: `T.senseCodi` at start-up
(no uncompressed fallback: David's decision). Fields of a code outside a model's own are dropped (`codiric`).
**A conversation left halfway on an earlier day** (`conversation.tancaDiaAnterior`):
with no activity open and its clock stopped at least `HORES_CONTINUA` (4) hours ago, the old session is closed on its
own day (its chapter, minutes and day count) and today starts as usual (school year rollover, 14-day stop); with
nothing done in it, it is dropped. A session that crosses midnight while the student works goes on to its end screen.
**Closed seasons in short, in the browser too** (David's decision): `store.desa`
saves the model with the sessions of its closed seasons in short (`codiric.escurca`, the same `resumSessio` as the
code), and the season under way whole; the page's own model is not touched (it is shortened on the next load).
Measured with three activities of ten questions every school day: two years of whole sessions are ~1.25 M
characters of JSON, near the ~5 MB quota; with the closed seasons in short, ~140 K. Their detail is in the
teacher's detailed CSV, from the codes pasted while the season was under way. **Still a known limitation:** one
`copia` of a whole season ~9 ms in Node (more on a phone), 5–8 copies and a `JSON.stringify` per step; `hist` (for
«Enrere», memory only) is uncapped. If `store.desa` ever returns false, only a notice is shown (the code still works).

```js
{ schema: 2,                             // 2: the series, §4.1; js/io/store.js migrates 1 → 2
  profile: { curs: null | "3eso" | "4eso", calc: "si" | "cap" | null, itinerari: null | "A" | "B",   // not asked (below)
             docent: null | "professor" | "professora" },   // who teaches the student
  vocab: "serie" | "simple",              // the words the student sees (§4.1)
  temporada: null | { n, tema, inici, zero, capitols, nivellInicial, nivellFinal, maxim, fets: [{ day, minuts, talls }] },
  historial: [{ n, tema, inici, fi, estat, capitols, fets, talls, minuts, nivellInicial, nivellFinal, maxim, guany }],  // [D3]; unitat (null | "llibre:3eso-ud3" | free text): later
  goal: { kind: "obert" },                // [D2]; { kind: "examen", skills: [...], date } comes with the planner
  skills: { "<skillId>": { st: "unknown"|"gap"|"learning"|"mastered", hyp: "suspect"|"claims"|null,
                           self: lastSelfReport, ev: [{ day, r: "ok"|"learn"|"hold"|"gap", code? }], errs: {code: n} } },
                                          // "hold": a spaced review of 2 of 3 (§5.2); the review's
                                          // schedule is derived from ev (temporada.repasDe), no due/step fields
  calib: { agree: 0, total: 0 },          // self-report vs. accuracy [S3]
  sessions: [{ day, inici, fi, minutes, feeling, challenge, done: [...], rellotge, dialog, dema, minutsActius?, capitol?, temporada }],
                                          // temporada: the season number it belongs to, 0 = none
                                          // inici/fi: ms; done: what each activity returned (§7.2), raw;
                                          // rellotge: the conversation's own { visible, pauses } (§7.3); (later: compacted)
  nSessions: 0,                           // sessions finished, ever (the code keeps only the last one in detail)
  avui: { day, inici, minutes, feeling, challenge, done: [...], usats, repetides: [...], rellotge, fi? } | null,
                                          // today's session; usats = minutes of returned activities (their real
                                          // durada when they say it), repetides = activities reopened via @activitat
  pending: { token, resource, node } | null,            // activity opened, waiting for return [R1]
  convo: { dialog, node, path, activitat?, parcial? } | null,   // parcial: the questions of a visit that brought
                                          // too few (defaults.pocs), added to the next visit's
  dema: null | "<noun phrase>" }          // the plan set by today's conversation («La propera sessió treballarem …»)
```

- Goal kinds: `examen` (topic + date: the planner concentrates on that topic and its prerequisites) and `obert`
  («el que em calgui»: discovered through conversations). No "recover a pending course" goal [D2].
- `unitat` is optional and may be free text because most classes do not use the textbook [D3].
- **Not asked any more: `curs`** (David's decision: «deixa la funcionalitat preparada per si alguna vegada vull
  recuperar-ho»). The answer decided nothing (every topic is of 3r and 4t) and the
  teacher knows the course. Kept ready: `profile.curs` stays in the model (null for a new student; older students keep
  theirs, and the rich code carries it), the topics' `cursos` still filter the offer when it is known
  (`conversation.obert`), and the summary CSV shows «Curs» when a code says it. To bring it back: put the turn `curs`
  of git (page version 68, `content/dialogs/primer-dia.json`: «Una pregunta, per començar: quin curs fas?», «3r
  d'ESO» → `{ profile: { curs: "3eso" } }`, «4t d'ESO» → `"4eso"`, both → `docent`) back, point `inici`, `cursNou`
  and `startNoSeason` to it, restore `docent`'s text («I a classe de Matemàtiques, tens un professor o una
  professora?»), run `python3 prototip/construeix.py`, and walk it in `tests/primer-dia.mjs` and the browser suites.
- **Not asked any more: `calc` and `itinerari`** (David's decision: nothing read them). The first day asked «Tens calculadora per fer els exercicis?» (`calc`: «Sí, en tinc» → `"si"`, «No en tinc» →
  `"cap"`) and, in 4t only, «Fas Matemàtiques A (aplicades) o Matemàtiques B (acadèmiques)?» (`itinerari`: `"A"` |
  `"B"`), in turns `calc`, `itinerari` and `docent4` of `content/dialogs/primer-dia.json` (git history up to page
  version 58). Both fields stay in the model (`null` for a new student; older students keep their answers) and travel
  in the rich code, so they can come back without a migration. **David: it may be useful to ask them at the start
  again some day.** Where they would be used: `calc` to offer or skip the calculator fitxes of `calc.step-quiz.net`
  (§3.2) and the activities that need one; `itinerari` to choose a 4t ladder (Matemàtiques A or B) once a topic has
  one. To bring them back: restore the turns from git (docent / docent4 → itinerari → calc → triaTema), then
  `python3 prototip/construeix.py`, and update the browser walks of `tests/navegador/escenaris.py` (`INICI`, `INICI4`)
  and `paraules.py`.

### 4.1 The series: seasons and chapters

David's metaphor of a streaming series is the structure of the whole product:

- **The series** = the student: profile and every skill's evidence (`skills`, `calib`). It never ends and nothing in it
  is erased: a new season restarts the *conversation* («gairebé de zero»: the topic chosen again), not what Maryam
  knows (A2). Who teaches the student is asked on the first day and at a new school year (§4 «Not asked any more»).
- **A season** (`model.temporada`) = one topic of `content/temes.json`, of 6, 9 or 12 chapters (the pilot: 6, no choice,
  version 90); a season with no step gained grows once by `ALLARGA_CAPITOLS` = 3 (A6, version 98, below). One at a time;
  starting it again closes it as `no-acabada` (A3), «Canviar de tema» as `canvi-tema`. It opens with **chapter 0** (the
  level test, «el capítol promo»; not one of the 6/9/12, A7). It has 6 chapters (S1); the student may change it to 9
  or 12 in the menu (§12), never asked (`recomana`, 1–2 levels missing → 6, 3–4 → 9, ≥ 5 → 12, only words
  `{capitols}`). Its last chapter ends with the same level test (B2). **A season with no step gained goes on** (A6,
  version 98, `temporada.allarga`, called by `tancaSessio`): when a new chapter leaves one chapter to go (the next
  would be the final test) and no level was mastered above the start (`nivellConegut ≤ nivellPartida`), the season
  gets `ALLARGA_CAPITOLS` = 3 more chapters, **once** (`temporada.allargada`), and only while it is younger than
  `ALLARGA_DIES` = 28 days: the final test comes when there is something to show, or after about a month. The
  chapter's end screen says so under its count (`avui.capitol.allargada`, templates `allargadaSerie`/`allargadaSimple`:
  «Hem afegit 3 episodis a aquesta temporada: seguim amb aquest pas, que ja ho tenim.»). ≥ 14 days without
  a chapter: Maryam asks whether to go on or start another (A6); a new school year closes it (`curs-nou`).
- **A chapter** = a day's session with ≥ 15 active minutes (`temps.js` with the pause scale) and ≥ 1 activity
  finished (A4: David asked for 15), **or today's plan done** (David's decision:
  `temporada.planFet`: ≥ 1 set of questions finished with its `minim` questions, not answered at random — `aLAtzar`:
  median < 10 s a question and ≤ 2 of 5 well done — and the plan not left by the student: `model.avui.plantat`, set by
  «Ara no», by leaving at `obert`/`pocs`/`rapida`, or by a set back with too few questions, or at random, twice; never
  at the spaced review, which comes after the plan: there «Ara no» only skips it, B1). A spaced review is not the
  plan (`planFet` skips `repas` resources). With 15 minutes chosen the
  plan is one set, so the minutes alone asked ≈ 3 minutes a question. One per day; another session the same day is **«the director's cut»** of that
  chapter: its minutes add to the chapter's effort, it is not a new chapter (A5, David's words).
- **Vocabulary** (`model.vocab`, David's general comment): the student chooses between the series words («Temporada 1
  · Equacions · Capítol 4 de 9») and plain ones (objectiu, tema, sessió), in the menu's «Aparença» group; series
  words by default, Maryam never asks. The «Esports» avatar's «TEMPORADA 2026-27»
  becomes «CURS 2026-27» (A1).
- **Topics as data** (D1; David's decision, with 15–20 topics to come). A topic is its entry in
  `content/temes.json` (the file's `note` is the schema), its resources in `content/resources.json` and, if needed,
  skills in `content/skills.json`; no dialog names a topic, and adding one touches no code. The topics now:
  «Equacions», «Percentatges», «Sistemes d'equacions», «Sumar i restar fraccions», «Multiplicar i dividir fraccions»
  (decision records: `docs/temes/`). What makes it data:
  - **its words** (`paraules`): every placeholder of the dialogs about the topic, `{tema}`, `{elTema}`, `{aElTema}`,
    `{deTema}`, `{unesQuantes}`, `{unesComPrimerDia}`, `{alguna}`, `{provaTotes}` (a test-box label), `{provaIntro}`
    (the first words of its level test) and the priority question's three (`conversation.PARAULES_TEMA`,
    `paraulesTema`; `torn(D, R, model, temes)` fills them from the season's topic; tomorrow's plan is stored already
    filled). `tests/dialogs.js` refuses a dialog that names a topic or an unknown placeholder;
  - **its choice**: «Quin tema vols millorar?» (`primer-dia` `triaTema`) is a turn with `temes: { to }`, whose answers
    are the topics, in the file's order (`conversation.opcions`: the topic's `titol` and `exemple`, on to `to`,
    starting its season); the screen draws them as a cloud of post-its (§12);
  - **its level test**: chapter 0 is the plan step `"prova"` (`primer-dia` `provaNivell`), which opens the season's
    topic's `prova` (as the final test, pas `"final"`), read with the topic's `provaEscala` { passos, perPas }; the
    sibling's test asks `perPas` questions of each level tested, each returning its `nivell`;
  - **its rules**: optional fields read by the engine for every topic (`acompanya`, `consolida`, `pregunta`,
    `prerequisit`, `requereix`, `repeteixDarrer`, `centesimes`, `calc`). A new rule is a new field, first in
    `tests/temes.js`, then in the note.
  `tests/temes.js` checks every topic's data (every field known; resources of the right kind; each level ≥ 1 with skills
  of its own, since two levels sharing a skill would be mastered together; `repas` on every level but the last;
  `provaEscala` = the sibling's totaloperations; `requereix` without circles), and `tests/temes-temporada.mjs` lives a
  whole season of each topic from its data. `tests/coherencia.mjs` checks that the data fit together (review «Coherència», T2): no level depends in the skill graph on a later level, no «Mira com es resol» shared by two levels (but the pairs listed until operacions splits them), the review worksheet only reviews levels up to its `desDe`, a calc worksheet belongs to its level, and the engine's next step is the level right after the set just done. 4t uses the 3r ladders until step-quiz.net has 2nd-degree equations.
- **Measuring progress** (B1–B5): the level test is a ladder (the topic's `perPas` questions a level, from low up,
  stops at the first level not passed) run inside the sibling site in one trip, with fresh but equivalent items (the seed). The starting
  level is never below what Maryam already knew (`nivellConegut`: the defence against a test done badly on purpose,
  B5). Progress «proportional to effort» = the **normalized gain** (final − initial) / (max − initial) next to the
  effort (chapters, active minutes, questions); what counts as proportional will be calibrated from the first year's
  data, not invented (B3). **Levels and gain are for the teacher only** (absolute figures in the analyser); the
  student sees only relative signs of improvement, never a level number or a failure (B1, B4): at the end of a
  season, **the new things they can do**, by the levels' plain names («Ara ja resols equacions amb parèntesis»). The
  measure is
  formative: it does not grade (B5); if it ever does, the final test is taken in class.
- **Data** (C1–C3): no server and no personal data. The backup is the teacher's: each chapter's code goes to the
  teacher, and the analyser offers «Copia el darrer codi» to give it back (C2). Closed seasons are kept in short in the
  code and in the browser (C3; their detail is in the teacher's detailed CSV). No «No sóc jo» for shared computers
  (C4: no). No migration of students' data needed (C5: nobody has used it yet). No exam dates, no season history
  screen and no season achievements (E1, E2: no).

**The first day** (David's principle: «that Maryam gets to work ASAP with the student, so that
she doesn't lose his/her attention and motivation»). `primer-dia.json` is chapter 0 only: «Hola!», who teaches the
student (`docent`; the course is not asked), the topic (`triaTema`; with one topic open it is taken
by itself, `saltaSiUna`), then the topic's level test (`provaNivell`, the plan step `"prova"`, with no label and no
number of questions; `sensAraNo`: no «Ara no», since without the test the tutoring makes no sense, and a student who
leaves comes back to it, `startSeason`). The test is opened with `maxintents=2` (well done = 1st or 2nd attempt). Its
result goes on at once, the same session, to chapter 1's plan (`seguim`, one answer and `saltaSiUna`, hands over with
`dialeg: "capitol"` to its `temps`: «Quanta estona…»), with `avui.usats = 0` and `avui.desDe`, so the level test spends
neither the chapter's minutes nor its sets (`tandesAvui` counts from `desDe`). The season has 6 sessions (S1); its
length is changed in the menu (§12), never asked. The end screen of a season's first day says what the series is
(`serieSerie`, `serieSimple`); the first day is chapter 1 when its session counts. A new school year (`cursNou`) asks
who teaches the student again; a season just finished goes straight to the topic's choice (`startNoSeason`). The old
first day (with the diagnosis) is kept as `tests/fixtures/primer-dia-v51.json` for the engine's whole-path walk
(`tests/engine.js`); `tests/primer-dia.mjs` walks the current one.

**What goes with the topic (D2).** A topic may give `acompanya`: a skill practised beside its ladder
(Equacions: the algebraic language, `alg.traduir`, `op.llenguatge-algebraic`, its review `…repas`). At the start of
chapter 2, and then every `PRIORITAT_CADA` = 4 chapters while it is not mastered, the chapter asks «Aquests dies, què
vols treballar més: resoldre equacions o llenguatge algebraic?» (node `prioritat`, `cal: "prioritat"`,
`temporada.prioritat = { r: "tema" | "acompanya", day }`). The chosen one starts each chapter (pla steps
`acompanyaAbans` before `veure`; `acompanyaDespres` before the spaced review); the other gets one set if the minutes
allow: when it is not the priority, the ladder's further sets (the next step, the review sheet, a second set of the
level) leave the day's last set to it (`reserva` in passos.js). It is mastered like a level and has its spaced
reviews (`repasPendent`). Not before chapter 2: on chapter 1 it is the ladder first and the algebraic language after.

**A level that waits for the student's yes (D3).** A level may give `pregunta` (Equacions, level 6: «Ja
resols equacions amb denominadors. Vols que fem problemes amb equacions?»). Until the student says «Sí» the level is
paused (`enPausa`: the plan stays one level below, and `seguent` never offers it); the question comes (node
`problemes`, `cal: "pregunta"`) the first day the level is due, and after «Encara no» again `PREGUNTA_PAUSA` = 3
chapters later (`temporada.preguntats[n] = { r: "si" | "no", day }`).

**A topic's own rules** (David's decisions; the first ones for Percentatges,
`docs/percentatges/GUIA-percentatges-plan.md`). Fields of a topic in `content/temes.json`, read for every topic; all
optional but `provaEscala`.
- `provaEscala: { passos, perPas }`: its level test tests only those levels, `perPas` questions each
  (`nivellDeProva(preguntes, provaEscala)`, called by `conversation.ajuntaPreguntes` with the season's topic). A level
  left untested counts as passed once the next tested one passes; the first tested level without its perPas questions
  well done stops it (version 101: one question not well done has a spare of its level; the second ends the test).
  Equacions `[1–5]`, 3 each; Percentatges `[1, 3, 4, 6]` with `perPas` `[2, 2, 1, 1]` (a list: one count per step; David's decision of 2026-12-16, a single lucky or unlucky problem placed the student; the steps of the 7-step ladder of the review «Coherència», version 95: 1 calcular, 2 quin % és, 3 augments, 4 rebaixes, 5 preu d'abans, 6 encadenats, 7 problemes) (operacions' «Aquest no el sé» ends the
  test, so what came back is what was answered); Sistemes `[1, 2]`, 2 each; the fraction sums `[1, 2, 3]` and products
  `[1]`, 3 each. `nivellDeProva` without a scale tests every level from 1, `PER_NIVELL_PROVA` = 3 each (the contract
  vectors' rule, §7.5).
- `repeteixDarrer: true`: chapter 1 works on the level the test placed (`nivellPartida`) rather than the one above it
  (`temporada.repetit`): its set, then «el pas següent», with no «Mira com es resol» of the repeated level; only on
  chapter 1 and while that level's set was not done on an earlier day of the season. **Every topic has it since
  version 98** (review «L'Aran i la coherència tutorial» A1, https://claude.ai/artifact/GDe98Sai8YCseGrmdGCjAF: a
  season starts with a success); it was Percentatges' alone. No effect when the test passed no level (p = 0): such a
  student's first success is meant to come from the guided set (B1, a later block).
  Since version 134 (David's decision) the repetition is skipped when at least two test questions of that level were all
  well done at the first attempt and the level above exists and is not waiting for a yes; with such a test and nothing
  above, the repeated level takes one set (`js/engine/passos.js` `segurALaProva`, `prouDUnaTanda`).
- `centesimes: { codi, minim, recurs }`: a set of the level (pla steps `practica`, `seguent`, `baixa`, `comprova`)
  whose return carries `codi` (`PCT_CENTESIMES`: operacions' `SENSE_100`, `DECIMAL_5`, `PER_100`, `COMA`) at least
  `minim` times starts the detour at once (`temporada.centesimes`, from `conversation.retorn`) to the level's own
`prerequisit` when it works on the same skill (Percentatges: `op.pct.decimal.calcul` for steps 1–2,
`op.pct.decimal.variacio` for 3, 4, 6; version 96, M4), else to `recurs`: the same
  `temporada.desviacio` as `comprova`'s, so the next chapters start at `desvia` until its skill (`pct.centesimes`) is
  mastered or `DIES_DESVIACIO` days have passed. Once a season (`temporada.centesimes` = the day), never during
  another detour.
- A level's `calc`: a calc worksheet (resource with `role: "calc"`, `returns: false`). Pla step `calc` (node `calc` of
  capitol.json, between `acompanyaDespres` and the spaced review): the lowest level with `calc` below the level of the
  day whose skills are mastered, not done this season, at most one a session. calc returns nothing: the student
  answers «Sí, ja l'he fet» (`answer: "fet"`) or «Encara no» (`"no"`); after `CALC_VEGADES` = 2 «Encara no» it is not
  offered again. It is no set (`planFet` ignores it) and needs no `tanda`, only the minutes (`noHiCap`).

**Choosing and changing topic** (David's decisions).
- «Quin tema vols millorar?» (`primer-dia.json` `triaTema`, named by the dialog's `startTema`) has one answer per
  topic of `content/temes.json` (`temes: { to }`, `conversation.opcions`). `conversation.visibles` shows a topic's
  answer only while `temaOfert(model, id, temes)`: the topic is open to the student (`obert`: its `cursos` include
  `profile.curs` when the course is known; what it `requereix` of another topic is reached, `temporada.nivellAssolit`),
  it is not mastered (`totDominat`), and, with no season under way, it is not the topic of the last season if that one
  closed as `canvi-tema`. If that leaves no topic, every topic open to the student is shown (and if still none, all).
  `torn` and `tria` use the same filter (an answer's index is its index among those shown), and `saltaSiUna` counts
  the answers shown: with one topic left it is taken by itself.
- Every topic's level test is the same turn, `provaNivell` (the plan step `"prova"`), with the topic's own resource
  (`prova`) and words (`paraules.provaIntro`): so `startSeason` (chapter 0 left halfway) and «Prefereixo tornar a
  començar» (`reinici` → `provaNivell` of the first day) open the right test. `conversation.inicia` reaches its first
  turn through `ves`, as any other turn.
- A new season after a finished topic clears `model.acabat` (its maintenance visits stop; its levels stay mastered).
- **«Canviar de tema»** (the menu, group «Dades»): shown only while `conversation.altreTema(model, temes)` (there is a
  topic, the season's or the finished one, and another topic is `temaOfert`). It asks first, on a screen of its own
  (view `canviTema`: «Segur que vols canviar de tema? El que has fet {deTema} queda desat, i ara en triaràs un altre.»,
  «Sí, canvia de tema» / «No»). «Sí» runs `conversation.canviaTema(model, ctx)`: the season goes to `historial` as
  `canvi-tema` (the analyser says «tancada per canvi de tema»), or `acabat` is cleared; an open activity is forgotten;
  then the talk goes at once to `startTema` of the first day: in the session under way (`avui.usats` = 0, `avui.desDe`,
  as the `dialeg` hand-over does) or, if today's session is over, in a new one the same day (`inicia`). «← Enrere»
  undoes it (the step is a `pas`).
- **The maintenance visits offer the other topic** (B1): `manteniment.json` starts at `nouTema` («Ja domines tot el
  que tinc {deTema}. Vols començar un tema nou?», «Sí, un tema nou» → `triaTema` of the first day by `dialeg`; «Avui
  no: fem un repàs» → `mRepas`), a `choose` with the rule `altreTema` (exit `sino` → `hola`): every visit while another topic
  can be chosen (`inicia` reaches the first node through `ves`, so its rule leaves it in place).

In the dialogs: `startSeason` / `startChapter` (where a returning student starts: chapter 0 left halfway, or a season
under way: nothing is asked again; `conversation.inicia`); a node's or an option's `simple` (its text in the plain
vocabulary); `"{capitols}"` (`recomana`); and `effects.temporada`: `{ comenca: topic }` (a season under way is closed
as `no-acabada` first), `{ zero: level }`, `{ durada: 6 | 9 | 12 }` (ctx.temes carries content/temes.json).
**Chapter 0 is measured**: the plan step `prova` opens the season's topic's level test (its `prova`; Equacions:
`op.equacions.prova`, `equacions.html?prova=nivell&totaloperations=16&maxintents=2&totalsessions=1`, 5 levels × 3
equations and one spare; operacions' `config.js` allows 16 only with `?prova=nivell`. **The second chance** (David,
2026-12-19, version 101, every topic): the first equation not well done does not stop the test, the next one is a
spare of the same level (operacions `js/prova-reserva.js`: the next question is of the position «questions well done
so far»), and the test stops at the second one not well done; a level passes with three well done, the spare among
them (`nivellDeProva`, `RESERVA_PROVA` = 1; every topic's test opens with `totaloperations` = its levels' questions
+ 1, `tests/temes.js`; contract vectors, §7.5). Why 3: «Fair placement» below). Each returned question carries `nivell`
(§7.2), and `nivellDeProva` (temporada.js) gives the level reached. Its results use a condition of their own,
`{ nivell: { min } }`, and the effect `{ temporada: { zero: "prova" } }` takes the test's level. A result's
`{ font: "alumne" }` matches a return the student only reported. The test offers no «Ara no» (`sensAraNo`); a student
who leaves finds chapter 0 again (`startSeason`). Its minutes count in today's time.

**Chapters.** When a session ends (`conversation.ves` reaches an end
node) with a season under way, its active minutes are worked out (`minutsSessio`: Maryam's page with
`pausaConversa`, every activity with its `pausa`; ctx carries `R` and `pausaConversa`) and kept in the session record
(`minutsActius`), and `tancaSessio` decides what it was, left in `model.avui.capitol` = `{ estat, n, de }`:
`"nou"` (a new chapter: ≥ 15 active minutes and ≥ 1 activity, counting every session of that day together, so 10 + 10
minutes make a chapter; or this session's plan done, `planFet`), `"tall"` (the day already has its chapter: the director's cut, its minutes add to it) or
`"no"` (not a chapter yet); nothing on the day of chapter 0 (that day is chapter 0, never one of the 6/9/12, A7) nor
once all the chapters are done (the end of the season, below). The end screen says it first
(templates `fetNou…`, `fetTall…`, `fetNo…`, in either vocabulary) and, for a new chapter only, plays the avatar's
little animation once (`js/ui/festa.js`: notes, popcorn, sparkles and a comet, a swinging medal, «SUGOI!», coins;
under 3 s, no sound, `pointer-events: none`, just below Maryam's words; never with reduced motion; not again after a
reload: `sessionStorage` «guia:festa»). No summary line is drawn above Maryam's words (David: «elimina totes les
línies de resum»; `capitolDe` is still used by the end texts). `conversation.inicia`: a season begun in an earlier school year is
closed (`curs-nou`) and the talk starts at `D.startNewYear` (node `cursNou`, then the profile); a season under way
with ≥ 14 days without a chapter starts at `D.startStopped` (node `aturada`): «Continuem» (`{ temporada: { repren:
true } }`: the 14 days count from that day, `temporada.represa`) or «Prefereixo tornar a començar» (`triaTema`: the
season is closed `no-acabada` and the next one starts, with its number: `{temporada}` in the node `temporada`).
**The chapter's plan** (David's decisions P1–P11 of the review «Mates-PRO · Pla del capítol»; P9 no). A season under way of this school year talks with
`content/dialogs/capitol.json` (`conversation.triaDialeg`; the first day, chapter 0 and a new school year keep
`primer-dia`): «Continuem…» → the minutes → the plan. The level of the day is `nivellActual` = the first one above the
starting level and every mastered level (P1; mastered = 80 % on two days, §5.1): `nivellConegut(model, escala,
nivellInicial)`, which takes the levels up to the start as known (they are never practised). **The level of the day
is fixed for the session** by its first set or worked example of the ladder (`avui.nivellDia`, set by
`conversation.ves`): a set that masters it moves neither «el pas següent» nor «una altra tanda del teu pas» one level
further (review «Coherència», S1, version 95; before, the next step skipped a level in 20–38 % of the simulated cases).
The first time a level is the level of the day it starts with «Mira com es resol» (step-quiz.net `resolucio.html`, P3)
unless that worked example was already seen this season, **even if «el pas següent» tried the level before** (R1,
version 95: the rule was «no evidence yet», and 79 % of the new steps of simulated Percentatges seasons were practised
without ever seeing theirs); then a set of the level; well done (80 %) → a set of the next level; badly → «Mira com es
resol» again and a second set; badly again → the next session (P4). A further set depends on the minutes left
(`temporada.quedenTandes`). **No «el pas següent» after two weak sessions** (A3, version 98): while the student's
last `SESSIONS_FLUIXES` = 2 sessions of the season had no set well done (`temporada.encallat` with that count;
`SESSIONS_ENCALLAT` = 4 stays the teacher's alarm), `seguent` gives nothing: the day of the first «Molt bé!» ends on
it, not on a set of a step not worked yet. **A quiet day** (S2, `temporada.diaTranquil`): when the student's latest «Com t'ha anat?»
was «Ho he trobat massa difícil», at most `DIES_TRANQUIL` = 14 days ago, the session keeps to the level of the day and
the review at the end: no `seguent`, `consolida`, `calc` nor `escalfa`. A level's `resolucio` is one worked example or
a list of them (`temporada.pissarres`; Potències' step 1, the three properties): the first one not seen yet, one a
day; after a set that went badly (`reveure`) the first not seen, else the first (version 96, R2). No two levels share
one (`tests/coherencia.mjs`). Equacions' levels → activities (P6): 1
`equacions.html?nivell=1&formes=un-pas`, 2 `&formes=dos-passos` (guia mode only), 3 `nivell=2`, 4 `nivell=3`, 5
`nivell=4`, 6 repàs full 5 problemes; step-quiz.net's own mix of earlier levels is kept (P7, «barreja»). From level 5, in sessions of 30 minutes
or more, once a season: the repàs full 5 worksheet (P8); below 80 % it is evidence `learn` on its skills, never
`gap` (it mixes levels the student mostly mastered, and one weak sheet took the known level from 5
to 1). Every level mastered → «Ja domines tots els passos…» (P11;
then the final test, «The end of the season» below). The aturada turn lives in `capitol.json`; «Prefereixo tornar a començar» closes the season
and the next session starts the new one at chapter 0 (`primer-dia`, `startSeason`). No error-specific advice in the
chapters (P9: no).

**The rest of the pedagogy track** (`docs/arxiu/PEDAGOGY-TRACK.md` steps 2–5, with David's decisions of the review
«Mates-PRO · Agents A i B»). The order of the steps at the start of a chapter is `final` → `desvia` → `baixa` → `comprova` → `embranzida` (v98) → `veure`, and every
end of the day's plan (`practica`'s `buitTandes`, `practica2`, `deixem`, `desvia2`, and `defaults.noTime`) goes to the
spaced review `repas`, then the exit `exit` (version 98), before the close `tancament`.

*Down to the prerequisites* (step 2). The sets of the equations at step-quiz.net only tag `EQ_TRANSPOSICIO_SIGNE` and
`EQ_SIGNE_COEFICIENT` (`content/errors.json`), never an integer error, so no error code can say that the trouble is
below the level: the signal is **the level stalling**, `temporada.fluixes` ≥ `TANDES_FLUIXES` = 3 (its last sets all
below 80 %: `gap` at the end of its skills' evidence; a level with no skills has 0). A level may name a `prerequisit` in `content/temes.json` (levels
1–3 `op.enters`, 4 `op.expressions.distributiva`, 6 `op.llenguatge-algebraic`; level 5 none yet: fractions and the
l.c.m. have no verified activity), and the topic its words for the student (`prerequisits`, `{prerequisit}`).
`comprova` offers one set of it, once a level a season (`temporada.comprovats`), unless its last set went well already:
≥ 80 % → `comprovaBe` and the level as before; below → `comprovaMal` («Això també costa una mica. Uns quants dies
practicarem {prerequisit}, i després tornarem a les equacions.», B4), `{ temporada: { comprova: "desvia" } }` starts a
detour (`temporada.desviacio` = `{ nivell, recurs, skills, nom, des }`) and `desvia2` gives a second set if today's
minutes allow. While `temporada.desviacio(model)` is under way, each chapter starts at `desvia` («Uns quants dies
practicarem {prerequisit}, i després tornarem a les equacions.»; a set ≥ 80 % → `desviaBe` «Aquesta tanda t'ha sortit
bé.», B4: no praise beyond the evidence); it ends when the prerequisite is mastered or after `DIES_DESVIACIO` = 3 days
of practice after the day it started (days, not chapters), and the stalled level comes back.

*Fair placement* (step 3, with B3). With 2 equations a level all well done, 6,000 simulated students were placed right
53 %, below 17 %, above 30 %; the errors do not cost the same, since a student placed too low climbs back by sets
while Maryam never went below the start by herself. 3 a level all well done, stopping at the first one not well done,
gives 60 % / 23 % / 18 %: operacions' test now (`totaloperations=15`). *Going down:* pas `baixa`: when the level of the
day stalls and the level just below is ≤ the start (`temporada.nivellPartida`) and was never shown by a set, Maryam
first gives a set of that level, once a level a season (`temporada.baixats`): ≥ 80 % → `baixaBe`, the placement holds
and the prerequisite check follows; below → `baixaMal`, `{ temporada: { baixa: true } }` (`temporada.baixat`) and its
«Mira com es resol». **B3:** the corrected start is kept apart, `temporada.corregit`; `nivellInicial` stays the test's
figure. `nivellPartida(t)` = `corregit` if set, else `nivellInicial`: it is what `nivellActual`, the final level's
floor, `novetats` and the spaced review use. The teacher sees both («prova 3, corregit 2» in the analyser; the summary
CSV's «Nivell corregit») and **the gain is measured from the corrected start** (David, 2026-12-17; it was from the
test until v75, which gave −300 % to a student placed too high: test 6, corrected 0, final 3 of 7). The history keeps `corregit` too. It may go down again,
one level each time.

*One step back for momentum* (A4, version 98, pas `embranzida`, after `comprova`: `comprova.buit` → `embranzida` →
`triaDia`). A level with `TANDES_EMBRANZIDA` = 4 weak sets in a row (two days of «Ho deixem per avui»; after a detour
from it, only the sets since the detour began: `fluixes(model, nivell, desDe)`) starts the chapter with a short set
of the level below: its `repas` (3 questions), else its practice; once a level a season (the done entry carries
`embranzida: n`), never during a detour nor when «baixa» went to that level this season. Node `embranzida` («Fem un
pas enrere per poder avançar més.»): ≥ 2 of 3 → `embranzidaBe` («Això ja et surt bé. Tornem al pas actual.»), else `embranzidaMal` («Aquest pas ha quedat oblidat: avui el practicarem.»).
Its evidence is a review's (`conversation.PASSOS_CONFIRMA`: 3 of 3 ok, 2 of 3 hold, less gap), so a weak one takes
the level below's mastery away and it is the level of the day at once (with its «Mira com es resol» if not seen this
season); a level ≤ the start done badly corrects the start as «baixa» does.

*The spaced review at the end of the chapter* (step 4 with B1, B2, C3, C4, I5; §5.2 has the rule). Pas `repas`
(`planifica`: `repasPendent`, at most one a session) stands after the day's plan, so the session ends with something
the student already knows (I5: «Acabem amb un repàs ràpid d'una cosa que ja domines, perquè no se t'oblidi.»), and
**whenever one is due**: neither the day's sets nor the minutes chosen stop it (David: «sempre que toqui»;
`conversation.noHiCap` skips it, and `defaults.noTime` goes to `repas`). Not after «Ara no», «Ho deixem aquí» or the
final test (those go straight to `tancament`). «Ara no» at the review only skips it: no `plantat`, the chapter still
counts, and the review stays due (B1). Outcomes:
`repasBe` (3 of 3: «Encara te'n recordes. Molt bé!»), `repasMig` (2 of 3: «Gairebé tot bé. D'aquí a uns dies ho
repassarem una altra vegada.»), `repasMal` (≤ 1: «Això s'ha refredat una mica. La propera sessió hi tornarem.»): the
level is no longer mastered and is the level of the day from the next session.

*Ending on a success* (A3 + E2, version 98). After the review (`repas`'s `buit`, and `repasMal`), pas `exit`
(`PASSOS.exit`): when the day's last set with questions (not at random, not the level test) is below 80 % and no exit
was done today, 3 questions of a step the student masters: the `repas` of the highest mastered level below the day's
(one not done today if there is one), marked `exit` in `avui.done`. Node `exit` («Abans d'acabar, les últimes activitats.»; ≥ 2 of 3 → `exitBe` «Això ja ho tens. Fins a la propera!», else `exitMal` «Avui ha estat un dia on no t'han sortit bé les coses, però a la propera sessió hi tornarem amb calma. Ànims!») → `tancament`. Like the review, the time chosen does
not stop it (`PASSOS_DE_MES`). The exit set has no skills: it measures nothing, so a weak one takes nothing away.
Nothing below the day's level is mastered (level 1, or a test that passed nothing): no exit. Measured with
`tools/aran` (40 seeds each, v97 → v98; invented numbers, structural only): Aran-4's sessions ending on a weak set
71 % → 44 %, sessions with no set well done 52 % → 24 %, longest run of them 5.9 → 2.7 (worst 16 → 5); Aran-3 13 % →
6 %.

*Feedback against the student's own last time* (A2, version 100). `temporada.millora` compares the newest set with
questions of the session with the one before it of the same activity (earlier that day, else in an earlier session):
when it did better, `conversation.retorn` leaves `convo.millora = { node, abans, ara, total }` on the turn the set led
to, and that turn's `{millora}` becomes its own `millora` sentence («Has millorat! Fixa't: la vegada anterior en vas fer {abans}
de {total} bé, i ara {ara}.»; `reveure`, `malament`, `deixem`), on that turn only. «Hola de nou!» says the last
session's improvement too (`vistes`, template `millorat`). Sets at random, only reported, unfinished, the level test
and the exit set do not count; two sets of different lengths are not compared.

*Sets answered at random* (step 5). In a chapter's set (pla node, not the final test) `conversation.ajuntaPreguntes`
checks `aLAtzar`: such a set is marked `atzar` in `avui.done`, records no evidence, is not one of the day's sets
(`tandesAvui`) nor the plan, and goes to `defaults.rapida` (node `rapida`: «Aquesta tanda ha anat molt de pressa, i
així no sé com et surt. La tornes a fer amb calma?» → «Sí, amb calma» `@activitat` / «Ara no»); a second one at the
same node is «Ara no» (`comAraNo`). So random sets no longer feed a stall, a detour, going down or a review. The
teacher's detailed CSV has «Tandes a l'atzar» (the short code keeps the count, `atzar`).

**Voice, the close, challenges and the day's choice** (David's decisions; ideas C7, C8, I1, I2 of the review «Agents
A i B»).
- *Voice* (C7): Maryam always speaks as «jo» (no «creiem», «ja ho veiem», «t'explicarem»: what a sibling page
  explains, she says the page explains); she says once, in the first greeting, that she is a program («Hola! Sóc un
  programa informàtic i m'han posat com a nom Maryam.», David's words). The first day asks who teaches the student
  first («Una pregunta, per començar: tens un professor o una professora de Matemàtiques?», `docent` →
  `profile.docent`);
  a season's student who began before is asked once at the next chapter (`D.startDocent` = `docentAra`, then «hola»).
  `{docent}` in a text, and `conversation.docent(model)`: «el teu professor», «la teva professora», or both while
  unknown (the load-failure notice says both: it shows when no script ran).
- *The close against the day* (I1): `fetAvui(model, escala)` = today's questions (not a set at random, not the level
  test). «Ho he trobat massa difícil» with ≥ 80 % of at least 5 → `dades` («Avui n'has fet bé {bones} de {total}: et
  surt millor del que et sembla.», option `siBe`) before the end. The teacher sees «Falsa seguretat» (two sessions in a
  row «M'ha anat bé» with < 60 %; sessions without questions neither break nor lengthen a run) and «Es valora per
  sota» (§4.1 analyser, `informe.calibratge`).
- *Challenges* (I2 with R1–R3): «Necessito uns altres reptes» when every skill of the level of the day had a set ≥ 80 %
  today (its last evidence) → `temporada.repte`: `skill.repte` = the day and the level counts as mastered from that
  one day (`mastery.estat`); the next session goes on to the next level (one level each time, never straight to the
  problems); its spaced review at +2 days is the second day (3 or 2 of 3 confirm it, ≤ 1 opens it again). Only then
  does the end text add `challengeUp` («, amb un pas més difícil»; before, it was added whatever the score).
- *The day's choice* (C8 with T1, T2): node `triaDia` (rule `tria`, exit `sino` → `veure`, after `comprova`), «Avui tries
  tu: comencem amb un repàs o amb un pas nou?» only when it is real (`temporada.triaToca`: the level of the day has no
  evidence yet and some mastered level above the start can be reviewed), at most once every `TRIA_CADA` = 3 chapters,
  `TRIA_IGUAL` = 6 after «M'és igual», once a day (`temporada.tria` = `{ day, r }`). «Un repàs» → pas `repasAra`: a
  review now, the closest to due even if not due (`repasPendent(…, true)`), first attempt only, three outcomes as the
  end review (nodes `repasAraBe`/`Mig`/`Mal`, «…Avui hi tornarem.»), «Ara no» only skips it (`araNo: "veure"`), then
  the new step; «Un pas nou» → the new step and no review at the end today; «M'és igual» → Maryam's own plan.

**The end of the season.** In the season's last chapter (or as soon as every level is
mastered, P11) the plan starts with the final test (`pla` step `final`: the topic's `prova` in temes.json, the same
level test as chapter 0, B2); its result `{ temporada: { final: "prova" } }` sets `nivellFinal` = the level reached,
never below the levels Maryam knows mastered — from level 1, or above the starting level; the start itself is no floor
(a test the student only reported measures nothing: `null`, no gain); the test's plan carries no skills, so its score
is no evidence on the levels,
`provaFinal` (the day) and `novetats`: the levels gained above the starting one, by their plain names (`nom` of each
level in temes.json). The turn `acabada` says «Ara ja resols {novetats}» (with nothing new, its `senseNovetats`: only
effort, never a failure, B4; no level number ever, B1). When that session ends, its chapter is counted and the season
goes to the history as `acabada` (with `novetats`; the teacher's figures: levels, gain, chapters, minutes). The next
session asks the topic (`primer-dia` `startNoSeason` → `triaTema`), and season n + 1 starts with
its chapter 0.

**The analyser** (`js/analisi/informe.js`, `pagina.js`; the teacher's, never the student's). For each student: the seasons
(`temporades`: the closed ones from `historial`, the one under way with its level now = max(starting level, levels
mastered)), in absolute figures for the teacher only (B1): chapters done of the chosen ones, director's cuts, the
level at the start → now (or at the end) / the top of the ladder, the normalized gain in % (B3), active minutes and
questions of its days; a start corrected by «baixa» shows as «prova 3, corregit 2 → 4 / 6» and the
gain stays measured from the test (B3). The class table shows the last season (Temporada «T1 · 6/9», Nivell «2 → 3 / 6», Guany); the
summary CSV adds its columns (with «Nivell corregit», «Falsa seguretat» and «Es valora per sota»; «Curs» only when a
code says it); «Descarrega el detall per sessió (CSV)» gives one line per session (day, season, chapter
and what the session was, minutes chosen and worked, activities, questions, well done %, feeling, sets answered at random): the spreadsheet
that keeps the whole detail (C3). Several codes of the same student: the most recent work counts, and each report
offers «Copia el darrer codi» to give it back to a student who lost it (C2).
**A student is recognised by their history, not their label** (`agrupaAlumnes`, `model.mateixAlumne`: two codes share
a session start time `inici` only if one grew out of the other), so two «Marc» stay two reports («Marc (2)», with a
notice) and one student under two labels is one; codes with no start times fall back to the label, with a notice.
**Finding codes** (`trobaCodis` + `resolCodis`): after each «TM2.» the lines made of code characters are only
*candidates* (an e-mail wraps a code, but a one-word name on its own line looks the same); zlib's own check decides:
a code reads with exactly the right pieces and fails with one piece more or less, so the longest readable join wins,
and a piece left over just before the next code is that code's name. Mail quotes («> ») are dropped.
**Levels and the class's errors** (I3, I4): each report shows the levels of the season under way and where each
comes from (`informe.nivells`: «suposat per la prova», «dominat amb tandes», «confirmat en un repàs», «via ràpida
(repte)», «encara no»), with «fa N dies» when more than `DIES_SENSE_EVIDENCIA` = 30 days passed without evidence; and
the class page's error table counts, for each code (by its name in `errors.json`), the students who had it in the 14
days before the newest session of all the codes pasted, with their names (`informe.errorsDeClasse`).
**«Per a dilluns»** (D1, D3, F1), above the class table: at most
`PER_A_DILLUNS` = 6 students, most urgent first, one reason each with one thing to do (`informe.perADilluns`):
stuck on a level (`encallatNivell`: `ENCALLAT_EQUACIONS` = 10 equations of the same level since the last
`ENCALLAT_SEGUIDES` = 3 of that level well done in a row, with the step that failed most in them), stuck for sessions
(`encallat`), two days in a row of «Ho deixem per avui» at the same step (`deixemDosDies`, E1, version 100: the
step, the questions well done, the slip that failed most and the newest failed answer), no code for `SENSE_CODI` = 7 days before the newest code pasted, the topic finished, going fast (85 % or
more well done over 20 equations or more of the last two weeks and a level gained). **«On s'equivoca»** in each
report (`informe.onSEquivoca`, the `DIES_ON` = 14 days up to the student's last session): the equations' wrong steps
by type and the known slips of every step, each under its step (`errades`, `PAS_DE_ERRADA`, named by
`NOMS_ERRADA`), the equations of each level and how many well done,
repas's hints, options and worked solutions; absent when the codes carry none of it. «Temps de feina» adds the
minutes a week (first day to today). The class table's «Avís» says «encallat al nivell N». These read only what the
student did; the student never sees them.

**The «Ara no»** of the last `DIES_ON` days (`informe.rebutjades`, from each session's
`rebutjades`, the resources the student declined, `conversation.rebutja`): a column of the class table and of the
summary CSV, a line in «Per activitat» by activity, and «Per a dilluns» from `NO_PER_A_DILLUNS` = 3 (after «encallat»).

**«Per comentar a classe»** (A3, D2), after «Errors de la classe»
(`informe.perComentar`): the class's `PER_COMENTAR` = 5 most repeated slips in the equations' samples (§7.2
`mostres`) of the last `DIES_ON` = 14 days before the newest code, by slip (`NOMS_ERRADA`, else «s'equivoca en» + the
step's `NOMS_PAS`), with the students who made it (counted once), the times, and one real example (equation, value
written, expected value) — never a name, so that it can be projected in class.

Pure engine: `js/engine/temporada.js` (tests: `tests/temporada.mjs`, `tests/capitols.mjs`, `tests/temes-temporada.mjs`),
split into modules of `js/engine/`, by layer, from the leaf up: `base.js` (levels, season start, what has been done),
`tanca.js` (chapters, closing a session, the stop and the end of the season), `desviacions.js` (the stalled level, the
detours to a prerequisite, the student stuck), `repas.js` (the spaced review and its questions), `reptes.js` (the
warm-up, the challenge, the day's choices, the level's question) and `passos.js` (the plan of a chapter: `PASSOS`,
`planifica`, the day's minutes). `temporada.js` is the barrel: it re-exports every public name, so importers do not change.

## 5. Decisions the engine makes

### 5.1 Mastery and calibration [S3]

- Also mastered on one «ok» day when that day's «Necessito uns altres reptes» found it ≥ 80 %
  (`skill.repte`, §4.1); the spaced review two days later is its second day.
- `mastered` = ≥ 80 % on two different days **since the last gap** (an "ok" evidence on each; David's decision:
  «ok, gap, gap, gap, ok» is learning, not mastered). The «domino» branch (one ok day and reliable
  self-reports) uses the same window. "Without having opened the worked solution"
  needs the return protocol's `sol` field (§7): not checked yet. `st` is worked out when evidence arrives.
- Calibration (implemented in `model.aplica`): when evidence arrives on a skill the student claimed to master (`hyp`
  "claims", set by «Jo sé resoldre aquesta equació» or a `domino` self-report), `calib.total` grows, `calib.agree`
  too if the evidence is "ok", and the claim is cleared so that it counts once. Evidence the student only reported
  (`font: "alumne"`, §6) is not evidence and calibrates nothing.
  Reliability r = agree / total (only after ≥ 5 cases). If r ≥ 0.8, a `domino` self-report plus one sibling activity ≥ 80 % is
  accepted as `mastered` on a single day (the spaced review confirms it later). A sincere, consistent student moves
  faster; an over-confident one gets the normal path.

### 5.2 Spaced review [S2]

Mastered skills return at +2, +7, +21, +60 days (`step` 0..3). A review is one short sibling activity (≈ 5 min, few items). A failed review
puts the skill back to `learning` with the error code recorded.

**Implemented for every level of a ladder that gives a `repas`** (pedagogy step 4; David's B2, C3, C4 and I5). No
`due`/`step` fields: the schedule is derived from the evidence (`temporada.repasDe`). After the last
`gap`, k = the distinct «ok» days minus the two that made the skill mastered picks `INTERVALS_REPAS` = [2, 7, 21, 60]
calendar days after the last «ok» or «hold» day; from k = 3 on it stays at 60 days: **the review never closes** (C4).
`repasPendent(model, escala, day)` gives the most overdue level above the start (`nivellPartida`) whose skills are all
due. A review is the level's `repas` activity (`content/temes.json`; `op.equacions.*.repas`: the level's set with
`totaloperations=3`, `minim` 3, 4 minutes, `"repas": true`), at the end of the chapter (§4.1). **Only a first attempt
counts** (C3: a question well done at the second attempt is still «ben feta» in the sets, not in a review), and it has
**three outcomes** (B2): 3 of 3 → «ok» (the next interval); 2 of 3 → «hold» (`mastery.estat` treats it as no new «ok»
day and no gap: still mastered, the same interval again from today); ≤ 1 → `gap` (no longer mastered: the level of the
day again from the next session). With 2 of 3 to pass (step 4 as first written), a student who gets half the equations
right passed half the reviews; with these outcomes such a student advances 12 % of the time, one at 90 % 73 %. Not
reviewed: levels only assumed from the start, level 6 (a repàs worksheet of 12 minutes) and a detour's prerequisites.

### 5.3 Session planner [S1]

Input: minutes ∈ {15, 30, 45}, learner model, goal, today's date. Output: an ordered list of intents.

- Blocks of 15 min (one, two or three). Block 1: ≤ 5 min of due reviews + 10 min on the **skill of the day**. Block 2: more practice on it,
  or its prerequisite if block 1 failed. Block 3: application (`cb`, word problems) or explanation (`llibre`).
- Skill of the day = the lowest unmastered node on the path towards the goal whose prerequisites are mastered
  ("frontier").
- **Detour rule:** if a result reveals a gap two or more levels below (e.g. a scale problem fails with
  `MES_conversio_unitats`), the planner may replace the rest of the session with that root skill, and Maryam says why
  in one sentence. Detours are recorded so that the original skill is resumed afterwards. In the chapters, triggered by
  the level stalling rather than by an error code (§4.1, «Down to the prerequisites»).
- Resource minutes come from `resources.json`; the planner never exceeds the chosen time.

### 5.4 New conversation [D1]

`epochs.js` opens a check-in dialog ("what do you want now, how is it going") when: first visit; ≥ 14 days without a
session; the exam date has passed; three sessions in a row with negative feelings or failures on the same skill;
every ~10 sessions. This updates goal and expectations and avoids a stale plan.

### 5.5 Close of the session [S5]

`tancament` is asked once a week only (David's decision B3)
(`cal: "valoracio"`, `conversation.valoracioToca`: no session of the last 7 days kept a `feeling`; else straight to
`fi`), and «Necessito uns altres reptes» is not one of its answers but a button of the end screen while a
season is under way (`temporada.demanaRepte`, same rule). A result the student only reported never gets a praising
turn: those turns carry an `alumne` text, used while `convo.informat`. The level test cannot be skipped (P5): its
waiting view offers no «Com t'ha anat?» and it has no student-reported result; the other waiting views offer «Com
t'ha anat?» only 3 minutes after the opening (`vistes.ESPERA_ANAT`, `pending.obert`). «Prefereixo tornar a començar»
goes on the same visit with the new season's level test (B5, `dialeg`). The close's answers: «M'ha anat bé, la
veritat», «Bastant bé, però m'he bloquejat en algun moment», «Ho he trobat massa difícil»; then the end screen and the
continuation code. A two-line summary of what improved is planned (intent `summary`).

## 6. Engine output: intents

The engine only emits intents; narrator and UI render them. This is the seam for phase 2. Implemented
(`conversation.js` `torn()`); in phase 1 the text comes from the dialog, marks (`\n`, `\b`, `\u`, `\m`) included, and
`{dema}` is already substituted:

```
{ t: "say" | "choose" | "self", node, text, options: [{ text, apart }], skill? }   // skill: self only
{ t: "activity", node, text, label, minutes, purpose, resource, url, returns }
{ t: "end", node, text }
(planned) { t: "summary", improved: [...], tomorrow }
```

The other calls: `inicia(D, model, ctx)`, `tria(D, model, i, ctx)`, `obre(D, R, model, token)`, `rebutja(D, model,
ctx)`, `retorn(D, R, model, res, ctx)`; each returns a new model. `res` from a sibling (`font: "web"`, §7.2):
`{ preguntes: [{ bona, codis, … }], durada, visible, pauses }`, and the engine works out score and codes (`resum`);
`font: "alumne"`: the student said how it went («Com t'ha anat?», `{ score }`) and nothing measured it: the
conversation follows the matching result, but its evidence is turned into hypotheses (`comHipotesi`: ok, learn →
claims; gap → suspect); the test box (#prova) sends `{ score }` or `{ codes }`; a resource that does not return,
`{ answer }`. `ctx = { day, ara }`: the engine never reads the clock (`ara`, ms, dates the session's start and end). A return matching no result goes to `defaults.noMatch.to` (`obert`; the plan becomes
`noMatch.tomorrow` if none was set), or to `decline.to` if that activity was already repeated (`avui.repetides`).
**Time guard:** `avui.usats` adds up the minutes of the activities that returned; when an edge leads to an activity and
`usats + minutes > avui.minutes`, the edge goes to `defaults.noTime.to` instead and the plan becomes `noTime.tomorrow`
if none was set. A model without `usats` or `repetides` reads them as 0 and [].
**Too few questions** (`minim` of the resource, decision C2): once, to `defaults.pocs.to` with the questions kept in
`convo.parcial`; the next visit adds to them; still too few, or none at all: as «Ara no».

## 7. Return protocol with sibling sites [R1]

David's decisions A1–C3 (review «Guia: el pas 4, com ho farem»). Maryam's side is `js/io/` and `js/pestanyes.js`;
`operacions` and `repas` implement theirs behind `?guia=` (§7.4). Change this section first, then the three repos.

### 7.1 Opening

- Maryam opens `<resource url>&guia=<token>` (`js/io/launch.js`); the token, 8 characters of `0-9A-Z`, is kept in
  `model.pending` with the activity's node. **Where** (page version 93, review «Propostes de canvis» P2, David: «provem-ho
  ara, abans del pilot»): an activity that returns opens in a **layer over Maryam's page** (`js/app.js` `obreCapa`): a
  full-screen `<iframe>` with one slim bar above it, «Tanca ✕»; Maryam's page never leaves. While the layer is open the
  conversation's clock counts no time (the activity keeps its own), the page behind is `inert` (no click, no key: the
  keys 1–9 do nothing), and one history entry is pushed, so the browser's «Enrere», once the activity has no page of its
  own to go back to, closes the layer. «Tanca ✕» closes it without a result: the screen of now («Com t'ha anat?» after
  `vistes.ESPERA_ANAT`). «Obre-la de nou» opens the layer again with the same token. `CAPA = false` in `js/app.js` brings
  back version 85's way (the activity takes the whole tab, version 91's veil). A new tab still for Ctrl/⌘/Shift/middle
  click, activities that return nothing, and `#prova`. The CSP's `frame-src` (`_headers`) lists `'self'` and every
  sibling that returns, by origin and GitHub copy (`tests/ui.js`).
- **The return inside the layer** (`js/io/marc.js`): the sibling does not know it is framed; its «Torna a la Maryam»
  finds no `window.opener` and goes to Maryam's `#r1` address (plan B below) inside the frame. That inner Maryam does
  not start (`js/main.js`: it would share the page's storage): it posts `{tipus: "guia-retorn", r1}` (or
  `{tipus: "guia-tanca"}` without a result) to the page around, at its origin, and stops. The page around takes it only
  from its own origin and from its layer's window (`js/pestanyes.js` `retornDeMarc`), closes the layer and applies the
  result as one sent by the address (`rep`; not awaited → `T.retornIgnorat`). A page framed by another site with no
  result starts as usual.
- «Mode guia» in a sibling = `guia` present in its address, whatever its value. In that mode the sibling may show
  its extra help (operacions: the new messages of equacions and enters, B2–B3, only in this mode). «Torna a la Maryam»
  shows only when the value is a token Maryam could have made (`/^[0-9A-Z]{8}$/`): `?guia=1` gives the help
  without a button, for a teacher's own link. Without `guia`, nothing changes in the sibling, nor in its
  verification code.

### 7.2 The result

- `operacions`: the button is on the final screen, after the last question, next to «Copiar codi» (B1). `repas`: a
  fixed button «Torna a la Maryam · N fets» on every page of that visit (C1); the token and the opening time live in
  `localStorage` (repas's own origin), so they survive moving between the block's page and its exercises.
- **By message first** (`TODO.md` C). Maryam opens the activity with `rel="opener"`. On the button, if
  `window.opener` is there, the sibling posts `{tipus: "guia-retorn", r1: "<app>.<payload>"}` (the very text that follows
  `#r1.` below) to `https://guia.step-quiz.net` only. Maryam (`missatge` in `js/app.js`, through `js/pestanyes.js` `retornDeMissatge`) hears only
  `https://step-quiz.net` (app `operacions`) and `https://repas.step-quiz.net` (app `repas`), reads `r1` with the same
  strict `llegeix`, applies it only if her tab is the active one and the result is awaited (`rep`), redraws, answers
  `{tipus: "guia-ack", tk}` to that origin and calls `window.focus()`. On the answer the sibling closes its tab (if the
  browser refuses, it says «La Maryam ja ho té. Pots tancar aquesta pestanya.»). No answer in 1.5 s, no opener, or a
  passive Maryam tab → plan B, the address below, unchanged.
- The button takes the same tab to `https://guia.step-quiz.net/#r1.<app>.<payload>` (host written in the sibling,
  never taken from the address); `app` is `operacions` or `repas`; payload = base64url, without padding, of this
  UTF-8 JSON:

```js
{ tk: "ABCD2345",               // the token it was opened with
  act: "equacions",             // operacions: the page (equacions, enters, llenguatge-algebraic,
                                //   expressions-algebraiques…): Maryam reads its tags as "<page>:<TAG>"
                                // repas: "full<N>.<bloc>" (only kept)
  durada: 431,                  // s from the opening to the button (clock time)
  visible: 402,                 // s the page (or pages) were visible
  pauses: [75, 312],            // s of each pause ≥ 60 s while visible (§7.3)
  preguntes: [                  // operacions: every question of the session, in order; repas: each exercise of the
                                // block finished since the opening, as repas records it (its first result counts)
    { encert: true,             // solved in the end
      intents: 1,               // attempts used: 1 = right at once (operacions: its code 1/2/3/4 → 1, 2, 3, encert
                                //   false; repas: net/pista → 1, segon → 2, fallat → encert false)
      ajuda: false,             // «Mira com es resol» opened for it (operacions) / a hint asked (repas, «pista»)
      segons: 47,               // s on it (optional)
      errors: ["AILLAR_SIGNE"], // the sibling's own tags of the wrong attempts, in order (optional)
      id: "76a",                // repas: the exercise (optional)
      nivell: 2,                // operacions: the level of Maryam's ladder, 1–9 (optional, §4.1): in the level test
                                //   (?prova=nivell) and on every equation of a set opened by
                                //   Maryam (its form: 5 denominators, 4 brackets, 3 x on both sides / several x,
                                //   2 two steps, 1 one step; a set mixes earlier levels)
      pistes: 2,                // repas: hints opened, 0–20 (optional; since 65)
      opcions: true,            // repas: «Mostra'm les opcions» asked (optional; since 65)
      resolucio: true,          // repas: the worked solution opened (optional; since 65)
      mostres: [ { eq: "3(x − 2) = x + 4", etiqueta: "PARENTESI_SUMA", escrit: 1, bo: -6 } ] } ] }
                                // operacions' equations in guia mode: up to 2 samples of a wrong answer, the first
                                //   ones (optional; since 66): the equation as shown, in plain text; the slip's most
                                //   specific tag (the A4 or sign tag, else the DEN_ one, else the step's PAS_); the
                                //   value written; the expected one
```

- **For the analyser only** (David's decisions A1, A2, A5 of the pedagogy review). In guia mode
  operacions' equations add to `errors`, for each wrong step, the step's type — `PAS_DENOMINADOR`, `PAS_PARENTESI`,
  `PAS_REDUIR`, `PAS_TRANSPOSAR`, `PAS_AILLAR` — and, clearing denominators, the known slip: `DEN_UN_TERME` (a term
  not multiplied), `DEN_SUMA` (the denominator added), `DEN_DIVIDEIX` (divided), `DEN_SIGNE` (the term's sign lost);
  and, with their own message shown only in guia mode (A4), `PARENTESI_UN_TERME`, `PARENTESI_SUMA`, `PARENTESI_SIGNE`,
  `PARENTESI_MENYS` (brackets) and `REDUIR_SIGNES` (like terms added without their signs).
  These tags map to no code of `content/errors.json`: Maryam keeps them as they come and decides nothing with them
  (no «Superació», no detour). The same for `nivell` outside the level test (the engine reads a level only where a
  dialog result asks for it: the level tests' nodes; `tests/engine.js` checks that a marked set leads to the same
  place) and for `pistes`, `opcions`, `resolucio`, `mostres` (A3). The analyser reads them: «On s'equivoca» and «Per a dilluns»
  (§10, js/analisi/informe.js). In guia mode and outside the level test, operacions also makes the 1st, 3rd and 5th
  equation of each set of the set's own level (B1: a level-4 set of 5 has at least 3 with brackets).

- `llegeix` (`js/io/retorn.js`) rejects the whole result on any field that is wrong (keys it does not know, in the payload or in a question, are ignored and not passed on; the order of the codes is form, token, act, time, questions): token `[0-9A-Z]{8}`, `act`
  `[\w.-]{1,40}`, `durada`, `visible`, `segons` integers 0–86 400, at most 1000 pauses, at most 100 questions,
  `intents` 1–20, at most 20 tags of `[A-Z][A-Z0-9_]{0,39}`, `id` `[\w.-]{1,40}`, `nivell` an integer 1–9, `pistes`
an integer 0–20, `opcions` and `resolucio` booleans (only `true` and non-zero `pistes` are kept), `mostres` at most 2
  objects with exactly `eq` (1–80 characters, no control characters, no `<` `>`), `etiqueta` (a tag), `escrit` and `bo`
  (integers, |v| ≤ 10⁶); an empty list is dropped. `escriu(app, dades)` is the
  reference encoder; in a sibling: `btoa` over the UTF-8 bytes of `JSON.stringify(dades)`, then `+` → `-`, `/` → `_`,
  no `=`.
- Maryam (`js/app.js`): a `#r1.` address is read once and removed at once (`history.replaceState`: a reload or the
  back button must not bring it again). Which results count: `retorn.accepta`:
  for the activity the conversation is on, once, from its app and its page (`act` of `content/resources.json`:
  operacions' page, repas' «full<N>.<bloc>»), with the token of «Som-hi» (`model.pending`) **or** one of the tokens
  of the links drawn for that activity (`model.ofertes`, the last 5, saved when the link is drawn; `ofereix` in
  js/app.js): so a link opened without «Som-hi» (long press, «obre en una pestanya nova») or after «← Enrere» still
  brings its result (the opening is noted first, as the click would have). After a result counts, `ofertes` is
  emptied. A result that does not count shows `T.retornIgnorat`. `ofertes` never
  travels in a code. **Known limit (D3):** operacions sends only the page as `act` («equacions»), not its level, so
  a student who edits `nivell=` in the activity's address while keeping `guia=` is still credited; closing that
  needs the siblings to send the level (a change in their repositories). Results are evidence, never marks.
- Translation (`tradueix`): each question gets `bona` and `codis` (Maryam's codes for its tags, errors.json §3.4).
  **Well done (`bona`) = solved at the first or second attempt and without help** (David's decision: `INTENTS_BONA
  = 2` in `js/io/retorn.js`). `bona` is not
  stored in the rich code: it is worked out again on reading, so the rule applies to the whole history. The engine (`resum`) turns the questions into a score (share of bones) and codes (how
  often each appears), and the dialog's results decide as always (§3.5). The time guard uses `durada`.
- Tabs: the activity's tab becomes Maryam. The tab that opened it sees that (the `storage` event on
  `guia:pestanya`, `js/pestanyes.js` `altra`) and says «Ja pots continuar a l'altra pestanya que t'he obert.» with «Continua aquí» (A1); a tab
  that has stepped aside never writes the model. Every action that writes the model first claims the tab; a result
  by message claims it only once it counts (a late message of an activity already closed changes nothing). A
  student who comes back without the button can still answer «Com t'ha anat?» in the old tab (A2): a hypothesis,
  not evidence.

### 7.3 Active time

- Each page keeps `{ visible, pauses }` (`js/io/rellotge.js`): visible time only (hidden or closed counts nothing);
  a pause is a visible stretch of 60 s or more with no `pointerdown`, `keydown`, `touchstart` or `wheel`, ending at
  the next of them or when the page is hidden. The rounded seconds are compared (59.5 s is a pause of 60), and a
  record keeps at most `PAUSES_MAX` = 1000 pauses (the reader's limit, §7.2). The siblings keep the same record by
  the same rules, checked by the vectors of §7.5.
- Active time = `visible` − Σ max(0, pause − scale) (`js/engine/temps.js`). The scale is the resource's `pausa`
  (`pausaConversa` for Maryam's page), in minutes: how long a pause may last and still count as thinking or work on
  paper («són alumnes amb dificultats»). David: «depèn de la feina» — a scale by assumed difficulty. Draft values,
  pending his review: llenguatge algebraic 3, enters 3, equacions n1 4, n2 5, expressions 4, repas primer grau 6,
  repas problemes 8, the conversation 3. The raw pauses are kept, so a new scale applies to old sessions too.
- Maryam's own record is `model.avui.rellotge`, refreshed at every step and copied into the session when it ends;
  each activity's is in `avui.done`.

### 7.4 What each sibling does

- `operacions` (B1–B5): read `guia` from the address (`js/config.js`); a module that keeps the record of §7.3 and,
  per question, `intents`, `ajuda` («Mira com es resol» opened), `segons` and the tags of the wrong attempts; the
  button on the final screen (only with a token); new tags, each shown as a message only in mode guia:
  `equacions` `AILLAR_SIGNE` (a term passed to the other side without changing its sign: the typed value is the one
  that error gives) and `DIVIDIR_SIGNE` (the last step, dividing without the coefficient's sign), `enters`
  `RESTA_NEGATIU` (a − (−b) done as a − b); `llenguatge-algebraic` marks its distractors `TRADUCCIO_ORDRE` and
  `TRADUCCIO_OPERACIO` (nothing visible). Its tests, and no change at all without `guia`.
- `repas` (C1): the same record across its pages; the fixed button with the count; the exercises of the opened block
  finished since the opening, with repas's own tags. `minim` and «fes-ne 5» are Maryam's (C2).
- `llibre` and `calc` do not return (R3): when the student comes back, Maryam asks «Ho has fet?».

### 7.5 The contract as test vectors (`tests/contracte-guia.json`)

operacions (`js/guia-pur.js`, `js/equacions/prova-nivell.js`) and repas (`js/guia.js`) keep their own copies of the
clock, the token check, the return address and the level test's rule; each site tests its copy, so nothing said they
agree. `scripts/contracte.mjs` writes `tests/contracte-guia.json`: inputs written in the script, every expected value
computed with guia's own code (`js/io/rellotge.js`, `js/io/retorn.js`, `js/engine/temporada.js`,
`content/resources.json`):

- `constants`: `PAUSA_MIN`, `PAUSES_MAX`, `INTENTS_BONA`, and the level test's `PROVA_PREGUNTES` (the
  `totaloperations` of `op.equacions.prova`), `PROVA_PER_NIVELL` (`PER_NIVELL_PROVA`), `PROVA_NIVELLS`;
- `testimonis` valid and invalid; `mirall`: from each host, which Maryam a result goes to (`desti`) and the origin of
  its message (`origen`);
- `rellotges`: step lists (`["toca", t]`, `["visible", t, bool]`, `["toques", t, pas, n]`, `["foto", t, expected]`)
  with every snapshot as guia's clock gives it (the 59.5 s rounding and the 1000-pause cap included);
- `retorns`: payloads with their exact base64url and Maryam's reading (`llegeix`); `rebutjats`: payloads Maryam
  rejects, with the reason (for the siblings' authors; only guia checks them);
- `bona` and `proves`: «well done» and the level reached for level-test answers in operacions' order.

`tests/contracte.js` fails when the file is not what guia's code gives now (run `node scripts/contracte.mjs`). The
siblings keep a verbatim copy, `tests/contracte-guia.json`, run by their `tests/contracte-guia.test.js` against their
own code; it is never edited there. **To change the contract:** change guia, regenerate, then copy the file into both
siblings' ZIPs. The `mirall` vectors come from `js/webs.js` (`GUIA`, `MIRALL`, the sites that return), and
`tests/contracte.js` also checks that the Maryam each sibling sends to hears it (`pestanyes.ORIGENS`).

**The nightly check** (`.github/workflows/germans.yml`, added by David in GitHub's web UI: the upload workflow ignores
`.github/`): every night it checks out operacions, repas and recu (all public: no token) and runs
`node scripts/germans.mjs germans`: each sibling's `tests/contracte-guia.json` must be guia's byte for byte and pass
its own `tests/contracte-guia.test.js`, and `content/recu.json` must still match recu's `assets/js/mapa.js`
(`scripts/recu.mjs`: every saber with the same course, sense and title, none gone, none new). A red run is GitHub's
e-mail to David; nothing is changed anywhere. `tests/germans.mjs` tests it on fake checkouts, without network.

## 8. Continuation code [A4]

**One code format, the rich code (§8.2).** A pasted text that is not `TM2.…` gives `T.codi_illegible`. The code
names skills, errors and plans by their ids, never by their positions, so the content files have no append-only rule
(but an id, once used, stays: saved models and codes name it).

### 8.2 The rich code (`js/io/codiric.js`; David's decision A1)

- **What:** the whole model except a conversation halfway (`convo`), an opened activity (`pending`) and an
  unfinished `avui`: profile, goal, every skill with all its evidence, calibration, `dema`, and **every session**
  with what each activity returned (questions, the sibling's active time and pauses, Maryam's own clock).
- **Form:** `TM2.` + base64url(deflate(JSON `{v: 2, m}`)). zlib's Adler-32 catches damage; any change of one
  character is refused (`tests/codiric.mjs`). **A code can be written by hand** (it is only deflate + base64 of JSON):
  `descodificaRic` inflates with a size cap (8 MB, checked while streaming) and refuses as `illegible`
  any model whose fields have the wrong type (`modelValid`: numbers where numbers go, `YYYY-MM-DD` days, short
  strings; not the vocabulary). The analyser escapes every value it prints, numbers included, and its CSV prefixes
  `'` to cells a spreadsheet would read as a formula. Questions travel as arrays `[encert, intents, ajuda, segons, errors,
  id, codis, nivell]` (nivell: the ladder's level, 0 = none; older codes have 7 elements), `[…, pistes, flags]`
  (flags: 1 opcions + 2 resolucio) only when a repas question has any of them, and `[…, pistes, flags, mostres]` (each sample `[eq, etiqueta, escrit, bo]`) when a question has
  samples, but only those of the last `MOSTRES_DIES` = 14 days before the student's latest session and at most
  `MOSTRES_CODI` = 20, the newest (`limitaMostres`, David's decision: a whole season's would add about 5 000
  characters; the cap, about 300). The browser's own model keeps them all until the season closes; `bona` is worked out again on reading (`retorn.bona`), so a change of `INTENTS_BONA` re-reads all history.
- **Size:** a whole course (179 school days × 3 activities × 10 questions, random data) ≈ 37–43 KB.
- **On screen:** never shown (A1). «El meu codi» shows «Copia el codi», and so does every end screen (since version 114; with the
  reminder to send it to the teacher when it is due, version 89), enabled once the code is
  made (async `CompressionStream`); the code is shown, selected, only if the browser refuses to copy.
- **Pasting:** `envia` sends `TM2.…` to `descodificaRic` (spaces, line breaks and a lower-case prefix forgiven), any
  any other text is `illegible`. A code from a newer Maryam → `T.codi_versio`. **Before replacing this
  browser's work** (`model.queFerAmbCodi`; tests in `tests/codiric.mjs`): compared by
  session start times (`inici`), not by counts. Everything done here is in the code (or nothing to lose) → it simply
  replaces it; the code lacks work done here → it asks first: `T.codiAntic` (the code is older: its sessions are part
  of these) or `T.codiDiferent` (both have work the other lacks: another computer, or another student). Work here =
  finished sessions, and today's if an activity is done in it. Without start times: last day, then `nSessions`.
- **Readers:** this page, the teacher's analyser and «Èxits» (next steps). The school calendar for the regularity
  measures is `content/calendari.json` (2026-2027, confirmed by David: 179 school days). It is a list, `{ cursos: [{ curs, inici, fi, vacances, festius, lliureEleccio }] }`, one entry per
  school year (`exits.cursos` also reads the older single-course form). `exits.lectiu`: a school day is Monday to
  Friday inside a course and not on its holidays; summers between known courses are not; **after the last known
  course, Monday to Friday** from the day of the year its course began, so a calendar not yet renewed degrades to
  Mon–Fri instead of «no school days». Walks over days are bounded by `DIES_MAX` (12 years), not 800 days.
- **«Vull fer una mica més»** (final view, David's decision): `C.inicia` again the same day; each session is kept in
  `sessions`. Regularity counts days, not sessions; active time adds up.


**The short form of closed seasons (C3; David's decision).** The sessions of a closed season (by the season number
each session carries, `sessio.temporada`, 0 = none; older sessions by their day within an `historial` entry's
`inici`–`fi`) travel in short (`codiric.resumSessio`): `{ day, resum: true, activitats, preguntes,
bones, encerts, ajudes, minutes, feeling, challenge, capitol, minutsActius, dialog, inici, fi }`, without `done` (no
question detail, no clock). The season under way travels whole. The teacher's detailed CSV keeps the whole
detail of the closed ones. Who reads sessions accepts the short form: the analyser (totals, seasons, detail),
«Èxits» (minutes per day, «Victòria»), `temporada.minutsSessio`. A whole course with a closed season is less than half
the size.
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

`tests/golden.mjs` (`npm run golden`, ~9 s) stands outside both tiers on purpose. It replays seeded walks of the three
dialogs (every topic, starting level and situation of a season, and the maintenance visits: 6063 sessions) and compares,
byte for byte, with `tests/fixtures/golden-v101.json` (the behaviour of page version 101) the node path of each session
and a hash of everything the student is shown and of the model at every step (keys sorted, so the order objects are
built in does not matter). It says «the same as before», not «right»: run it after every behaviour-preserving change to
`js/engine/` or `content/dialogs/` (the plan in `OPTIMIZATION.md`), and rewrite the fixture (`node tests/golden.mjs
--escriu`) only for a change of behaviour that was meant. It is not in `run-all.js` because a feature that changes
behaviour would otherwise be rejected by the upload gate until the fixture is rewritten.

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
`tests/fixtures/primer-dia-v51.json` too — walked by the engine to an end with the intended result chosen at each activity; the rules of `coincideix`
(ties), `noMatch` and «Practiquem-ho» once, the time guard, version-1 models, «Ara no», profile, calibration,
self-report, results from a sibling, too few questions, the problems' question, the session's times, active time,
challenge and mastery). Other files of `tests/` cover the days, the achievements, the analyser, the rich code, the
versions and fingerprints, the contract with the siblings (§7.5) and the seasons. Lint: `npm run lint` (ESLint 9, 0
errors), `npm run format` (Prettier on `js/`).

**In a real browser** (Python Playwright, by hand before each delivery; the server `tests/navegador/servidor.py`
applies `_headers`, the CSP included): `tests/navegador/escenaris.py` (the whole page, two tabs included: a result
coming back, the old tab stepping aside, a result never counted twice, a forged one ignored), `capitols.py`,
`paraules.py`, `menu.py`.

## 11. Content

The skills (`content/skills.json`, with their student-facing titles and checks), the activities
(`content/resources.json`), the topics (`content/temes.json`) and the dialogs (`content/dialogs/`) are the source; no
copy of them lives here (§3, §4.1). Every student-facing text is David's to approve, sentence by sentence (`HANDOUT.md`
§3).

## 12. The screen — `index.html` [D1, A4]

`index.html` + `css/guia.css` + `js/app.js` (wiring), `js/vistes.js` (what to show), `js/ui/screen.js` (views →
HTML), `js/voice/` (marks, sentences).
It needs a web server (ES modules and `fetch` do not work from `file://`): Cloudflare Pages, or locally
`python3 -m http.server` in the repository root and http://localhost:8000.

- **The topics' choice is a cloud of post-its** (David's decision; `js/ui/postit.js`, `css/guia.css` `.nuvol`,
  `.postit`): a turn whose options all carry an `exemple` gets `nuvol` (the session's day) from `vistes`. Each note
  shows the title and the example in handwriting; reading order is the grid's, each note moved ≤ `MOU` px and turned
  ≤ `GIR`° from the day (the same all day); orange and green alternate, their shades from the day (`colors`).

- **The layout** (review UX/UI v81, version 82). From 1024 px, or from 760 px when the window is not taller than 5:4
  (computers, tablets lying flat): «Mates PRO» and the menu in a left column, Maryam's column (680 px) to its right.
  Phones, and tablets held upright under 1024 px: the header above and Maryam's column centred; the open menu comes
  down over the page. At the top of Maryam's column, the **day's line** (`#linia`, `js/ui/progres.js`): the topic and
  the episode («EQUACIONS · EPISODI 1 DE 6»), the bar of today's minutes (a mark at 15 minutes, a yellow dot per
  activity finished, as a video's timeline) and «12 de 30 min»; it scrolls with the page. From 1100 px the cloud of
  post-its leaves the column and takes four notes a row. On phones the licence line is at the end of the page, not
  fixed. The hover rule works only with a real pointer (`@media (hover: hover)`); a finger gets the same look while it
  presses (`:active`), and touch screens get 44 px targets (`@media (pointer: coarse)`). Keys 1–9 choose the n-th
  answer, post-it or activity button, Enter the only one; the numbers show once the keyboard has chosen
  (`#torn.teclat`, `data-n`). The turn's choreography: message 0.25 s, 0.2 s idle, options 0.25 s; a choice: the
  others 0.3 s out, the chosen one 0.15 s.
- **The student's world** (`html[data-avatar]`, «Avatar» in the menu) tints three things of the conversation: Maryam's
  circle, the day's bar and the main button (only «on»: hover, pressed, chosen; at rest every answer, the main one
  included, is a 10 % light grey with an edge in the student's colour); the end of a session shows a card «Episodi N completat» («Sessió N
  completada» with «Sèries» off) with the topic and one mark per episode, in the world's look (`.fi-ep`). Since
  version 109 the end offers two answers alike, on the right: «Vull veure els meus objectius», «Vull fer la següent
  sessió, avui» (version 89 to 108 also had «Vull tancar aquesta pestanya: ja hem acabat»; removed because a browser
  closes only a tab a script opened, and the student opens this page, so `window.close()` never worked). Since version
  110 the answer to «Necessito uns altres reptes» (`repteFet`/`repteNo`) is a continuation bubble (`.repte-resp`, no tail)
  between the card and the answers; after the click `pinta` marks `#torn[data-nomes-bombolla]` and only that bubble
  enters (the rest of the screen is the same, so it does not blink). Since version 114 «Copia el codi» is on every end
  screen (it reverses review decision C7, which kept it in the menu and showed it at the end only with the reminder):
  one button (`#copia`, enabled once the code is made), in the same row as the card (`.fi-fila`: card + `.fi-copia`,
  `flex-wrap`, so it goes under the card on a narrow column); when `recorda` is set the reminder note sits above that
  same button, never a second one. The DOS view keeps parity (`js/ui/dos.js`). The avatar's
  footer motif is off since version 82 (David),
  kept commented in `css/guia.css`.
- **Maryam writes in chat bubbles** (David's review «Bombolles i acusaments», 2026-12-17; version 83). Her text is
  split at each line break into WhatsApp-like bubbles (`screen.bombolles`, `css/guia.css` `.text .b`): white on the
  page's ground, the first with a tail, at most 85 % of the column and as wide as its words; between two bubbles
  «escrivint…» (three dots) for 0.3 s, each bubble 0.55 s after the one before, the options 0.2 s after the last
  (`coreografia.entraOpcions`, `#torn[data-bombolles]`, at most 6 timed). Above the question, the last exchange,
  faded to 20 % (`--hist-opacitat`, on the bubbles: the turn's entrance animation would undo a fade on `.hist`) and
  never clickable (`.hist`): Maryam's last bubble and the answer the student chose, on the right in the accent colour
  (`app.js` `anterior`, in memory only). **Left is Maryam's, right is the student's** (review «Coherència de la
  conversa», version 89): every answer button on the right, one weight (400), one corner (12 px), no chevrons (the
  chosen one shows ✓); a question with 2–4 answers is a **poll** as in WhatsApp (`screen.esEnquesta`,
  `.opcions.enquesta`: a white card on Maryam's side, a row with a circle for each answer; `aria-label` «Tria'n una»,
  no visible caption); a single answer («D'acord») and longer lists stay buttons on the right.
- **The acknowledgement** (same review, A1–A4; `js/voice/acusament.js`). Coming back from an activity, Maryam's next
  message starts with one line in bold (so a bubble of its own): by the share of questions done well (80 %, 50 %),
  «Mira com es resol» seen, a sheet done, the student's own answer, or «No l'he pogut fer»; two variants alternate by
  day. When the next turn already judges the result (`valora: true` in the dialogs; `tests/dialogs.js` requires the
  field on every turn a result leads to), only the figure («4 de 5 bé.»), or nothing; the level test gets none. Said
  once: the same turn drawn again (another tab, a second return) has it no more.
- **One thing at a time.** Each view is Maryam's message (avatar «M», her name, the text with its marks) and what the
  student can do: buttons for the options (an `apart` option below a dashed rule), an activity card, the code.
  «Enrere» undoes the last step of this visit: an icon (a circle with ◀◀, `.enrere-icona`,
  named «Enrere» for screen readers) at the right end of Maryam's name line (version 89; still just before the
  question in the DOM, `screen.missatge`).
  The licence line at the bottom is plain text, a little smaller, no pill. An activity has one button, «D'acord» (the link), and no «Ara no»: its label is a bubble of Maryam's on the left and
  «D'acord» an answer on the right (version 89, no card). Opening it in this tab: no waiting screen, the page fades to
  80 % black in 0.3 s and goes; Maryam's pages come in from 80 % black in 0.2 s (version 91, `.vel`, `body::after`;
  reduced motion: none). «Hola de nou!» has no «No sóc jo». **The golden buttons** of the menu (力, «Maryam») open a
  modal window in the middle, about a quarter of the screen, black and gold in the avatar's look, the page behind at
  15 % (version 90, `menu.triaPremi`, `#premi-finestra`). **Pilot** (version 90): no «Sèries» switch and no choice of
  6/9/12 in the menu (commented out in `index.html`); every student sees the plain words (`PILOT_SIMPLE`).
- **A worked example comes back:** a resource with `tornada: true` (operacions' `resolucio.html`, `act:
  "resolucio"`) gets `guia=<token>` like one that returns (`launch.adreca`) but sends no questions; the page shows one
  example and «Torna a la Maryam» at its last step; `conversation.retorn` takes that return as `{ answer: "fet" }` with
  its real minutes. The waiting view says «prem «Torna a la Maryam»» and offers the dialog's own answers («Ja ho he
  vist», «No ho he pogut veure») for a tab already closed.
- **The menu** (David's decision): ☰ is in the header, left of «Mates PRO», where the day's
  icon was; there is no «Menú» button. Groups «Dades»
  («El meu codi», «Carregar un codi», «Començar de nou», «Canviar de tema» (§4.1) and «Sessions de la temporada» 6 · 9 · 12:
  the season's length, 6 by default, off before the level test and never below the chapters done, `ACCIONS.sessions`,
  `menu.pintaSessions`, its buttons drawn from `temporada.DURADES`, the only list of the three lengths; its name follows «Sèries» and the topic's `titol`: «Nombre d'episodis de la
  temporada «Equacions»» / «Nombre de sessions per millorar «Equacions»», and with no topic yet «Nombre d'episodis per
  temporada» / «Nombre de sessions»; «Els meus èxits» is offered by the end screen, not the menu) and «Aparença» («Color», «Avatar», and the
  switch «Sèries»: on, the series' words; off, the plain ones; `role="switch"`; «Mode» Auto · Clar · Fosc: light, dark or
  the system's, localStorage `guia:mode`, applied before the first paint by `index.html`, `colors.aplicaMode`). «Carregar un codi» is always there,
  so the conversation does not offer «Ja he parlat amb la Maryam en un altre ordinador». A click anywhere outside
  the menu folds it, and the click still does what it was for. On phones the open menu comes down from the top, over
  the page.
- **Where it starts.** First visit: the dialog's first turn (a code: the menu's «Carregar un codi»). A conversation left halfway, even on another day: the same turn. An opened activity: the
  waiting view. Today's conversation finished: its end and the code. A finished conversation from another day, or a
  code just typed: «Hola de nou!», yesterday's plan, «D'acord, comencem» (`triaDialeg`: a chapter when a season of
  this school year is under way — then the line «podem tornar a fer la conversa del primer dia» is left out —, else
  the first-day dialog); no «No sóc jo» («Començar de nou» is in the menu).
- **Activities.** «Som-hi» is a plain link (new tab) to the resource's address with `guia=<token>`; the click notes
  `pending`. The waiting view: «Quan acabis, prem «Torna a la Maryam» a l'activitat i continuarem.», «Torna a obrir
  l'activitat», and, under «Si ja l'has tancada, digues-me com t'ha anat:», the fallback (A2): «Les he fet totes bé»
  (score 1), «N'he fet bé la majoria» (0.8), «M'he equivocat en bastantes» (0.4), all sent with `font: "alumne"`, or
  «No l'he pogut fer» (= «Ara no»). Results that branch on an error code cannot be reached this way: a low score goes
  to `noMatch` (`obert`). The result itself comes back with the button (§7.2): the activity's tab becomes Maryam.
- **Two tabs.** The last tab opened or used is Maryam; another one shows «Ja pots continuar a l'altra pestanya que
  t'he obert.» (or «Continuem a l'altra pestanya.» when it was not a return) and «Continua aquí», and writes nothing. For a
  resource that does not return (`llibre`), the options are the results' `sim` («Ho he fet», «No he pogut»).
- **`#prova`** (or `?prova=1`): the waiting view adds the mock's violet box with every result's `sim`, sent as a
  measured result, to walk every branch. Not visible without it.
- **Memory.** The model is saved after every step (`store.js`); without storage, a notice says so and the day still
  works. Codes: under «El meu codi», with «Copia el codi» (also on every end screen, version 114).
- **Robustness.** If the first view is not drawn within 6 s (a file that did not load, an old browser that fails on
  the modules), the page reloads once by itself, then a notice asks to reload (`#vigia`, with the phase reached);
  `nomodule` browsers get their own notice; content that cannot be loaded shows «No he pogut carregar la conversa»
  with the technical reason underneath. A saved conversation the engine cannot go on
  with (e.g. a planned activity renamed in a later `resources.json`) is forgotten — `convo` and `pending` only, as
  when its turn no longer exists — and «Hola de nou!» is shown; a step the engine refuses redraws the turn as it was,
  with a notice, instead of a blank screen.
- **Accessibility.** Real buttons and links, 44 px+ targets, visible focus, focus moved to Maryam's message after each
  step, light and dark themes (`prefers-color-scheme`, or `data-theme` from the menu's «Mode» or a host page), reduced motion respected.
- **Published** at `guia.step-quiz.net` (Cloudflare Pages, set up by David), not yet announced to students (until
  the siblings have their step-4 ZIPs). The same files are also published as a claude.ai artifact («Guia: la Maryam (previsualització)»,
  `HANDOUT.md` §4).

## 13. The simulation — `simulador.html` (for the teacher)

David's request and decisions (2026-12-16; CHANGELOG v72): the teacher picks a topic, and the five Aran of the audit
(`tools/aran/`, «Maryam i els cinc Aran») start it the same day with the real Maryam, live, day after day, **until each
one finishes the first season** (or the term's end, 2027-06-18); **five columns** synchronised by school day (one at a
time, with tabs, below 1100 px); with **Sistemes** they already master Equacions up to its `requereix` level; each
exercise of step-quiz.net **with its real statement**.

- **What is simulated: only the student.** `js/simulacio/alumne.js`: the audit's model (`js/simulacio/persones.js`,
  the same numbers): a hidden probability per family of exercises, two attempts (the second at 0.5·p), learning per
  question (`lr`) and per worked example seen (`lrEx`), forgetting per calendar day towards a floor (`ret`, `cons`),
  seconds, the days the student comes. Families: `"<topic>:<level>"`, `ENT`/`DIST`/`LLA`, `BASE:<resource>` (the
  integers' curve). **No number per topic**: level n of a topic sits at `posicio(escala, n)` on the persona's curve
  L1..L6 (a level with `pregunta` is L6; a ladder of ≤ 5 other levels keeps its numbers; a longer one is spread over
  L1..L5). An equation's family is its real level on Maryam's ladder (`nivellEscala` of the generated equation);
  consolidation worksheets mix levels (`BARREJA`); a wrong percentages problem carries a ÷100 tag with probability
  1 − p0(ENT). Invented numbers: valid for paths, not for learning (as the audit).
- **What is real: everything else.** `js/simulacio/aran.js` walks the engine exactly as `js/app.js`: `vistes.prepara`
  and `vistes.vista` give the view (the very object `js/ui/screen.js` draws), and the student acts on it: `C.tria`,
  `C.obre` (the token of the card), `C.retorn`, `C.rebutja` («No l'he pogut fer»), `C.inicia` («D'acord, comencem»,
  «Vull fer una mica més»), `temporada.demanaRepte` («Necessito uns altres reptes»). Each activity comes back through
  the return protocol as the sibling sends it: `escriu` → `llegeix` → `accepta` → `tradueix` (§7), with `nivell` where
  step-quiz.net sends it (level tests, every equation). The conversation's clock is kept as `anotaTemps` does
  (`avui.rellotge`), so minutes, chapters and the 4-hour rule are the engine's. The persona's choices are the audit's
  (`opcio`), on today's dialogs; Aran-5 closes the tab, answers sets at random, self-reports («Les he fet totes bé»
  once the answers show, 3 minutes after opening) and restarts after a stop.
- **Statements.** `js/simulacio/enunciats.js` calls step-quiz.net's own generators (`vendor/operacions/`, verbatim
  copies of 28 pure modules of `step-quiz/operacions`: `scripts/operacions.mjs` `ENTRADES` and what they import;
  `ORIGEN.txt` says the commit) with each activity's own address parameters, in guia mode; their `Math.random` is lent
  a seeded chance of the statements' own. Equations, integers, parentheses, algebraic language, gcd/lcm, fraction ↔
  decimal ↔ percentage, percentages, systems, and the level tests (with each page's own stop rule, `continua`);
  fractions take the generator of their «Mira com es resol» (`resolucio.js` `exercici`, «com l'activitat»: the
  activity's own lives inside its page). repas worksheets and calc have none here.
- **The page** (`js/simulacio/pagina.js`, `css/simulacio.css` over `css/guia.css`): each frame of a student's day is
  shown for a reading time (×1 … ×20), then what they press is marked (`.triada`, as the choreography does); an
  activity is step-quiz.net's tab, each exercise its statement and then how it went, the squares of those done below;
  above each phone, the teacher's figures (season and chapter, `nivellActual − 1` against the hidden real level,
  today's active minutes by `minutsSessio`, questions well done). Frames are kept per day, so every day lived can be
  watched again. `?tema=&llavor=` in the address: the same simulation again (each student's seed from it). No storage
  at all; no inline script (`tests/ui.js`).
- **The codes for the analyser** (v75, David): each student's model is kept every simulated Friday and at the end
  (`desaCodis`, only when there is a new session), and the end of the simulation offers them, made by `codificaRic`,
  to copy (names on the line before each code) or as a CSV like a Google Form's export (Marca de temps, Nom, Codi),
  which `analitzador.html` reads as it is (`informe.netejaNom`: a spreadsheet row's last cell is the name). Since each
  Aran's real level is known, this is how the analyser's indicators can be checked before real students (HANDOUT §1b).

## DOS style («MS-DOS 1988»)
Optional look (`guia:estil`, `html[data-estil="dos"]`): `js/ui/estil.js` (persistence), `js/ui/dos.js` (pure renderer: same views and `data-acc` as `screen.js`, drawn on an 8×16 character grid), `js/ui/dosPantalla.js` (shell: menu bar, status bar, block cursor, dialogs, «Obrint l'activitat…»), `css/dos.css` (all rules scoped; the activity layer `.capa` is untouched). Tests: `tests/dos.js`. Decisions: `docs/estil-dos.md`.

**Effort strip (version 135).** `js/engine/franja.js` (pure: the season's finished sessions, active minutes capped per
day, never correctness) → `js/ui/franja.js` (a fixed 10 px element, drawn from `pintaProgres`' caller in `js/app.js`);
motifs by `html[data-avatar]` in `css/guia.css`.
