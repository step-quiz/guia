# Architecture annex — Content model

Sections: §3. Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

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

Built by `node scripts/temes.mjs` (with `content/temes.json`): each topic's own resources are in its file,
`content/temes/<id>.json` (`recursos`), the shared ones and those no topic names in `content/temes/recursos.json`;
`tests/temes-fonts.mjs` checks that the built files are up to date. Readers load only the two built files.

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
an option, a result or `defaults` are not. 19 of the 22 keys are used by today's three dialogs; `skill`, `araNo` and `activity`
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
| `ultima` | `say`, `choose`, `self`, `activity`, `pla` | Wording used when the next session is the season's last one (`tanca.ultimaProxima`): only the final test is announced. |
| `despresProva` | `say`, `choose`, `self`, `activity`, `pla` | Wording used straight from the topic's level test, the last thing done today (`temps`: «Gràcies! Ja sé per on començar.» before the question). |
| `tornat` | `pla` | Wording of a worked example of a step the student has already worked on (the plan's `tornat`): it is no «pas nou». |
| `noHoVeia` | `pla` | Wording of the worked example of the step where the flexible first activity left a student whose last word on its explanation was «Encara no ho veig clar» (the plan's `noHoVeia`; `base.noHoVeia`). |
| `tornaBe`, `tornaMal` | `pla` | Wordings of «el pas següent» tried another day, when it went well or badly (the plan's `torna`). |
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
`mecanismeRegles` (`regles`, the rules of `REGLES`: `segueix`, `minuts` (today's minutes already chosen: exit `dits`), and `pla` for a `pla` node, which carries `args: { pas }` and the exits `buit`, `tandes`, `araNo`); each returns the node to go on from, or `null` when it has nothing to say. `exigeixNode` is the only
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
  "hold" for a spaced review of 2 of 3 or of 3 with a second attempt, never a dialog; calibration is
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
