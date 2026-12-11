# ARCHITECTURE — `guia` (tutor: Maryam), draft 0

Cold-start technical reference for the daily tutor at `guia.step-quiz.net`. Status: **first working version of the first day**: the screen (`index.html`, §12), the engine (`js/engine/`), the
memory and continuation code (`js/io/`). Planner, review, epochs and the return protocol (§5, §7) are still design.
Every decision below traces to David's review (artifact «Tutor Step Quiz: decisions de disseny», point ids in
brackets, e.g. [D1]). When code exists, the code is ground truth and this file must follow it.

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
3. **No backend, no personal data.** State in `localStorage`; portable by a continuation code. No names. [A4]
4. **Not knowing everything is fine.** The diagnostic only needs *a place to start*, refined as sessions go. [D1]
5. **The engine is pure.** No DOM, no `fetch`, no `Date.now()` inside engine modules: inputs in, decisions out. All of
   it runs under `node tests/`.

Scope of version 1: 3r–4t ESO [Q4 of the first dialog], prototype path = algebraic language → linear equation
(prerequisites: integers, distributive property) → linear systems [P3]. The graph may descend to 1r–2n ESO and to
primary-level roots (e.g. dividing by 1000, km↔cm) because deep gaps are real [S1].

## 1. Repository and deployment [A1]

- Repo `step-quiz/guia` (created by David; the review artifact still says `tutor`), Cloudflare Pages on every `main` commit, domain `guia.step-quiz.net`.
- Same conventions as siblings: static HTML/CSS/JS, `_uploads/` + `unzip-upload.yml`, `CLAUDE.md` with the common
  Step Quiz block, no `[skip ci]` in any commit message.
- Versioning (as in `calc`): `VERSIO` in `js/versio.js`; `index.html` loads `css/guia.css?v=N` and `js/app.js?v=N`
  and its footer says «Versió N» (`tests/ui.js` checks they agree). Any change to a served `.js`/`.css` bumps all
  of them. The ES modules import each other without `?v=`: `_headers` sends `Cache-Control: no-cache` for every file,
  so the browser revalidates each one and never mixes old and new files (the siblings' `_headers` does the same).
- No request to any other server (no web fonts, no CDN), as in `calc`: the page only loads its own files.

## 2. Layers

```
content/   (JSON, hand-authored, reviewed by David)      ← what exists
  skills.json        skill graph (nodes + prerequisite edges)
  resources.json     catalog of activities in sibling sites, per skill [R2]
  errors.json        error-code catalog (shared vocabulary) [A3]
  dialogs/*.json     conversation graph: the tutor's own content [D1]

js/engine/ (pure ES modules, no DOM)                      ← what to do
  model.js           learner model + effects of the dialogs on it (aplica), calibration   [done]
  mastery.js         skill state from evidence [S3]                                       [done]
  conversation.js    walks a dialog over the model; emits intents (§6)                    [done]
  planner.js         builds today's session for 15/30/45 min [S1]                         (later)
  review.js          spaced repetition scheduler [S2]                                     (later)
  epochs.js          decides when to open a "new conversation" (re-check goals) [D1]      (later)
  (js/package.json marks js/ as ES modules for node; the browser ignores it)

js/io/                                                     ← side effects, thin
  store.js           localStorage, versioned key, try/catch, quota handling                [done]
  codec.js           continuation code encode/decode [A4] (pure)                          [done]
  launch.js          activity address + token (tutor=) from resources.json                [done]
  retorn.js          parse and validate results coming back from sibling sites [R1]       (step 4)

js/voice/                                                  ← how it is said
  narrator.js        phase 1: renders the marks of a text as safe HTML (html, pla, omple) [done]
  templates.ca.js    every sentence of the screen that is not in a dialog                 [done]
  (phase 2) llm.js   intent → text; falls back to the dialog's text on any error

js/ui/                                                     ← one thing at a time
  screen.js          one view → HTML: Maryam's message + 1 to 5 choices, an activity card, the code [done]
  map.js             the skill map that lights up [S5]                                    (later)

js/app.js            wires the layers, keeps the model, saves after every step (§12)      [done]
js/versio.js         VERSIO (§1)                                                          [done]
```

Dependency rule: `ui → voice → engine ← io`. The engine never imports `io`, `voice` or `ui` (`tests/engine.js`
checks its imports). `app.js` wires them.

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
  course-level reports and the teacher analyser [P2, later] can aggregate.
- `domain`: coarse entry areas used by the first conversation ("aritmètica", "àlgebra", "mesura", "geometria",
  "estadística"…). The first diagnostic only chooses a domain and a starting node, never the whole map [D1].
- Edges point to prerequisites. The graph is a DAG (test). Roots may be primary-level skills.

### 3.2 Resource catalog — `content/resources.json` [R2, S4]

Implemented (8 resources, checked by `tests/resources.js`). Every URL parameter was verified in the sibling's code;
`verified` records what it does there.

```json
{ "id": "op.equacions.n2",
  "app": "operacions",
  "url": "https://step-quiz.net/equacions.html?nivell=2&totaloperations=5&totalsessions=1",
  "skills": ["alg.eq1.dos-membres"],
  "role": "practice",
  "minutes": 8,
  "returns": true,
  "verified": "nivell=2 «La x als dos costats» …" }
```

The URL never carries `tutor=` (launch adds it). Facts found in the siblings' code (2026-12-10), which shape the
dialogs: `operacions` reads `totaloperations` (1–10) and `totalsessions` (1–5) everywhere; `equacions` has
`nivell` 1–5 (1 = x on one side, including ax + b = c; 2 = x on both sides; 3 parentheses; 4–5 denominators) and
no pure one-step level; `enters` has no levels (difficulty grows with the question); `expressions-algebraiques` needs
`tipus=distributiva` to practise only parentheses; the worked-example mode `esvaiment=1` exists only in
`prioritat`, so the dialogs rely on the «Mira com es resol» link that every step-by-step activity shows; `repas`
opens a whole block (`full.html?full=5&bloc=…`) and cannot limit the number of questions, so Maryam never promises
a number there; `llibre` opens a unit with `#udN` (2n ESO unit 4 = equations).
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
and two mapping lists, `repas` (tags of `repas/tools/tax`) and `cb` (codes of `cb/errors.json`), so that results coming
back from those sites land in the same vocabulary. A gap is stored as **(skill, error code)**, not just "skill failed".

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

**File schema** (first file: `content/dialogs/primer-dia.json`, 38 turns, validated by David on the mock; checked by
`tests/dialogs.js`):

```js
{ id: "primer-dia",                       // = file name
  title, start: "inici",
  skills: ["alg.eq1.parentesis", "alg.eq1.problemes"],   // top skills: every skill the dialog touches must be one
                                                          // of them or one of their prerequisites (transitively)
  defaults: { decline: { to: "tancament", tomorrow },     // «Ara no» on any activity
              noMatch: { to: "tancament", tomorrow },     // a return that matches no result
              tomorrow,                                   // plan used when no edge set one
              challengeUp },                              // appended to the plan after effect challenge: "up"
  nodes: { "<id>": {
    type: "say" | "choose" | "self" | "activity" | "end",
    text,                                   // Maryam's words; marks \n (line break), \b…\b (bold), \u…\u (underline);
                                            // in the end node, {dema} = tomorrow's plan
    skill,                                  // self only: the skill the self-report is about
    options: [{ text, to, apart?, report?, effects? }],   // say: 1; choose/self: 2–5; self: report ∈ domino/oblidat/no_entes/mai
    activity: { resource, label, minutes, purpose },   // activity only; resource = id in resources.json, which
                                                        // holds url and returns; label says «uns <minutes> minuts»
    results: [{ when, to, sim, effects? }] } } }          // activity only; first match wins
```

- `when`: `{ score: { min } }` (fraction correct), `{ code }` (dominant error code of the return, from
  `errors.json`), or `{ answer: "fet" | "no" }` for activities that do not return (`llibre`, `calc`: «Ho has fet?»).
  `sim` is the outcome as the mock (and the screen's `#prova` box) shows it. For a resource that does not return,
  `sim` is also what the student answers to «Ho has fet?», so it is student-facing there.
- `effects`: `hyp` `{skill: "suspect" | "claims"}`; `ev` `{skill: "ok" | "learn" | "gap:<CODE>"}` (calibration is
  not an effect: the engine works it out, §5.1); `tomorrow` (a noun phrase that fits «La propera sessió treballarem …»);
  `sessionMinutes` (15/30/45); `profile` `{curs, calc}`; `feeling` (be/encallat/dificil/facil); `challenge: "up"`.
- `apart`: UI only; the option is shown set apart (the fourth close answer asks for a change of strategy, not a
  degree of difficulty).
- `defaults.noMatch { to, tomorrow }`: where a return that matches no `when` goes. Still open: texts such as «Has
  encertat 2 equacions» carry the mock's sample numbers, to become variables. Each result may only record evidence on the resource's skills or
  their prerequisites (test).

**Clickable mock (validation, not production code):** `prototip/maqueta.html` embeds this file (and the skill titles)
and builds its own compact graph `G` from it; `prototip/construeix.py` does the embedding and redraws the SVG map. It
is published as a claude.ai artifact so David can walk paths, edit texts and comment on each turn (`HANDOUT.md` §4).

Hard stop after N nodes (default 8) or ~12 minutes; the rest is deferred to the next day (design: not applied yet,
and a first-day path can reach 12 turns). The student may close at any time; the conversation resumes where it was
(implemented, §12). Phase 2 lets the student also write free text, which an LLM maps onto the
same edges; the graph structure stays.

## 4. Learner model (the memory)

One JSON object, key `guia:v1` in `localStorage`, with `schema` for migrations:

```js
{ schema: 1,
  profile: { curs: "3eso" | "4eso", calc: "si" | "cap" },  // [D3]; unitat (null | "llibre:3eso-ud3" | free text): later
  goal: { kind: "obert" },                // [D2]; { kind: "examen", skills: [...], date } comes with the planner
  skills: { "<skillId>": { st: "unknown"|"gap"|"learning"|"mastered", hyp: "suspect"|"claims"|null,
                           self: lastSelfReport, ev: [{ day, r: "ok"|"learn"|"gap", code? }], errs: {code: n},
                           due: "2027-01-03", step: 2 } },          // due/step: with review.js (later)
  calib: { agree: 0, total: 0 },          // self-report vs. accuracy [S3]
  sessions: [{ day, minutes, feeling, challenge, done: [...], dialog, dema }],   // (later: compacted after 60 days)
  nSessions: 0,                           // sessions finished, ever (the code keeps only the last one in detail)
  avui: { day, minutes, feeling, challenge, done: [...] } | null,   // today's session while it lasts
  pending: { token, resource, node } | null,            // activity opened, waiting for return [R1]
  convo: { dialog, node, path } | null,
  dema: null | "<noun phrase>" }          // the plan set by today's conversation («La propera sessió treballarem …»)
```

- Goal kinds: `examen` (topic + date: the planner concentrates on that topic and its prerequisites) and `obert`
  («el que em calgui»: discovered through conversations). No "recover a pending course" goal [D2].
- `profile.curs` is required; `calc` accepts «no en tinc» (then no `calc` resources); `unitat` is optional and may be
  free text because most classes do not use the textbook [D3].

## 5. Decisions the engine makes

### 5.1 Mastery and calibration [S3]

- `mastered` = ≥ 80 % on two different days (an "ok" evidence on each). "Without having opened the worked solution"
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

### 5.3 Session planner [S1]

Input: minutes ∈ {15, 30, 45}, learner model, goal, today's date. Output: an ordered list of intents.

- Blocks of 15 min (one, two or three). Block 1: ≤ 5 min of due reviews + 10 min on the **skill of the day**. Block 2: more practice on it,
  or its prerequisite if block 1 failed. Block 3: application (`cb`, word problems) or explanation (`llibre`).
- Skill of the day = the lowest unmastered node on the path towards the goal whose prerequisites are mastered
  ("frontier").
- **Detour rule:** if a result reveals a gap two or more levels below (e.g. a scale problem fails with
  `MES_conversio_unitats`), the planner may replace the rest of the session with that root skill, and Maryam says why
  in one sentence. Detours are recorded so that the original skill is resumed afterwards.
- Resource minutes come from `resources.json`; the planner never exceeds the chosen time.

### 5.4 New conversation [D1]

`epochs.js` opens a check-in dialog ("what do you want now, how is it going") when: first visit; ≥ 14 days without a
session; the exam date has passed; three sessions in a row with negative feelings or failures on the same skill;
every ~10 sessions. This updates goal and expectations and avoids a stale plan.

### 5.5 Close of the session [S5]

One `choose` turn (`tancament`: «M'ha anat bé, la veritat», «Bastant bé, però m'he bloquejat en algun moment», «Ho he
trobat massa difícil», and apart «Necessito uns altres reptes…», which raises the level), then the end turn: «Gràcies!
Ho tinc tot apuntat. La propera sessió treballarem {dema}.» and the continuation code. A two-line summary of what
improved is planned (intent `summary`).

## 6. Engine output: intents

The engine only emits intents; narrator and UI render them. This is the seam for phase 2. Implemented
(`conversation.js` `torn()`); in phase 1 the text comes from the dialog, marks (`\n`, `\b`, `\u`) included, and
`{dema}` is already substituted:

```
{ t: "say" | "choose" | "self", node, text, options: [{ text, apart }], skill? }   // skill: self only
{ t: "activity", node, text, label, minutes, purpose, resource, url, returns }
{ t: "end", node, text }
(planned) { t: "summary", improved: [...], tomorrow }
```

The other calls: `inicia(D, model, ctx)`, `tria(D, model, i, ctx)`, `obre(D, R, model, token)`, `rebutja(D, model,
ctx)`, `retorn(D, R, model, { score?, codes?, answer?, font? }, ctx)`; each returns a new model. `font: "alumne"`: the
student said how it went and nothing measured it (until step 4, §12): the conversation follows the matching result,
but its evidence is turned into hypotheses (`comHipotesi`: ok, learn → claims; gap → suspect). `ctx = { day }`: the engine
never reads the clock. A return matching no result goes to `defaults.noMatch` (the session closes, the plan becomes
`noMatch.tomorrow` if none was set).

## 7. Return protocol with sibling sites [R1]

1. The tutor opens `<activity url>&tutor=<token>` (token: 8 random base32 characters, stored in `pending`).
   Implemented in `js/io/launch.js`; the siblings ignore `tutor=` until they implement steps 2–3.
2. With `?tutor=` present, `operacions` and `repas` show, at the end, a button «Torna a la Maryam». Without it, nothing
   changes in those sites.
3. The button opens `https://guia.step-quiz.net/#r1.<app>.<payload>`, the payload in base64url JSON:
   `{ tk, act, n, ok, items: [[id, ok, errCode?]...], sol: openedSolution }`.
4. `retorn.js` accepts it only if `tk` matches `pending.token`, ignores it otherwise (no double counting, no forged
   links from other students). The destination host is hard-coded in the siblings; nothing else is accepted.
5. `llibre` and `calc` do not return: when the student comes back, Maryam asks «Ho has fet?» (no check questions) [R3].

Changes needed in siblings (small, guarded by `?tutor=`): a shared snippet `tutor-retorn.js` per repo, and one call at
the end of each activity's results screen.

## 8. Continuation code [A4]

Implemented in `js/io/codec.js` (pure): `codifica(model, cat)` and `descodifica(text, cat, nouModel)`, with
`cat = catalogue(skillIds, errorCodes, dialogs)`. A code that cannot be read gives an error key (`curt`,
`lletres`, `versio`, `illegible`, `equivocat`); the sentence for the student is `T.codi_<key>` (`templates.ca.js`).
Limits: 127 error codes, 255 plans, days 2026-01-01 + 0…65535; a value that does not fit is refused, never cut. Bit fields (no deflate: the packing is already small), a version
byte first and a CRC-16/CCITT last, written in base32 Crockford in groups of 4 («0640-001G-2NW8-…»). Reading forgives
lower case, spaces, O for 0 and I/L for 1; every one-character change is detected (test).

What travels: profile, calibration (≤ 63), number of sessions and the last one (day, minutes, feeling, challenge),
tomorrow's plan, and per skill known: state, hypothesis, self-report, up to 7 error codes with counts ≤ 7, the last
two "ok" days and the last evidence. What does not: a conversation halfway through, an opened activity, older
sessions. A decoded model gives every skill the same state (`mastery.estat`) and re-encodes to the same code (test).
Length: ≤ 118 characters over 1 232 simulated codes (target ≤ 200). Text only, no QR [A4].

Positions, so append-only: skill ids in `skills.json` order, error codes in `errors.json` key order (same discipline
as `repas/tools/codi-ordre.json`), and plans in the order the dialogs' `tomorrow` phrases first appear (editing a
phrase is fine; removing or reordering one changes old codes' plan, which then falls back to none). The same code
will later feed the teacher analyser [P2].

## 9. Phase 2 hooks (AI) [P4]

- `narrator.js` interface: `render(intent, ctx) → Promise<{text, options}>`. The LLM implementation receives the intent,
  the dialog turn and anonymised context (skill ids, error codes, never names), and must return the same shape.
- `interpret(text, turn) → {errorCode|null, correct|null}` for free-text answers; phase 1 has no free text.
- Worker: Cloudflare Pages Function `/api/narrate`, key as a Pages secret, rate limit per anonymous id, timeout →
  template fallback. Socratic "No ho entenc" chat per skill, as in `tutor-div`.

## 10. Tests

Implemented now: `tests/run-all.js` (skill graph, error catalog), which also runs `tests/ui.js` (the narrator's marks
and escaping, every view of the screen, every template used and none missing, the copies in `index.html`, `VERSIO`
in sync, the activity addresses), `tests/resources.js` (ids, host
per app, no `tutor=`, skills exist, `llibre`/`calc` never return) and `tests/dialogs.js` (every dialog:
schema, every target exists, every node reachable from `start` and able to reach an end, skills and error codes exist,
every skill stays inside the prerequisite closure of the dialog's top skills, text marks paired) and `tests/maqueta.js`
(the mock's script parses, no identifier named `claude`, the embedded dialog is an exact copy of the file, the map is
up to date) `tests/io.js` (codes: 400 simulated students over up to 5 sessions, each continuing from its own code; length;
typos; store: broken JSON, unknown schema, full or missing storage) and `tests/engine.js` (engine modules are pure; every path of every dialog — 16 272 for the first
day — walked by the engine to an end with the intended result chosen at each activity; the rules of `coincideix`,
`noMatch`, «Ara no», profile, calibration, self-report, challenge and mastery). Planned:

every check is covered by ≥ 1 resource, planner never exceeds minutes, review state transitions, old-code
compatibility (once a second code version exists), `retorn.js` rejects wrong tokens. Plus ESLint/Prettier as in
`operacions`. The screen is also checked in a real browser (Playwright) before each delivery; that script is not in the
repository yet.

## 11. Prototype content (draft, to be reviewed by David sentence by sentence)

Skills (20), all inside `domain: "algebra"` except the integer roots. The table gives a working title; the reviewed
student-facing titles and the checks are in `content/skills.json`, which wins:

| id | title | recu saber | prereq |
|---|---|---|---|
| `ent.recta` | Ordenar enters i situar-los a la recta | 2eso-num-enters | — |
| `ent.suma-resta` | Sumar i restar enters | 2eso-num-enters | ent.recta |
| `ent.mult-div` | Multiplicar i dividir enters (regla dels signes) | 2eso-num-enters | ent.suma-resta |
| `ent.prioritat` | Operacions combinades amb enters | 3eso-num-enters | ent.mult-div |
| `ent.distributiva` | Propietat distributiva amb nombres | 3eso-num-enters | ent.mult-div |
| `alg.traduir` | Traduir un enunciat a una expressió | 2eso/3eso-alg-llenguatge | — |
| `alg.valor` | Valor numèric d'una expressió | 3eso-alg-llenguatge | ent.prioritat |
| `alg.reduir` | Reduir termes semblants | 3eso-alg-llenguatge | ent.suma-resta |
| `alg.parentesis` | Treure parèntesis (distributiva amb lletres) | 3eso-alg-llenguatge | ent.distributiva, alg.reduir |
| `alg.eq.solucio` | Comprovar si un nombre és solució | 3eso-alg-llenguatge | alg.valor |
| `alg.eq1.un-pas` | ax = b, x + a = b | 3eso-alg-equacions | ent.mult-div |
| `alg.eq1.dos-passos` | ax + b = c | 3eso-alg-equacions | alg.eq1.un-pas |
| `alg.eq1.dos-membres` | La x als dos membres | 3eso-alg-equacions | alg.eq1.dos-passos, alg.reduir |
| `alg.eq1.parentesis` | Equacions amb parèntesis | 3eso-alg-equacions | alg.eq1.dos-membres, alg.parentesis |
| `alg.eq1.problemes` | Plantejar i resoldre un problema | 3eso-alg-equacions | alg.traduir, alg.eq1.dos-membres |
| `alg.sis.solucio` | Comprovar si un parell és solució d'un sistema | 3eso-alg-sistemes | alg.eq.solucio |
| `alg.sis.substitucio` | Mètode de substitució | 3eso-alg-sistemes | alg.eq1.parentesis |
| `alg.sis.reduccio` | Mètode de reducció | 3eso-alg-sistemes | alg.eq1.dos-passos |
| `alg.sis.grafic` | Interpretació gràfica i nombre de solucions | 3eso-alg-sistemes | alg.sis.solucio |
| `alg.sis.problemes` | Plantejar i resoldre un problema amb dues incògnites | 3eso-alg-sistemes | alg.traduir, alg.sis.substitucio |

Resources in use: `content/resources.json` (§3.2). Candidates not yet catalogued: `operacions` → `enters-ordenar`,
`prioritat`, `sistemes-equacions`; `repas` → full 1 (`full1-enters`), full 5 (`full5-sistemes`); `llibre` → 3eso
units; `calc` → `eso-quadrat-negatiu` (sign of a squared negative); `cb` → items with `sentit: "algebraic"`.

## 12. The screen — `index.html` [D1, A4]

`index.html` + `css/guia.css` + `js/app.js` (wiring), `js/ui/screen.js` (views), `js/voice/` (marks, sentences).
It needs a web server (ES modules and `fetch` do not work from `file://`): Cloudflare Pages, or locally
`python3 -m http.server` in the repository root and http://localhost:8000.

- **One thing at a time.** Each view is Maryam's message (avatar «M», her name, the text with its marks) and what the
  student can do: buttons for the options (an `apart` option below a dashed rule), an activity card, the code.
  «← Enrere» undoes the last step of this visit; the footer has «El meu codi», «Començar de nou» and «Versió N».
- **Where it starts.** First visit: the dialog's first turn, with «Ja he parlat amb la Maryam en un altre
  ordinador» (type a code). A conversation left halfway, even on another day: the same turn. An opened activity: the
  waiting view. Today's conversation finished: its end and the code. A finished conversation from another day, or a
  code just typed: «Hola de nou!», yesterday's plan, «D'acord, comencem» (the first-day dialog again: there is no
  planner yet) and «No sóc jo: vull començar de zero» (shared computers).
- **Activities.** «Som-hi» is a plain link (new tab) to the resource's address with `tutor=<token>`; the click notes
  `pending`. Back on the page, the waiting view: «Torna a obrir l'activitat», and how it went. Until the siblings
  return results (step 4), for a resource that returns the student picks «Les he fet totes bé» (score 1), «N'he fet
  bé la majoria» (0.8), «M'he equivocat en bastantes» (0.4), all sent with `font: "alumne"`, or «No l'he pogut fer»
  (= «Ara no»). Results that branch on an error code cannot be reached this way: a low score goes to `noMatch`. For a
  resource that does not return (`llibre`), the options are the results' `sim` («Ho he fet», «No he pogut»).
- **`#prova`** (or `?prova=1`): the waiting view adds the mock's violet box with every result's `sim`, sent as a
  measured result, to walk every branch. Not visible without it.
- **Memory.** The model is saved after every step (`store.js`); without storage, a notice says so and the day still
  works. Codes: shown at the end and under «El meu codi», with «Copia el codi».
- **Robustness.** If the first view is not drawn within 10 s (a file that did not load, an old browser that fails on
  the modules), a notice asks to reload; `nomodule` browsers get their own notice; content that cannot be loaded
  shows «No he pogut carregar la conversa» with the technical reason underneath.
- **Accessibility.** Real buttons and links, 44 px+ targets, visible focus, focus moved to Maryam's message after each
  step, light and dark themes (`prefers-color-scheme`, or `data-theme` set by a host page), reduced motion respected.
- **Preview.** Until Cloudflare Pages serves it, the same files are published as a claude.ai artifact
  («Guia: la Maryam (previsualització)», `HANDOUT.md` §4).
