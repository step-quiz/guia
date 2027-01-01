# FASE2-GENER.md — the audit «Maryam i els cinc Aran»: what is done, what comes next, what waits for late January

Cold-start briefing for an AI that did not take part (David talks Catalan; every `.md` is English). Written
2026-12-14 at page version 61; updated 2026-12-15 at page version 62. **Self-contained on purpose:** the review artifact below is private to David's
claude.ai account; if you cannot open it, everything you need is in this file. The code is ground truth.

## 0. Where things stand

| Item | Value |
|---|---|
| Audit | Strategy + pedagogy of page version 60, asked by David on 2026-12-14: five student personas (Aran-1…Aran-5) walked through the real engine; «which sub-graph does each one walk, is it too short or too long?»; a method for David + Claude to keep improving Maryam. |
| Review artifact | «Maryam i els cinc Aran», https://claude.ai/artifact/KGvKgKbHYEEGnRg6ybeNqr, slug `93fd8367-a925-4ed6-9592-1528ac4e14ad`. db `respostes/<id>` {decisio: si\|no\|despres\|parlem\|null, comentari, quan} by David; `replica/<id>` {text} by Claude (shown under each point). Points are grouped in **phase 1 (decided 2026-12-14)** and **phase 2 (late January, after the pilot)**. When David writes «Revisa artifact»: `db_list` both collections, answer every point in `replica`, do what he approved. |
| Simulator | `tools/aran/` (`aran.mjs`, `persones.mjs`, `subgrafs.py`, `mapa.py`, README). Drives the real `js/engine/` + `content/`; only the student is simulated; all persona numbers invented. Not run by `tests/run-all.js` (that is point M2, phase 2). |
| Done | **Version 61** = B2, B3, B4, B5, P5; **version 62** = B1, E2, E4 (§2) with `OPERACIONS-v62.zip` (CHANGELOG). |
| Next | The pilot plan (E6, §3). New texts of v61–v62 to David's review. |
| Late January | Phase 2 (§4), with the pilot's data. |

David's view after the audit (chat, 2026-12-14): the core design is sound, but details alone will not make Maryam
work; what decides it is **real use** (dosage: the weak and inconsistent students will not come on their own, so the
teacher's routine matters), **the signal** (Maryam sees only a score per set and two error codes from step-quiz.net:
coarse diagnosis) and **real data** (no student has used it yet; 60 versions were tuned against invented students).
Hence: freeze new features, fix the phase-1 errors, run a pilot with one of his groups in January, decide phase 2 with
its data.

## 1. The five personas and what the simulation found (v60, 40 students each, 2027-01-11 → 2027-06-18)

| Persona (David's words, shortened) | Path through Maryam | Verdict |
|---|---|---|
| Aran-1 remembers equations perfectly; maybe word problems still help | Day 1: test 10/10 → problems at once; «Necessito uns altres reptes» masters the problems in one day; day 2 the final test; then **every visit = course, teacher, level test, final test, «Temporada acabada!»** (from week 1.3; 85 % of visits; 93 % of its questions are test questions). A single slip in the 2-per-level test drops 26 % of them below level 5. | useful part too short, then an endless loop (B1) |
| Aran-2 forgot, knew it, catches up fast | Placed 0–2 (the test stops at the first forgotten equation); one level per session (the two-distinct-days rule); season 1 = 6 sessions, +3.4 levels, true «Això ja ho saps fer: …»; 44 % of season-1 questions were already recovered; loop from week 4. | season 1 fine, then B1 |
| Aran-3 insecure, studied it, very hard-working | Daily 30–45 min; «et surt millor del que et sembla» helps; a season lasts 7 days; same-day extra sessions are director's cuts (no chapter, no mastery); «m'he bloquejat» changes nothing; loop from week 3. | season too short, effort invisible, then B1 |
| Aran-4 weak base, fails again and again; aim: a minimum | Test stops at the first equation; 41 % of visits end at «Ho deixem per avui»; a season every 13 days, the final test cuts the integers detour; a new season's noisy test may place it above its level; **84 % of its «Això ja ho saps fer: …» are false**; real level 0 → 0.7 while Maryam believes 2.7; 31 % of its questions too hard. | too long, no minimum (P3, P4, E1, E2) |
| Aran-5 inconsistent, not serious | 57 % never finish season 1 in a term; could say «Les he fet totes bé» without working and hear «Molt bé!» (3.4 times a term, fixed in v61); «Prefereixo tornar a començar» ended the visit (fixed); could skip the test by saying «Sí» five times and start at level 5 (fixed); sessions that do not count say nothing. | too long in calendar time, easy to fool |

The phase-1 problems B1, B2 and B3 were also reproduced directly on the engine, without the personas.

## 2. Version 62 — done (2026-12-15; CHANGELOG has how). The plan as approved:

**B1 · «tema acabat».** When every level of the topic is mastered (`temporada.nivellActual > maxim`, problems
included), the season closes with its own text (draft: «Ja domines tot el que tinc d'equacions»; and a final-test text
of its own when it comes because everything is mastered, not «Últim capítol de la temporada!» at chapter 2) and **no new
season opens by itself** (today `primer-dia` `startNoSeason` → `curs` → `docent` → `actZero` → `capitol:final` at once:
the loop). Each later visit is maintenance (David's choice): the spaced review that is due **and** a repas problems
worksheet (`repas.full5.problemes`); if nothing is due, Maryam says so and the visit ends within a minute. The teacher
sees «tema acabat» in the analyser. When a second topic exists («Percentatges»), Maryam offers it. Needs: a state in
the model (e.g. `temporada.acabat` or a per-topic flag in `historial`), a dialog for maintenance visits, tests
(`tests/capitols.mjs`), new texts to David's review.

**E2 · the level test: once, longer, and only evidence counts** (all three parts approved, plus David's «la prova
pot ser una mica més llarga» → he chose **3 equations a level, 15 in all**):
1. A new season does not repeat the test when Maryam already has evidence of the levels (start from
   `nivellConegut`); the test is done once, at the start of the first season (and for a level with no evidence).
2. Levels the test only assumed (≤ `nivellPartida`, never shown by a set) get a short review (3 equations, as the
   mastered ones) during the season, so a lucky or unlucky test is corrected.
3. «Això ja ho saps fer: …» (`novetats`) names only levels shown by sets, never by the final test alone.
4. Test length: `op.equacions.prova` `totaloperations=15`, `temporada.PER_NIVELL_PROVA = 3`; operacions
   `js/equacions/prova-nivell.js` `PER_NIVELL` 3 / `MAX_PREGUNTES` 15 (an `OPERACIONS-…zip`), then
   `node scripts/contracte.mjs` and the new `tests/contracte-guia.json` into both siblings' ZIPs (ARCHITECTURE §7.5).
   Simulated earlier (PEDAGOGY-TRACK step 3): 2 a level → 53 % placed right, 30 % above; 3 → 60 %, 18 % above.

**E4 · the teacher in the loop.** (1) Class routine (David's): every Friday the code to the class task; nothing to
code. (2) Maryam remembers in this browser when «Copia el codi» was last pressed (`localStorage`, not in the code);
reminder on the end screen («Copia el codi i envia'l a {docent}») with **David's schedule: first after 7 days without
copying; if still not copied, again 5 days later, then every 3 days until copied; once copied, back to 7**. (3) The
analyser lists who sent no code (in the period) and who is stuck (4 sessions without a set ≥ 80 %); when stuck, Maryam
tells the student to show it to their teacher.

Deliver as `GUIA-v62.zip` (+ the operacions ZIP), tests green, docs updated, new texts in a sentence-by-sentence review
artifact.

## 3. E6 · the pilot (approved)

After version 62 is live: one of David's groups, 3–4 weeks of January, assigned work (e.g. 3 days a week, 15
minutes), the code every Friday, a short equations test in class at the start and at the end, **no new feature while
it runs**. Claude prepares a one-page plan (group, calendar, class test, what to read in the analyser: use per
student, levels gained, self-reports, random sets, stuck students, teacher's time). With its data, phase 2 is decided
and the personas are calibrated (M5).

**Added by the pedagogy review (F1, David 2026-12-15;** review artifact «Maryam · Pedagogia i acompanyament»,
https://claude.ai/artifact/TApmEnvNWcyheGAJCR2W9f, slug `d3ecbbe1-a921-4096-b28d-114bd67f0a52`, db `respostes/<id>`
by David, `replica/<id>` by Claude):
- **Before the pilot starts:** guia 65 and the two sibling ZIPs live: operacions (A1 the wrong step's type and the
  denominators' slips, A2 the level of every equation, B1 1st/3rd/5th equation of the set's level) and repas (A5
  hints, options, worked solution). Without them «On s'equivoca» and «Per a dilluns» stay nearly empty.
- **The class test** (start and end): one equation per level of the ladder (1–5), the same form as the ladder's
  levels, so a level gained in Maryam can be compared with a level gained on paper. David writes it himself (2026-12-24).
- **Monday 25 January, in class** (David, 2027-01-01): «Paper per a classe» of the analyser, from the codes of Friday 22: two equations by hand, one the same for everybody and one of the kind each pupil was failing. It does not
  replace the class test, which is his.
- **Since version 157** Equacions starts with the flexible first activity: the «Nivell inicial» of the analyser is what came out
  before any explanation, and what was recovered that day already counts as gained. The class test is the measure that does
  not depend on it. New to read each Friday: «Ha dit N vegades «Això em surt fàcilment»; M li han sortit».
- **What to read in the analyser** each Friday: minutes a week per student («Temps de feina»; the assigned work is
  about 3 × 15 = 45), «Per a dilluns» (who needs the teacher), «On s'equivoca» (which step), the levels gained.

**Points of that review for phase 2 (decided: yes, after the pilot):** B2 (decide by the step that fails: map the
step tags to Maryam's codes so that detours and «Superació» use them), B3 (worked examples that fade when a set goes
very badly), B4 (redo the equations that failed), C2 («No ho entenc»: the student can flag it during a set), D4 (why
Maryam decided each thing, for the teacher); A4 (operacions' messages for the brackets and like-terms steps) waits
for David's sentence review, then an operacions ZIP. **C3** (David proposes removing the weekly «Com creus que t'ha
anat?»; Claude agrees): remove it in phase 2 together with C2, and drop the analyser's «Falsa seguretat» and «Es
valora per sota» then. **Re-decided by David on 2026-12-15 (supersedes the earlier entries for these three):** **A3 yes, before the
pilot**: with `?guia=`, operacions sends samples of failed answers (equation in short text, step, value written,
expected value); the rich code keeps only the last 14 days, at most 20 samples per student (measured: a whole heavy
season would add about 5,000 characters, this cap about 300). **D2 yes, with A3**: an analyser section «Per comentar
a classe» with the 3–5 most repeated slips, grouped by slip type, each with one real example and no names («Sumen en
lloc de multiplicar — 7 alumnes. Exemple: 3(x + 2) → 5»). **F2 direction approved** for phase 2: if there is AI, it
is not Maryam's voice but a help inside operacions at the failing step, buttons only («Una pista», «Un pas semblant
resolt», «Ja ho tinc»), no free chat, enabled by the teacher; nothing is built now. **Discarded — do not propose
again:** C4 (the class's current topic driving the content: guia is timeless, for students who want to reinforce
what they have not mastered), B5 (find-the-error items: too demanding for these students). D5 (a teacher's code sent to Maryam) is superseded: David
(2026-12-21) wants it, as D1 of `docs/REVISIO-PROPOSTES.md` (approved): one code per student that configures Maryam
for that student; design note and David's questions first.

## 4. Phase 2 — late January, with the pilot's data

Each point as in the artifact: what happens · proposal · question. Decision: none yet unless noted.

- **B6** (low) Course and teacher are asked again at every new season. → Course on the first day and at a new school
  year; teacher only on the first day. (David clicked and then cleared his answer.) Partly moot after B1/E2.
- **B7** (mid) «Reptes» at the problems (level 6) is never confirmed: level 6 has no spaced review. → A problems
  review (3 repas problems, first attempt only), or no «reptes» at level 6.
- **B8** (mid; done in version 154 by the wording: «Vull continuar una estona més» and «Avui has fet una estona més.») «Vull fer la següent sessió, avui» promises the next session but a same-day session is a director's
  cut (no chapter, no mastery). → Button «Vull fer una mica més» and at its end «Avui ja tenies el capítol fet: aquests
  minuts s'hi sumen.»
- **E1** (high) Seasons last 6 chapters whatever the pace (Aran-3: 7 days; Aran-4: 13, the final test cuts the
  detour). → A season ends at its goal (missing levels, or P3's minimum) or after a maximum (e.g. 12), never during a
  detour; the counter could count steps, not chapters.
- **E3** (mid) One Maryam for all. → Three deterministic modes inferred from data, never asked, visible to the
  teacher: «via ràpida» (test 10/10 or two 5/5 sets in a row: P1, P2), «mínim» (three weak sets in a row at levels
  1–2: P3, P4), «curt» (sessions that do not count, random sets, self-reports: P6).
- **E5** (mid) The close changes nothing. → Data («Avui n'has fet bé X de Y…») also after «m'he bloquejat» with
  ≥ 80 %; «massa difícil»/«m'he bloquejat» two sessions in a row below 80 % → the next session starts with «Mira com es
  resol». Note: v61 already asks the close only once a week (David, on B3: a student may not have the judgement or
  the evidence to say how it is going).
- **P1** (mid) Aran-1: a test 10/10 → a season of problems (≥ 3 sheets on different days, with B7) and algebraic
  language; no final test if the first one is < 15 days old; then B1's «tema acabat».
- **P2** (mid) Aran-2: automatic «reptes» when the data say so (the level's set ≥ 4/5 at the first attempt and the
  next level's set ≥ 4/5 the same day); the review at +2 days confirms it.
- **P3** (high) Aran-4: a guaranteed minimum = levels 1 and 2 + integers; integers detour until mastered (not 3
  days); the season does not end before the minimum or 12 chapters; progress within a level («Avui 3 de 5; l'altre
  dia, 2 de 5»).
- **P4** (mid) Aran-4: sets of 3 and «Mira com es resol» before each set until two in a row go well — try it in the
  simulator first and bring the numbers.
- **P6** (low) Aran-5: when a session does not count, say why («Avui no compta com a capítol: cal acabar una tanda.»);
  in «curt» mode the day's plan is one set.
- **M1** (high) Persona files in the repository (`docs/aran/ARAN.md`: David's words, a contract per persona, the
  parameters; `tools/aran/persones.mjs`). Proposed contracts: Aran-1 no level test repeated within 4 weeks, half the
  time on problems or new things; Aran-2 levels 1–5 recovered in ≤ 6 sessions, < 30 % of questions already
  recovered; Aran-3 a season ≥ 2 weeks, extra effort visible, «m'he bloquejat» answered; Aran-4 levels 1–2 + integers
  mastered by June, never three «Ho deixem per avui» in a row without a change; Aran-5 no praise without evidence, no
  visit ended without work, the teacher knows it is disconnected.
- **M2** (high) The simulator in the repository with a command that prints the contracts met or not, and a short run
  inside `tests/run-all.js` (the upload gate runs it: keep it under a few seconds).
- **M3** (mid) For every behaviour change, a review artifact with each affected persona's script of real screens,
  ✓/✗ per screen.
- **M4** (high) The working cycle: David picks a persona or question → Claude simulates and builds a review artifact
  → «Revisa artifact» → ZIP with a before/after table per persona (same seeds) → a contract met becomes a test.
- **M5** (low) Calibrate the personas with the pilot's codes (speed, accuracy per level, days, self-reports, random
  sets); assign real students to the closest persona, or add Aran-6.
- **M6** (mid) A 10-minute playtest per persona on the real site with `#prova`, by David or a colleague, on a phone.

## 5. How to reproduce the audit's numbers

```
GUIA=. PERSONES=Aran-1,Aran-2,Aran-4 node tools/aran/aran.mjs mc 40 11 > mc2B.json &
GUIA=. PERSONES=Aran-3,Aran-5 node tools/aran/aran.mjs mc 40 11 > mc2A.json
node tools/aran/aran.mjs traca Aran-4 1        # a readable trace (Aran-1..4 seed 1, Aran-5 seed 3 in the artifact)
```

Run them on version 60 (`git checkout` the v60 commit) to get the audit's figures, and on the current version to see
what changed (same seeds; once the engine takes another path the draws differ, so compare distributions, not single students).
