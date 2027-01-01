# Architecture annex — Engine decisions and intents

Sections: §5, §6. Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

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
day again from the next session). **And the three well done, some or all at the second attempt → «hold» too, never a
`gap`** (David, 2027-01-01: «qui ho resol al segon intent també en sap»; `repas.notaRepas` gives 0.9, between 2/3 and 1, so
the dialogs have a turn for it). One question not well done with at most one at the first attempt is a `gap`, as before. A student at 50 %
(and 50 % at the second attempt) goes back 39 % of the times, not 50 %. With 2 of 3 to pass (step 4 as first written), a student who gets half the equations
right passed half the reviews; with these outcomes such a student advances 12 % of the time, one at 90 % 73 %. Not
reviewed: levels only assumed from the start (each is checked once, `repasSuposat`), level 6 (a repàs worksheet of 12
minutes) and a detour's prerequisites. A step recovered in a flexible first activity is reviewed as one mastered that day
(§4.1, «The flexible first activity»).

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
