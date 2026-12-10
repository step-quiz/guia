# ARCHITECTURE — `guia` (tutor: Maryam), draft 0

Cold-start technical reference for the daily tutor at `guia.step-quiz.net`. Status: **design draft, no code yet**.
Every decision below traces to David's review (artifact «Tutor Step Quiz: decisions de disseny», point ids in
brackets, e.g. [D1]). When code exists, the code is ground truth and this file must follow it.

## 0. Purpose

Students find the Step Quiz sites "too much": they do not know where to start. The tutor is the single entry point.
Every day the student opens it, says how much time they have (20 / 40 / 60 min), and gets **one thing at a time**: a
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
- Versioning: a single `VERSIO` constant + `?v=` on every served asset (as in `calc`), checked by a test.

## 2. Layers

```
content/   (JSON, hand-authored, reviewed by David)      ← what exists
  skills.json        skill graph (nodes + prerequisite edges)
  resources.json     catalog of activities in sibling sites, per skill [R2]
  probes/*.json      tutor-native one-screen questions (MCQ), per skill
  errors.json        error-code catalog (shared vocabulary) [A3]
  dialogs/*.json     conversation scripts (graph of turns) [D1]

js/engine/ (pure ES modules, no DOM)                      ← what to do
  model.js           learner model: read/update, schema version, migrations
  evidence.js        turns raw results (probe answers, returns) into evidence records
  mastery.js         skill state machine + calibration (self-report vs accuracy) [S3]
  conversation.js    walks a dialog script over a subgraph of skills [D1]
  planner.js         builds today's session for 20/40/60 min [S1]
  review.js          spaced repetition scheduler [S2]
  epochs.js          decides when to open a "new conversation" (re-check goals) [D1]
  intents.js         the only output vocabulary of the engine (see §6)

js/io/                                                     ← side effects, thin
  store.js           localStorage, versioned key, try/catch, quota handling
  codec.js           continuation code encode/decode [A4]
  retorn.js          parse and validate results coming back from sibling sites [R1]
  launch.js          build outgoing activity URLs from resources.json templates

js/voice/                                                  ← how it is said
  narrator.js        interface: intent → text (+ options)
  templates.ca.js    phase-1 implementation (fixed Catalan sentences)
  (phase 2) llm.js   same interface, calls the Worker; falls back to templates on any error

js/ui/                                                     ← one thing at a time
  screen.js          renders one turn: Maryam's message + 1 to 4 choices, or one activity card
  map.js             the skill map that lights up [S5]
```

Dependency rule: `ui → voice → engine ← io`. The engine never imports `io`, `voice` or `ui`. An `app.js` wires them.

## 3. Content model

### 3.1 Skill graph — `content/skills.json` [A2]

```json
{ "id": "alg.eq1.dos-membres",
  "title": "Equacions (nivell 3)",
  "curs": "3eso", "sentit": "algebraic",
  "recu": ["3eso-alg-equacions"],
  "prereq": ["alg.reduir", "ent.suma-resta"],
  "domain": "algebra",
  "checks": ["Resoldre equacions amb termes en x als dos membres: 3x − 4 = x + 6.",
             "Reconèixer una equació sense solució o amb infinites solucions."],
  "probes": ["p.eq1.dos-membres.1", "p.eq1.dos-membres.2", "p.eq1.dos-membres.3"],
  "errors": ["EQ_transposicio_signe", "ENT_signe_resta"] }
```

- `title` is **student-facing and shown verbatim**: on the skill map, in the end-of-session summary («Avui has
  millorat: …») and in «Demà: …». Plain words for a 2n–4t ESO student. Changing it changes no behaviour.
- `checks` are **internal** (never shown to students; later visible in the teacher view [P2]). Each check is one kind
  of question; the skill's probes must cover every check, and mastery (§5.1) is measured on probes spread across the
  checks. Changing a check changes which questions get written and what "mastered" means.
- The engine uses only `id`, `prereq`, `domain` and the probe/resource links: no text is ever parsed.

- `recu`: the backbone is `recu/assets/js/mapa.js` (the departmental *Repartiment de continguts ESO 2025-26*,
  course → sentit → saber). A tutor skill is a **finer** node inside one saber; every skill points to its saber(s), so
  course-level reports and the teacher analyser [P2, later] can aggregate.
- `domain`: coarse entry areas used by the first conversation ("aritmètica", "àlgebra", "mesura", "geometria",
  "estadística"…). The first diagnostic only chooses a domain and a starting node, never the whole map [D1].
- Edges point to prerequisites. The graph is a DAG (test). Roots may be primary-level skills.

### 3.2 Resource catalog — `content/resources.json` [R2, S4]

```json
{ "id": "op.equacions.passos",
  "app": "operacions",
  "url": "https://step-quiz.net/equacions.html?mode=passos&n=5",
  "skills": ["alg.eq1.dos-membres"],
  "role": "practice",
  "minutes": 10,
  "returns": true }
```

`role` follows the agreed split [S4]:

| app | role | returns a result |
|---|---|---|
| `repas` | `measure` (feedback per wrong option, error tags) | yes [R1] |
| `operacions` (step-quiz.net) | `practice` (step by step; `exemple` mode when blocked) | yes [R1] |
| `llibre` | `explain` (when the student says "no ho vaig entendre" / "no ho he fet mai") | no: «Ho has fet?» only [R3] |
| `calc` | `calc` (when the error is a calculator error, or before a computation-heavy skill) | no [R3] |
| `cb` | `apply` (real competency-test items; has its own `errors.json`) | later |
| `recu` | content source: its generators (`tools/genera.js`) can feed tutor probes | n/a |

The catalog lives in this repo at first; later each sibling may export its own `cataleg-tutor.json` and a test will
check that every URL still exists [R2].

### 3.3 Probes — `content/probes/*.json`

One-screen MCQ owned by the tutor (used in conversations and reviews, where a full activity is too long). **Generated**
by `tools/preguntes.py`, never edited by hand: the script verifies every numeric answer with sympy (the correct option
equals the truth, no wrong option does) and refuses unknown error codes or checks with fewer than two probes.

```json
{ "id": "alg.eq1.dos-membres.1.1", "skill": "alg.eq1.dos-membres", "check": 1,
  "stem": "Resol: 3x − 4 = x + 6",
  "options": ["x = 5", "x = 1", "x = 10", "x = 5/2"],
  "errors": [null, "EQ_TRANSPOSICIO_SIGNE", "EQ_AILLAMENT_INCOMPLET", "ALG_COEF_SIGNE"],
  "auto": true }
```

- `options[0]` is always the correct one; the UI shuffles at display time.
- `check` (1-based) ties the probe to one line of the skill's `checks`; mastery (§5.1) samples across checks.
- `auto: false` marks conceptual questions that sympy cannot verify; they are reviewed by hand.
- Texts are plain Unicode (−, ·, x², ½) for the prototype; KaTeX can come later without changing the format.

### 3.4 Error catalog — `content/errors.json` [A3]

Codes `<AREA>_<misconception>` (`ENT_`, `ALG_`, `EQ_`, `SIS_`, `GEN_`), in the style of `tutor-div`. Each entry has
`nom` and `desc` (internal), `missatge` (**shown to the student** after choosing a wrong option: one short sentence),
and two mapping lists, `repas` (tags of `repas/tools/tax`) and `cb` (codes of `cb/errors.json`), so that results coming
back from those sites land in the same vocabulary. A gap is stored as **(skill, error code)**, not just "skill failed".

### 3.5 Dialog scripts — `content/dialogs/*.json` [D1]

A dialog is a small graph of turns. A turn is one of:

- `say` — one short message, one button («D'acord»).
- `choose` — one question, 2–4 short phrases to pick (never emoji faces) [S5].
- `self` — the four self-report answers taken from `repas` (`domino`, `oblidat`, `no_entes`, `mai`).
- `probe` — one probe; the next turn depends on correct / error code.
- `goto` — jump by condition on the learner model.

The walk over a dialog is a **path through a subgraph of the skill graph**: on failure descend to a prerequisite, on
success climb or stop. Hard stop after N turns (default 8) or ~12 minutes; the rest is deferred to the next day. The
student may close at any time; the conversation resumes where it was.

Phase 2 replaces `say`/`choose` text with LLM output and allows free-text answers, interpreted into the same codes;
the script structure stays.

## 4. Learner model (the memory)

One JSON object, key `guia:v1` in `localStorage`, with `schema` for migrations:

```js
{ schema: 1,
  profile: { curs: "3eso", calc: "fx-82SP CW" | "cap", unitat: null | "llibre:3eso-ud3" | "text lliure" },  // [D3]
  goal: { kind: "examen", skills: [...], date: "2027-01-20" } | { kind: "obert" },                       // [D2]
  skills: { "<skillId>": { st: "unknown"|"gap"|"learning"|"mastered", ev: [...], errs: {code: n},
                           self: lastSelfReport, due: "2027-01-03", step: 2 } },
  calib: { agree: 0, total: 0 },          // self-report vs. accuracy [S3]
  sessions: [{ day, minutes, done: [...], feeling }],   // compacted after 60 days
  pending: { token, resource, startedAt } | null,       // activity opened, waiting for return [R1]
  convo: { dialog, turn, epoch } | null }
```

- Goal kinds: `examen` (topic + date: the planner concentrates on that topic and its prerequisites) and `obert`
  («el que em calgui»: discovered through conversations). No "recover a pending course" goal [D2].
- `profile.curs` is required; `calc` accepts «no en tinc» (then no `calc` resources); `unitat` is optional and may be
  free text because most classes do not use the textbook [D3].

## 5. Decisions the engine makes

### 5.1 Mastery and calibration [S3]

- `mastered` = ≥ 80 % on two different days, without having opened the worked solution.
- Calibration: each time the student self-reports `domino` and then answers, `calib` records whether they agreed.
  Reliability r = agree / total (only after ≥ 5 cases). If r ≥ 0.8, a `domino` self-report plus one correct probe is
  accepted as `mastered` on a single day (the spaced review confirms it later). A sincere, consistent student moves
  faster; an over-confident one gets the normal path.

### 5.2 Spaced review [S2]

Mastered skills return at +2, +7, +21, +60 days (`step` 0..3). A review is one probe, not an activity. A failed review
puts the skill back to `learning` with the error code recorded.

### 5.3 Session planner [S1]

Input: minutes ∈ {20, 40, 60}, learner model, goal, today's date. Output: an ordered list of intents.

- Blocks of 20 min. Block 1: ≤ 5 min of due reviews + 15 min on the **skill of the day**. Block 2: more practice on it,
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

One `choose` turn with short phrases («M'ha anat bé», «M'he encallat en un punt», «Massa difícil», «Massa fàcil»),
a two-line summary of what improved, and «Demà: …».

## 6. Engine output: intents

The engine only emits intents; narrator and UI render them. This is the seam for phase 2.

```
{ t: "say", key: "welcome.first" , vars: {...} }
{ t: "choose", key: "close.feeling", options: ["bé","encallat","dificil","facil"] }
{ t: "self", skill }
{ t: "probe", id }
{ t: "activity", resource, minutes, token }
{ t: "review", probe }
{ t: "summary", improved: [...], tomorrow: skill }
```

## 7. Return protocol with sibling sites [R1]

1. The tutor opens `<activity url>&tutor=<token>` (token: 8 random base32 characters, stored in `pending`).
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

`codec.js` packs the learner model (skills as indices into `skills.json` order, states in 2 bits, due dates as day
offsets, error counts capped) into bytes, deflate, base32 (Crockford, no ambiguous letters), groups of 4 plus a CRC-16.
Target ≤ 200 characters for the prototype. Text only, no QR [A4]. The skill order is append-only (same discipline as
`repas/tools/codi-ordre.json`) so old codes stay valid. The same code will later feed the teacher analyser [P2].

## 9. Phase 2 hooks (AI) [P4]

- `narrator.js` interface: `render(intent, ctx) → Promise<{text, options}>`. The LLM implementation receives the intent,
  the dialog turn and anonymised context (skill ids, error codes, never names), and must return the same shape.
- `interpret(text, turn) → {errorCode|null, correct|null}` for free-text answers; phase 1 has no free text.
- Worker: Cloudflare Pages Function `/api/narrate`, key as a Pages secret, rate limit per anonymous id, timeout →
  template fallback. Socratic "No ho entenc" chat per skill, as in `tutor-div`.

## 10. Tests

`node tests/run-all.js`: graph is a DAG, every skill has ≥ 3 probes and ≥ 1 resource, every error code exists,
planner never exceeds minutes, mastery and review state transitions, codec round-trip and old-code compatibility,
`retorn.js` rejects wrong tokens, `VERSIO` in sync. Plus ESLint/Prettier as in `operacions`.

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

Candidate resources: `operacions` → `enters-ordenar`, `enters`, `prioritat`, `llenguatge-algebraic`,
`expressions-algebraiques`, `equacions`, `sistemes-equacions`; `repas` → full 1 (`full1-enters`), full 5
(`full5-primer_grau`, `full5-sistemes`, `full5-problemes`); `llibre` → 2eso ud4, 3eso ud3, 3eso ud5; `calc` →
`eso-quadrat-negatiu` (sign of a squared negative); `cb` → items with `sentit: "algebraic"` (16 of 2n, 35 of 4t).
URL parameters per activity still to be verified against each site's code.
