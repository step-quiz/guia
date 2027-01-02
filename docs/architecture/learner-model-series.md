# Architecture annex — Learner model: the series, the first day, the topics and chapter 0

Sections: §4.1 (first part). Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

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
  «Equacions», «Percentatges», «Sistemes d'equacions», «Sumar i restar fraccions», «Multiplicar i dividir fraccions»,
  «Potències», «Teorema de Pitàgores», «Nombres enters», «La recta», «Equacions de 2n grau»
  (decision records: `docs/temes/`). What makes it data:
  - **its words** (`paraules`): every placeholder of the dialogs about the topic, `{tema}`, `{elTema}`, `{aElTema}`,
    `{deTema}`, `{unesQuantes}`, `{unesComPrimerDia}`, `{alguna}`, `{provaTotes}` (a test-box label), `{provaIntro}`
    (the first words of its level test) and the priority question's three (`conversation.PARAULES_TEMA`,
    `paraulesTema`; `torn(D, R, model, temes)` fills them from the season's topic; tomorrow's plan is stored already
    filled). `tests/dialogs.js` refuses a dialog that names a topic or an unknown placeholder;
  - **its choice**: «Quin tema vols millorar?» (`primer-dia` `triaTema`) is a turn with `temes: { to }`, whose answers
    are the topics, in the file's order (`conversation.opcions`: the topic's `titol` and `exemple`, on to `to`,
    starting its season); the screen draws them as a cloud of post-its (§12);
  - **where it starts**: a flexible first activity (`primera`; «The flexible first activity» below) or, without it,
    **its level test**: chapter 0 is the plan step `"prova"` (`primer-dia` `provaNivell`), which opens the season's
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
  season, **the new things they can do**, by the levels' plain names («Això ja ho saps fer: equacions amb parèntesis»). The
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
by itself, `saltaSiUna`), then the topic's level test or flexible first activity (`provaNivell`, the plan step `"prova"`, with
no label; `sensAraNo`: no «Ara no», since without the test the tutoring makes no sense, and a student who
leaves comes back to it, `startSeason`). **Its words say how many questions there will be, at most** («Et proposo 8 equacions, com a
màxim.»; David, 2026-12-25: the student does not know, and cannot foresee how long it will take; before, «unes quantes»): the number its
address asks for (`totaloperations`; `tests/temes.js` compares them), and step-quiz.net's heading says it at every exercise («Equació 3
de 8»). The test is opened with `maxintents=2` (well done = 1st or 2nd attempt). Its
result goes on at once, the same session, to chapter 1's plan (`seguim`, one answer and `saltaSiUna`, hands over with
`dialeg: "capitol"` to its `temps`: «Quanta estona…»), with `avui.usats = 0` and `avui.desDe`, so the level test spends
neither the chapter's minutes nor its sets (`tandesAvui` counts from `desDe`). The season has 6 sessions (S1); its
length is changed in the menu (§12), never asked. The end screen of a season's first day says what the series is
(`serieSerie`, `serieSimple`); the first day is chapter 1 when its session counts. A new school year (`cursNou`) asks
who teaches the student again; a season just finished goes straight to the topic's choice (`startNoSeason`). The old
first day (with the diagnosis) is kept as `tests/fixtures/primer-dia.json` for the engine's whole-path walk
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
  and it is not mastered (`totDominat`); the topic just left is offered too (David, version 153). If that leaves no topic, every topic open to the student is shown (and if still none, all).
  `torn` and `tria` use the same filter (an answer's index is its index among those shown), and `saltaSiUna` counts
  the answers shown: with one topic left it is taken by itself.
- Every topic's level test (or flexible first activity) is the same turn, `provaNivell` (the plan step `"prova"`), with the
  topic's own resource (`primera.recurs`, else `prova`) and words (`paraules.provaIntro`, `primera.paraules` over them): so `startSeason` (chapter 0 left halfway) and «Prefereixo tornar a
  començar» (`reinici` → `provaNivell` of the first day) open the right test. `conversation.inicia` reaches its first
  turn through `ves`, as any other turn.
- A new season after a finished topic clears `model.acabat` (its maintenance visits stop; its levels stay mastered).
- **«Canviar de tema»** (the menu, group «Dades»): shown only while `conversation.altreTema(model, temes)` (there is a
  topic, the season's or the finished one, and another topic is `temaOfert`). It asks first, on a screen of its own
  (view `canviTema`: «Segur que vols canviar de tema? El que has fet {deTema} queda desat, i ara en triaràs un altre.»,
  «Sí, canvia de tema» / «No»). «Sí» runs `conversation.canviaTema(model, ctx)`: the season goes to `historial` as
  `canvi-tema`, kept whole in the entry's `pausa` (below), or `acabat` is cleared; an open activity is closed;
  then the talk goes at once to `startTema` of the first day: in the session under way (`avui.desDe`; the chapters' minutes
  stay used, `avui.usatsAbans`, a level test's never do) or, if today's session is over, in a new one the same day (`inicia`). «← Enrere»
  undoes it (the step is a `pas`).
- **A topic left goes on where it was** (David's decision, version 153; `conversation.reprenTema`). `pausa` =
  { temporada, and for the session it was left in: inici, desDe, nivellDia, convo }. Choosing the topic again the same
  school year takes the season out of the history with its number, level and chapters: in the same session, the very turn
  that was waiting (`convo`); later, its chapter as on any day (`primerTorn`); its level test only if it was not done. So
  the history can be out of order: a new season's number is the highest used + 1. In one session several topics may have
  been worked: `canviaTema` marks what was done with its season (`done[].temporada`), and whoever asks what a season did
  reads it (`base.fetsTemporada`, `fetsAvui`, `totsFets`, the analyser). A paused season's sessions stay whole (`codiric.tancada`);
  the code carries `pausa.temporada`, not the turn; the analyser says «en pausa». An entry of an older version, without
  `pausa`, gives a new season at the level it had, without the test (rule `jaSap`).
- **The day's minutes are asked once** (David, version 153): the rule `minuts` of `temps` (exit `dits`) skips the question
  when it was answered today and a set still fits (`passos.minutsDits`, 8 minutes); with less left it is asked, and the
  answer adds to what was used. The level test of chapter 0 is never stopped by the minutes (`noHiCap`).
- **The teacher's instructions** (David's decisions, version 172; `js/engine/indicacio.js`): one a week for each student, out of the class's link (`js/io/enllac.js`): `cap`, `parla`, `exemple:<slip>`, `base:<activity>`, `pas:<step>`, `reptes`. Kept as `indicacions` [{ id, que, dia, feta?,
  sabuda?, fora? }], the last `MAX_INDICACIONS` = 12; only the newest can be pending. The turns `ind…` of `capitol.json`, between the minutes and the warm-up, one for each kind (rule `indicacio`, `args.mena`; effect `indicacio: "feta"`): «parla» is done when it is read; the example, when it is
  read, and then comes the activity where the slip came last (`perPracticar`, pla step `indicacio`), or today's step's; the base, when its set comes back; «pas» and «reptes» move the step as the teacher's link does (`mouAlPas`: they stay there until a set of it goes well). Any score goes
  on with the day's plan. `sabuda`: when the link is opened, the slip is overcome by the rule of the analyser's table (`superada`, loaded only then): not shown. {exemple} in a turn: the topic's `exemples`, a sentence a line, with their expressions as formulas (`ambFormules`).
  `fora`: the link had nothing for this student (the teacher did not have their code); it asks for nothing and leaves the last one to be done. What came of each, for the teacher: [`learner-model-analyser.md`](learner-model-analyser.md), «What came of an instruction».
  After an instruction's set, today's step may have nothing else to give (its last set is kept for what goes with the ladder): then the rule `pla` takes the exit `tandes`, never `buit`, which says that every step is known.
- **The example of a slip that comes twice** (David, C1 and C3; version 174; `js/engine/exemple.js`): the rule `exemple` (`args.despres`) is the first of every turn that may come after a set (`reveure`, `seguent`, `consolida`, `veure`, `deixem`, `acompanyaDespres`, `repas`, `exit`, `tancament`), so that nothing, not even the
  end of the day's minutes, goes before it. `exempleQueToca`: a slip with an example in the topic's `exemples` that came in `VEGADES` = 2 equations of the last `TANDES` = 3 sets of the ladder (a step's or its review; not at random, not halfway, not a level test), one of them in the set just done; none if an example was read today, nor the one
  read in the last `DIES_EXEMPLE` = 42 days; the first in the order of `exemples`, the most basic first. The turn `exempleErrada` shows it (`convo.exemple`) and goes on to `despres` (`convo.segueix`); in `reveure` that is `repeteix`: the example takes the place of the board. Once read, it is kept in `indicacions` with `sola: true`, and it is
  never taken for the teacher's. Two slips are known only by the value written (`equacio.js`): «5x = 20 → 15», and the term with x that changes side (`AILLAR_SIGNE:x`). Only the equations have examples; a topic without them goes on as always. Tests: `tests/exemple.mjs`.
- **«Vull que el meu professor m'ho expliqui a classe»** (David, C2; version 173): an answer more where an activity is left: in «Com t'ha anat?» beside «No l'he pogut fer» (`vistes.ANAT`, only with a dialog that has `defaults.explica`), and in the turn `pocs`, after an activity with too few
  exercises. No text: the session keeps `explica` [{ r, tk?, n? }], the activity, its token and how many exercises were done when it is known (`conversation.volExplicacio`), and the code takes it to the teacher. Then the turn `explica`, and on as «No l'he pogut fer» does: the end of the session, or the day's plan after a review (`convo.segueix`).
  Not on the first day.
- **The teacher's link** (David's decisions, version 148; `js/engine/encarrec.js`): `?encarrec=<base64url of JSON
  { v: 1, t, n?, m? }>`, made in the analyser («Enllaç per a un alumne»). `app.obreEncarrec` reads it once at start-up
  (the address loses it, like a return) and runs `conversation.aplicaEncarrec`: the model keeps `encarrec`
  { clau, tema, nivell?, missatge?, dia, nivellFet?, lliure? }; a season (or a finished topic) of another topic is
  changed as «Canviar de tema» does (`canviaTema`: `canvi-tema`, then `startTema`); the same `clau` again changes
  nothing (unless its topic could not be chosen before and now can). While it holds, its topic is open without its
  `requereix` (`obert`; David's D8, version 151), and while that topic can be chosen (`potTriar`), `temaOfert` offers only it, so
  `saltaSiUna` takes it and the menu has no «Canviar de tema». With a level, the `jaSap` rule of `provaNivell` skips
  the level test: `fixaInicial` at `nivell − 1`, `temporada.perEncarrec` (kept in `historial` as `encarrec: true`;
  the analyser shows «(enllaç)» beside the start), once (`nivellFet`). A link with a level always holds (version 154):
  it starts exactly at that step (no «one step further» from `repetit`), and if the season is past its test,
  `base.mouAlPas` moves it there (`temporada.enllac` = { nivell, day }). `tanca` releases it (`lliure`) when the season of its topic ends as `acabada` or `curs-nou`. The
  student is told once, in the notice: `T.encarrecTema` when the topic changed, `T.encarrecMissatge` with the
  teacher's message (≤ `MAX_MISSATGE` = 200 characters). `codiric.js` carries `encarrec` (the one field a blank model
  lacks). Tests: `tests/encarrec.mjs`.
- **A finished topic whose review goes badly** (`mMal`, `mProbMal`; version 154): `acabat` ends and `model.torna` keeps the
  topic; the next visit offers only it (`temaOfert`), so the season starts by itself, with no level test, at the very step
  that failed (`temporada.torna`: no level repeated below it). The code carries `torna`.
- **A closed season's sessions in short lose no achievement** (version 154): `escurca` keeps the error overcome in
  `model.superat`, and «Victòria» also adds the multiple-choice questions right (`opcionsBe`). An error is overcome only by
  questions of the step where it came or of a higher one (`exits.superadaEn`).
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

**The flexible first activity** (David, 2026-12-24, review «Primera activitat flexible», version 157 for Equacions, 158 for
Percentatges, 160 for Nombres enters and Equacions de 2n grau, 162 for the other six: every topic starts with it). A level test and then a set asked the same things twice, and what the student could not do was never explained. A topic with
`primera: { recurs, paraules }` opens in chapter 0, in the test's place, one activity that starts with a short exercise and
grows with the answers and with what the student says («Això em surt fàcilment», «Això recordo que em costava»), explains
what does not come out and ends on something done. The rules and the screen are the same for every topic (operacions
`js/primera/`, its README); the exercises and the words are each topic's (`js/<activity>/primera-families.js`,
`primera.js`); `vendor/operacions/` has a copy of the rules and the exercises for the simulation. `prova` stays the
season's last test. **Going back is taking the field out of the topic** (`content/temes/<id>.json`): chapter 0 is the level
test again, and nothing else changes (golden, `aran-fixat` and `informe-fixat` were byte-identical without it, every time).
**A new topic** needs, in operacions, a page with `?primera=1`, its steps (the ladder's from 1 on: six in Equacions and Percentatges, five in
Nombres enters and Potències, four in 2n grau and La recta, three in the sums of fractions and Pitàgores, two in Sistemes; `PASSOS` of its
`primera-families.js`; two steps of one level in the products of fractions, `NIVELLS`: the page sends `primera` by levels, the weaker of the two), the name of its exercise for the sentences (`js/primera/textos.js`) and a
board that explains what each step has of new; here, the resource (`….primera`, role `measure`, one skill a step), the field, and its exercises
for the simulator (`scripts/operacions.mjs` `ENTRADES`, `js/simulacio/primera.js` `TEMES`, by `clauPrimera`, `js/simulacio/enunciats.js` `PRIMERES`).
- **It has at most `totaloperations` exercises** (8; 6 in 2n grau, one a step and the two at the end: a complete equation has five steps; 5 systems, 7 sums and 5 products of fractions, 7 triangles, 7 lines; version 159). Before, it had no end known in advance, and
  the simulated students did from 3 to 18. The last two are half solved: when only they fit, the step to work on is decided with what is
  known (operacions `js/primera/regles.js`, `maxim`). Measured with 6 000 first days of the simulated students: within one step of their
  level 83 % of the days (80 % without a ceiling; 81 % with 10), 6 minutes in the middle and 9 at nine out of ten (12 without). Watching an
  explanation is no exercise. Nombres enters and 2n grau (6 × 300 first days each): within one step, 87 % and 88 %.
  The six of version 162 (240 each): Sistemes 99, sums 93, products 100, Potències 90, Pitàgores 93, La recta 90 %.
- **A long question finished with more than one mistake** (two attempts a step or an operation) came out, at the second attempt: another one like it
  before going up, not the board of something the student has just finished. Its mistakes come in the result, as always.
- Its steps are the ladder's levels from 1 on. It returns `primera: { lloc, passos, mirats, explicacions, paraula }` (§7.2);
  `conversation.ajuntaPreguntes` reads `lloc − 1` as the level reached, and `base.fixaInicial` sets `temporada.zero =
  { day, passos, mirats, explicacions? }`, `partida = lloc − 1` (where Maryam starts) and **`nivellInicial` = the steps known before any
  explanation** (the first ones in a row «surt» or «diu»: the teacher's figure and the gain's base). A result without
  `primera` (an old page of step-quiz.net) is read as a level test's.
- **Nothing just done is asked again:** no repeated level (`passos.repetit`), no «Mira com es resol» of a step already
  explained there (`mirats`; after a weak day, the promised one does come) or that came out there, with no set of it since
  (everything came out and the student does not want the problems yet: a set of the last step), no review before two days.
  Everything came out and the ladder has no word problems: one set of its last step that day (`passos.repetit`), and the final level
  test another day, not at once.
- **What the student did not see there is explained again** (David, the same day). At the end of each worked example, and
  only there, the student says how they see it: «Ara ho veig clar», «Encara no ho veig clar», «M'havia despistat», «Vull
  veure'n una altra», «Res a dir» (not sent); `zero.explicacions` keeps [{ pas, diu }]. A step whose last word was «Encara
  no ho veig clar» (or a slip that was none) is not in `mirats`, so chapter 1 opens with its «Mira com es resol»; after
  «Encara no ho veig clar» (`base.noHoVeia`), with its own words (`veure.noHoVeia`, with the topic's `unaAltra`).
- **From the activity to the chapters, no jump** (David, the same day; Equacions, and the boards of 2n grau): the step's usual equations are longer than
  the activity's («−3x + 7 − 2x = 4x − 4 + 2x» after 3x + 5 = x + 17). The first board of a step the student sees in a season is a simple
  one (a resource with `neta`: `launch.adreca` adds `neta=1` while it is not `fet`), and every set of 5 opens with two (operacions,
  `MathEngine` `graduada`); those with parentheses, only short ones until one goes well (`curtes`, version 165).
- **The recovered steps are reviewed as mastered ones** (`repas.repasDe`, `recuperat`): +2 days, then +7, +21, +60, until
  a review goes badly (then the step is worked again, `forat`). The other steps below the start are checked once, as always
  (`repasSuposat`), those the student only said they knew first.
- **The trust in the student's word** (`model.paraula`, §4) goes with the activity's address (`launch.adreca`,
  `paraula=`), so a later first activity goes on from it. The student never sees it.
- What measures the start, `base.esMesura` (ids in «.prova» or «.primera»), is no set of the day anywhere.
