# Architecture annex — Learner model: what the analyser reads

Sections: §4.1 (last part). Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

Continues §4.1 «The series: seasons and chapters», which starts in [`learner-model-series.md`](learner-model-series.md).

## The table of the week (versions 168 to 173)

David's decisions of 2027-01-01 (`PLAN.md` §0, B1–B4): one row per student with what is needed to decide, by latest session, and an instruction proposed for each one. Everything older is folded under it (`details.seccio`): «Paper per a classe», «Per comentar a classe», «Per a dilluns»,
«Retorn a cada alumne», «Errors de la classe», «Totes les xifres» (the old table and the CSV), «Fitxes». To see it without codes: the button «Prova-ho amb una classe inventada» (`content/classe-inventada.tsv`).

| File | What it does |
| ---- | ------------ |
| `lectura.js` | What is pasted → the students: the Form's sheet or loose codes |
| `full.js` | The answers' sheet of his Google Form, copied cells (tabs) or CSV, columns in any order: a row with an e-mail is a student's, and the words around a code do not matter |
| `setmanes.js` | The weeks (Monday to Sunday), the work of each, the week the table opens with, the sudden jump |
| `equacions.js` | The equations of a set, written again from its token; what each one lets a student miss; a wrong box as a line of algebra |
| `errades.js` | What repeats, «7 de 12 vegades» |
| `indicacio.js` | What matters most of each student and the instruction proposed (`SITUACIONS`); the ones the teacher can choose |
| `efecte.js` | What came of each instruction, what was tried for a slip, the class's last link, and what a student wants explained in class |
| `evolucio.js` | The student week by week, and each slip |
| `seguent.js` | What Maryam would open next |
| `taula.js` | The facts of a row (`filaDe`), its coloured cells (`celles`) and what is behind it (`cellesEvolucio`, `detall`) |
| `vista-taula.js` | Its HTML, and under the table «Què vol dir cada color», «Què et proposo, i per què» and «Què és cada pas» |
| `copia.js` | The table for a spreadsheet: HTML with the colours, and tabs |
| `paper.js`, `oral.js` | The class exercise on paper, and the question about it (below) |

**Whose code it is.** In the sheet, the e-mail says it, never the history: two addresses with the same history get a notice, and so does one address with two unrelated ones (two computers). Of several codes of one student, the one with the newest
work. «Sense codi»: no code of that week (`enviat`, the day of its time stamp), a code that cannot be read (`trencat`), and the addresses of the class's list pasted under the answers that never sent one. A code sent before the week says
nothing of it: «?» in lilac, not «0». The sheet is never kept: it is read in the browser, and nothing is sent or stored.

**The week.** The one of the newest work of the class; but until Thursday, while fewer than half of those who worked the week before are back, the week before (`setmanaInicial`). Two buttons go through the weeks with work. «Pas» is the step at the
end of that week and of the one before, from the evidence up to that day.

**«7 de 12 vegades».** A code keeps the token of each set, and step-quiz.net seeds every question with it (`G<token>|equacions|s0-q<k>`, operacions `js/fixed-sessions.js`): with the same generator (`vendor/operacions/`), `refes` writes all the
equations again, the ones done right too, which send no sample. They are used only if they agree with the step of every question and with the text of every sample (`coincideix`); if the generator has changed since, the table says «7×», with no
total. Checked with the real page: 280 of 280 (`tests/fixtures/equacions-pagina.json`). Out of them, `oportunitats`: a sign can only be lost where there is a minus. A slip is *right* when its step was right at the first attempt and the whole equation
came out. **When a generator of operacions changes, refresh `vendor/operacions/` in the same delivery** (`scripts/operacions.mjs`), or the codes of that day lose their total.

**What repeats** (`repeteix`): on two different days of the last `DIES_ON` = 14, at least 1 time in 5 (`MINIM`), and not overcome: right at the first attempt the last `SEGUIDES` = 3 times it could have come, and made less than half of the times in the
week of the table. David approved it with two times in a row; with two, what is still failed half of the times passes for overcome 1 time in 4. Measured on 600 simulated pupils with slips of their own, 1,403 cases, against what they did the week after:
flagged and already right (under 15 %), 30 % with two and 26 % now; not flagged and still failed (40 % or more), 180 and 143. Several: first a serious one (`greu`: half of the times or more), then the more basic one (`V.ordre` backwards: the sign
before the denominators, David). Its newest sample, as the student would have written it: «5x = 20 → x = 15» (`queVaEscriure`). Outside the equations there is no total: the codes of `errors.json` on two different days and not overcome
(`exits.superadaEn`). With nothing that repeats, never more than what is known: under 15 exercises in two weeks, «Poques dades»; when most of the wrong ones come without a reason (the activities of some topics do not send it yet: C3 of the plan,
February), «No se sap en què».

**«Resta per dividir»** (`DIVIDIR_RESTA`, `esResta`): the coefficient passed to the other side as if it were a term, 5x = 20, x = 15. step-quiz.net only says the step (`PAS_AILLAR`); the analyser sees the slip in the value written, so it is known only
for the wrong answers whose sample is in the code.

**«Si no dius res, obrirà»** (`seguent`): not a guess. The engine of the student's page (`vistes.js`, `engine/conversation.js`) goes on from their memory on the next school day of the calendar, until the first activity. When the next turn is one
where the answer changes what comes (`TRIA`: «un repàs o un pas nou», which part of the topic…), «Ho triarà: …». A new turn of that kind in a dialog has to be added to `TRIA`: `tests/taula.mjs` compares it with what simulated students open.

**What he reads** (version 169). After trying 168 on his phone: «jo he de llegir massa encara. Cal establir un codi de colors molt senzill. Colors suaus tots ells, que siguin vermell, taronja, blanc, verd, lila […] I la informació ha d'anar
organitzada en una taula, per tal que jo no hagi de fer l'esforç d'identificar els paràgrafs i extreure'n la informació». So: one real table on every screen, a word or a figure in each cell, never a sentence; **a colour means the same in every
column** (`COLORS`: vermell «Actua», taronja «Vigila», blanc «Normal», verd «Va bé», lila «No se sap»), and nothing else on the table may use those five. Each colour's rule is under the table, written from the constants themselves. The thresholds
are Claude's, for David to change.

| Column | Vermell | Taronja | Blanc | Verd | Lila |
| ------ | ------- | ------- | ----- | ---- | ---- |
| Dies (`TALLS.dies`) | 0 | 1 | 2 | 3 or more | no code of that week |
| Min (`TALLS.minuts`) | 0 | 1–19 | 20–34 | 35 or more | no code |
| Pas | stuck (`encallatNivell`, `deixemDosDies` or `encallat`, below): the step alone, with no arrow | went down | the same | went up, «2 → 4»; «✓», all of them | no code |
| % bé (`TALLS.be`) | under 40 | 40–59 | 60–79 | 80 or more | under `POQUES.setmana` = 5 exercises |
| A slip, in a week | half of the times or more, and at least two | fewer, or with no total | it could not come, or only once and right | never, out of two or more | |
| Indicació | he has to talk to them | | Maryam does it | | he has to ask for the code |
| The same, in a week behind the row (`efectes`) | it has not helped | so-so | too soon to say, or the message, read | it has helped, or it was not needed | not done yet |

**«Què passa» → «Indicació»** (version 170; David, B2: «una mena de "proto-IA", però no és una IA»). `SITUACIONS` is a list: the first situation that holds is the cell «Què passa» and gives the proposal, and the page shows that same list, in that order,
under the table. Nothing orange comes before a red, and **every red in a row has a proposal** (`tests/indicacions.mjs`).

| Què passa | Colour | Indicació |
| --------- | ------ | --------- |
| «Sense codi», «Codi il·legible», «Codi antic», «Cap codi» | lilac | «Demana-li el codi» (nothing for Maryam) |
| «No hi ha entrat» | red | «Que parli amb tu» |
| «Vol una explicació»: they asked Maryam for it this week (`explicacio`) | red | «Que parli amb tu» |
| «A l'atzar» (`tanca.aLAtzar`; then the slips say nothing) | red | «Que parli amb tu» |
| A slip: red if it is serious or the student is stuck, orange if not (after the jump) | red, orange | «L'exemple», if it has a name of its own and Maryam has not shown it by herself; if the slip came back after it, the base; if it is still red after the base too, «Que parli amb tu»; orange, none: it is watched, and nothing orange is the teacher's turn (version 174). If only the step is known, the base behind it |
| The same, with its example or its base just done (`urgent`) | orange | None: first it is to be seen whether it helps |
| «S'encalla», with nothing that repeats | red | The base; if it is done already, or there is none, «Que parli amb tu» |
| «Menys del 40 % bé» | red | The same as stuck |
| «Salt sobtat» (`SALT`: an activity that went badly one day, and the next day all right in half the time; 1 in 940 simulated weeks by chance; it proves nothing) | orange | None: the question of the paper is for this |
| «Va molt bé» (`MOLT_BE`: 10 exercises in the week, 85 % well done, nothing that repeats) | green | «Més difícils», but at the last step |
| «Poques dades», «No se sap en què», «—» | lilac, white | None |

- **What was tried for a slip** (`provat`, versions 173 and 174; David, B2): nothing yet, the example (the teacher's, or the one Maryam showed by herself), or the base after it, each one only once the slip has come back after it. An example not read yet, or skipped because the slip no longer came, was not tried; one older than `DIES_EXEMPLE` = 42 days no longer counts, and a slip that comes back then starts from
  its example again. A slip whose example has just been read goes after the other serious ones, so that it hides none to act on.
- **The base** (`baseDe`): the one of the step of the slip, or of the step they fail most (`basePerPas` in `content/indicacions.json`: signs for passing, reducing and isolating; brackets for brackets and denominators), or the prerequisite of their step
  in the ladder. Done = practised in the last 14 days, or mastered: what Maryam has already tried is not proposed again. The detail says it («signes (· :), ja treballada»).
- **An instruction is a text**: `cap`, `codi`, `parla`, `exemple:<slip>`, `base:<activity>`, `pas:<step>`, `reptes`. The list of a student (`indicacionsDe`) is the proposal and, under it, every other one he approved (A4). What he chooses is kept in the
  page's memory by student and week (`tries`), never stored; «Esborra» forgets it. They reach the students by the class's link (below).
- **How often** (the 20 kinds of student of the invented class, 12 histories each, a link every Monday; most of them have a slip that never goes away, so these are upper bounds): the first week, the base 44 %, none 34 %, harder ones 12 %, «Que parli amb tu» 11 %; the example, almost never: Maryam has already shown it.
  The third week «Que parli amb tu» is one in two, half of them for answering at random.
- A slip goes by its short name (`passos.…curts` in `content/errors.json`, 22 letters at most). On a phone (960 px or less) the table has two views, «Com va» and «Indicacions» (`COLUMNES`, `vista`); from 961 px on, one, with what Maryam would open, and
  from 1,221 px on also what the student wrote. Printed, one view with everything but those two.

**Behind a row**: the student week by week (`evolucio`), up to four weeks of the class since their first one, with the cells of the row, one line for each slip that repeats or did, the example that Maryam showed by herself («Exemple», `sola`) and the instruction opened in each week; the two last weeks add up to the figure of «Què passa». Under it,
a label and a line each: the notice (the name is then orange), the last session, what they want explained, Maryam's own examples («La Maryam»: the ones of the slips that repeat, or the last one), the last instruction, what they wrote in each slip, the base, what Maryam would open, and the link to the whole report.

**What came of an instruction** (version 173; `efectes`, from the `indicacions` of the code). Of an example, its slip **from the day after it was read on** (that day they still had it in front): none in three times or more, green; half of the times or more, red; fewer, orange; no time yet,
white. Of a base, a step or harder ones, the last set of what they practise since then (80 %, 40 %: `TALLS_BE`). «L'exemple (signe en passar), llegit el 25/01. Després, 6 errades de 10». **Who has not opened the class's last link** (`darrerEnllac`: the newest one in the codes of the class, from the
first day somebody opened it) and has worked since then has a notice. A link opened that had nothing for the student counts as opened (`fora`).

**What they want explained in class** (version 173; David, C2): the equation they had on the screen when they closed the activity (`n`, which operacions tells while it is open: [`return-protocol.md`](return-protocol.md) §7.2); if it is not known, «una equació com …», the last of that set; outside the
equations, the activity. Also the first ones of «Per a dilluns».

**The class's link** (version 172; `js/io/enllac.js`, David's A2): `…/#i.<base64url>` = version (1 byte), salt (6) and, for each student, mark (4), length (1) and the instruction in AES-GCM with a 4-byte tag; mark, iv and key come from PBKDF2 (50,000 rounds) of the start time of their
first session (`inicis`), which only their browser and the code they sent have. The salt is the link's name (`id`). Who has to send the code is not in it (`perAlLink`), and Maryam tells them. What she does with each instruction: [`learner-model-series.md`](learner-model-series.md), «The
teacher's instructions». **«Com ho veurà l'alumne»** (`miraCom`) opens `/?mira=<day>#<code>~<instruction>`: the real page with that student's memory in this tab only (`MIRA` in `js/app.js`), its clock on that day.

**The table for Google Sheets** (`perAlFull`): a row with the week, the columns and a row for each student, each cell with its colour in the style and in `bgcolor`. «7/8» never goes alone in a cell (it would be a date), and a name that starts as a formula
gets a quote. Checked in LibreOffice; David has to try it in Google Sheets.

**The invented class** (`scripts/classe-inventada.mjs`): 20 students of the simulator with slips of their own, on the equations of their own tokens, three weeks of answers with everything that goes wrong in a real sheet, and someone in every situation that is not rare. On the Monday of the third week
they open the class's link (but one of them), with the table's own proposals of the second: an example of Maryam's that helps, others that do not and then the base, a slip whose turn has not come (two at once, one example a day), and somebody who wants an explanation. Write it again when what a code holds or a rule of the proposals changes; `tests/taula.mjs` fails if it cannot be read.

## The reports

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
**«Per a dilluns»** (D1, D3, F1), folded under the table of the week: at most
`PER_A_DILLUNS` = 6 students, most urgent first, one reason each with one thing to do (`informe.perADilluns`):
they want something explained in class (version 173), stuck on a level (`encallatNivell`, without the tastes of the next step: `ENCALLAT_EQUACIONS` = 10 equations of the same level since the last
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
minutes a week (first day to today). In «Totes les xifres», «Avís» says «encallat al nivell N». These read only what the
student did; the student never sees them.

**«Paper per a classe»** (versions 167 and 170; David, 2027-01-01): the exercise each student solves by hand in class, two papers a sheet and the solutions at the end (`paper.js`, `pagina.js`
`imprimeixPapers`, `body.nomes-papers` in `css/analitzador.css`). Two equations. The 1 is the same for everybody: number `k` («Una altra») of a step of the ladder, a simple one, by default of the step where the class is (the median of
the furthest step each one has worked on these days). The 2 is each student's: about the slip of the table, in its newest week (`ara`), with its figures; if nothing repeats, the step with more wrong answers in the last `DIES_ON` days (on a tie, the
later one, which is the more basic: David, B5 of the survey for MaryamH). From its newest real sample (§7.2 `mostres`), an equation of step-quiz.net's generator whose text is the same but for the numbers and where that slip can come
(`oportunitats`); of the first four found, the one with the fewest numbers in common. If that kind is too rare (1 in 100), the same terms with other signs. With no sample, a simple one of the step they work on, or else of the one they are on. The paper
never says which equation is theirs, nor why. Seeded by name and sample: the same codes, the same papers. Only Equacions sends samples today: a student of another topic gets an equation of the class's step.

**The question of each paper** (versions 170 and 171, accepted by David): in the solutions, one to ask about equation 2, on the step they fail and with its numbers (`oral.js`; `orals` in `content/indicacions.json`, one for each slip and each step). They are
texts for students, and the words are his. He took out the one of `PAS_TRANSPOSAR`, and its students get the one of `AILLAR_SIGNE`, the sign of that same step; and the one for who has nothing wrong: «—». To read them all with an example:
`analitzador.html?frases=1`; in the JSON he pastes, `lloc` ends in the key (`#oral-DIVIDIR_SIGNE`) and the numbers go back to their braces.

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
