# tools/aran — the Aran-k personas walking Maryam's real engine

Cold-start briefing for an AI (David talks Catalan; this file is English). Written 2026-12-14 for the
strategy + pedagogy audit of guia **page version 60** (review artifact «Maryam i els cinc Aran»,
https://claude.ai/artifact/KGvKgKbHYEEGnRg6ybeNqr, slug `93fd8367-a925-4ed6-9592-1528ac4e14ad`, db `respostes/<id>`
{decisio, comentari, quan} by David, `replica/<id>` {text} by Claude). In the repository since page version 61 so
that phase 2 can use it (`docs/FASE2-GENER.md`); wiring it into the tests is audit point M2 (phase 2). Nothing in
`tests/run-all.js` imports it.

## What it is

`aran.mjs` drives the **real** engine of a guia checkout (`js/engine/*.js` + `content/*.json`, imported with the
checkout's `?v=VERSIO`) exactly as `js/app.js` does: `C.tancaDiaAnterior` for a conversation left halfway,
«Hola de nou!» + `C.triaDialeg` + `C.inicia` for a new session, then `C.torn` / `C.tria` / `C.obre` / `C.retorn` /
`C.rebutja` until an end node. Every turn, plan, level test, review and text is Maryam's own; **only the student is
simulated**. Returns use the real return-protocol shape (`preguntes[]` with `encert`, `intents`, `ajuda`, `segons`,
`bona`, `nivell`; `durada`, `visible`, `pauses`); `bona` = right at the first or second attempt, no help
(`INTENTS_BONA` 2). «Mira com es resol» (`tornada`) comes back with no questions, as `answer: "fet"`. The level test
gives its questions a level; the first one not well done has a spare of its level and the second stops it (operacions `prova-reserva.js`, version 101; contract vectors).
Days come from `content/calendari.json` (`exits.lectiu`); a term = 2027-01-11 → 2027-06-18.

**Since page version 72** the personas live in `js/simulacio/persones.js` (`persones.mjs` here re-exports them, the
numbers unchanged), shared with `simulador.html`, which walks them live, on every topic, through the real engine and
step-quiz.net's generators (`js/simulacio/`, ARCHITECTURE §13). Known gap of this tool: its `opcio` still answers
the weekly close (`tancament`) with a 4th answer, «Necessito uns altres reptes», which is now a button of the end
screen; the index falls on the 3rd answer, «Ho he trobat massa difícil» (Aran-1 and Aran-2 after a good day).
`js/simulacio/aran.js` presses the button instead.

**Fixed 2026-12-19 (review «L'Aran i la coherència tutorial»):** `FAMILIA` only knew the equations' activities, and a
set it did not know was answered **wrong every time** (`al.pregunta(undefined)`). A term walks several topics (a
finished season's topic is not offered again by «Quin tema vols millorar?»), so every whole-term figure of a persona
that changed topic (Aran-1, Aran-2, Aran-3 in the audit of 2026-12-14) was an artefact. Now every topic's activity
takes the curve L1..L6 by the place of its level in its ladder (`js/simulacio/alumne.js` `posicio`, as the simulation
page does): its practice, review, boards, options, prerequisites, `centesimes` and `errorsOpcions` detours, the
`consolida` worksheet and its level test (`provaEscala`). A set that is still unknown throws instead of failing
silently. Version 97's resources are mapped (`op.equacions.n5`, `op.resolucio.equacions5`,
`repas.full5.problemes.equacions`). A new season of a persona picks the equations when they are offered.

## The personas (`persones.mjs`) — every number is invented

David's five student types (2026-12-14), Aran-1 … Aran-5: knows it all · forgot but recovers fast · insecure but
very hard-working · weak base, keeps failing (goal: a minimum) · inconsistent, not serious. Hidden state per item
family k (L1..L6 = the ladder of `content/temes.json`; ENT integers, DIST parentheses, LLA algebraic language):
`p[k]` = probability of a right first attempt; second attempt 0.5·p. Learning per careful question
(`lr`, towards `sostre`), per worked example (`lrEx`), forgetting per calendar day (`ret`, towards a floor that rises
with `cons`), seconds per question (`seg` × `VEL[k]`), attendance (`dies`, `assist`, `setmanaFora`), minutes chosen,
choices at each turn (`opcio()` in aran.mjs), and for Aran-5 the ways of not working (`atzar`, `autoinforme`,
`diuSi`, `noMira`, `abandona`). Aran-4 also has a dependency: integers practice lifts L1–L3 (`depen`).

**Valid for:** structural findings (which turns each persona reaches and how often, loops, dead ends, what Maryam
says and whether the hidden state contradicts it) and before/after comparisons of engine versions on the same seeds.
**Not valid for:** learning efficacy, absolute numbers. It does not look at the screen.

## Commands

```
node tools/aran/aran.mjs mc 40 11            # Monte Carlo: 40 students per persona, seed 11 → JSON (≈ 4 min)
PERSONES=Aran-3,Aran-5 node tools/aran/aran.mjs mc 40 11 > a.json   # a subset (run two in parallel)
node tools/aran/aran.mjs traca Aran-4 1      # one student, session by session, as the screens she sees
node tools/aran/aran.mjs tracajson Aran-4 1  # the same as data
node tools/aran/aran.mjs graf 40 11          # edge counts per persona
python3 tools/aran/subgrafs.py               # mc.json (in cwd) → one coloured sub-graph SVG per persona and phase
GUIA=/path/to/guia node tools/aran/aran.mjs …  # another checkout (default: the repository this file is in)
```

`mc` reports per persona: placement (`t1InicialDist`), the first season (`t1Visites`, `t1Dies`, `t1Novetats`,
`t1SenseNovetats`), term totals (tests, sets, examples, reviews, detours, «deixem», director's cuts, sessions not
counted, random sets, self-reports, praise right after a self-report `lloaSense`, the `malament` promise with no
example `promesaBuida`, stops, restarts), `bucle` / `primerBucle` (visits with the chapter-0 test AND the final
test: a whole season in one visit), `novetatsFalses` («Ara ja resols …» levels the student cannot do: well done
< 80 %), `nivellMaryam` vs `realFi`, and `preguntesPerFase` (questions by zone: level tests, already known ≥ 90 %,
useful 50–90 %, too hard < 50 %; first season `t1`, after it `despres`, `tot`). Fields `grafs[persona][t1|despres]`:
share of visits through each turn and each step between turns.

## The audit's figures (v60, N = 40, seed 11; traces: Aran-1..4 seed 1, Aran-5 seed 3)

Aran-1 enters the loop (B1) at week 1.3; Aran-3 at 3.0; Aran-2 at 4.0; after it ≥ 77 % of their visits are loops
and ≈ 90 % of their questions are level-test questions. Aran-4: real level 0 → 0.7 in a term while Maryam believes
2.7; 41 % of visits end at `deixem`; 84 % of its «Ara ja resols …» are false; a season every 13 days. Aran-5: 57 %
never finish season 1 in a term; 3.4 praises after a self-report per term; 1.8 restarts that end the visit.
