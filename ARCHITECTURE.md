# ARCHITECTURE — `guia` (tutor: Maryam)

How the site works today: the cold-start technical reference. The code is ground truth and this file follows it.
What each page version changed is `CHANGELOG.md`; the state, open work and where things are, `HANDOUT.md`; David's
decisions per topic, `docs/temes/`. Bracketed ids ([D1], [A4]…) are the decisions of David's first design review
(«Tutor Step Quiz: decisions de disseny»); other decisions say «David's decision».

## 0. Purpose

Students find the Step Quiz sites "too much": they do not know where to start. The tutor is the single entry point.
Every day the student opens it, says how much time they have (15 / 30 min), and gets **one thing at a time**: a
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
  scripts, plus the four inline scripts of `index.html` and the one of `404.html` by their `sha256` hash; no inline
  handlers), `nosniff` and a referrer policy. `tests/ui.js` checks every inline script's hash and that no HTML has an `on…=` attribute.
  Only Maryam herself (§7.2) and `https://step-quiz.net` may show the site in a frame (`frame-ancestors`): operacions'
  `tour.html` presents it to teachers, and there Maryam starts as usual (`js/io/marc.js` `reenvia`).
- No request to any other server (no web fonts, no CDN), as in `calc`: the page only loads its own files.
- `404.html` answers any address that does not exist (version 156; the same page in the three siblings). Without it Cloudflare Pages
  serves `index.html` for every address, and at `/a/b` its relative files are not there. It carries its own style and is not
  versioned (`noindex`, no `?v=`). `icona-180.png`: the page's icon for a phone's or tablet's home screen (`apple-touch-icon`).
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
content/        hand-authored JSON, reviewed by David: what exists
  temes/ (one file per topic: its entry and its own resources; `scripts/temes.mjs` builds temes.json and
  resources.json from it, the two files every reader loads), skills.json, errors.json,
  dialogs/{primer-dia,capitol,manteniment}.json, calendari.json, recu.json

js/engine/      what to do: pure ES modules (no DOM, storage, clock or chance)
  model.js         learner model and the dialogs' effects on it
  mastery.js       skill state from evidence
  conversation.js  walks a dialog over the model; emits intents (§6)
  temporada.js     barrel of the season modules: base.js (levels, start, what was done), passos.js (the chapter's
                   plan), tanca.js (chapters, sessions, stop, end), desviacions.js (stalls, detours), repas.js
                   (spaced review), reptes.js (warm-up, challenge, the day's choices)  (§4.1, §5)
  dies.js          every day computation
  temps.js         active minutes, the only count (§7.3)
  indicacio.js     the teacher's instructions; exemple.js: the example of a slip that comes twice; equacio.js: an equation
                   read from its text, and the two slips that only the value written tells
  exits.js         «La meva evolució»
  franja.js        the effort strip's fraction

js/voice/       how it is said
  narrator.js (marks → safe HTML), templates.ca.js (every screen sentence outside the dialogs),
  acusament.js (the words on coming back from an activity)

js/io/          side effects, thin
  store.js (localStorage), codiric.js (the continuation code, §8.2), enllac.js (the class's link), launch.js (activity address + token),
  retorn.js (what a sibling sends back, §7), rellotge.js (visible time and pauses), marc.js (activity in the layer)

js/ui/          the screen
  screen.js (view → HTML), menu.js, progres.js, imant.js, coreografia.js, colors.js, estetiques.js, estil.js,
  dos.js + dosPantalla.js (the MS-DOS look), postit.js, gest.js, festa.js, franja.js

js/analisi/     the teacher's analyser (analitzador.html): pagina.js, vista-taula.js (the screen); pure, all the rest:
  the table of the week (lectura.js, full.js, setmanes.js, equacions.js, errades.js, seguent.js, taula.js), the instruction
  proposed for each student (indicacio.js), their weeks (evolucio.js), the table for a spreadsheet (copia.js), the reports
  (informe.js) and the class exercise on paper (paper.js, oral.js)
js/simulacio/   the simulation of the five Aran (§13): aran.js, alumne.js, persones.js, enunciats.js, pagina.js
vendor/operacions/  verbatim copies of step-quiz.net's generators (the simulation, the analyser's class paper)

js/main.js      entry point: calls arrenca()
js/app.js       the wiring: the tab's state, actions, start-up, the side effects of a view
js/vistes.js    what the screen shows for a model (pure, tests/vistes.mjs)
js/pestanyes.js which tab is Maryam
js/webs.js      the only list of sibling sites
js/versio.js    VERSIO (§1)
```

### Dependency rule: the allowed imports between layers

Taken from the real import graph. Besides its own folder, each may import only:

| From | May import |
| ---- | ---------- |
| `engine/`, `voice/`, `webs.js`, `versio.js` | nothing |
| `io/` | `engine/`, `webs.js` |
| `ui/` | `engine/`, `voice/`, `versio.js` |
| `vistes.js` | `engine/`, `io/`, `voice/` |
| `pestanyes.js` | `io/`, `webs.js` |
| `analisi/` | `engine/`, `io/`, `voice/`, `vistes.js` (what Maryam would open), `simulacio/alumne.js` (the seeded chance), `vendor/operacions/` |
| `simulacio/` | `engine/`, `io/`, `ui/`, `voice/`, `vistes.js`, `versio.js`, `vendor/operacions/` |
| `app.js` | `engine/`, `io/`, `ui/`, `voice/`, `vistes.js`, `pestanyes.js`, `versio.js` |
| `main.js` | `app.js`, `io/` |

`tests/engine.js` checks only the engine's row.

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

## Where the rest lives (the annexes)

The sections below §2 are in `docs/architecture/`, by topic. Their numbers did not change: «ARCHITECTURE §4.1», «§3.5» or
«§7.5» in a comment, a test or a document is found with this map. Every annex opens with the sections it holds.

| Section | What it is | File |
| ------- | ---------- | ---- |
| §3 (§3.1–§3.5) | Content model: the skill graph, the resource catalog, measurement, the error catalog, the conversation graph (§3.5, with the table of node keys) | [`content-model.md`](docs/architecture/content-model.md) |
| §4 | The learner model, the memory (what is kept and how, before §4.1) | [`learner-model-memory.md`](docs/architecture/learner-model-memory.md) |
| §4.1, first part | The series: seasons and chapters; the first day; what goes with a topic; a topic's own rules; choosing and changing topic; chapter 0 | [`learner-model-series.md`](docs/architecture/learner-model-series.md) |
| §4.1, second part | Chapters; the chapter's plan; the pedagogy track; voice, close and challenges; the end of the season | [`learner-model-chapters.md`](docs/architecture/learner-model-chapters.md) |
| §4.1, last part | The analyser (`js/analisi/`): the table of the week, finding codes, levels and the class's errors, «Per a dilluns», «Ara no», «Per comentar a classe» | [`learner-model-analyser.md`](docs/architecture/learner-model-analyser.md) |
| §5, §6 | Decisions the engine makes; the engine's output: intents | [`engine-decisions.md`](docs/architecture/engine-decisions.md) |
| §7 (§7.1–§7.5) | Return protocol with the sibling sites, and the contract as test vectors (§7.5) | [`return-protocol.md`](docs/architecture/return-protocol.md) |
| §8 | Continuation code | [`continuation-code.md`](docs/architecture/continuation-code.md) |
| §9, §10, §11 | Phase 2 hooks (AI); tests; content | [`tests-content-hooks.md`](docs/architecture/tests-content-hooks.md) |
| §12, «DOS style» | The screen, `index.html`; the «MS-DOS 1988» look | [`screen.md`](docs/architecture/screen.md) |
| §13 | The simulation, `simulador.html` | [`simulation.md`](docs/architecture/simulation.md) |

## In brief

**The content model (§3).** Five hand-authored JSON files in `content/` say what exists: the skill graph (`skills.json`,
§3.1), the catalog of activities of the sibling sites (`resources.json`, §3.2), the error catalog (`errors.json`, §3.4),
the topics (`temes.json`, §4.1) and the conversation graph (`dialogs/*.json`, §3.5). Measurement is delegated to the sibling
sites: Maryam has no question bank of her own (§3.3). The conversation graph is Maryam's own content: she converses and
routes, and the options the student picks describe the student, never answer a maths question.

**The return protocol (§7).** Maryam opens a sibling activity with `&guia=<token>` (§7.1, `js/io/launch.js`); the activity
hands the result back by message first (`postMessage` to the opener) and, failing that, in the address
`https://guia.step-quiz.net/#r1.<app>.<payload>`, read with the strict `llegeix` of `js/io/retorn.js` (§7.2), together with the
active time, the visible time without pauses (§7.3, `js/io/rellotge.js`). What each
sibling does behind `?guia=` is §7.4; the contract as test vectors that both sides run is §7.5. Change §7 first, then the
three repositories.
