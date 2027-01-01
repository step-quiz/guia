# Architecture annex — Learner model: what the analyser reads

Sections: §4.1 (last part). Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

Continues §4.1 «The series: seasons and chapters», which starts in [`learner-model-series.md`](learner-model-series.md).

**The analyser** (`js/analisi/informe.js`, `pagina.js`; the teacher's, never the student's). For each student: the seasons
(`temporades`: the closed ones from `historial`, the one under way with its level now = max(starting level, levels
mastered)), in absolute figures for the teacher only (B1): chapters done of the chosen ones, director's cuts, the
level at the start → now (or at the end) / the top of the ladder, the normalized gain in % (B3), active minutes and
questions of its days; a start corrected by «baixa» shows as «prova 3, corregit 2 → 4 / 6» and the
gain stays measured from the test (B3). The class table shows the last season (Temporada «T1 · 6/9», Nivell «2 → 3 / 6», Guany); the
summary CSV adds its columns (with «Nivell corregit» and «Es valora per sota»; «Curs» only when a
code says it); «Descarrega el detall per sessió (CSV)» gives one line per session (day, season, chapter
and what the session was, minutes chosen and worked, activities, questions, well done %, feeling, sets answered at random): the spreadsheet
that keeps the whole detail (C3). Several codes of the same student: the most recent work counts, and each report
offers «Copia el darrer codi» to give it back to a student who lost it (C2), and every student of the list has the button
(version 154). A name after the code on the same line is that code's name.
**A student is recognised by their history, not their label** (`agrupaAlumnes`, `model.mateixAlumne`: two codes share
a session start time `inici` only if one grew out of the other), so two «Marc» stay two reports («Marc (2)», with a
notice) and one student under two labels is one; codes with no start times fall back to the label, with a notice.
**Finding codes** (`trobaCodis` + `resolCodis`): after each «TM2.» the lines made of code characters are only
*candidates* (an e-mail wraps a code, but a one-word name on its own line looks the same); zlib's own check decides:
a code reads with exactly the right pieces and fails with one piece more or less, so the longest readable join wins,
and a piece left over just before the next code is that code's name. Mail quotes («> ») are dropped.
**Levels and the class's errors** (I3, I4): each report shows the levels of the season under way and where each
comes from (`informe.nivells`: «suposat per la prova», «dominat amb tandes», «confirmat en un repàs», «via ràpida
(repte)», «encara no»; after a flexible first activity, what it saw: «li va sortir el primer dia», «recuperat el primer dia,
amb una explicació», «ho va dir el primer dia, encara no l'ha fet»), with «fa N dies» when more than `DIES_SENSE_EVIDENCIA` = 30 days passed without evidence; and
the class page's error table counts, for each code (by its name in `errors.json`), the students who had it in the 14
days before the newest session of all the codes pasted, with their names (`informe.errorsDeClasse`); a wrong step whose
slip has no name counts too, as «Falla en …» (version 154).
**The student's word** (version 157): «Ha dit 6 vegades que en sabia («Això em surt fàcilment» o «M'havia despistat»); 5 li han
sortit (1, a la segona).», from `model.paraula`, in the block «Preguntes» of each report. Only here: the student never sees it.
**The explanations of the first activity** (version 157): in the same block, what the student said at the end of each one
(`informe.explicacions`, from `zero.explicacions` and, of the closed seasons, `historial[].explicacions`); and for the class,
after «Per comentar a classe», a table by step (`explicacionsDeClasse`): students, how many ended seeing it, how many wanted
another one, who ended on «Encara no ho veig clar». Its use, in David's words' sense: which explanations are not understood.
**«Per a dilluns»** (D1, D3, F1), above the class table: at most
`PER_A_DILLUNS` = 6 students, most urgent first, one reason each with one thing to do (`informe.perADilluns`):
stuck on a level (`encallatNivell`, without the tastes of the next step: `ENCALLAT_EQUACIONS` = 10 equations of the same level since the last
`ENCALLAT_SEGUIDES` = 3 of that level well done in a row, on at least `ENCALLAT_DIES` = 2 different days, never a
level the student already knows (`nivellsConeguts`: every skill mastered, or at most the test's placement in the
current topic), with the step that failed most in them), stuck for sessions
(`encallat`), two days in a row of «Ho deixem per avui» at the same step (`deixemDosDies`, E1, version 100: the
step, the questions well done, the slip that failed most and the newest failed answer), no code for `SENSE_CODI` = 7 days before the newest code pasted, the topic finished, going fast (85 % or
more well done over 20 equations or more of the last two weeks and a level gained). **«On s'equivoca»** in each
report (`informe.onSEquivoca`, the `DIES_ON` = 14 days up to the student's last session): the equations' wrong steps
by type and the known slips of every step, each under its step (`errades`, `PAS_DE_ERRADA`, named by
`NOMS_ERRADA`), the equations of each level and how many well done,
repas's hints, options and worked solutions; absent when the codes carry none of it. «Temps de feina» adds the
minutes a week (first day to today). The class table's «Avís» says «encallat al nivell N». These read only what the
student did; the student never sees them.

**«Paper per a classe»** (version 167; David, 2027-01-01), after «Per a dilluns»: the exercise each student solves by hand in class, two papers a sheet and the solutions at the end (`paper.js`, `pagina.js`
`imprimeixPapers`, `body.nomes-papers` in `css/analitzador.css`). Two equations. The 1 is the same for everybody: number `k` («Una altra») of a step of the ladder, a simple one, by default of the step where the class is (the median of
the furthest step each one has worked on these days). The 2 is each student's: the step with more wrong answers in the last `DIES_ON` days (on a tie, the later one, which is the more basic: David, B5 of the survey for MaryamH), its newest
real sample (§7.2 `mostres`), and an equation of step-quiz.net's generator whose text is the same but for the numbers and which has that step; of the first four found, the one with the fewest numbers in common. If that kind is too rare (1 in
100), the same terms with other signs. With no sample, a simple one of the step they work on. The paper never says which equation is theirs, nor why. Seeded by name, sample and day: the same codes, the same papers. Only Equacions sends
samples today: a student of another topic gets an equation of the class's step.

**«Enllaç per a un alumne»** (version 148), a folded section under the codes: topic, where it starts (with the level
test, or at a level) and an optional message → `encarrec.codificaEncarrec` → a link to this same site
(`?encarrec=…`), copied. Each card shows the link the student opened (`informe.encarrec`: topic, level, message,
day, whether that topic is finished), and a season started by it says «(enllaç)» beside its start
(`learner-model-series.md`, «The teacher's link»); a level the link took as known says «suposat pel teu enllaç», not the
test (version 154). A teacher's goal says the sessions finished and «nivell x de y».

**Regularity** (version 154): the days with work per week, weekends included, against 3 days a week
(`DIES_PER_SETMANA`), of the last weeks; before, only school days counted.

**«Per reconèixer»** (audit D1, version 146), a list of its own under «Per a dilluns» (`informe.perReconeixer`, at
most `PER_RECONEIXER` = 3, most days first; the report's `reconeixer`, present only when it says something): in the
last 7 days up to the newest code (or today), `RECONEIX_DIES` = 4 different days or `RECONEIX_MINUTS` = 90 active
minutes, **and** a level of the current ladder newly mastered by sets in those days (`mastery.estat` with and without
the week's evidence) or a practice whose questions went `RECONEIX_MILLORA` = 20 points better than the 7 days before
(`RECONEIX_PREGUNTES` = 5 questions in each week, `atzar` sets left out). One action: «Digues-li que has vist la seva
feina.».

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
