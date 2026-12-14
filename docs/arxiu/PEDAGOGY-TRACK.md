# PEDAGOGY-TRACK.md — Maryam's pedagogy, steps 1–5 (guia page versions 39 → 44), for a cold-start evaluator

> **Note added in page version 47 (2026-12-13).** This track worked on version 39 while the repository went on to
> version 46 through another track (`AUDIT-MERGED-v39.md`). Its «versions 40–44» are this track's own numbers, not the
> repository's: `GUIA_pedagogy.ZIP` cannot be uploaded (23 of its 28 files changed meanwhile) and is ported by hand.
> Version 47 ported step 1 (the chapter rule, with `aLAtzar` as the floor) and step 3's faults A and B, plus the
> review worksheet's `learn`; the rest comes next, with David's changes (HANDOUT §0, review artifact «Mates-PRO ·
> Agents A i B»). Figures corrected: repas has 56 blocks, not 59. **Version 48 ported the rest** (steps 2–5) with
> David's changes: the review comes at the end of the chapter whenever it is due, «Ara no» only skips it, only a first
> attempt counts, three outcomes (3/3 ok, 2/3 «hold», ≤ 1 gap), never closed (every 60 days after the fourth); «baixa»
> keeps the test's level and the corrected one apart (`corregit`) and the gain is measured from the test; three texts
> of step 2 rewritten (B4). Where this file and `ARCHITECTURE.md` §4.1, §5.2 disagree, those and the code win.

Written 2026-12-13 at the end of one long working conversation between David (the owner: maths teacher, ESO and
Batxillerat, Catalonia) and Claude. It records **what was studied, what was found, what David decided, what was
changed, how it was tested, and what is still uncertain**, so that an AI starting cold can evaluate the work.
Everything student-facing is Catalan; this file, like every `.md` here, is English. Code is ground truth: where this
file and the code disagree, trust the code and report the difference.

---

## 0. Orientation

| Item | Value |
|---|---|
| Product | `guia` = Maryam, a deterministic tutor (no AI in phase 1) that routes a student, day by day, to activities of sibling sites and reads back what they return. Public URL: `https://guia.step-quiz.net/`. |
| Siblings touched | `operacions` (step-quiz.net: equation sets, level test, «Mira com es resol» worked solutions). Read only: `repas` (worksheets; ground truth for a curriculum map comparison). |
| Baseline | guia **page version 39** as uploaded by David (`guia-main_1.zip`; identical code to the earlier upload except `AUDIT-v38.md`). operacions at `main` as cloned on 2026-12-13. |
| Result | guia **page version 44**. |
| Deliverables | `GUIA_pedagogy.ZIP` (cumulative, all guia changes since v39, paths from repo root); `OPERACIONS_pedagogy.ZIP` (7 files, operacions repo root); `sim-guia.zip` (the simulator, outside both repos); this file (also inside `GUIA_pedagogy.ZIP`). |
| Upload order | `GUIA_pedagogy.ZIP` first, then `OPERACIONS_pedagogy.ZIP`: an old guia opens the new level test with `totaloperations=10`, which caps it at 10 questions (level 3). New guia + old operacions is safe (old test, still read correctly). |
| Read next | `HANDOUT.md` §0 (state + plan), `ARCHITECTURE.md` §4.1 (series/chapters: «Down to the prerequisites», «Fair placement»), §5.2 (spaced review), `CHANGELOG.md` (versions 40–44). |

Process rules that governed the work (from David's preferences and `CLAUDE.md`): Catalan with David; every decision
asked with a multiple-choice dialog, recommended option first; propose before implementing; every new student text
approved by David; documents updated in the same change; tests run and reported before delivering; ZIPs rooted at
the repo root. David asked explicitly for **no review artifact** in this conversation, so all review happened in chat.

**A caution for the evaluator.** David chose the option Claude marked «(Recomanat)» in every dialog of steps 1–5.
The recommendations therefore carry the weight of the decisions; scrutinise them, not only their implementation.

---

## 1. The study: four student types and a simulator

### 1.1 Student archetypes (defined by David)
- **T1** many difficulties, poor retention.
- **T2** difficulties, but steady improvement with practice.
- **T3** does not need the reinforcement: reasonably good, not perfect.
- **T4** answers at random to finish quickly.

### 1.2 The simulator (`sim-guia.zip`: `sim/sim.mjs`)
Drives the **real** engine (`js/engine/*.js` with `content/*.json`) day by day over a school term (2027-01-11 →
2027-06-18, `content/calendari.json` holidays), as a student clicking options and returning activity results in the
real return-protocol shape (`preguntes[]` with `encert`, `intents`, `ajuda`, `segons`, `codis`, `nivell`; `durada`,
`visible`, `pauses`). The hidden student: a latent probability of a well-done question per skill (`x[skill]`), a
learning rate per question (`lr`), learning from worked solutions (`lrRes`), forgetting towards the base per day away
(`ret^gap`), seconds per question, attendance, quitting, declining, error-code preferences. Equations' success also
depends weakly on the integer skill (`0.7 + 0.3 · x[ent.suma-resta]`).

**What it can and cannot tell.** All student parameters are invented. It is valid for **structural** findings
(what Maryam does, which paths exist, rules that never trigger, loops, deadlocks, rules that contradict each other)
and for **relative** comparisons between engine versions on the same simulated students and seeds. It is **not**
evidence of learning efficacy (e.g. that mastering integers helps a real T1 with equations: that causal link is
invented in the model). Monte Carlo runs: 30–40 seeds per type and session length.

Other tools: `sim/prova.mjs` (6,000 synthetic students, five-level test designs), `sim/detect.mjs` (T4 rules),
`sim/mc2.mjs` (season statistics), `sim/resum.mjs` (one line per session).

### 1.3 Own corrections during the work (the evaluator should know)
- The first simulator gave T1 integer error codes (`ENT_*`) as dominant. **Invented**: step-quiz.net's equation sets
  can only return `EQ_TRANSPOSICIO_SIGNE` and `EQ_SIGNE_COEFICIENT` (`content/errors.json`). Corrected in step 2;
  the simulator now emits only the codes each activity can really send.
- Claude claimed «the level test places T3 below its level». **Wrong**: measured properly (step 3), the old test
  erred both ways and mostly **above** (30 %).
- `sim/mc.mjs` (not shipped) counted «nou» as «no»; replaced by `mc2.mjs`.
- The first T4 detector rules used scattered error codes as a signal; with real equation data (two codes) that
  signal barely exists. Redesigned in step 5 on time and score only.

---

## 2. Phase 0: reading of the pedagogical and discursive logic (no code changes)

Findings reported to David (still open unless a step below says otherwise):
1. `recu` is not a student tool: it is the department's curriculum map behind the skill graph (128 skills). The
   student sees `operacions` (practice, «Mira com es resol»), `repas` (worksheets explaining each error), `llibre`
   (explanation, no return: only «Ho has fet?»). `calc`, `cb` are planned, not connected.
2. Maryam never asks maths herself (axiom): the student describes himself; that is a hypothesis; evidence comes back
   from siblings as (skill, error code) pairs.
3. **Voice**: «Em dic / Et proposo / Penso» (I) mixed with «Creiem / Ja ho veiem / t'explicarem» (we). Unresolved.
4. **Praise before evidence**: «Magnífic», «Les equacions et surten molt bé!» answer a self-report, not a result.
5. **Thresholds**: 100 % (check activities), 80 % (chapters, mastery), 60 % (practice) are purpose-dependent but not
   stated anywhere; a 4/5 with no tagged error ends in «Ho tinc apuntat» without evidence.
6. In chapters Maryam does not name the error (David's decision P9): «Aquesta tanda t'ha costat» only.
7. **Fixed script**: in a simulated T1 at 15 minutes, «Ara tu resoldràs…» appeared 45 times in 42 sessions.
8. The close («Com creus que t'ha anat?», «Necessito uns altres reptes») is stored but never changes the plan
   (`temporada.js` does not read it): only words are added to tomorrow's sentence. Open (step 6).

### 2.1 Curriculum map comparison (`MapFromWeb (Copy).html` vs `step-quiz/repas`)
The HTML is a 142-node prerequisite map of the Catalan curriculum (1r ESO → 2n Batx, in Spanish). Against repas
(12 worksheets, 56 blocks, 15 diagnostic skills in curriculum order): every block but conditional probability has a node; 36 of 83 ESO nodes have no repas block (expected: repas is selective); no real order
conflicts (apparent ones come from granularity; one dubious edge: progressions ← equations with denominators); its
**courses run one or two years ahead** of the department's distribution (`recu`): 2nd-degree equations and linear
systems in 2n ESO (recu: 4t and 3r), notable identities in 2n (recu: 4t). Verdict given: usable as a prerequisite
reference, not as a source of courses. Nothing was changed because of it.

---

## 3. Step 1 — a chapter that fits the time chosen (page version 40)

**Problem (from the code, independent of parameters).** A chapter needed ≥ 15 active minutes and ≥ 1 activity
(`compta`, A4). With 15 minutes chosen the plan offers one set (`limitTandes` = ⌊minutes / 15⌋, P5), and
«Mira com es resol» adds no active minutes (it returns nothing; Maryam's page is hidden meanwhile). So a 15-minute
student had to spend ≈ 2.5 min per question to make a chapter, and read «Avui no compta com a capítol» daily.
Simulated: 2–11 % of the sessions of 15-minute or quick students counted.

**Decision (David).** A chapter = **today's plan done, or the old rule** (15 active minutes + an activity); a floor
against random answers, **median ≥ 10 s per question** (replaced in step 5 by «quick and ≤ 2 of 5 well done»,
which spared very quick good students); and fix the review worksheet (below) in the same step.

**Implementation.** `temporada.planFet(sessio, R)`: ≥ 1 finished set (a returning resource, not a `parcial` visit),
the plan not left by the student (`avui.plantat`, set by «Ara no» (`conversation.rebutja`), by leaving through the
`obert`/`pocs` nodes, or by a set back with too few questions twice (`comAraNo`)), median of `segons` ≥ `SEGONS_MIN`
= 10 (fallback: the sets' `durada` per question; `durada` includes page loading and does not stop T4, which is why
`segons` is used). `registra(…, pla)`, `tancaSessio(…, R)`. New text `T.fetNoSerie`/`T.fetNoSimple` (approved).

**Fault fixed in the same step.** The chapters' review worksheet (`pas: "consolida"`, 3 skills of 3 levels) wrote
`gap` on all three below 80 %: one 3/5 took Maryam's mastered level from 5 to 1 (reproduced on the real engine).
Now it writes `learn` (keeps mastery). `conversation.retorn`.

**Effect (simulated, % of sessions that count).** T1 15' 9 → 73, T2 15' 2 → 96, T3 15'/30' 11 → 98/97, T4 0 → 0.
Nobody counts fewer than before (the old route is kept).

**Side finding.** Once chapters count, seasons really end at 6/9/12 chapters; with 15 minutes that is 6–12 sets.
David chose not to change season length (step 2 was needed first: more chapters did not help T1 at all).

---

## 4. Step 2 — down to the prerequisites when a level stalls (page version 41)

**Problem.** In chapters Maryam never offered a prerequisite activity; with 24 chapters T1 still gained 0 levels.
**Key fact**: equation sets never return integer error codes, so «the dominant error is from a lower skill» cannot be
detected. The signal chosen is **the level stalling**.

**Decision (David).** Trigger: the last **3 sets** on the level below 80 % (`TANDES_FLUIXES`); return when the
prerequisite is **mastered (80 % on two days) or after 3 days** of practice; level 5 without prerequisite for now;
seven texts as proposed.

**Implementation.** `content/temes.json`: `prerequisit` per level (1–3 `op.enters`, 4 `op.expressions.distributiva`,
6 `op.llenguatge-algebraic`, 5 none: fractions/l.c.m. have no verified activity) and `prerequisits` (the student's
words, `{prerequisit}`). `temporada.planifica` steps `comprova` (one set of the prerequisite when the level stalls,
once a level a season, `temporada.comprovats`; skipped if its last set was ok) and `desvia` (sets of it while
`temporada.desviacio(model)` is under way); `temporada.comprovat`, `fluixes`, `DIES_DESVIACIO`; effect
`{ temporada: { comprova: "desvia" | "be" } }`; `capitol.json` nodes `desvia`, `desviaBe`, `desviaMal`, `desvia2`,
`comprova`, `comprovaBe`, `comprovaMal`; the rich code validates `comprovats`, `desviacio` (`codiric.temporadaBona`).
**Two defects found while testing**: the detour limit first counted *chapters*, so a student whose sessions never
count (T4) stayed in a detour for ever (now days with evidence on the prerequisite); and the three prerequisite
resources had no `label`, so the real page showed «op.enters» on the button (found by a Playwright check of the real
page; labels taken from the already-approved `primer-dia.json`; `tests/resources.js` now requires labels).

**Effect (simulated).** T1 always checked, ≈ 4 sessions on integers, masters them in 10–16 of 30 cases (0 before);
T2 checked 8–11 of 30, progress unchanged; T3 never; T4 bounded. **Efficacy for T1's equations: unknown** (needs real
data, the analyser).

---

## 5. Step 3 — fair placement (page version 42 + operacions)

**Measurement first** (`sim/prova.mjs`, 6,000 synthetic students; true level = highest level with p ≥ 0.8):

| Design | exact | below | above | questions |
|---|---|---|---|---|
| 2 a level, all well done (old) | 53 % | 17 % | **30 %** | 5.2 |
| 3 a level, all well done, stop at first failure (**adopted**) | 60 % | 23 % | **18 %** | ≈ 7 |
| 3, +2 if one fails (4 of 5) | 59 % | 7 % | 34 % | 9.6 |
| lenient (2 of 3, wildcard…) | 26–39 % | 1–3 % | 58–72 % | 6.6–9.3 |

The errors are asymmetric: too low self-corrects by sets; **too high never did** (Maryam never went below
`nivellInicial`).

**Decision (David).** operacions test: 3 a level, all well done, stop at the first failure; Maryam goes down when
needed; two older faults fixed; three texts as proposed.

**operacions changes** (`OPERACIONS_pedagogy.ZIP`): `js/equacions/prova-nivell.js` (`PER_NIVELL` 3, `MAX_PREGUNTES`
15, `continua` stops at the first not-well-done question, `assolit` needs 3 of 3), `math-engine.js` (question i →
level ⌊i/3⌋+1; a test checks both agree), comments in `equacions.js`, `tests/prova-nivell.test.js`,
`tests/navegador/prova-nivell.js`, `README.md`, `PROJECTS-TECHNICAL-REFERENCE.md`. No student text changes there
(«quan una no et surti, la prova s'acabarà» stays true). guia: `op.equacions.prova` URL `totaloperations=15`, label
and `actZero` «fins a 15 equacions · uns 10 minuts», 10 minutes; `nivellDeProva` unchanged (reads both tests).

**Going down** (`temporada.planifica` step `baixa`, `temporada.baixat`, `temporada.baixats`; nodes `baixa`,
`baixaBe`, `baixaMal`; flow `desvia` → `baixa` → `comprova`): a stalled level whose level below is ≤ `nivellInicial`
and never shown by a set gets a set of that level first; below 80 % `nivellInicial` drops to just under it (the
teacher's gain is then measured from the corrected start); may cascade one level per stall.

**Two pre-existing faults found by the simulator and fixed (David approved).**
- **A**: `nivellActual = max(nivellInicial, nivellConegut) + 1`, with `nivellConegut` counting mastered levels from
  level 1, which a student placed at ≥ 1 never practises: **such a student never got past the level just above the
  start** (contradicts P1). Fix: `nivellConegut(model, escala, desDe)`; used by `nivellActual`, the final level and
  the analyser's «ara» (`js/analisi/informe.js`). The start is not a floor for the final level (B4: «the teacher sees
  the test's figure as it is», protected by `tests/engine.js`).
- **B**: the final test's plan carried the test's five skills, so its overall score became ok/gap on all five
  levels; a 3/4 wiped levels 3–4 just before the final level was set. Fix: the final test leaves no skill evidence,
  as chapter 0's (`planifica` `final` → `pla(escala.prova, n, [])`).

A fast track up (a first 5/5 above the start raises it) was prototyped and changed nothing after A/B: not adopted.

**Effect (simulated; levels Maryam knows at the end, v40 → v42; «weak» = latent < 0.7).** T3 3.8 → 4.8 (15'),
4.4 → 6.0 (30'), 0 % weak; T2 1.2 → 2.9, 1.6 → 4.8, up to 20 % weak at the end (no spaced review yet); T1 on a level
too high for it 21 % → 11 % of sessions. Cost: stricter test starts T3 ≈ 0.8 levels lower (recovered by A).

---

## 6. Step 4 — spaced review of mastered levels (page version 43)

**Decision (David).** 3 equations, 2 of 3 to pass, outside the day's sets; +2, +7, +21, +60 calendar days; levels
1–5; texts as proposed.

**Implementation.** No new model field: `temporada.repasDe(skill)` derives the schedule from evidence — the distinct
«ok» days after the last `gap`; k = count − 2 picks `INTERVALS_REPAS[k]` after the last «ok» (any «ok», review or
set, moves it on); k ≥ 4 → done. `repasPendent` picks the most overdue level (days via `exits.numero`: engine
modules may not use `Date`, a test enforces it). Five resources `op.equacions.{un-pas,dos-passos,n2,n3,n4}.repas`
(`totaloperations=3`, `minim` 3, 4 min, `"repas": true`), `repas` on levels 1–5 in `temes.json`; pla step `repas` at
the start of a chapter (`final` → `repas` → `desvia`), one a session; `tandesAvui` skips `repas` resources, so a
review never takes the day's set (today's minutes still bound it). Evidence threshold `LLINDAR_REPAS` = 2/3; below →
`gap` (not `learn`: in `mastery.estat` a last `learn` keeps a skill mastered), so the level becomes the level of the
day again in the same session; one good set re-masters it (two old «ok» days) and the schedule restarts at +2.
Not reviewed: levels only assumed from the test, level 6 (12-minute repas worksheet), a detour's prerequisites.

**Effect (simulated, weak among known levels, v42 → v43).** T2 20 % → 2 % (30'), 8 % → 3 % (15'); T3 0 → 0; T1
40 → 30; levels known ≈ −0.2.

**Test fix on the way.** `tests/codiric.mjs` §4 failed ≈ once in 60 runs (also possible before; seen 2 times on
v43, 0 of 68 runs on v39 — chance): a one-character change on deflate's last-byte padding bits is not detected by
zlib's Adler-32 and the model read is identical, but the test only allowed the last base64 character. Now it asserts
that no undetected change alters the data. A deterministic sweep of all positions of an 884-character code: no
accepted change. 120 consecutive runs pass.

---

## 6b. Step 5 — sets answered at random (page version 44)

**Measurement** (`sim/detect2.mjs`, 30 students per type, 15 min; % of sets flagged · students flagged = ≥ 3 of any 5
consecutive sets). Types added for false positives: T1R (T1 that hurries, ≈ 17 s/q), T3F (good, ≈ 14 s/q), T3X (good,
≈ 10 s/q).

| Rule | T1, T1R, T2, T3 | T3F | T3X | T4 |
|---|---|---|---|---|
| median < 10 s (version 40's floor) | 0 % | 5 % | **41 %, 27/30** | 100 % |
| **median < 10 s and ≤ 2 of 5 well done** (adopted) | 0 % | 0 % | 4 %, 0/30 | 99 %, 30/30 |
| + no help opened | 0 % | 0 % | 3 % | 99 % |
| median < 15 s and ≤ 2 of 5 | ≤ 9 % (T1R) | 5 % | 10 % | 99 % |

**Decision (David).** The adopted rule, which also replaces step 1's time-only floor; no evidence and an offer to
redo calmly; a teacher's column; the text as proposed.

**Implementation.** `temporada.aLAtzar` (`SEGONS_MIN` 10, `BONES_ATZAR` 0.4; `durada` fallback; no time → no
judgement); `planFet` counts only sets not marked `atzar` and with the activity's `minim` questions (a first short
visit included); `tandesAvui` skips them; `conversation.retorn`, for a pla
node other than `final`, marks the done entry `atzar`, records no evidence and goes to `defaults.rapida` (node
`rapida`, «Sí, amb calma» → `@activitat`, «Ara no» → `tancament`; leaving sets `plantat`); a second one at the same node
→ `comAraNo`. Analyser: detailed CSV column «Tandes a l'atzar»; short code keeps `atzar`.

**Effect (simulated, v43 → v44).** T3X chapters 68 % → 95 %; T4 «gap» evidence per student 99.6 → 4.3 (random sets no
longer cause detours or going down; residual checks come from random sets that happen to reach 3 of 5); T1–T3 unchanged.
**Caveat:** the seconds per question are invented; the 10 s threshold must be checked against real `segons`.

---

## 7. Not done / open (for the next steps or for the evaluator)

1. **T4 beyond single sets.** Step 5 handles sets answered at random; a random clicker whose sets reach 3 of 5 by
   chance is not caught, its clicks in the dialog may still restart the season (simulated ≈ 5 times), and the 10 s
   threshold is unvalidated on real data.
2. **The close does not change the plan** (§2 item 8). Step 6.
3. Level 6 and detour prerequisites have no spaced review; level 5 has no prerequisite; levels ≤ the starting level
   are never practised (assumed from the test; step 3 only checks the one just below a stalled level).
4. Season length (6/9/12) was not revisited.
5. Phase-0 discursive issues 3–7 (voice, praise before evidence, unstated thresholds, P9, fixed script).
6. `tests/navegador/capitols.py` fails 1 of 51 checks («codi més antic, «Sí»: el fa servir»), identically on v39:
   pre-existing (`TODO-v39.md` item 1), not touched.
7. operacions: Prettier reports 4 files that already failed before these changes (`math-engine.js`,
   `equacions.js`, `tests/prova-nivell.test.js`, `tests/navegador/prova-nivell.js`); ESLint warnings at
   `math-engine.js` lines ≥ 696 pre-exist. `tests/navegador/prova-logaritmes-equacions.js` failed once under the
   full run's load; alone it passes twice in a row on both original and modified copies.
8. The design mock `prototip/maqueta.html` was rebuilt (`python3 prototip/construeix.py`) whenever an embedded
   catalog or `primer-dia.json` changed; the published mock artifact (another conversation) was not republished.
9. Nothing was verified against production or real students. All browser checks ran against a local server with
   Playwright; the siblings' new behaviour is not deployed until David uploads the ZIPs.

---

## 8. Decision log (all David's, 2026-12-13, by multiple-choice dialog)

| Step | Question | Choice |
|---|---|---|
| 1 | Where to start | Chapter vs time chosen |
| 1 | Chapter rule | Plan done (later: plan done **or** 15 active minutes) |
| 1 | Floor against random answers | Median ≥ 10 s per question |
| 1 | Review-worksheet fault | Fix in this step |
| 1 | Text `fetNo` | A: «Avui no compta com a capítol: cal acabar el que t'he proposat, o fer 15 minuts de feina. Tot el que has fet queda apuntat.» |
| 2 | Trigger | 3 weak sets in a row |
| 2 | Return | Mastery or 3 days |
| 2 | Level 5 | No prerequisite for now |
| 2 | Texts (7) | As proposed |
| 3 | Test design | 3 a level, all well done |
| 3 | Going down | Yes |
| 3 | Faults A and B | Fix both |
| 3 | Texts (3) | As proposed |
| 4 | Format / intervals / scope / texts | 3 eq., 2 of 3 / +2 +7 +21 +60 calendar / levels 1–5 / as proposed |
| 5 | Rule / action / teacher / text | < 10 s and ≤ 2 of 5 (replaces step 1's floor) / no evidence + offer to redo / CSV column / as proposed |
| — | Packaging | All guia changes cumulative in `GUIA_pedagogy.ZIP` |

---

## 9. Tests at the end (guia v44, operacions modified)

- guia `node tests/run-all.js`: all pass (skills graph 128; resources 22 activities + labels/reviews checks;
  dialogs: capitol 38 turns, primer-dia 55; mock in sync; **chapters: 100,300 dialog paths, 229 cases**: every initial
  level, 15/30/45 minutes, normal and last chapter, stalled level, stalled with the level below already shown, detour
  under way, review due; plus step 5 scenarios; engine 464,424 complete paths, engine pure; continuation codes; screen 22 views; analyser;
  rich code 88 checks).
- guia browser (Playwright, `tests/navegador/`): `escenaris.py` 81/81, `paraules.py` 9/9, `menu.py` OK,
  `capitols.py` 50/51 (pre-existing, §7.6). Plus one-off checks of the real page for the new turns `comprova`,
  `baixa`, `repas`, `rapida` (text and activity label rendered, no page errors).
- Step 1's new tests were run against version 39 and failed there (checked explicitly); for steps 2–4 the new
  scenarios exercise behaviour that did not exist before (new nodes, steps and fields).
- operacions: full `node tests/run-all.js` 63 suites with 0 errors plus one intermittent browser failure (§7.7);
  `tests/prova-nivell.test.js` 18/18; `tests/navegador/prova-nivell.js` 11/11.
- Both ZIPs applied on clean copies of the originals reproduce the working copies exactly; guia's node tests pass.

---

## 10. Where things are (guia)

| Concern | File / symbol |
|---|---|
| Chapter rule | `js/engine/temporada.js` `planFet`, `SEGONS_MIN`, `registra`, `tancaSessio`; `conversation.js` `avui.plantat` |
| Detour | `temporada.js` `fluixes`, `desviacio`, `comprovat`, `TANDES_FLUIXES`, `DIES_DESVIACIO`; `content/temes.json` `prerequisit(s)` |
| Placement | `temporada.js` `nivellConegut(…, desDe)`, `nivellActual`, `baixat`, step `baixa`; `conversation.js` `{ final }` effect; operacions `js/equacions/prova-nivell.js` |
| Random sets | `temporada.js` `aLAtzar`, `BONES_ATZAR`, `planFet`, `tandesAvui`; `conversation.js` `retorn`, `defaults.rapida`; `js/analisi/informe.js` `detallCsv`; `js/io/codiric.js` `compacta` |
| Spaced review | `temporada.js` `repasDe`, `repasPendent`, `INTERVALS_REPAS`, `LLINDAR_REPAS`, `tandesAvui`; `content/resources.json` `*.repas` |
| Dialog | `content/dialogs/capitol.json`: `final` → `repas` → `desvia` → `baixa` → `comprova` → `veure` |
| Evidence rule of chapter sets | `conversation.js` `retorn` (pla nodes: 0.8, `consolida` → `learn`, `repas` → 2/3) |
| Tests | `tests/capitols.mjs` (walk + scenarios per step), `tests/codiric.mjs`, `tests/resources.js`, `tests/dialogs.js`, `tests/informe.mjs` |
| Docs | `ARCHITECTURE.md` §4.1, §5.2; `HANDOUT.md` §0; `CHANGELOG.md` 40–44 |

Reproduce the simulations: unzip `sim-guia.zip` next to a `guia-main/` folder; `node sim/sim.mjs T1 15 7`,
`node sim/mc2.mjs`, `node sim/prova.mjs`, `node sim/detect2.mjs` (`detect.mjs`: the first, code-based rules).

## 11. Suggested evaluation questions
1. Are the four recommendations defensible pedagogically, given that David took all of them?
2. Is «level stalling» (3 weak sets) a good proxy for «the gap is below», given the missing error signal?
3. Is a 2-of-3 review threshold too lenient for a decision that keeps a level mastered for weeks?
4. Do any two new rules interact badly (detour × going down × review × chapter counting × time guard)?
5. Which claims rest only on the simulator's invented parameters, and how would real analyser data confirm them?
6. Is «≤ 2 of 5 well done» a safe companion to the time threshold, or does it let a hurried but partly right
   student (3 of 5 in 40 s) through unnoticed, and should it?
