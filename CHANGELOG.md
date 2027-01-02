# CHANGELOG — `guia` (Mates-PRO)

Newest first. One entry per page version from 38 on, and, since 2026-12-20, one `## Sense versió (date)` entry per ZIP that changes no served file (tests, docs, tooling; no `VERSIO` bump). What came before was one paragraph of `HANDOUT.md` §5; it is kept
below as it was (moved on 2026-12-12, audit D2), newest versions first within it.


## Version 174 (2027-01-02) — the example of a slip, by itself

Step 4, first ZIP (`PLAN.md` §0; David: «Comença pas 4»). His C1, and the sixth point of his C3.

- **When a slip comes for the second time, Maryam shows its example** at the end of that set, without the teacher doing anything («Sempre que l'errada surti dues vegades, sense que jo faci res»). Twice = in two equations of the last three sets of the topic, a step's or its review, one of them in the set just
  done; sets answered at random or left halfway, and the level tests, do not count. One example a day, and never the one of a slip whose example was read in the last 42 days (hers or the teacher's). The examples are the 13 he approved, with their numbers; the pupil's own numbers, in a later ZIP.
- **With two slips at once, the more basic one first** (C3): the order of `exemples` in the topic's file.
- It comes before anything else, also when the day's minutes have run out. After a set that went badly it takes the place of the board, and then the set again. One new sentence: «Hi ha una errada que has fet més d'un cop. Llegeix aquest exemple amb calma.» (`exempleErrada`), for David to read at the top of `analitzador.html?frases=1`.
- **How often:** 0.5 examples a pupil in three weeks (the invented class's pupils, 83 histories), none for who repeats nothing, never more than 2.
- **The table knows it:** in the weeks behind a row, «Exemple», in the colour of what has come of it, apart from «Indicació»; in words, «La Maryam: L'exemple (signe en passar), llegit el 13/01. Després, 14 errades de 26». It counts as tried: the proposal is now the base, and «L'exemple» is left for a slip she has not got to.
- **A mistake of 173, mended:** after the base, «Que parli amb tu» came at once, before knowing whether the slip came back. Now it waits for the slip, as it did after the example. And a slip in orange is never the teacher's turn: after the base it is watched («Cap»).
- **Recorded sessions:** the 11,941 walks of `tests/golden.mjs`, identical byte by byte (their wrong answers carry no slip).
- **Code:** `js/engine/exemple.js` and `js/engine/equacio.js` (new; the second, out of `js/analisi/equacions.js`: the two slips that only the value written tells), rule and effect `exemple` in `conversation.js`, `sola` in `indicacions` (`indicacio.js`, `codiric.js`), nine turns of `capitol.json`; `js/analisi/efecte.js`,
  `taula.js`, `indicacio.js`, `pagina.js`; the invented class, written again. **Tests:** `tests/exemple.mjs` (new), `taula.mjs`, `dialogs.js`, `navegador/{taula,indicacio,paper}.py`. One ZIP: guia. Next, when he has tried it: «No sé com començar» and «On t'encalles?».

## Version 173 (2027-01-01) — whether an instruction has helped, and «Vull que m'ho expliqui a classe»

Step 3 of 4, second half (`PLAN.md` §0). David accepted the first half: «Tot ok. Endavant».

- **What came of each instruction**, in the weeks behind the row, in the five colours: it has helped, so-so, it has not, too soon to say, not done. And in words: «L'exemple (signe en passar), llegit el 25/01. Després, 6 errades de 10». Of an example, only what the pupil does from the next day on counts.
- **The proposals use it** (his B2): the slip comes back after its example → the base; after the base too → «Que parli amb tu». With its example just read, orange and «Cap»: first it is to be seen whether it helps.
- **Who has not opened the link** has the name in orange, if they have worked since somebody opened it. Who opened a link that had nothing for them (no code in time) does not (`fora`).
- **«Vull que el meu professor m'ho expliqui a classe»** (his C2), for the pupils: the last answer of «Com t'ha anat?», beside «No l'he pogut fer», and also when an activity comes back with too few exercises. No text; Maryam says «Ho he apuntat. El teu professor ho sabrà quan li enviïs el codi.» and the session
  ends, or goes on after a review. In the table, «Vol una explicació», red, with the equation they had on the screen (step-quiz.net says, while it is open, how many questions are done: `guia-pas`; without it, «una equació com …»); and first in «Per a dilluns». Two sentences for David to read, at the top of `analitzador.html?frases=1`.
- **A mistake of 172, mended:** after the set of an instruction, Maryam could say again and again «Ja domines tots els passos…» to a pupil who did not know them all. Nobody saw it: it needs a link, and none has been hung (rule `pla`, exit `tandes`). 150 simulated pupils now get an instruction every Monday in
  `tests/enllac.mjs`.
- On phones 360 px wide the weeks behind a row did not fit.
- **Recorded sessions:** the walks of `tests/golden.mjs` choose among one answer more: 8740 of 11,943 go another way from there; without that answer, identical byte by byte. `aran.json`: 56 of 360 walks, all of Aran-5, for the same reason.
- **Code:** `js/analisi/efecte.js` (new), `taula.js`, `indicacio.js`, `vista-taula.js`, `pagina.js`, `informe.js`; `conversation.js` (`volExplicacio`, effect `explica`), `vistes.js`, `codiric.js`, `js/engine/indicacio.js`, `pestanyes.js` (`pasDeMarc`), `app.js`; the turn `explica` of `capitol.json` and `manteniment.json`; the invented class, with
  the link of 25 January. **Tests:** `taula.mjs`, `indicacions.mjs`, `enllac.mjs`, `vistes.mjs`, `informe.mjs`, `navegador/indicacio.py` (from the link to the table, in a browser), `navegador/escenaris.py`. Two ZIPs, in this order: operacions (`js/guia.js`, nothing to see), guia; tried together, each at its own address. Next, when he has tried it: step 4, in February.

## Version 172 (2027-01-01) — the class's link, and what Maryam does with each instruction

Step 3 of 4, first half (`PLAN.md` §0). David accepted the proposals of the table and the 13 examples. Pupils notice nothing until he hangs a link in his Classroom (Monday 25 January). The 11,943 recorded sessions of `tests/golden.mjs` are the same, one by one.

- **«Copia l'enllaç per al Classroom»**, under the table: one link for the whole class (his A2). Each pupil's part is encrypted with the start of their own first session, which only their browser and the code they sent have: no name, no e-mail, and nothing reaches any server.
  Some 900 characters for 20 pupils; Classroom takes 2,024.
- **Maryam, when the link is opened**, says that there is an instruction, or that there is none; to who is not in it, that perhaps the teacher has not got their code; in a browser with no work, to type the code first.
- **The session starts with it** (A3), after the minutes: «Has de parlar amb el teu professor tan aviat com puguis»; the example of their slip, sentence by sentence, and then the activity where the slip came; the base; the step; something harder. Then, with time left, her own plan. An
  instruction not done stays for the next session; a new link takes its place. If the slip is already overcome by the day the link is opened (the table's own rule), the example is skipped and she says so.
- **The examples**: 52 sentences in David's words, in the topic (`content/temes/equacions.json` `exemples`), with their own numbers for now, not the pupil's. «Signe en passar» has two: the term that changes side is a number, or has an x, as in their last wrong answer.
- **«Com ho veurà l'alumne»**, behind each row: Maryam as that pupil will see her, with the instruction chosen, on the next school day (`/?mira=<day>#<code>~<instruction>`). Nothing is saved.
- The code carries the instructions received, with the day they were opened and done (`indicacions`). The analyser does not show them yet.
- **Code:** `js/io/enllac.js`, `js/engine/indicacio.js` (new); `app.js`, `conversation.js` (rule and effect `indicacio`), `passos.js`, `capitol.json` (turns `ind…`), `templates.ca.js`, `codiric.js`; `js/analisi/` `pagina.js`, `vista-taula.js`, `indicacio.js`, `errades.js` (`superada`),
  `equacions.js` (`passaX`). **Tests:** `tests/enllac.mjs`, `tests/navegador/indicacio.py` (new). One ZIP: guia. Next, when he has tried it: the second half of step 3.

## Version 171 (2027-01-01) — the oral questions of the paper, in David's words

He read the 18 questions at `analitzador.html?frases=1` and changed 13 sentences. Nothing changes for the pupils.

- **His questions** (`content/indicacions.json` `orals`): they start with what is asked («La solució de l'equació −6x = 24 és positiva o negativa?», «Per resoldre l'equació 5x = 20, divideixes entre 5 o restes 5?»), one question at a time (no «Com ho saps?», «i per què?»),
  and they do not give the answer away («Quins productes fas…», not «Quins dos productes…»). Signs, in euros: «Et pot ajudar pensar en euros (si et gastes 2 euros i després guanyes 5 euros)», with the numbers and the verbs of each equation (`enEuros` in `oral.js`).
- **Two taken out**: the one of «Passar termes», whose pupils get the one of the sign of that same step, and the one for who has nothing wrong, who has none («—»).
- **The examples of the slips**: he corrected the first two of the ten and asked for a new artifact that learns from it: «Els exemples de la Maryam, segona versió» (`docs/MARYAMH.md` §3), eleven more, one for each slip of the table.
- **Code:** `js/analisi/oral.js`, `pagina.js`. **Tests:** `indicacions.mjs`, `paper.mjs`, `navegador/paper.py`. One ZIP: guia. Next: his corrections of the examples, and step 3 when he says so.

## Version 170 (2027-01-01) — an instruction proposed for each pupil, week by week, and a question to ask them

Step 2 of 4 (`PLAN.md` §0). David accepted the five colours («Endavant amb el pas 2»). Nothing changes for the pupils: the instructions do not reach them until step 3.

- **«Indicació»**, the last column: one instruction for each pupil, already chosen by fixed rules, and the others in the same list (his A4: the example, a base, the step, harder ones, «Que parli amb tu»). The reason is the cell «Què passa»: what happens to the pupil decides
  the proposal, and the list of both is one in the code (`SITUACIONS` of `indicacio.js`) and on the page («Què et proposo, i per què»). Red in that column: the pupils he has to talk to. What he changes stays when he looks at another week or reads the
  sheet again with one more code. On a phone, two views of the same rows: «Com va» and «Indicacions».
- **Every red has a proposal.** So «Què passa» now says «S'encalla» and «Menys del 40 % bé» too, «A l'atzar» is red (he has to talk to them), and a slip made half of the times goes before a more basic one that comes now and then.
- **The base, if it is what is missing:** the one behind the step they fail; if they have already practised it these days, «Que parli amb tu».
- **Each slip week by week**, behind the row: the same figures and colours, one column a week (four at most). It takes the place of «la passada» and of the sentences.
- **«Copia la taula per al full de Google»**: the cells with their colours (HTML) or tabs; no cell becomes a date or a formula.
- **The paper**: each pupil's own equation is now about the slip of the table (before, the step with more wrong answers), and the solutions carry **a question to ask each one**, with the numbers of their equation: 18 texts, for David to read at
  `analitzador.html?frases=1`.
- **A new slip, «Resta per dividir»** (5x = 20, x = 15): step-quiz.net only says the step; the analyser sees it in the value written (`esResta`).
- **The rule of a repeated slip changed** (he had approved «right twice in a row»): three times in a row, at least 1 time in 5, and not half of this week's times. With two, a slip still made half of the times passes for overcome 1 time in 4. Measured on
  600 simulated pupils and what they did the week after: false alarms, 30 % → 26 %; missed, 180 → 143.
- The analyser uses up to 1,360 px. The invented class has three weeks, and someone in every situation.
- **Code:** `js/analisi/` `indicacio.js`, `evolucio.js`, `copia.js`, `oral.js` (new); `content/indicacions.json` (new). **Tests:** `tests/indicacions.mjs` (new), `taula.mjs`, `paper.mjs`, `navegador/taula.py`, `navegador/paper.py`. **Docs:** the annex of the
  analyser. One ZIP: guia. Next, when he has tried it: step 3, the class link.

## Version 169 (2027-01-01) — the table of the week, in five soft colours

Step 1 again, after David tried 168 on his phone: «En general és un funcionament bo, però jo he de llegir massa encara. Cal establir un codi de colors molt senzill. Colors suaus tots ells, que siguin vermell, taronja, blanc, verd, lila, per expressar
diferents coses. I la informació ha d'anar organitzada en una taula.» Nothing changes for the pupils.

- **A real table, on the phone too**: six columns (Alumne, Dies, Min, Pas, % bé, Què passa), a figure or two or three words in each cell. The whole class of 22 takes a screen and a half where the cards took ten. On a computer, two more columns: what the pupil
  wrote and what Maryam would open.
- **A colour means the same in every column**: vermell «Actua», taronja «Vigila», blanc «Normal», verd «Va bé», lila «No se sap». The key is always above the table, and each limit under it («Què vol dir cada color»), written from the code's constants.
- **Who sent no code is a row too**, in lilac, in their place; no more paragraph «Falta el codi de…».
- **Every slip has a short name** («Signe en dividir 7/8»: `curts` in `content/errors.json`).
- **Touching a row** opens the week before, in the same columns, and the rest as a table: notice, last session, slip, what they wrote, what Maryam would open, and the whole report. A name in orange: there is a notice.
- **Code:** `taula.js` (`celles`, `detall`; `linies` is gone), `vista-taula.js`, `full.js` (the notices go with each pupil), `css/analitzador.css`. **Tests:** `tests/taula.mjs` (where each colour begins), `tests/navegador/taula.py`. **Docs:** the annex of
  the analyser. One ZIP: guia. Next, when he has tried it: step 2, the proposals.

## Version 168 (2027-01-01) — the analyser's table of the week

Step 1 of 4 of the new course (`PLAN.md` §0): David answered the twelve proposals, and the analyser comes first. «Step by step, being smart, always with the big picture in mind, always human in the loop.» Nothing changes for the pupils.

- **The answers' sheet of his Google Form, pasted as it is**: copied cells or the CSV, the columns in any order, the words around a code ignored. Each pupil by their e-mail. «Falta el codi de…» says who sent none this week, whose cannot be read and who
  never did (with the class's list of e-mails pasted under the answers). Loose codes, as before.
- **One row per pupil, by latest session**: this week and the last one, the step they are on, where they get stuck, and what Maryam would open next if he says nothing, worked out with her own engine. Signals: «S'ha encallat», «Ha respost a l'atzar»,
  «Salt sobtat», «Va molt bé», each with its rule under the table. Two buttons go through the weeks. On a phone, a card a pupil.
- **«7 de 12 vegades»**: until now the analyser only knew what went wrong. The equations done right are written again from the token each code keeps (280 of 280 equal to the real page's), so a slip is counted out of the times it could come, and it is shown
  only if it repeats: two different days, and not right the last two times. With the line the pupil wrote: «De 5x = 20 va passar a x = 15».
- **«Prova-ho amb una classe inventada»**: twenty invented pupils and two weeks of answers (`scripts/classe-inventada.mjs`), with everything that goes wrong in a real sheet.
- All that was there is folded under the table, each part with its title. The reports have a way back to the row. A pupil's codes of two computers, or two pupils with the same work, get a notice beside the table.
- **Found on the way:** a name in the sheet was lost when the code's column came before the e-mail's (the date was taken for a name).
- **Code:** `js/analisi/` `lectura.js`, `full.js`, `setmanes.js`, `equacions.js`, `errades.js`, `seguent.js`, `taula.js`, `vista-taula.js` (new); `js/simulacio/aran.js` lets who simulates write the results of a set (`K.tanda`), with no change in its walks.
- **Tests:** `tests/taula.mjs`, `tests/navegador/taula.py`. Measured: 975 answers of a whole school year, read in 0.7 s. **Docs:** the annex of the analyser; `docs/MARYAMH.md` §3, his words on the box of apples; `tools/indicacions/prova.mjs`, two more
  experiments (`refes`, `regla`). One ZIP: guia. Next, when he has tried it: step 2, the proposals.

## Version 167 (2027-01-01) — the class exercise on paper, made by the analyser

From the survey about a Maryam with an AI (`docs/MARYAMH.md`, paused the same day), what needs no AI. P5: on Monday 25 January each pupil solves by hand, in class, what they were failing, «amb uns altres nombres»; his answer, «Una equació seva i una de
comuna». Nothing changes for the pupils: only the teacher's page does.

- **«Paper per a classe»** in `analitzador.html`, after «Per a dilluns»: one paper a pupil, two a sheet, with two equations. The 1 is the same for everybody (the teacher chooses the step, by default the one where the class is, and «Una altra»
  gives another); the 2 is of the kind that pupil got wrong most in the last 14 days, with other numbers. «Papers de més, sense nom», for who has sent no code. The last sheet has the solutions, and what each one was failing, with a real answer.
- **`js/analisi/paper.js`** (new, pure): the same kind = the same text but for the numbers, found among the equations of step-quiz.net's own generator (`vendor/operacions/`), with the step that fails in it. On a tie, the more basic step
  (David, B5: the sign before the denominators). Seeded: the same codes give the same papers, so the solutions always match what was printed. No AI.
- `ambAtzar` moves from `js/simulacio/enunciats.js` to `alumne.js`, next to `atzar`: the analyser needs it without loading every generator.
- **Tests:** `tests/paper.mjs` (every step and every kind of slip, more than 500 cases: same kind, other numbers, right solution) and `tests/navegador/paper.py` (screen, print, phone). The rest of the analyser prints the same 30 sheets with 20 pupils.
- **Two new texts**, for David: on the paper, «Resol aquestes dues equacions. Escriu tots els passos.»; on his page, the explanation of the section.
- **Docs:** MaryamH is paused, and the new course (MaryamD, the teacher's instructions by a code, a better analyser) is in `PLAN.md` §0; ½x = 8 and −⅓x = 12 at step 1, for February (`docs/temes/TOPIC-EQUACIONS.md`). `tools/indicacions/prova.mjs`: the experiments behind the proposals. One ZIP: guia, any day before the 22nd.

## Version 166 (2027-01-01) — a review well done at the second attempt is never a step back

David answered 51 questions about a Maryam with an AI. One of them (B2) was a pupil who solves everything, often at the second attempt: 42 of 42 equations in six sessions,
and Maryam sent them back from the parentheses to 3x = 12, because a review only counted first attempts. «Endavant: qui ho resol al segon intent també en sap.» Asked, he wants it in MaryamD too, before the pilot.

- **The rule** (`repas.notaRepas`): the first attempts count, as before (3 of 3 ok, 2 of 3 hold, less gap); but all three well done, some or all at the second attempt, is a «hold»: the level stays mastered and the
  review comes back after the same interval. One not well done and at most one at the first attempt: a gap, as before. The same pupil: levels 4, 5, 5, 5, 6, 6 instead of 4, 1, 2, 4, 3, 4.
- **One new sentence**, in three turns (`repasSegon`, `repasAraSegon`, `mSegon`): «3 de 3 bé. Com que no tot t'ha sortit a la primera, d'aquí a uns dies ho repassarem una altra vegada.» To be read by David with `?frases=1`.
  The bold line says «3 de 3 bé.» there, no longer «1 de 3 a la primera.» (`acusament.js`).
- **What changes and what does not**: golden, 0 of 11,943 sessions (its pupils do everything at the first attempt), only the count of turns; `aran.json`, 40 of 360 walks. With the rule off, the old fixture passes byte for byte. Over a term, 25 pupils a
  persona (`tools/aran/aran.mjs mc 25 11`), the five personas end within 0.1 of the level they reached with 165 (Aran-3, 6 and 6; Aran-4, 0.8 and 0.7).
- **Tests:** the whole pupil of B2 (`camins-llargs.mjs`), the three outcomes of a review (`capitols.mjs`), and `navegador/escenaris.py`, which had stopped halfway since 165 (it pressed «Necessito uns altres reptes» after a hard day): 135 of 135.
- **`docs/MARYAMH.md`** (new): David's decisions about the AI, the design and the calendar; `tools/maryamh/causa.mjs`, the experiment behind one of them.
- One ZIP: guia. Apart from it, one of operacions: no box takes anything but a number.

## Version 165 (2026-12-31) — the reason shown open, a hint for 3x = 21, short sets with parentheses, no points

David, from the pedagogical audit of 2026-12-30 (a 15-year-old with lifelong difficulties), quoted the sentences that struck him: «són les que vull que
apliquis una estratègia de millora».

- **The boards show the reason open** (operacions; he changes his «res que distregui» of 2026-12-14): the detail of the step each board teaches, and only
  that one, from the start and with nothing to press. «Aïlla la x» has one now: 3x/3 = 12/3, «3x vol dir 3 vegades x». 18 of the 42 boards have it.
- **Equations, a wrong answer that is no known slip** (operacions): at 3x = 21, who writes 18, 24 or 63 reads that the 3 multiplies the x and that, so, one
  divides; any other value, its check (3 · 8 = 24 and it has to be 21); at the other steps, the calculation to go over. Before: «Mira el pas amb calma».
  Not in the level test nor in the final one.
- **The sets with parentheses, only equations of 3 and 4 steps until one goes well** (his choice): `curtes` in `op.equacions.n3`, `&curtes=1` in its address
  while no set of the step went well since its last gap (`mastery.beDesDelForat`, `vistes.adrecaDe`). Then, as always: two short ones and three long ones. With
  80 % of the steps right, a good set goes from 30 to 71 %, and mastering the step from 8.5 sessions to 5.2.
- **No «Punts», «Intents» or «0 punts» in anything Maryam opens** (operacions), nor «Intents esgotats» in Fraccions and Sistemes (his A1 of 2026-12-22).
- **«… aquests són massa fàcils per a mi»** is offered at the end only when some set went well that day and the student did not say it was hard or that they
  got stuck (`vistes.anatBe`). After a board, «ja has vist com es fa, pas a pas» (it was «ara ja saps com es fa»).
- **The simulator** asks the short sets too. The golden record and the fixtures change on purpose: `tests/fixtures/registre.json`.
- Two ZIPs, in this order: operacions, guia.

## Version 164 (2026-12-30) — the question of the sign, one attempt

David: «crec que els 2 intents que Maryam deixa a l'alumne Aran són excessius en un sol cas: quan la pregunta és "quin signe té el resultat: positiu,
negatiu o zero?"». Asked what should happen to who misses it: «se li diu quin signe té i se li pregunta quin és el resultat numèric».

- **In operacions** (its own ZIP): `enters.html`, at every operation, and `potencies.html?repte=2`. Missed, the page says the sign and why, asks for the
  value (two attempts, as always) and the exercise comes back as not well done. The return protocol does not change.
- **The simulator:** where the page asks for the sign (`demanaSigne`), half of the first errors are of the sign (`SIGNE`, invented) and end the same way;
  the teacher reads it. In 30 seasons a persona: Aran-1, 2 and 3 end at the same level; Aran-4 and 5, up to half a level lower (Nombres
  enters: 2.1 → 1.6 and 1.3 → 1.1; Potències: 1.8 → 1.4 and 1.9 → 1.2), and nobody gets stuck. `tools/aran/aran.mjs` does not know it.
- Two ZIPs, in this order: operacions, guia.

## Version 163 (2026-12-30) — the simulator, checked against the real pages; `?simulador=1` opens it

David: «tu creus que actualment la flag "?simulador=1" està funcionant adequadament amb aquesta opció de primera pregunta flexible?»

- **There was no such flag:** the simulator was only at `simulador.html`, and `/?simulador=1` opened Maryam as for any student. Now it goes there,
  with `?tema=` and `?llavor=` if they come; nothing is written in the browser (`js/app.js` `arrenca`).
- **Checked against the real pages:** 30 walks of `js/simulacio/primera.js` (three students a topic, ten topics) done again on operacions' own pages in a
  browser, answer by answer: the same exercises, buttons, numbers and `primera` in all of them.
- **Pitàgores, one attempt** (`tria`: four options): the simulated students had two at the first activity, so 86 of 300 first days showed «al segon
  intent», which that page cannot give (an error of version 162). Now one, with the guess of any set (`triaDePagina`).
- **Pages of options** (Pitàgores' sets and test, repas's questions): the exercise shown was the answer before the guess, so one in six of the
  sets said «✗ Bé, al primer intent» or «✓ No li surt». Now it is the answer Maryam receives (`act.unIntent`); she always received the right one.
- **`tools/aran/aran.mjs`** walked every topic's first activity with the equations' steps; now with the topic's own.
- The first activity's worked example, when Aran-5 does not look: «Passa els passos sense mirar-los» (there, one cannot come back from it).
- **Tests:** `tests/simulacio.mjs` (what is seen is what Maryam receives; one attempt where there is one); `eines.py`, the ten topics.
- One ZIP: guia.

## Version 162 (2026-12-29) — the flexible first activity of the six topics that were missing

David, after uploading version 161 and being offered the six that were missing with the same sentences: «continua».

- **Sistemes, Sumar i restar fraccions, Multiplicar i dividir fraccions, Potències, Teorema de Pitàgores and La recta start with it**
  (`tema.primera`: `op.sistemes.primera`, `op.fraccions.suma.primera`, `op.fraccions.producte.primera`, `op.potencies.primera`,
  `op.pitagores.primera`, `op.recta.primera`). So every topic does. The rules, the screen and the sentences are the ones of the other four
  (operacions `js/primera/`); each exercise is done as always on its page. What each step asks and what a half-solved exercise shows:
  `docs/temes/TOPIC-*.md`, 2026-12-29.
- **At most:** 5 systems, 7 sums, 5 products and quotients, 8 powers, 7 triangles, 7 lines. In 240 simulated first days of each topic, they
  start within one step of their level 99, 93, 100, 90, 93 and 90 % of the times; by the rules alone, one or two exercises more place nobody better.
- **A level of the ladder can have more than one step** (Multiplicar i dividir fraccions: a product, then a quotient, both level 1): the page
  sends `primera` already by levels (operacions `js/primera/regles.js` `agrupa`, `NIVELLS` of the exercises' module); nothing changes in the
  protocol. `tests/temes.js` counts the levels of the steps, not the steps.
- **Two topics, one page** (fraccions.html `?tipus=`): the simulator knows a first activity by `clauPrimera(resource)`, not by `act`.
- **The simulator** (`simulador.html`) lives it in the ten topics: the five Aran, with step-quiz.net's own rules and exercises.
- **Checked:** with `primera` taken out of the six topics, `golden`, `aran-fixat` and `informe-fixat` are byte-identical to version 161.
- Two ZIPs, in this order: operacions, guia.

## Version 161 (2026-12-29) — David's review of the sentences of Nombres enters and Equacions de 2n grau

- **35 sentences** reviewed by David with `?frases=1`, applied verbatim in operacions (its row of 2026-12-29 in `PROJECTS-TECHNICAL-REFERENCE.md`).
  The ones the four flexible first activities share change in all of them (his answer: «Als quatre temes»).
- **Here:** what a student says after an explanation they asked for is «Sí, ara millor» (before, «Ara ho recordo»; the code is still `recordo`), in the
  analyser and the simulator; `vendor/operacions/` refreshed. No path changes: every fixture is the same.
- Two ZIPs, in this order: operacions, guia.

## Version 160 (2026-12-26) — the flexible first activity of Nombres enters and Equacions de 2n grau

David, after uploading version 159: «Ja pots modificar "Nombres enters i Equacions de 2n grau" amb la prova primera flexible».

- **Both topics start with it** (`tema.primera`: `op.enters.primera`, `op.eq2.primera`), the same rules, screen and sentences as Equacions
  and Percentatges (operacions `js/primera/`), done step by step as always. Its steps are the ladder's, so not always six any more: five for
  the integers (−7 + 3 → 3 · (−4) → 5 + 3 · (−4) → 5 · 2 + 3 · (−4) → 5 · 2 + 3 · (−4) − 6) and four for the equations of 2n grau (x² − 9 = 0 →
  x² − 5x = 0 → x² − 5x + 6 = 0 → x² = 5x − 4): step 4, which their level test leaves out, is asked too. `tests/temes.js` takes the number from
  operacions' own code (`PASSOS` of `vendor/operacions/js/<act>/primera-families.js`).
- **How many:** «Et proposo 8 operacions amb nombres enters, com a màxim.»; 6 equations of 2n grau (one a step and the two at the end), because
  a complete one has five steps. In 1 800 simulated first days of each topic, they start within one step of their level 87 % and 88 % of the
  times. With the minutes of the sets, half of them would be done in 6 and 8 minutes, and nine out of ten in 9 and 13; with 8 equations, 11 and
  19 minutes, and no better placed.
- **The boards of the integers explain** (operacions `js/enters/resolucio.js`, only with Maryam, here and in «Mira com es resol»). Her boards
  have no «Vull més detall», where the sign rule was: they only said «Calcula 4 : (−4) = −1. Aquest és el resultat.» Now, for one operation,
  which sign and why, the value and, for a sum, the number line; for several, which one goes first.
- **The first board a student sees of a step of 2n grau is a simple one** (`neta`, as in Equacions). On a phone, the three boxes of the coefficients
  stay in one row, also in the sets (operacions `css/passos.css`, only with Maryam): «c =» was left at the end of the line and its box on the next.
- **Who does everything well does not repeat it at once.** These two topics have no word problems: with every step out, the engine went straight to
  the final level test («Ja domines tots els passos! Et poso unes operacions com les del primer dia per acabar.»), minutes after doing them. That day
  has one set of the last step instead, and the final test comes another day (`passos.repetit`, `prouDUnaTanda`), as after a level test.
- **The simulator** (`simulador.html`) lives it in both topics: the five Aran, with step-quiz.net's own rules and exercises.
- **Checked:** with `primera` and `neta` taken out of the two topics, `golden` (9729 sessions), `aran-fixat` (360 walks) and `informe-fixat` are
  byte-identical to version 159's. With them, only these two topics change, and the walks of others that choose Nombres enters
  (`tests/fixtures/registre.json`). `tests/primera.mjs` checks the four topics, with four, five and six steps.
- Two ZIPs, in this order: operacions, guia. repas has no change (the contract is the same).

## Version 159 (2026-12-25) — how many exercises there will be

David, on a screenshot of «Equació 7»: «Has d'indicar, en la primera sessió que Maryam fa amb l'alumne Aran, quantes equacions (o quantes
preguntes, en altres temes) hi haurà»: the student does not know, and cannot foresee how long it will take.

- **Maryam says it before the first activity of every topic:** «Et proposo 8 equacions, com a màxim. Si alguna no et surt, no et preocupis: jo
  t'ajudaré.», not «unes quantes» (`paraules.provaIntro` of the ten topics and `primera.paraules.provaIntro`). The number is the one its
  address asks for (`totaloperations`): `tests/temes.js` compares them.
- **And the activity, at every exercise** (operacions, `comptePreguntes` of `js/game-core.js`): «Equació 3 de 8», in the flexible activity and in
  the level tests, which end at the second failure and so said only «Equació 3». One skipped with «No recordo res» does not count (the next one takes its place).
  When it ends before: «Ja està, gràcies! No cal fer-ne més.», so that nobody thinks it stopped because they were doing badly. On a phone, a
  half-solved exercise keeps its number and what Maryam says at the top, also when its steps do not fit.
- **The flexible first activity has a ceiling:** `op.equacions.primera` and `op.pct.primera` ask for `totaloperations=8`. It had none, and the simulated
  students did from 3 to 18. When only the half-solved ones at the end still fit, the step to work on is decided with what is known
  (operacions `js/primera/regles.js`, `maxim`). With it they start within one step of their level at least as often as before (83 % of 6 000 first days; 80 %
  without a ceiling), in 6 minutes (half of them) or up to 9 (nine out of ten; it was 12).
- **No «Resol-la pas a pas»** (David), nor any other subtitle, under the title of an activity Maryam opens; the title, in the middle also on a phone.
- **«Ja ho fas sense ajuda!»**, not «Ja ho fas tot sol!», at the end of a guided set, for everyone (David: «Sí, canvia-ho»).
- **The simulator (`simulador.html`) says it too:** «Equació 3 de 8», «Pregunta 3 de 11»; the squares have the page's numbers.
- **The teachers' tour shows this site again.** Version 158's ZIPs were made before the tour's were uploaded, and landed on top of them: they undid
  `frame-ancestors` in `_headers`, its test (`tests/ui.js`) and its entry below, and two documents of operacions. Merged again. Before a ZIP goes out: `git fetch`, and a
  look at what came in since the one it was built on.

## Version 158 (2026-12-25) — the flexible first activity of Percentatges

David: «Acaba percentatges, perquè m'interessa mirar com funcionen dos temes diferents»; asked which of the two (a dialog), «Amb la sessió
flexible», not the level test with an explanation after it. That unfinished change («Mesura, però no ensenya», `dubtesAlRepas`) is dropped: the
flexible activity already does what it was for.

- **Percentatges starts like Equacions** (`tema.primera`: `op.pct.primera`, `percentatges.html?primera=1`): the same rules and screen
  (operacions `js/primera/`), with its own six steps, those of its ladder: a percentage of a quantity, which percentage it is, increases,
  discounts, the price before, two changes in a row. Each problem is answered with one number, by any path (David's rule for the sets,
  2026-12-18), so the way to do it is not given away; the ones left half solved are step by step, with the first one done. Ten problems a
  step, with clean numbers.
- **The sentence review is on the page: `?frases=1`** (David: «Per revisar les frases, no vull un artifact. Vull un mode especial del web»): under each
  sentence, a box to change it, kept at once; «Copiar les frases», always at the top left, puts the changed ones in the clipboard as JSON,
  to paste it in the conversation. Also in the activities Maryam opens (operacions and repas have the same `js/frases.js`), with one button and one list; of the
  sentences the first activity says in turns, all of them, folded under the one on the screen. A student loads nothing of it.
- **Nothing just done is explained again, in both topics:** a student whose every step came out and who answered «Encara no» to the problems got
  «Avui comencem un pas nou. En primer lloc, mira com es resol.» with the step they had just done. Now, a set of that step
  (`passos.js`, `resolucio`: what the activity saw come out is not explained, unless a set of it has been done since).
- **The words of each topic:** `primera.paraules.unaAltra` («una altra», an equation; «un altre», a problem) for `veure.noHoVeia`.
- **The simulator (`simulador.html`) lives it in both topics** (David asked): the five Aran do it with step-quiz.net's own rules and
  exercises. Seen on the screen, three things were wrong and are right: each exercise by the name its page gives it («Problema 3», not
  «Equació 3»), one square per exercise from the first one on (they started again each time the student spoke or watched an explanation), and only
  the equations in handwriting. What the student says now says when: before the exercise, or at the end of the explanation.
- **The simulation** knows the activity of each topic (`js/simulacio/primera.js`, `enunciatPrimera(act, …)`); `vendor/operacions` has
  `js/primera/regles.js` and `torns.js` in place of `js/equacions/primera-regles.js`.
- **Checked:** without the topic's field, `golden` (9258 sessions), `aran-fixat` (360 walks) and `informe-fixat` (176 cases) were byte-identical to
  version 157's. With it, only Percentatges and what goes through it change (735 sessions, 471 more in golden's part 4; its 36 walks). The «Encara no»
  above: 108 sessions of Equacions. `tests/primera.mjs` checks both topics; `tests/navegador/eines.py`, the simulator's first day in both.

## Version 157 (2026-12-24) — the flexible first activity of Equacions

David's worry: «practica, però no ensenya», and after the level test, «un altre cop les mateixes activitats». Review «Primera activitat
flexible» (slug `ad5e41d3-a2cd-4aa7-935a-4001135d1ce7`): 17 points, 15 «Sí», 2 «No» (B, the variant «Primer m'ho dius»; S1, telling the student
what came out), and 19 questions answered in dialogs (`docs/temes/TOPIC-EQUACIONS.md`). Needs the operacions ZIP of the same days
(`equacions.html?primera=1`); with an older page, the result is read as a level test's.

- **Chapter 0 of Equacions** opens `op.equacions.primera` (new topic field `primera` { recurs, paraules }) instead of the level test: one
  activity that starts with 3x = 12, grows with the answers and with «Això em surt fàcilment» / «Això recordo que em costava», explains on the
  animated board what does not come out, asks at the end of each explanation how the student sees it now (five answers, and only there), and ends on
  something done. `prova` stays the season's last test. **To go back: take the field
  `primera` out of `content/temes/equacions.json` and rebuild** (`node scripts/temes.mjs`, the mock, the bump).
- **The start** (`base.fixaInicial`): Maryam starts at the step the activity found (`temporada.partida`); `nivellInicial`, the teacher's figure and
  the gain's base, is what the student knew before any explanation (S3; `base.nivellGuany`).
- **Nothing just done is asked again:** no repeated level, no «Mira com es resol» of a step explained there, no review before two days.
- **What the student still did not see is explained again**: the last word at the step to work on was «Encara no ho veig clar» → «Gràcies per
  la teva confiança. Mira com es resol una altra, amb calma.» (`veure.noHoVeia`, the plan's `noHoVeia`), and then the set.
- **No jump from the activity to the chapters** (dialog of the same day: «Dues de senzilles», «La primera, senzilla»): after 3x + 5 = x + 17, the
  step's board could be «6x + 8 − 4x = 6x + 17 − x» and its first exercise «−3x + 7 − 2x = 4x − 4 + 2x». Now the first board of a step seen in a
  season is a simple equation (new resource field `neta`: `&neta=1` while it is not done), and operacions opens every set of 5 with two (it had
  only the steps 2 and 4 graded, audit B8 and B14).
- **What was recovered is reviewed** at +2 days, then +7, +21, +60 (S2; `repas.repasDe`); of the other steps, first those the student only said
  they knew.
- **The trust in the student's word** (`model.paraula`, F1, F2): a beta reputation model worked out in operacions; Maryam keeps it, gives it back
  in the address (`paraula=`) and shows it only to the teacher: «Ha dit 6 vegades que en sabia («Això em surt fàcilment» o «M'havia despistat»); 5 li
  han sortit (1, a la segona).»
- **The analyser** says where each level comes from after such a first day («li va sortir el primer dia», «recuperat el primer dia, amb una
  explicació», «ho va dir el primer dia, encara no l'ha fet»), what the student said at the end of each explanation, and, for the class, «Explicacions
  de la primera activitat»: step by step, how many saw it, how many ended seeing it, how many wanted another one and who still did not see it.
- **Contract** (§7.2, §7.5): top-level `primera`, a question's `diu`, `paraules` vectors; the same file in the ZIPs of operacions and repas.
- **The simulation** lives it too (`js/simulacio/primera.js`, shared with `tools/aran`), with step-quiz.net's own rules; each persona has a `biaix`,
  how far its opinion of itself is from the truth.
- **Checked:** without the topic's field, `golden` (8787 sessions), `aran-fixat` (360 walks) and `informe-fixat` (177 cases) are byte-identical to
  version 156's: nothing else changes. With it, 270 of golden's 3376 walks change, every one through chapter 0 of Equacions (471 sessions more:
  new part 4); 36 of 360 simulated walks (Equacions). A term of 40 students a persona (`tools/aran`), version 156 → 157: the first
  season ends at level 6.9 → 7, 5.6 → 6.2, 5.2 → 5.1, 1.3 → 1.4 (200 students), 1.9 → 2.8 (Aran-1 … 5); Aran-1 finishes it in 3.2 visits instead of 4.7.
- **Texts, reviewed sentence by sentence** (slug `5d9b3360-4d1e-48c7-93fb-5e5db8b2b6d1`, 58 sentences): 54 as they were, 4 changed by David
  (`primera.paraules.provaIntro` is two sentences: «Et proposo unes quantes equacions. Si alguna no et surt, no et preocupis: jo t'ajudaré.»;
  `veure.noHoVeia`), and two rules: never the generic masculine («junts»: also out of five lines of the analyser, `js/analisi/informe.js`, and
  checked by `tests/dialogs.js`), and no details of what is new in the next equation (operacions: 12 ways of saying «una equació més complexa», 9
  of «més senzilla», never repeated in one activity).

## Sense versió (2026-12-25) — step-quiz.net may show the site in a frame (the teachers' tour)

- **`_headers`**: `frame-ancestors 'self' https://step-quiz.net` (was `'self'`; `/prototip/*` keeps its own). operacions' new `tour.html` shows
  David's sites one after another inside the page, and the browser refused this one. Nothing else changes: framed by another site, Maryam
  starts as usual (`js/io/marc.js`). `tests/ui.js` checks the list; `ARCHITECTURE.md` («Security headers») says it.

## Sense versió (2026-12-24) — operacions copies refreshed after the blind review

- **`vendor/operacions/`** from operacions `15b5aee` (`node scripts/operacions.mjs ../operacions`), 4 modules: the statements of
  Llenguatge algebraic, Percentatges (discounts under 100 %) and La recta (the missing bracket), and Pythagoras' options of a single kind.
  Only the teacher's simulation (`simulador.html`) reads them.
- `tools/aran/mapa.py`: a label still said «Sóc».

## Version 156 (2026-12-24) — the blind review: the points David approved

Another Claude reviewed the three sites without reading any document (40 points, ids U1–F6); this one checked each point on the code
and on a local copy of the sites, and David answered the opinion artifact «Revisió a cegues: què en penso» (slug
`c4b106f9-a2b4-47a8-977a-871860668bee`): all «Sí», no text changed. The rest is in the ZIPs of `operacions` and `repas` of the same days.

- **T1:** «Ara ja resols {novetats}» did not fit the levels named with a verb («Ara ja resols trobar el tant per cent»): the season's end now says
  «Això ja ho saps fer: {novetats}. Has fet una feina molt bona!», right for every topic. «mirem una cosa que **es fa servir** a cada pas» (it
  did not agree with «la recta»). «Hi haurà coses noves, com els interessos d'un compte.» (Percentatges 7).
- **F4:** straight from the level test, the question of the day's minutes opens with «Gràcies! Ja sé per on començar.», the sentence of the turn
  `seguim`, not shown since version 55 (`saltaSiUna`). New node key `despresProva` (`conversation.veDeLaProva`: the last thing done today is the
  topic's level test).
- **B6:** an activity opened `HORES_ESPERA` (12) hours ago or more, on an earlier day, is no longer waited for: its page has forgotten the work half
  done by then (operacions `CADUCA`), and the day after Maryam only said «Quan acabis…» and the work went to the day before
  (`conversation.tancaDiaAnterior`). 600 simulated Aran-5 (the one who leaves activities open): the same sessions and activities per student as before.
- **B5:** one history entry for all the openings of the layer (`app.obreCapa`): the browser's «Enrere» did nothing as many times as activities
  the student had opened; now once at most.
- **F2, F3:** `404.html` (Cloudflare served `index.html`, which at `/a/b` stayed at «Un moment…»), its script's hash in `_headers`; `icona-180.png`, the
  icon of the home screen. **T3:** «Soc» (current spelling), in Maryam's first sentence.
- **Kept, by David's decision:** the whole repository is published (F1, 2026-12-13); the teacher's link carries a free message (F5).
- **Fixtures:** the ones with these sentences or with the simulation's clock (it reads one more sentence): `tests/fixtures/registre.json`.

## Version 155 (2026-12-23) — «Textos de l'auditoria», approved

David approved the 114 sentences of the review artifact «Textos de l'auditoria» as they were (no change, no comment).

- **B6:** the consolidation sheet (`repas.full5.primer_grau`) asks for 8 exercises (`ids=76b,77a,75f,75c,77c,75e,77b,75d`),
  «uns 15 minuts» (29 and 10 before).
- **repas** (ZIP of the same day): D4, D5, D7 and D13, the hints, messages and worked solutions of full 5.
- `vendor/operacions/` refreshed from operacions afaa124 (the simulation's statements).
- **Fixtures:** the ones that print the sheet's label or the simulation's plan: `tests/fixtures/registre.json`.

## Version 154 (2026-12-23) — «Auditoria en quatre passades»: the points David approved

Three independent audits by Claude and one by Gemini (capture–recapture; review artifact «Auditoria en quatre passades», slug
`fa6b27a3-ba7d-4176-9ffc-0fe09591aad0`). David answered its 98 points: all «Sí, fes-ho», B10 with «treu el botó de 45» and C23 with «Dir-ne sempre
«equacions amb la incògnita als dos costats»». Done here and in the two siblings (`operacions`, `repas`: ZIPs of the same day; any order of upload works, each site alone is
right). A5 and E24 were already right in version 153, B13 in operacions.

- **Work that was lost.** A result returned to a tab that had stepped aside counts (A2); «← Enrere» and «D'acord» go on with
  the activity left halfway (A6); the code copied during a session carries that session (A4); a finished topic can be told and
  carried by the code (A9); «Torna» remembers the whole way back (A8); the last day of a closed season stays in the code (E1).
- **The level of the student.** A weak review opens a *gap* (`base.forat`): that level alone is worked again, and the ones above
  stay (B2); a topic is finished only with no gap left (B3); a new season starts from the levels really known (`nivellSabut`, B1,
  B16); «No recordo res» does not lower the level test's result (B4); «Prefereixo tornar a començar» gives the level test it
  announces (B5); what a student says of their own work changes no level (B15); a weak taste of the next step is no gap, and
  counts neither for a detour nor for «stuck» (`tast`, B12, E10).
- **The plan.** 15 or 30 minutes, no 45 (B10); the consolidation sheet waits for level 6 (`desDe`, B11); an activity is held in
  reserve only if it fits (B9); «Molt bé!» at a review counts first attempts (B18); a set of multiple-choice questions does not
  count as practice in a visit (B17) nor in a quiet day (B19).
- **The teacher's link** starts exactly at the step it names (B7), also with a season under way (E4), and the analyser says so (E19).
- **The analyser.** Regularity in days per week, weekends included (E13); failed steps without a named slip count as errors (E9);
  samples say what was written and what it was (E2); «Copia el darrer codi» for every student (E3); a name after the code (E8);
  sessions of the season only (E12); «deixem» names its two dates (E25); boards seen against boards said (E18); wordings E11,
  E14, E15, E16, E17; «Falsa seguretat» removed (E7: its answers no longer exist). Flag 4 of the code: `norecorda` (E6).
- **What Maryam says is true** (C1–C27). The plan for next time in the past (C1); «ho tornarem a mirar pas a pas» opens the
  next day with the board (C2, `passos.promesa`); a step already worked is no «pas nou» (C4, `tornat`) and «el pas següent»
  tried before says so (C10, `torna`); a season that grows says why (C3); a second session the same day and one too short to
  count say it (C5, C8); reviews say how many «a la primera» (C7); «Necessito uns altres reptes» knows the step mastered today
  (C9) and the last step (C20); only the final test left: nothing else is promised (C14, `tanca.ultimaProxima`, node key
  `ultima`); «Hem acabat les sessions d'aquest tema» unless every step is mastered (C13); a new topic is just «un tema nou»
  (C15); «al teu professor» (C16); how to take the code to another computer (C17); «Un altre dia hi tornarem» (C19); problems
  are «problemes» (C22, a level's `paraules`); one name for step 3 (C23); «ÈXITS», not «NIVELL» (C27).
- **What Maryam counts** (C6, C11, C12, C18, C21, C24–C26). The copy reminder starts afresh with «Començar de nou» and with a
  code loaded; an error is overcome only by questions that could bring it; closing a season loses no achievement
  (`model.superat`); short sessions are work too (`aturada`); the final test is never a weak set; maintenance visits have
  minutes, so the strip counts them; a finished topic whose review goes badly is taken up again at that step (`model.torna`).
- **Also in the analyser** (E20–E23, E26–E29): two skills with names of their own, the multiple-choice questions out of the
  seasons' table, «bastant bé, amb algun bloqueig», sets at random out of «On s'equivoca», «Encallat al nivell» and «Per
  comentar a classe», an error overcome only where it last came, whole names on a line of their own, reports open on paper;
  the simulated students use the pilot's words.
- **Screen.** The focus goes to the message when a layer or a screen closes (D14).
- **Skill map** (`content/skills.json`, internal): `x + a = b` belongs to «two steps» (operacions' sets open with it now); what no
  activity asks (a fraction as solution or coefficient, a solution 0, an equation with no solution) is out (B14).
- **Waiting for David's sentence review** (artifact «Textos de l'auditoria», slug `cef0329d-6d9d-44f0-978d-90efe57cacca`): B6 (the exercises of the
  consolidation sheet) and repas's texts D4, D5, D7, D13, with the few wordings of the analyser written while doing this.
- **Known:** `vendor/operacions/` (the simulation's statements) is still operacions 46d420a: `scripts/operacions.mjs` copies only
  a pushed commit. Refresh it in the next ZIP.
- **Tests:** new `tests/camins-llargs.mjs` (25 groups: seasons of correct and incorrect answers walked to the end). Fixtures
  rewritten: golden (8 788 walks), aran (360), informe (every case), pantalles (104 of 563), dos (97 of 564), pinta (152 of
  284): `tests/fixtures/registre.json` says why.

## Version 153 (2026-12-22) — a topic left with «Canviar de tema» goes on where it was

David tried it: Nombres enters, Equacions, another topic, Equacions again. The season had been closed for good: after a weak
set (or none) the level test came again; after a good one, no test but the season started at level 0 (test at 4, back to
3x = 12). His three decisions (2026-12-22): go on where it was; the day's minutes asked once; the topic just left offered too.

- **Engine** (`js/engine/conversation.js` `reprenTema`, `deixada`, `primerTorn`; `docs/architecture/learner-model-series.md`):
  the closed entry keeps the season (`pausa`); same session, the same turn; another day, its chapter. Entries of older
  versions: the level is kept. Rule `minuts` (`content/dialogs/capitol.json` `temps`).
- **Also fixed:** `avui.nivellDia` (the level of the day) passed from one topic to the other; with few minutes left, a new
  topic's level test «did not fit» and the session ended; a session with two topics counted all its questions for the
  last one (`done[].temporada`; the plan, the code and the analyser read it).
- **Analyser:** a paused season says «en pausa (ha canviat de tema)».
- **Tests:** `tests/canvi-tema.mjs` (7 new groups, David's walk with no set, a weak one and a good one).
- **Known, not changed:** «Prefereixo tornar a començar» (14 days away) also starts at the level of the sets alone and skips
  the test it announces. Told to David.

## Version 152 (2026-12-22) — the strip starts empty

- **Fix** (David saw it on a phone, at the first question): the strip showed its 5 % minimum after a few seconds on Maryam's
  own page. The minimum now needs an activity done in the window (`js/engine/franja.js`; `tests/temporada.mjs`). The count
  of days (≥ 10 active minutes of the last 10 school days) is the same.
- operacions, independent (`1-OPERACIONS-no-recordo-res.zip`): «No recordo res» is hidden once a question is over; two
  captions of the Δ board in the singular.

## Version 151 (2026-12-22) — the teacher's link opens a locked topic; two wordings unified

David's second round in «Maryam · Textos dels temes nous» (slug `5c33c0e4-9c55-4992-a10a-b5896590592f`): 9 of the 10 new
sentences changed, D8 and D9 «Sí, fes-ho». The sentences are operacions' (`1-OPERACIONS-frases-recta-delta.zip`, independent
of this version: either ZIP can go first).

- **D8** (`js/engine/conversation.js` `obert`): while the teacher's link holds, its topic is open even if the student has not
  reached the level of another topic it asks for (`requereix`: Sistemes and Equacions de 2n grau, Equacions 4). Without a link,
  or once the season of the link's topic has ended, as before. `cursos` still counts. A link opened earlier, when it could
  open nothing, works when it is opened again (`aplicaEncarrec`). Tests: `tests/encarrec.mjs` (two new groups).
- **D9:** «ordenada a l'origen» in `FUN_M_N`'s `missatge`, «sense el terme en x» in the title of `alg.eq2.sense-b`.
- `vendor/operacions/ORIGEN.txt` names the commit where version 150's operacions ZIP landed (`46d420a`; same files).
- Fixtures: `informe.json`, 14 cases of equacions-2 (that title; with the old one the old fixture passes); no other changed.

## Version 150 (2026-12-22) — three topics: Nombres enters, La recta, Equacions de 2n grau; the exact detour of integers

David's answers in two reviews: «Maryam · Temes nous» (slug `1acedf92-e816-4110-be57-d00a3a128d03`: P1, P2, T2, T3, T5
«Sí, fes-ho») and the sentence review «Maryam · Textos dels temes nous» (slug `5c33c0e4-9c55-4992-a10a-b5896590592f`: 24
of 90 sentences changed, all applied verbatim; D1–D7 all «Sí, fes-ho»). Needs `1-OPERACIONS-tres-temes-maryam-v150.zip`
first. Records: `docs/temes/TOPIC-ENTERS.md`, `TOPIC-RECTA.md`, `TOPIC-EQUACIONS-2.md`.

- **Data only:** three files in `content/temes/` (182 activities in all), 6 skills, 8 error codes; operacions' tags of
  `enters`, `recta` and `equacions-segon-grau` mapped in `content/errors.json`. No engine line. «Equacions de 2n grau» is
  offered from Equacions level 4, as Sistemes; the other two to everybody, at the end of the cloud (D7).
- **D2, the exact detour, also in the topics there were:** Equacions 1 and Potències 2 → `op.enters.n2` (products and
  divisions); Equacions 2 and 3 → `op.enters.n1` (sums and differences); Sistemes 2 → `op.enters.n3` (a product and a
  sum); `errorsOpcions`: a wrong sign in a sum → `n1`, the rule of signs → `n2`. Same words for the student. No topic opens the
  mixed `op.enters` any more; it stays in `content/temes/recursos.json` for the models and codes that name it.
- **Skill graph:** `alg.eq2.incompletes` now needs `alg.eq2.sense-b` and keeps only ax² + bx = 0; reading m and n from the
  graph moves from `fun.afi` to `fun.llegir-recta`.
- **Analyser:** «Enllaç per a un alumne» showed the maths marks of a level's name (`\m3x = 12\m`); not any more
  (`js/analisi/pagina.js`, `tests/navegador/eines.py`).
- **Simulation:** statements of the three pages (`js/simulacio/enunciats.js`); the exact detours use the persona's own
  curve of integers (`js/simulacio/aran.js`, `tools/aran/aran.mjs`); `vendor/operacions/` from the ZIP above (`ORIGEN.txt`
  says `c6bbde0+temes`: that commit plus the ZIP, which had no commit yet).
- **Fixtures rewritten on purpose** (`tests/fixtures/registre.json`). With the seven older topics alone, golden,
  aran, informe, pantalles and dos are identical to version 149's. D2 alone: golden 151 of 6064 sessions (141 the same path;
  in 10 the shorter detour leaves time for a second set), aran 17 walks of 252, informe 2 cases. With the three topics:
  golden 8684 sessions (2620 new; 359 of the old ones change: D2, and the seeded walks that choose among more topics), aran 360
  walks, informe 177 cases, enunciats 208 (51 new, no old one changed).

## Beta 1 (2026-12-22) — guia version 149, operacions `c6bbde0`, repas `eb4c77f`

The goal of `PLAN.md` §7 (David, 2026-12-21) is met: every check green (the upload gate, `npm run a-ma`, and the
nightly run started by hand on version 149: run 51103537539, both jobs green, the browser job red since version 142),
no known defect open, the documents true, every student text reviewed by David (the three sentence reviews of
2026-12-21/22). From here, in the beta lane, only fixes, each with its test; features go on in their own lane
(David: no feature freeze). The tag `beta-1` marks these three commits (guia: the commit of this ZIP).

## Sense versió (2026-12-22) — operacions copies refreshed; the detailed equations board

- **`vendor/operacions/`** refreshed from operacions `c6bbde0` (`node scripts/operacions.mjs ../operacions`): 13 files,
  among them `js/equacions/resolucio.js` (the equations board is now detailed for everyone, David's decision of
  2026-12-22: the statement turned first, each move written before its result) and the generators changed by the
  parallel operacions ZIPs since version 133. The simulation's pinned tests are unchanged (enunciats 157 cases, aran
  252 walks, golden, informe).

## Version 149 (2026-12-22) — the end screen fits 1280×600 with a wider system font too

- **The nightly run was red** since version 142 (`npm run a-ma -- --navegador` on GitHub): `final-viewport` at
  1280×600, with GitHub's system font (DejaVu Sans, wider than the one here), the end screen was 622 px high and
  «Necessito uns altres reptes» went under the licence line, in 5 of the 6 looks. The same happens on a Linux laptop
  with that font. Reproduced here with DejaVu Sans as the system font (fontconfig), the same 622 px.
- **Fix** (`css/guia.css`, windows of 760 px or wider and 640 px high or less): the end screen's two answers a little
  lower (`min-height` 46 px), the dashed button closer and slimmer. Nothing changes above 640 px.
- **Test:** `tests/navegador/final-viewport.py` also tries the three short windows with DejaVu Sans as the page's font,
  so a run here catches what only the nightly saw (7 failures with the old CSS, none now).
- ZIP 13 (E2, no version) is included: this ZIP alone is enough if ZIP 13 was not uploaded.

## Sense versió (2026-12-22) — E2: one file per topic; the link's texts approved

- **E2** (audit v140, before any new topic): each topic is one file, `content/temes/<id>.json` (`tema`: its entry;
  `recursos`: the resources only it uses: 25, 38, 13, 10, 3, 18 and 13); `content/temes/index.json` holds the order
  (`ordre`) and the fields' note; `content/temes/recursos.json` the 10 shared resources or named by no topic, with
  `schema`, `pausaConversa` and the resources' note; `content/temes/tema.schema.json` helps editors (the checks stay in
  `tests/temes.js` and `tests/resources.js`). `content/temes.json` and `content/resources.json` are now **built** by
  `node scripts/temes.mjs` with the same shape, so no reader changed (the page still loads two files); the topics are
  identical, the resources the same set, now grouped by topic (golden, aran and informe fixtures unchanged with that
  order). `node scripts/nou-tema.mjs <id> "<Títol>"` starts a topic. New test `tests/temes-fonts.mjs` (the built files
  up to date, each topic's own resources in its file, the builder's refusals, a topic started by `nou-tema`).
  Unlike the audit's draft, the readers were not changed to load one file per topic: the same benefit for whoever
  edits a topic, no change for the page, the analyser, the simulation or the 40 tests that read the two files.
- **Docs:** `CLAUDE.md` («Topics are only data»), `HANDOUT.md` §2, `ARCHITECTURE.md`, `content-model.md` §3.2,
  `tests-content-hooks.md`, `docs/temes/README.md`.
- **Sentence review «Guia: textos de l'enllaç del professor»** (slug `1b217cc7-c113-421e-8a66-8d63a4e94725`): David
  approved all 17 sentences as they are (version 148).

## Version 148 (2026-12-22) — D3: the teacher's link

David's decisions (2026-12-22): the link fixes the topic, optionally the level (no level test) and a message Maryam
says once; it reaches the student as a link made in the analyser; the student cannot change it; another topic under way
closes at once. Before «Beta 1».

- **`js/engine/encarrec.js`** (new, pure): `codificaEncarrec`, `llegeixEncarrec` (a level outside the ladder is
  dropped, the message is trimmed to 200 characters, anything else is refused), `nivellEncarrec`.
- **Engine** (`js/engine/conversation.js`): `aplicaEncarrec` (kept in `model.encarrec`; another topic changes as
  «Canviar de tema» does; the same link again does nothing); `temaOfert` offers only the link's topic while it holds
  and can be chosen (`potTriar`), so the topic choice is taken by itself and the menu has no «Canviar de tema»; the
  `jaSap` rule skips the level test at the link's level (`fixaInicial` at level − 1, `temporada.perEncarrec`, once).
  `js/engine/tanca.js`: the season's history says `encarrec: true`; `acabada` or `curs-nou` of its topic releases
  the link (`lliure`).
- **Page** (`js/app.js` `obreEncarrec`): read once at start-up, the address loses it; the notice says why the topic
  changed (`T.encarrecTema`) and the teacher's message (`T.encarrecMissatge`).
- **Continuation code** (`js/io/codiric.js`): carries `encarrec` (`encarrecBo`), `temporada.perEncarrec` and the
  history's `encarrec`.
- **Analyser**: «Enllaç per a un alumne» (`analitzador.html`, `js/analisi/pagina.js` `preparaEnllac`, styles in
  `css/analitzador.css`); each card shows the link the student opened (`informe.encarrec`), and a season it started
  says «(enllaç)» beside its start.
- **Tests:** `tests/encarrec.mjs` (9 groups, in `run-all.js`), `tests/navegador/eines.py` (the link made in the
  analyser and opened by a new student: no topic choice, no test, the message once). Golden, aran and informe
  fixtures unchanged.
- **Docs:** `docs/architecture/learner-model-series.md` («The teacher's link»), `continuation-code.md`,
  `learner-model-analyser.md`.

## Version 147 (2026-12-22) — David's review of the new texts; D3 designed

- **Sentence review «Guia: textos nous abans de la beta»** (slug `072e0ce9-79b0-4a8d-b81a-34222c20afc3`, 25
  sentences, 7 changed, all applied verbatim): `content/dialogs/capitol.json` `deixem` «… Hi has posat esforç, i això
  compta: a la propera sessió ho tornarem a mirar pas a pas.», `provat` «… Aquest pas el tornarem a treballar més
  endavant.», `exitMal` «Avui t'ha costat, però hi has dedicat temps, i això compta. A la propera sessió hi tornarem amb
  calma.», `malament` «… cada exercici …», `acabada.senseNovetats` «… A la propera temporada continuarem a partir
  d'aquí.»; `js/voice/templates.ca.js` `franjaNom` «Constància: {pct} %» (the strip measures constancy since v144;
  `tests/navegador/franja.py` updated). The operacions texts (A1, A2, «No recordo res») and the analyser's
  «Per reconèixer» stay as they are.
- **Fixtures rewritten** (text only; with the old texts the old fixtures pass): golden (same paths), aran (168 walks),
  informe (1 case). `tests/fixtures/registre.json` updated.
- **D3 designed with David** (not built yet): `PLAN.md` §7, «D3 — the teacher's link».

## Version 146 (2026-12-22) — the analyser's lists (D2, D1); renames (C3); lighter documents (C5)

- **D2, «encallat al nivell» only when it is real** (`js/analisi/informe.js` `encallatNivell`): the 10 equations
  since the last 3 good in a row must span **two different days** (`ENCALLAT_DIES`: one bad day is not being stuck),
  and a level the student already knows is never named (`nivellsConeguts`: every skill of the level mastered, or at
  most the level test's placement in the current topic). No pinned analyser case changed.
- **D1, «Per reconèixer»** (`reconeixerDe`, `perReconeixer`; `js/analisi/pagina.js` draws it under «Per a dilluns»,
  a list of its own, never crowded out by it): in the last 7 days, constant (4 different days or 90 active minutes)
  **and** better: a level of the current ladder newly mastered by sets, or a practice 20 points better than the 7 days
  before (≥ 5 questions each). At most 3 students, most days first. Action: «Digues-li que has vist la seva feina.».
  The report has `reconeixer` only when there is something to say. `tests/informe.mjs` (5 checks); 8 pinned cases of
  `tests/fixtures/informe.json` rewritten (Aran-6 in 6 topics, Aran-3 in 2: only this field; with the field off the old
  fixture passes).
- **C3, renames** (no behaviour change; golden 6064 sessions identical, 132 analyser cases identical): `js/app.js`
  `festaEl`, `pestanyaNova`; `js/engine/passos.js` PASSOS.exit `ultima`; `js/simulacio/enunciats.js` `signeR`;
  `js/simulacio/pagina.js` `estatDia`; `js/ui/dos.js` `ctl(h, codi)`.
- **C5, lighter documents:** `HANDOUT.md` §0 keeps the last three versions (39 KB → 15 KB); the older state lines, the
  done items of §1, §1b, §1c and the review artifacts of versions 65–81 are in `docs/arxiu/HANDOUT-estat-v143.md`.
  `PLAN.md`'s finished phases P0–P6 and their status table are in `docs/arxiu/PLAN-fases-v145.md` (27 KB → 13 KB).
  `tests/estat.js` warns (never fails) when `HANDOUT.md` passes 15 KB.
- **Flaky browser test fixed:** `tests/navegador/eines.py` waited a fixed 1.5 s after «Analitza» and sometimes counted
  3 cards of 5 (fraccions-producte); it now waits until the number of cards is stable.

## Version 145 (2026-12-22) — «No recordo res» at the level test (guia side); contract with skipped questions

- **«No recordo res»** (David's idea; his decisions: no information, straight to the next question, the same name
  everywhere, the analyser counts them): at a level test opened by Maryam, operacions shows a button that skips the
  question without using attempts or showing the solution (operacions ZIP `OPERACIONS-no-recordo.zip`; Percentatges'
  «Aquest no el sé» gives way to it with Maryam). The return marks the question `norecorda: true` (`js/io/retorn.js`
  keeps it). `nivellDeProva` (`js/engine/base.js`): a skipped question is no mistake and repeats its level; a second
  one at the same level ends the test there (the same rule as operacions `js/prova-reserva.js`). The analyser counts
  them per season (`delPeriode`, `saltades`, only when there are any) and shows «(N «No recordo res»)» beside the
  test's level. `tests/temporada.mjs` (4 cases), `tests/retorn.js` (the field kept, a non-boolean refused).
- **Contract** (`scripts/contracte.mjs` → `tests/contracte-guia.json`): 4 level-test cases with skipped questions and
  a return with one. Copied unchanged to operacions (88 checks) and repas (`REPAS-contracte.zip`, 18 checks).
- **operacions** in the same delivery: A3 (the home icon hidden inside Maryam's layer).

## Version 144 (2026-12-22) — P3: the strip shows recent constancy

- **P3** (David: yes, before the beta): `franja(model, { avui, cal, R, pausaConversa })` = of the last 10 school days
  (`lectiu`, holidays skipped), those with ≥ 10 active minutes, today's session in progress included; a worked day off
  school counts too, at most 10; 0.05 shown once anything was done. It no longer depends on the season, so a new season
  does not empty it (it replaces 90 minutes per season, 30 a day). `js/app.js` passes the calendar. The spoken name
  stays «Esforç acumulat: {pct} %» (40 % = 4 of the last 10 school days); a new wording goes to the sentence review.
  `tests/temporada.mjs`: 12 cases (window, holidays, Saturday, two sessions a day, today, the season ignored).

## Version 143 (2026-12-22) — P1: the quiet days end after a later set well done; Aran-6; tools/aran (C2)

- **P1** (David: yes, 80 %, reviews not counted): `diaTranquil` (`js/engine/passos.js`) ends as soon as a session after
  the «massa difícil» one (today's included) has a set well done: ≥ 3 questions, ≥ 80 % right, not a review
  (`*.repas`), a level test (`*.prova`), a set done at random nor the exit set. Still at most `DIES_TRANQUIL` = 14 days.
  Before, the weekly close (every 7 days) kept a student who always answers «massa difícil» quiet for ever.
  `tests/coherencia.mjs` 6b (8 cases; red on the old rule).
- **E1:** Aran-6 (David's question: little base, insecure, committed: every school day, 30–45 min, never asks for
  challenges) in `js/simulacio/persones.js`, flagged `eines` (tools and tests; `simulador.html` keeps its five).
- **C2:** `tools/aran/aran.mjs`: every equation of a set carries its ladder level and every return its `app`, as
  operacions sends them (the analyser's level signals are now exercised); the welcome uses the real templates.
- **Before/after table** (tools/aran, 40 students, seed 11, a whole term; old rule → new): Aran-6: «pas següent» per
  visit 0.078 → 0.399; levels mastered at the end 2.18 → 2.50; at least level 3: 30 % → 47.5 %; level 4: 5 % → 7.5 %;
  real level 2 → 2 (its ceiling); sessions ending on a weak set 36 % → 41 %, without a set well done 11.5 % → 16.3 %.
  Aran-4: level 3 12.5 % → 25 %, «pas següent» 0.089 → 0.119. Aran-1: unchanged.
- **Fixtures rewritten on purpose:** golden 185 of 6064 sessions (161 a different path); `aran.json` 252 walks (Aran-6
  added); `informe.json` 15 new cases (Aran-6), Aran-3 3 moments moved and 5 changed (P1); `tests/fixtures/registre.json`
  at 143.

## Version 142 (2026-12-21) — the nightly run green on GitHub; the end screen fits; R1, C1; David's audit decisions

- **Nightly (first GitHub run failed):** `pinta-fixat` hashed the answers' measured widths (`js/ui/imant.js`, px from
  the system font, which differs on GitHub's runner): the snapshot drops them (`pinta.json` rewritten, 20 snapshots,
  no page change). `escenaris.py`: GitHub's headless Chromium opens no tab on Ctrl+click; `pestanya_nova` opens one by
  hand then, and checks Maryam opened no layer (the fallback path exercised on purpose: 131 checks).
- **The end screen fits** (David: a scrollbar at 1920×1080, 150 %): with the cinema, màgia, esports and manga looks the
  card's title took two lines and the page overflowed by 9–26 px at 1280×665 / 1366×657. The card takes more of its row
  (title on one line) and, on computer windows up to 720 px high, the spacing is tighter. `final-viewport.py`: the six
  looks, two bubbles, 1366×768, 1280×720, 1280×665, 1366×657, 1280×600, 390×844, and no page scroll from 760 px wide
  (28 end screens failed with the old CSS); 360×740 dropped (phones are not a target).
- **R1:** «Això caldrà reforçar-ho una mica.» also opens `repasMal` and `mMal`. Golden 302 of 6064 sessions (same
  paths) and `aran.json` 31 walks rewritten, each checked with the old texts.
- **C1:** `tests/capitols.mjs` says the walk was skipped under `CAPITOLS_RAPID` instead of «0 camins … sense bucles».
- **David's audit decisions** (artifact «Auditoria v140: què en penso», slug `d0893ba2-8cb8-4262-80dd-974b7aa536bc`):
  yes, before the beta: P1 (+E1, C2), P3, A1–A3, C3 (renames only), C4, C5, D1, D2, I4 (sentence review), R1, C1. After
  the pilot: P2, I2 (mock-up after the beta), I3. No: I1. D3: the teacher's per-student code is wanted (docs fixed,
  `docs/FASE2-GENER.md` §3); design questions first. E2 (one file per topic) goes before any new topic, and David plans
  new topics before the pilot. PLAN §7.
- **operacions** (`OPERACIONS-resum-maryam.zip`): a finished activity reopened from Maryam showed the «Resum» with the
  trophy; now the closing strip («Ja està, gràcies!» + «Torna a la Maryam»).

## Version 141 (2026-12-21) — David's sentence review (step 6) and checks (step 5): texts, the strip, the switch

- **Texts** (artifact «Guia: textos per revisar abans de la beta», slug `be8d50e0-3a32-4002-98f0-7ffd550c0da0`; db
  `canvis/<id>` {original, nou, t}, `comentaris/<grup>`, `replica/<id>` by Claude): of 41 sentences, David changed 6,
  applied verbatim: `repasAraMal` «Això caldrà reforçar-ho una mica. Avui hi tornarem.»; `senseCodi` «Aquest navegador
  és massa antic per acceptar el codi. La feina es desa aquí igualment; …»; `codiDiferent` «… perdràs la feina que el
  codi no té.»; `progresMarca` «A partir d'aquí, la sessió ja compta»; `mode_auto` «Sistema». The other 35 stand as they
  are (HANDOUT §1 item 7 closed). Open: «Això s'ha refredat una mica.» still opens `repasMal` and `mMal`
  (`manteniment.json`), reviewed earlier; asked David.
- **D2 (yes):** the strip's spoken name carries the percentage: `franjaNom` «Esforç acumulat: {pct} %», set by
  `pintaFranja` on every paint.
- **M3:** the strip is 17 px wide (David: 70 % wider); each avatar's motif scaled ×1.7. `tests/navegador/franja.py`
  (167 checks) asserts 17 px and the spoken percentage.
- **M2:** the knob of the «Estil MS-DOS 1988» switch sat high: the switch shared the class `.interruptor` with the hidden
  «Sèries» switch, whose `min-height` (34 px; 44 px on touch screens) stretched the track. Own class `.commutador`, the
  knob centred (`top: 50%`), `::before` gives a 44 px tap area; the «Sèries» switch keeps its own look again.
  `tests/navegador/estil-dos.py`: 38 checks (knob centred with a mouse and on a touch screen; a tap 5 px above the
  track still switches).
- **David's checks** (artifact `54c13faa-ba2c-4f5b-8be5-f922a7f21963`): M1, M2, M3, M4, M5, M6, K1, W1, W2 fine (W2: the
  first nightly run green, both jobs). M7 asked: on his phone, operacions inside the layer looks like the desktop page
  (Chromium at 390 and 820 px gives the frame the same width and layout as the page alone). M8 and L1–L6 not done: the
  project targets PC, laptop and tablet, not phones (CLAUDE.md). D1 (yes): S10 stays.
- **Fixtures rewritten on purpose** (each checked: with the old texts restored, all pass unchanged): golden 9 of 6064
  sessions (same paths; `repasAraMal`), `aran.json` 2 walks, `pantalles.json` 17 and `dos.json` 21 `codiAntic` views
  (`codiDiferent`), `pinta.json` 24 snapshots (the progress mark's title); `tests/fixtures/registre.json` at 141.
- `docs/AUDIT-v140.md`: an external audit (20 proposals), kept for the sessions that implement what David approves.

## Version 140 (2026-12-21) — review «Auditoria v101–v136», ZIP 4: «Obrint» one at a time; the strip test; the S10 table

- **V4:** `js/ui/dosPantalla.js` `obrint` keeps its timer: a second call while «Obrint l'activitat…» runs is ignored
  (two quick taps on «Obre-la de nou» opened two boxes and two layers), and `atura()` (switching to the modern look
  during it) ends it at once and opens the activity the student asked for. `tests/navegador/estil-dos.py`: 34 checks
  (the double tap was red before the fix).
- **V3:** `tests/navegador/franja.py` (new, in `npm run a-ma`): the strip at 360, 768 and 1280 px × the six avatars ×
  three states (first screen, activity card, ☰ open): 10 px on the right edge, full height, filled from the bottom,
  the avatar's motif, no clicks, covers no control, no horizontal overflow; hidden in the MS-DOS look. 167 checks; a
  60 px strip makes 72 of them fail.
- **V2:** `tools/aran/aran.mjs` answered the weekly close with a 4th answer that is now the end screen's button, so the
  index fell on «Ho he trobat massa difícil» (Aran-1, Aran-2). Now three answers, and the persona's weight of the 4th
  is the chance of pressing «Necessito uns altres reptes» (as `js/simulacio/aran.js`). Effect (40 seeds): Aran-1
  0 → 18 challenges a term and 16.8 → 20.0 seasons finished; Aran-2 0 → 10 and 15.0 → 16.9.
- **S10 table (V2), 200 seeds per persona, seed 11, this engine with the rule off → on (nothing else differs):** the
  weak path does not move (Aran-4: sessions ending weak 46 % → 46 %, no set well done 26 % → 26 %; Aran-5: 65 % → 66 %,
  39 % → 40 %). Aran-1 (clean tests): after the test, 4.32 → 3.67 sets and 19.6 → 16.3 questions; first season 9.9 →
  9.2 days, 5.0 → 4.7 visits. Aran-2, Aran-3: within noise. Shown to David in the checks artifact (point D1).
- **T5:** the nightly workflow (`tests-nit.yml`, edited by David on the GitHub web) also runs `npm run a-ma -- --node`
  and a Playwright job with `npm run a-ma -- --navegador`.
- **Checks by David:** artifact «Guia: comprovacions per a la beta» (slug `54c13faa-ba2c-4f5b-8be5-f922a7f21963`,
  https://claude.ai/artifact/BU2GSRDaTft31RSpWCV7YN; db `respostes/<id>` {decisio: be|falla|nopot|parlem, or
  si|no|despres|parlem for D1–D2; comentari; t}, `replica/<id>` {text} by Claude): 17 checks on a phone, with a screen
  reader, with the keyboard and on the web, and decisions D1 (keep S10) and D2 (the strip's spoken percentage).

## Version 139 (2026-12-21) — review «Auditoria v101–v136», ZIP 3: no typing dots; one switch for the MS-DOS look

- **U1 (David):** the «escrivint…» dots between two of Maryam's bubbles are gone: they recalled a chat-bot. In their
  0.3 s the next bubble shows empty, at its final size, and then its words come in (0.25 s), so nothing moves and the
  student sees that a sentence is being made. The timings of a turn do not change (0.55 s a bubble). Each bubble's words
  are in a `<span>` (`js/ui/screen.js` bombolles); `css/guia.css`: `guia-buida`, the `.esc` rules removed. Under reduced
  motion, as before: everything at once.
- **U2 (David):** the menu's «Estil» row (two buttons) is one Apple-style switch, «Estil MS-DOS 1988»: off (the default)
  the modern look, on the MS-DOS one; on, its track takes the student's colour (`--v`), never green. A real
  `role="switch"` with `aria-checked`. In the MS-DOS look, the «Aparença» menu has one checkbox, `[X] MS-DOS 1988`:
  unticking it is the way back to the modern look (David: it must be easy). The text `estil_modern` is no longer used.
- **Tests:** `tests/navegador/estil-dos.py` and `menu.py` follow the switch (one `role="switch"`, off by default).
  `tests/fixtures/pantalles.json` and `pinta.json` rewritten on purpose (the bubbles' markup and the style row changed;
  `dos.json` unchanged), recorded in `tests/fixtures/registre.json`.
- **Gate defect fixed:** `tests/run-all.js` ignored a CommonJS test that exports a promise and resolves `false` (so
  `tests/dos.js` could fail unseen). Such a test now fails the run.

## Version 138 (2026-12-21) — review «Auditoria v101–v136», ZIP 2b: minimal comments (comments only)

- **David's rule (R4):** minimal comments, because the code keeps growing. 22 files of `js/` and 3 of `css/`: module headers
  cut to a few lines (no catalogue of functions, which each function's own comment already gives), long explanations
  condensed to what a reader needs to use or change the code, the history left in comments removed (page versions,
  dates, review ids), and the misplaced comments of `REGLES` (`conversation.js`) gathered in the rules' own comment.
  `js/`: 2451 → 1713 lines of comment.
- **Nothing else changes:** every `.js` file has the same syntax tree as before (acorn, comments and positions left out),
  the `.css` files differ only inside `/* … */`; golden, the gate and `npm run a-ma` unchanged.
- **Guard:** `tests/estat.js` also fails on a page version, a date or a review id in a comment of `js/` or `css/`.
  `CLAUDE.md` states the rule.

## Version 137 (2026-12-21) — review «Auditoria v101–v136», ZIP 2: which season a session belongs to; the test box; small fixes

- **One rule for «of the season»** (B1, B2): `deLaTemporada(sessió, temporada)` (`js/engine/base.js`, re-exported by
  `temporada.js`): the season number every closed session carries, the day only for older sessions without it. Used by
  the effort strip (`franja.js`), `fet`, `encaraNo`, `fetAbans`, `segurALaProva` (S10), `errorOpcions` (`totsFets` items
  carry their session's `temporada`), `codiric.js` (closed seasons) and the analyser (`informe.js`). Before, the day alone
  decided, and on the day a student changes topic the new season took the old one's minutes (a strip at 31 % instead of
  5 %) and, for a resource in both, its activities. Golden (6064), aran-fixat (210) and informe-fixat (117) unchanged: only
  that day changes. New tests (`tests/temporada.mjs`): the strip on a change of topic, after a close, only growing, the
  same before and after the code; `fet`/`fetAbans`/`encaraNo`; S10 with a test in two sessions, another season's error the
  same day, today already closed.
- **The violet test box** (B3, `js/vistes.js` `provaFinsEscala`): its questions carry `intents` (1 well done, 2 not), as a
  real test returns them, so `#prova` shows S10 as a student would see it. The level found is unchanged.
- **Look** (E1, E2, E4): the strip is hidden in the «MS-DOS 1988» look (`css/dos.css`); its label is `T.franjaNom`; the DOS
  footer credits the font, `T.dosLletra` (both texts to David's sentence review).
  `tests/fixtures/pinta.json` rewritten on purpose: its 142 DOS snapshots differ by that footer line only (checked: without
  it, 284/284 as before); `tests/fixtures/registre.json` updated.
- **`_headers`** (E3): `/prototip/*` has its own policy with the inline scripts of `prototip/maqueta.html`, so the mock
  works on the site; `tests/ui.js` checks those hashes against the built file.
- **Dead code** (C3): `menuObert` removed; the four `const dies = entre` copies are an import alias; 25 exports nobody
  imported are module-private; the flag `repetit` of the step functions is `esRepetit` (it hid the function `repetit`).
  (`tests/dialogs.js` keeps its own `pasDe`: it is a CommonJS checker that does not load the engine.)

## Sense versió (2026-12-21) — review «Auditoria v101–v136», ZIP 1: the checks back to green (tests, tooling, docs)

- **Tests.** `tests/navegador/pinta-fixat.py` leaves the effort strip (`#franja`, added by `progres`) out of the frozen body:
  284/284 again. `escenaris.py` prints each check as it runs and the count also after a crash; the S2 entrance check runs
  with motion; scenario 3 follows today's chapter 1 (level 5 repeated, then level 6; D3 stays in `tests/capitols.mjs`); the
  minutes of the return scenario are active time (6, not 7): 130/130. Helpers shared by the suites in
  `tests/navegador/comu.py`; `paraules.py` imports them and says it is paused while `PILOT_SIMPLE` is true. `capitols.py`,
  `menu.py`, `eines.py`, `vel.py` exit 1 on a failed check.
- **Gate.** `tests/golden.mjs` is a slow entry of `tests/run-all.js` (no `process.exit` when imported). New `tests/estat.js`:
  the newest CHANGELOG version and HANDOUT §0 equal `VERSIO`. `tests/ui.js`: the CSP's script hashes equal the inline
  scripts exactly (the duplicated hash of `_headers` removed).
- **Tools.** `npm run a-ma` (`scripts/a-ma.mjs`): every check outside the gate in one command, with a table.
  `scripts/bump.mjs`: `--help` or an unknown argument no longer makes a version. `scripts/operacions.mjs` refuses an
  operacions checkout with uncommitted changes under `js/`; `vendor/operacions/` refreshed from `9cc23fd` (content unchanged,
  `ORIGEN.txt` corrected).
- **Fixtures** renamed without a version (`golden.json`, `aran.json`, `informe.json`, `enunciats.json`, `pantalles.json`,
  `pinta.json`, `dos.json`, `primer-dia.json`); `tests/fixtures/registre.json` says which version each holds and why.
  Golden's fixture changed only in its `nota` line. **David deletes the eight old `tests/fixtures/*-v*.json` by hand.**
- **Docs.** `PLAN.md` §7 (the road to the beta), `CLAUDE.md` (golden in the gate, `npm run a-ma`), HANDOUT counts, the
  OPTIMIZATION A2 row, titles of versions 113 and 133, `docs/estil-dos.md` in English, `content/temes.json` note (S10),
  the Percentatges plan, the tests annex. No served `.js`/`.css` changed.

## Sense versió (2026-12-21) — D1: `ARCHITECTURE.md` split into a core and annexes

Task D1 of `OPTIMIZATION.md` (D1-a answered by David: annexes by topic). Docs and one test only; no served file changed, so
no `VERSIO` bump and no golden run.

- **`ARCHITECTURE.md` is the core, 12.9 KB (was 135.8 KB):** §0 purpose and the design axioms, §1 repository and deployment, §2
  layers (from D2) unchanged, plus a table «Where the rest lives» (each § → its file) and two short summaries (the content
  model §3, the return protocol §7). The file keeps its name.
- **`docs/architecture/` has the rest, moved verbatim** (11 annexes, 5–23 KB each; every annex opens with the sections it holds and
  links back to the core): `content-model.md` (§3), `learner-model-memory.md` (§4), `learner-model-series.md`,
  `learner-model-chapters.md` and `learner-model-analyser.md` (§4.1, cut at paragraph boundaries; the last two say they
  continue it), `engine-decisions.md` (§5–§6), `return-protocol.md` (§7), `continuation-code.md` (§8),
  `tests-content-hooks.md` (§9–§11), `screen.md` (§12 and «DOS style») and `simulation.md` (§13). Section numbers are unchanged:
  every «ARCHITECTURE §4.1», «§3.5» or «§7.5» in `js/`, `tests/` and the documents resolves with the table.
- **`tests/dialogs.js`:** the check that every node key has a row in the «Node keys» table now reads
  `docs/architecture/content-model.md` (§3.5). Tried by hand: with every mention of a key taken out of the annex the test fails
  naming the key and `docs/architecture/content-model.md`; restored, it passes. It was the only file that read `ARCHITECTURE.md`.
- Pointers updated: `CLAUDE.md`, `HANDOUT.md` (§0), `README.md` and `OPTIMIZATION.md` (the line that said not to read the file
  whole).
- **Checked with a script:** the 34 `##`/`###` headings of the old file exist exactly once among the core and the annexes (the
  core adds two of its own); every moved range of lines is found verbatim in the annexes; every relative link of the new
  files resolves. The summaries of §3 and §7 in the core are new text (the only new one).
- Dead files for David to delete by hand: none; the only tracked file not mentioned elsewhere is `_uploads/.gitkeep`, which the
  upload workflow needs.

## Sense versió (2026-12-21) — D2: the layer diagram

- `ARCHITECTURE.md` §2 redrawn from the real folders, with the allowed imports between layers. Docs only.

## Version 136 (2026-12-21) — L4: comments without their chronicle

- `js/`: comments keep the rule, the reason and «David's decision»; dates, version numbers, audit and review ids are
  gone (this file and git keep the history). Comments only: the AST of the 50 files is identical without positions.

## Version 135 (2026-12-21) — S11: the effort strip

- A 10 px strip at the right of `index.html` fills from the bottom with the season's effort (`js/engine/franja.js`,
  `js/ui/franja.js`, `css/guia.css`): active minutes of finished sessions, at most 30 a day, full at 90; one motif per
  avatar. David's decisions D7 = capped minutes, D8 = per season, D9 = the six motifs as rendered, D10 = strip only.
- Choices to confirm with David: the fixed goal of 90, the aria-label «Esforç acumulat» (sentence review pending).

## Version 134 (2026-12-21) — S10: a clean level test is not asked again

Behaviour change (`js/engine/passos.js`; David's decisions D6 = (a) and «one set at the top»).
- Chapter 1 no longer repeats the level the test placed when at least two test questions of that level were all well
  done at the first attempt **and** the level above exists and is not waiting for a yes: it starts at the level above,
  with its «Mira com es resol». Otherwise it repeats, as before (one question, as Percentatges' steps 4 and 6, is too little).
- Clean test with nothing above: one set of the level (no «una altra tanda» after a good one; a weak one may be redone).
- «How many minutes?» stays after the test (David).
- Fixtures rewritten (`golden-v101.json`, informe, aran): identical with the new rule switched off, so every difference comes from it.
- Not done: the before/after table of `tools/aran` (weak path Aran-4, Aran-5 first).

## Sense versió (2026-12-21) — S9: the board's first example is the set's first exercise (done in `operacions`, docs only here)

- `operacions` only (`OPERACIONS-S9-exemple-primer.zip`): with `?guia=`, the Potències boards of levels 5, 6 and 7 open on the kind of the set's first exercise (scientific notation `to_sci` with a positive exponent, a⁻ⁿ, a product). Without `?guia=` the kinds are random as before. D5 = (a). `vendor/operacions/` does not change (Potències' board and controller are not vendored).
- «Un altre exercici» is hidden with `?guia=`: the set-order half of D5 has no effect.
- Same day, `operacions` (`OPERACIONS-repte3-intents.zip`): in Potències repte 3, «Mantissa incorrecta.» and «Exponent incorrecte.» now cost an attempt (they used to count as soft warnings). Audit of the hint-first rule: `operacions` `PENDING.md` §2c.
- Tests: `operacions` `tests/coherencia-maryam.test.js` PT3 and `tests/potencies-repte3.test.js`; the full `operacions` tier passes. Golden and guia tests are untouched.

## Version 133 (2026-12-21) — S8: a hint after the first error (vendor refresh of operacions)

S8: vendor refresh of operacions (Potències levels 4-5: hint on the first error, full explanation on the last attempt, only with `?guia=`). New permanent rule in `CLAUDE.md`.

## Sense versió (2026-12-21) — S5: the flash when an activity opens (fixed in `operacions`, docs only here)

- Measured in Chromium (CPU ×4, 40 ms latency, the activity in an iframe): the 10 operacions pages Maryam opens flash the menu
  or an empty shell for 280–665 ms before the real screen. Fixed in the `operacions` repository (`OPERACIONS-S5-flaix.zip`):
  `js/arrenca-guia.js` hides the page while it starts when the address has `guia=`, `repte=` or `prova=`; `js/arrencada.js`
  shows it right after the page chose its screen; a 4 s safety timer. David's decision D2: global, all ten pages. After the fix,
  11 of 11 addresses show one single state, the final one.
- Recorded in `OBSERVACIONS.md` (S5 result, with the deviations and what is pending) and `PLAN.md` (§0, §4, P13). The guia
  version does not change (131). Pending from S5: the `repas` pages (`preguntes.html`, `full.html`; other repository).

## Version 132 (2026-12-21) — S6+S7: vendor refresh (no repeated green result, stretchy parentheses)

Steps S6 and S7 of `OBSERVACIONS.md` were built in the `operacions` repository (`OPERACIONS-S6S7-passos.zip`, D2 = global, D3 = A: CSS brackets,
chosen by David after a render of both). Here only `node scripts/operacions.mjs ../operacions` was run: `vendor/operacions/js/potencies/reptes-nous.js`
now writes the parentheses around fractions with `parenHtml` (`.expr-par`) instead of a text «(». Guia does not render that HTML (no `.expr-par` CSS needed here).
`vendor/operacions/js/passos/textos.js` also changes: the `esv` block (mode «Esvaïment», B1 of 2026-12-19) was already in operacions and was not yet vendored.
No student text of guia changes. Gate: `test:full` green, golden identical, version 131 → 132.

## Version 131 (2026-12-20) — L3+L5: `arrenca()` split into seven functions, and the glossary of the one-letter names

Tasks L3 and L5 of `OPTIMIZATION.md`. `arrenca()` of `js/app.js` (~150 lines doing eight jobs) is now an index of seven
functions, called in **the same order as the original lines** (what the listeners and the brand need exists before the
content is read, the content before the memory, the memory before the first screen): `connectaMenu` (the golden window, the
menu's getters, the magnet), `pintaMarca` («MS-DOS 1988» if chosen, the brand, the labels, the colour, the avatar),
`connectaEsdeveniments` (click, form, clock, leaving the page, another tab), `carregaContingut` (the JSON; false with the
error on screen), `carregaMemoria` (the saved model, the notices, the return from an activity), `pintaPrimera` (the first
screen; false with the error on screen) and `connectaEntrada` (messages, the minutes, the keyboard, the folding menu).
The plan named four of them; the other three exist because the original interleaves the wiring of the menu, the brand and
the listeners, and attaches a last group of listeners only after the first screen is up. No change of behaviour, no student text.

- The lines moved verbatim (checked by comparing the sorted lines of the old body with the new ones).
- L5: a glossary of `D`, `DS`, `R`, `C`, `P`, `T` at the top of `js/app.js` (rows checked against the code: `R` also has an
  unrelated local in `js/ui/festa.js`, `P` in `js/simulacio/pagina.js`, and in `tests/*` `T` is `temporada.js`), a one-line pointer
  where `C` or `T` are imported (7 files, comments only) and `ARCHITECTURE.md` §2.1 with the same table. Names are not renamed.
- Proof: a trace of the start (every `addEventListener`, `data-fase`, `fetch`, timer and `replaceState`, in order, plus the
  final text of the screen) is identical between version 130 and this one in four scenarios (modern, DOS, content that cannot
  be read, an invalid hash). `npm run test:full` 36/36, `npm run golden`, `tests/aran-fixat.mjs`, `tests/pantalles-fixat.mjs`,
  `tests/dos-fixat.mjs`, `tests/navegador/pinta-fixat.py` (284 snapshots), `estil-dos.py` (29/29) and `final-viewport.py` pass;
  lint 0 errors, 61 warnings (as before; `no-shadow` 7, as before); Prettier clean.

## Version 130 (2026-12-20) — L2: `dibuixa` split into one drawing per kind of view

Task L2 of `OPTIMIZATION.md`: `dibuixa` (`js/ui/dos.js`, complexity 43), the «MS-DOS 1988» look's renderer, a `switch` of 14 cases, becomes a
table `DIBUIXOS` with one function per kind of view; `dibuixa` looks the kind up (`Object.hasOwn`) and throws «vista desconeguda» as before.
No change of behaviour, no student text. **This closes L2: 15 of 15.**

- Helpers out of the closures: `maryam`, `enllac`, `siNo` (the three yes/no questions), `caixaEpisodi`, `formulariCodi`, `textBenvinguda`,
  `diaCurt`, and one function per kind with logic (`dibuixaFinal`, `dibuixaEspera`, `dibuixaEntraCodi`…). The HTML under the window is now
  `Col.extra`, not a local of `dibuixa`. Complexity: `dibuixa` 43 → 6. Lint: 0 errors, one `no-shadow` warning less in the count of `complexity`.
- **`tests/dos-fixat.mjs` pinned it first** (new; by hand like `tests/golden.mjs`, not in `run-all.js`; fixture `tests/fixtures/dos-v129.json`,
  written with the version 129 code): 564 views (14 kinds × 40, random width 40-100 and height, plus unknown kinds), each with a hash of the
  cells/controls/`extra` and a hash of the `dosHTML`. The split code gives the same 564 pairs.
- **Sharpness:** 257 single mutations of the new code, 255 caught, 2 equivalent (`slice(8, 11)` of a 10-char string; `rows = 26`, the threshold is 30).
  60 000 random views (fields mixed between kinds) give identical output in the old and the new code.
- Gate: `test:full` green, golden identical, `dos-fixat` identical, lint 0 errors. Version 129 → 130.

## Version 129 (2026-12-20) — L2: `pinta` split by region of the screen

Task L2 of `OPTIMIZATION.md`: `pinta` (`js/app.js`, complexity 42) becomes a short sequence of named functions: `nomesBombollaDe`, `canviaTorn` (the new turn, the kept avatar, the bubbles' count), `esperaEntrada` (`quiet`, the inert controls, the quiet hover), `repintaQuanArribi` (the delayed redraw of the waiting screen), `celebra` (the chapter's animation), `marcaLlest` (first drawing: `data-llest`, the watchdog's notice, the retry note) and `enfoca` (focus and scroll). No change of behaviour, no student text: the order of every effect is the one of version 128.

- Pinned first by the new browser test `tests/navegador/pinta-fixat.py` (by hand, not in `run-all.js`, like the golden): it loads the real page, exposes `pinta` through a route that appends one line to the browser's copy of `app.js` (the file on disk is not touched), and draws 284 seeded views in sequences (the end screen's «pot» → «fet»/«no», the festa's guard, the reminder, the first drawing, the day's bar, a view the renderer refuses) in four looks (modern/MS-DOS × motion/reduced motion), with timers fired by hand, a fixed `Date.now` and a seeded `Math.random`. Fixture `tests/fixtures/pinta-v128.json`, written from the version 128 `app.js`; the new code gives the same 284. 18 mutations of the old `pinta` were tried: all caught (`APP_JS=<copy>` serves a mutated `app.js`).
- `npm run test:full` 36/36, `npm run golden` identical, `tests/pantalles-fixat.mjs` identical, lint 0 errors and no `complexity` warning left in `js/app.js`.
- Left of L2: `dibuixa` (`js/ui/dos.js`).

## Version 128 (2026-12-20) — L2: `vistaHTML` split into one renderer per kind of view

Task L2 of `OPTIMIZATION.md`: `vistaHTML` (`js/ui/screen.js`, complexity 34), the modern look's renderer, a `switch` of 14 cases, becomes a
table `VISTES` with one function per kind of view; `vistaHTML` looks the kind up and throws «vista desconeguda» as before. No change of
behaviour, no student text: every screen's HTML is byte for byte the one of version 127.

- The cases that had logic of their own are small named functions: `targetaActivitat` (the activity's card), `notaEspera` (the waiting
  view's note), `pantallaFinal`, `formulariCodi`, `diaCurt` and `confirma` (the three yes/no questions share it). Complexity: `vistaHTML`
  34 → 2, none of the new functions above 6. The comments went with their code. Lint: 64 → 63 warnings, 0 errors. The kind is looked up
  with `Object.hasOwn`, so a view called «toString» is as unknown as before.
- **`tests/pantalles-fixat.mjs` pinned it first** (new; run by hand like `tests/golden.mjs`, not in `run-all.js`; fixture
  `tests/fixtures/pantalles-v127.json`): 563 screens (17 kinds × 40 views made with a seeded chance out of every field the renderer
  reads, plus the unknown kinds), each with a hash of its HTML or of its error. The fixture was written with the version 127 code; the
  split code gives the same 563 hashes. A change of a text or of the markup that is meant rewrites it (`node tests/pantalles-fixat.mjs --escriu`).
- **How sharp it is:** 137 single mutations of the new code (operators, class names, `data-acc` values, strings, the `<br>`), all caught,
  none of them a syntax error.
- Gate: `test:full` green (36 tests, `CAPITOLS_RAPID`, `tests/ui.js` and `tests/dos.js` included), golden identical, `aran-fixat` identical,
  `npx eslint@9 . --quiet` 0 errors. Version 127 → 128.

## Version 127 (2026-12-20) — L2: `fesla` split by step

Task L2 of `OPTIMIZATION.md`: `fesla` (`js/simulacio/aran.js`, complexity 32), the generator that does an open activity frame by frame
in the simulation of the five Aran (`simulador.html`), is split by step. No change of behaviour: the simulation yields the same frames
in the same order and draws the same numbers from the student's chance (`U()`), so every walk is the same as in version 126.

- `fesla` now reads: the activity opened, then either `miraExemple` (a `tornada` resource: one worked example and the return) or
  the questions, each answer built by `respostaDe` (with `opcioMultiple` for the multiple-choice pages and `triaDePagina` for the
  operacions `tria` pages), and `tancaTanda` (the set's time, today's count and the return to Maryam). Complexity: `fesla` 32 → 9, the
  new functions 7 or less. Lint: 65 → 64 warnings, 0 errors. The comments went with their code.
- **`tests/aran-fixat.mjs` pinned it first** (new; run by hand like `tests/golden.mjs`, not in `run-all.js`; fixture
  `tests/fixtures/aran-v126.json`): 210 walks (7 topics × 5 Aran × 6 seeds, to the end of the season or of the term), each with a hash of
  every frame and of Maryam's model at the end of every day. The fixture was written with the version 126 code; the split code gives the
  same 210 hashes. A change of the simulation that is meant rewrites it (`node tests/aran-fixat.mjs --escriu`).
- **How sharp it is:** 54 single mutations of the new functions, all caught (3 first stayed alive, the question's `id` and the `+ 20` of
  the set's duration, which reach only the model: the model of every day went into the hash).
- Gate: `test:full` green (36 tests, `CAPITOLS_RAPID`), `npx eslint@9 . --quiet` 0 errors. The golden is not affected (the engine is untouched). Version 126 → 127.

## Version 126 (2026-12-20) — L2: `diu` split by family of placeholder

Task L2 of `OPTIMIZATION.md`: `diu` (`js/engine/conversation.js`, complexity 34), the text the student sees, is split by family of
placeholder. No change of behaviour, no student text.

- `diu` now reads in order: `textBase` (the plain vocabulary, then the variant for every level mastered, then the one for a result
  the student only reported), `ambNovetats` (`{novetats}`), `deTemporada` (`{capitols}`, `{temporada}`, `{docent}`), `ambMillora`
  (`{millora}`), `ambDades` (`{bones}`, `{total}`), then `delPla` and `paraulesTema` as before. **The order of substitution is
  the old one**: a name of a level gained or a `millora` phrase may itself carry a placeholder that a later step replaces.
  Complexity: `diu` 34 → 1, the new functions 9 or less. Lint: 66 → 65 warnings, 0 errors.
- **`tests/diu.mjs` pinned it first** (new, in `run-all.js`): 66 hand-made cases through `torn` (the public entry), every variant
  and placeholder on both sides, the order of substitution, the options' text. It passed on the old function before the split.
- **How sharp it is:** 59 single mutations of the new functions, all caught (an early one left alive, `senseNovetats` replacing a
  text that has no `{novetats}`, got two new cases). **Equivalence:** 700 000 random models, dialogs and texts give the same
  `torn` result with the version 125 function and the new one (0 differences).
- Gate: `test:full` green (36 tests, `CAPITOLS_RAPID`), golden identical, `npx eslint@9 . --quiet` 0 errors. Version 125 → 126.

## Version 125 (2026-12-20) — L2: `retorn` split by path

Task L2 of `OPTIMIZATION.md`: `retorn` (`js/engine/conversation.js`, complexity 37), what the engine does when an activity comes
back, is split by path. No change of behaviour, no student text.

- `retorn` now reads in order: the node and its activity, the resource, a `tornada` resource's return without questions
  (`senseLlistaDeTornada`), the record in today's session (`anotaTornada`, with the minutes in `minutsDeLaTornada`), the questions
  (`ajuntaPreguntes`, as it was), the result that holds, its effects and the turn that follows, and that turn's «has millorat»
  (`marcaMillora`). Complexity: `retorn` 37 → 10, `marcaMillora` 16, the others 8 or less. The comments went with their code, as
  they were; `retorn` is still exported with the same signature.
- **`tests/retorn-motor.mjs` pinned it first** (new, in `run-all.js`): hand-made cases of every path, with a small dialog of its
  own. The golden traces left 13 of the function's 29 conditions at one side only, and `test:full` reached only 3 of those 13: the
  `tornada` return with an empty list, the minutes of a return with no `visible` (the `durada` and the plan's minutes), the
  default scale of pauses, a session with no `avui`, a call without `ctx` or without catalog, a resource that is not in the
  catalog, the «no result holds» turn with `ctx`, a next turn that is an end or that decides by itself. With the new test every
  condition of `retorn` is reached on both sides, but two (`if (m.convo)` and `if (seg.convo)`: dead code, see below).
- **How sharp it is:** 70 single mutations of the old function: 59 caught at the first try; 8 new cases for the live ones, so 67 of
  70. The 3 that stay are equivalent: `r.font` for `res.font` (`r` is `res` plus `score` and `codes`), `efectesDe(…, r, r, m)` (it
  reads only `res.font` of the last one) and `ctx.temes.get(seg.temporada && …)` (`Map.get(undefined)` is `undefined`).
- **Proof of «identical»:** 700 000 random inputs (three seeds: every kind of node, return, model, catalog, `ctx` and dialog, a
  fifth of them an error in both) give the same model, or the same error, in version 124's function and in this one, and neither
  changes its inputs.
- **Not touched, reported:** two guards of `retorn` can never be false: `if (m.convo)` (the `node()` at the top throws first when
  there is no `convo`) and `if (seg.convo)` (`ves` always leaves one). They are kept as they were; a refactor does not remove them.
- Checks: `npm run golden` identical to version 101; `CAPITOLS_RAPID=1 npm run test:full`; `npm run lint` (0 errors, the
  warnings of `complexity` go from 6 to 5); `prettier --check` of the file touched.

## Version 124 (2026-12-20) — L2: `efectesDe` split by rule

Task L2 of `OPTIMIZATION.md`: `efectesDe` (`js/engine/conversation.js`, complexity 38), what a result does to the learner model,
is split by rule. No change of behaviour, no student text.

- `efectesDe` now reads as four lines: the set's evidence (`efectesDelSet`), the hypothesis if the student said it
  (`comHipotesi`, as it was) and the level a test reached (`nivellDelTest`). Behind it: `valorDelSet` (the value every skill of a
  set gets: «hold»/«learn» for multiple-choice questions, the review's `valorDeRepas`, else ok from 80 % and gap, or learn on the
  review worksheet), `valorDeRepas` (3 of 3 ok, 2 of 3 hold, less gap) and `baixaPerRepas` (a review or a step back done badly
  at a level the start already holds). The value was computed once per skill and was the same for each: it is computed once.
  `ENTER` and `DOS_TERCOS` are the two tolerances of 1e-9 that were inline.
- `efectesDe` is exported (as `comHipotesi`, `coincideix` and `resum` are), so that a test can call it.
- **`tests/efectes.mjs` pinned it first** (new, in `run-all.js`): hand-made cases of every rule, at both sides of each limit
  (80 %, 1 and 2/3 with their tolerance, the level against the start with and without `corregit`, `nivell` as a text or a
  fraction, no model, no `temporada`, `zero` and `final` with other keys, the student's own word). The golden traces were not
  enough: 3 of the function's 41 branches are never reached by them.
- **How sharp it is:** 37 single mutations of the old function: 36 caught at the first try; the one that was not (a review of
  level 0 with no model would have lowered the start) has its case now, so 37 of 37.
- **Proof of «identical»:** 300 000 random inputs (every step of the plan, scores around each limit, levels, models, effects
  with and without `ev`, `hyp` and `temporada`) give the same effects, down to the order of the keys, in version 123's
  function and in this one.
- Checks: `npm run golden` identical to version 101; `CAPITOLS_RAPID=1 npm run test:full`; `npm run lint` (0 errors, the
  warnings of `complexity` go from 7 to 6); `prettier --check` of the file touched.

## Version 123 (2026-12-20) — L2: `falla` split by field family

Task L2 of `OPTIMIZATION.md`: `falla` (`js/io/retorn.js`, complexity 41), the strict validator of what a sibling site sends back,
is split by family of fields. No change of behaviour, no student text.

- `falla` keeps the order of the codes, which is the contract (form → token → act → time → questions) and now reads as five
  lines. Behind it: `esObjecte`, `esText` (a string that passes a pattern: a number or a one-element list is not one),
  `pausesBones`, `errorsBons`, `preguntaBona` (`encert` and `intents`, then the optional fields) and `OPCIONALS`, one table with
  the rule of each optional field of a question (`ajuda`, `segons`, `id`, `nivell`, `pistes`, `opcions`, `resolucio`, `mostres`,
  `errors`: absent is fine, present it must pass). `mostresBones` is as it was.
- **`tests/retorn.js` pinned it first** (the old test refused 23 returns, one example per family: of 57 single mutations of
  the old `falla`, 31 went unnoticed). The new check «límits i tipus de cada família de camps» has, per field, the case just
  inside the limit (read) and the one just outside (refused with the family's code), the confusions of type (`tk` or `act` as
  a number, `errors: "AB"`, a tag as a one-element list that would be read as text, `null` payloads, questions and samples),
  the order of the codes when several things are wrong, what is ignored (keys the validator does not know are neither
  refused nor passed on; a sample must have exactly its four keys) and a return made of limits read whole.
- **How sharp it is:** 58 single mutations of the validator, tried by hand: 56 caught. The two left are equivalent: a value
  that is not an object (a question or a sample) is refused anyway, since it has no fields.
- **Proof of «identical»:** 200 000 random payloads (82 000 accepted, 118 000 refused) give the same `llegeix` result in version
  122's code and in this one.
- Checks: `npm run golden` identical to version 101; `CAPITOLS_RAPID=1 npm run test:full`; `npm run lint` (0 errors, the
  warnings of `complexity` go from 8 to 7); `prettier --check` of the file touched. `ARCHITECTURE.md` §7: the ignored keys are
  now said.

## Version 122 (2026-12-20) — L2: `deixemDosDies`, `opcionsDe` and `onSEquivoca` split

Task L2 of `OPTIMIZATION.md`: the three functions of `js/analisi/informe.js` that were still over `complexity` 30 are split;
the file has none left.

- `deixemDosDies` (43): `practiquesDe` (the ladder's practices), `tandesPerDia`, `practicaEnFracas` (no set of the last day
  well done, nor of the day before) and `errorMesFrequent` (a step or slip of the siblings, else Maryam's own code in the
  student's words); `deixemDosDies` only puts them together and builds the answer.
- `opcionsDe` (35): `recullResumOpcions` (a closed season's session), `recullSessioOpcions` with `recullPreguntesOpcions` and
  `esTandaDelDia`, and `resumTandes`; the figures travel in one accumulator.
- `onSEquivoca` (32): `recullOnSEquivoca` with `recullNivell` and `recullRepas`, `llistaDeTags` and `erradesPerPas`.

Every expression is the one it was and the report has the same keys in the same order. No change of behaviour, no student text.

- **`tests/informe-fixat.mjs`** (v121) gets 20 cases made by hand, recorded **before** the split from the code of version 121
  (the fixture keeps its file name, `tests/fixtures/informe-v120.json`, and now has 120 cases): multiple-choice questions before
  and after the day's first set, a warm-up and a review, closed seasons' sessions, what is not a set (at random, the level test,
  a worksheet, no questions, unknown resource); two days at the same step with a step, a slip, only Maryam's codes, no clue, a
  good last day, another resource, a single day, three days, partial or at-random sets and two samples; «On s'equivoca» with the
  window of `DIES_ON`, unknown tags, repas with only a hint, an option or a worked solution, and ties. Each case checks that it
  reaches (or not) the field it is about.
- **How sharp it is:** 31 mutations of the new code, tried by hand: 29 caught. The two it does not catch change nothing with the
  real data: the app test of a set (`operacions` against «not repas»: no other app returns a result) and `l.n >= 1` (no level 0
  has a practice).
- Checks: `npm run golden` identical to version 101; `CAPITOLS_RAPID=1 npm run test:full`; `npm run lint` (0 errors, the
  warnings of `complexity` go from 11 to 8); `prettier --check` of the files touched.

## Version 121 (2026-12-20) — L2: `informe` split by section of the report

Task L2 of `OPTIMIZATION.md`: `informe` (`js/analisi/informe.js`, complexity 45) builds the student's report from one function
per section: `sessionsDe` (the sessions, with today's if it is over), `tempsDe` (total, per week, the last 7 days, average,
chosen minutes), `destresesDe`, `sentimentsDe`, `codisDiesDe` and `detallDe` (a row a session, the summarised ones included).
`informe` calls them in the same places of the same object, so the report has the same keys in the same order. No change of
behaviour, no student text, nothing the analyser page draws differently.

- **New check `tests/informe-fixat.mjs`** (in `tests/run-all.js`, label «informe fixat»), written and recorded **before** the
  split: 100 cases against `tests/fixtures/informe-v120.json` (one SHA-256 of the report's canonical JSON, keys sorted, from the
  code of version 120): the report of the five Aran on each of the seven topics after 2, 9 and 24 days and at the end of their walk,
  the empty model, and three models made by hand for what the simulated students never have (evidence of skills, sessions
  without minutes, a summarised session, today's session finished, over or already in the list), the last two on two dates.
  `node tests/informe-fixat.mjs --escriu` rewrites the fixture, only for a change that was meant.
- **How sharp it is:** 14 mutations of the new code, tried by hand: 14 caught. `encallat`, `encallatNivell`, `mostres` and
  `rebutjades` are `null`/empty in every simulated case (they are made by other functions, which this step does not touch).
- Checks: `npm run golden` identical to version 101; `CAPITOLS_RAPID=1 npm run test:full`; `npm run lint` (0 errors, the
  warnings of `complexity` go from 12 to 11); `prettier --check` of the files touched.

## Version 120 (2026-12-20) — L2: the `enunciat` arrow split by kind of activity

Task L2 of `OPTIMIZATION.md`: the arrow inside `enunciat` (`js/simulacio/enunciats.js`, complexity 48: a `switch` of eleven
cases with their statements inline) is now a table, `ENUNCIATS`, from the `act` of an activity to one function per kind
(`enunciatEquacions`, `enunciatEnters`, `enunciatExpressionsAlgebraiques`, `enunciatLlenguatgeAlgebraic`, `enunciatMcdMcm`,
`enunciatFraccions`, `enunciatFraccioDecimalPercentatge`, `enunciatPercentatges`, `enunciatSistemesEquacions` with
`generaSistema`, `enunciatPotencies`, `enunciatTriangleRectangle`); `enunciat` only lends the chance, finds the function and
calls it (an `act` outside the table, repas or calc, still gives `null`). Every expression, comment and order of calls to the
generators is the one it was, so the seeded chance is drawn in the same order. No change of behaviour, no student text.

- **New check `tests/enunciats.mjs`** (in `tests/run-all.js`, label «enunciats»), written and recorded **before** the split:
  157 cases against `tests/fixtures/enunciats-v119.json` (taken from the code of version 119): every activity of
  `content/resources.json` as a set and as a level test, 20 more addresses (every parameter the arrow reads: `nivell`,
  `formes`, `tipus`, `signe`, `metode`, `repte`, `lletres`, `modalitat`, `escala`/`per`, `prova=nivell`), four walks of 40
  questions and the example of every «Mira com es resol», each with a seeded chance and a fresh state. `node
  tests/enunciats.mjs --escriu` rewrites the fixture, only for a change that was meant.
- **How sharp it is** (16 mutations of the new code, tried by hand): 12 are caught. The four it does not catch do not change
  what the function returns on these inputs: `dosCamins` of `percentatges` (it does not touch the statement),
  `nivell` of a level test of `equacions` (the same number as `nivellEq`), the default `tipus` of `fraccions` (only
  `producte` and the level test read it) and the 30 retries of `sistemes-equacions` (the generators did not repeat in 40
  questions).
- Checks: `npm run golden` identical to version 101; `CAPITOLS_RAPID=1 npm run test:full`; `npm run lint` (0 errors, the
  warnings of `complexity` go from 13 to 12); `prettier --check` of the two files.

## Version 119 (2026-12-20) — L2: `vista` split by view type

Task L2 of `OPTIMIZATION.md`: `vista` (`js/vistes.js`, complexity 51) is now a dispatcher over `vistaFinal` (with `compteDe` and `repteDe`), `vistaActivitat` and `vistaEspera`; every expression is the one it was. No change of behaviour (`tests/vistes.mjs`, the simulation and UI suites, golden identical to version 101).

## Version 118 (2026-12-20) — F1: Prettier over `js/`, `scripts/`, `tools/`

Task F1 of `OPTIMIZATION.md`: formatting only. `prettier --write` over the 18 files that were not clean (16 in `js/`, `scripts/contracte.mjs`, `tools/aran/aran.mjs`); `npx prettier@3 --check js scripts tools` is now clean. One bump for the served files. No change of behaviour: golden identical to version 101.

## Version 117 (2026-12-20) — A2-4: the rule `pla`

Task A2 of `OPTIMIZATION.md`, family 4: the 23 `pla` nodes (`capitol`, `manteniment`, `primer-dia`) lose `pas`, `buit`, `buitTandes` and `araNo` and carry the rule `pla` in `regles` (`args: { pas }`, exits `buit`, `tandes`, `araNo`; after any rule the node already had). David's decision A2-c: `araNo` is an exit of the rule (read by `araNoDe`, never left by), while `sensAraNo` and `saltaSiUna` stay node flags; `araNo` stays a key of `activity` nodes. `mecanismePla` and `esMecanisme` are gone (`recorreMecanismes` walks every node with `regles`); the 20-turn guard stays, since it also bounds chains of the other rules. `pasDe` (exported) reads the step for `js/vistes.js`, the engine and the test harnesses. `tests/dialogs.js` validates the rule and its optional exits; `ARCHITECTURE.md` and the maqueta follow. No change of behaviour: golden identical to version 101.

## Version 116 (2026-12-20) — A2-3: the rule `segueix`

Task A2 of `OPTIMIZATION.md`, family 3: `segueix`/`segueixOpcio`/`segueixSino` become the rule `segueix` (`args: { passos, opcio }`, exit `sino`) in `regles`; `mecanismeSegueix` and the three keys are gone (7 nodes: 6 in `capitol.json`, 1 in `manteniment.json`, where it joins `altreTema`). `tests/dialogs.js` validates the rule; `ARCHITECTURE.md` follows. No change of behaviour: golden identical to version 101.

## Version 115 (2026-12-20) — S4: the end screen inside the viewport

- **Layout (`css/guia.css`, `js/app.js`).** `main` keeps `--llic-reserva` as bottom padding at every width (it was only on the
  wide layouts), so nothing interactive sits under the fixed `.llicencia`; after drawing a `final` view `pinta` scrolls the stack
  into view (`scrollIntoView({block:"nearest"})`, smooth only when motion is allowed; `#torn > :last-child` has a
  `scroll-margin-bottom` of the reserve); on screens ≤ 520 px the card/button row, the reminder note and the answers have tighter
  spacing. Touch targets unchanged (≥ 44 px; «Copia el codi» 48 px). No student text, no engine change (golden identical).
- **New check `tests/navegador/final-viewport.py`** (runs in Claude's sandbox, starts its own server): the worst end screen (card,
  reminder, both answers, dashed «Necessito uns altres reptes») at 1366×768, 1280×720, 390×844 and 360×740: every button inside
  `innerHeight` at first render and none under `.llicencia`. Red proof: at 360×640 the answers fall at 656 and 755 px (not
  fixable without scrolling, which the scroll in `pinta` covers). Not covered: DOS mode (grid layout, own scroll).

## Version 114 (2026-12-20) — S3: «Copia el codi» on every end screen

- **Behaviour change (David's decision, `OBSERVACIONS.md` S3; it reverses review decision C7).** Until now the end of a
  session showed «Copia el codi» only when Maryam reminded the student to send the code to the teacher (`v.recorda`); a student
  who never opens the menu never saved the code. Now every end screen has it: one `#copia` button in the same row as the
  completion card (`js/ui/screen.js` `case "final"`: `.fi-fila` = card + `.fi-copia`; `css/guia.css`, `flex-wrap`, the card keeps
  `max-width: 390px` and the button goes under it on a narrow column). When the reminder is due its note sits above the same
  button; there is never a second one. The code is always computed (`ompleCodi` in `js/app.js` finds the button), `guia:copiat`,
  the textarea fallback and the hover rule are unchanged. D1: the label stays «Copia el codi» (no new student text).
- **DOS view** (`js/ui/dos.js`): the same button on every end screen, same actions as `screen.js` (`tests/dos.js` passes).
- **Tests:** `tests/ui.js` (every variant of the final view: one `#copia`, inside `.fi-fila`, the note only with the reminder, the
  card only with an episode); `tests/navegador/escenaris.py` (the end-screen check now expects the button, and S2's selector is
  `.fi-fila + .repte-resp`). The copied code is the one `codificaRic` makes, already round-tripped by `tests/io.js`.
- **Also (docs):** the intro of this file had been cut in two by an earlier insertion; repaired. `ARCHITECTURE.md` §12 and the
  «On screen» notes of the code, `OBSERVACIONS.md` (S3 done), `PLAN.md` (P0.1 confirmed by David, S3 done), `HANDOUT.md` §0.
- Next: S4 (end-screen layout in the viewport).

## Sense versió (2026-12-20) — `PLAN.md` §0: handoff of the immediate work for a cold-start Claude (docs only)

- New §0 in `PLAN.md`: state, setup and sandbox traps, and the four immediate items I1–I4 (P0.5 review artifact of the open DOS
  decisions, P0.1 deployment check, S3 «Copia el codi» always, S4 end-screen layout) with files, decisions to ask and proofs.

## Sense versió (2026-12-20) — P0.5: David's decisions on the «MS-DOS 1988» look (docs only)

- David answered the 12 points of the review artifact (`MS-DOS.md` §2.6): all «keep as it is» (short DOS footer, hand-drawn 力, `\br` → space, the eight new texts, black dialog backdrop). No code change, no bump.
- Recorded in `MS-DOS.md` §2.6, `docs/estil-dos.md` and `PLAN.md` (§0 I1, §4: P0.5 done). Next: I3 (S3, «Copia el codi»).

## Sense versió (2026-12-20) — P0 of `PLAN.md`: version 113 closed (tests and docs only)

- **Verified in Claude's sandbox on `main` (version 113):** `CAPITOLS_RAPID=1 npm run test:full` green (31/31, «Estil DOS correcte»
  included); `npx eslint@9 .` 0 errors, 75 warnings (the baseline).
- **New `tests/navegador/estil-dos.py`** (29 checks, green here): DOS from the ☰ menu without a step of the conversation, the
  activity layer stays modern (cursor `auto`, its own font, page behind inert), the result comes back and counts once, back to
  modern from the DOS menu bar, persistence after reload, 390×844 and resize, and only the exact value «dos» activates it.
  Red proof: `cursor: none` on `.capa` → 28 of 29. Run: `python3 tests/navegador/servidor.py . 8765 &` then the script.
- **Docs fixed:** the «No fet» line of version 113 below is out of date (`tests/dos.js`, `test:full`, lint, the scenario and the
  README/ARCHITECTURE/HANDOUT section all exist now); `MS-DOS.md` status, `HANDOUT.md` §0 (versions 111–113), `CLAUDE.md` suite
  list, `PLAN.md` §4.

## Sense versió (2026-12-20) — `PLAN.md`: the master plan of the three pending streams (docs only)

- **New `PLAN.md`** (repo root): the order and the status of `MS-DOS.md`, `OBSERVACIONS.md` and `OPTIMIZATION.md` in seven
  phases (P0 close version 113 → P1 end screen S3-S4 → P2 engine refactor A2/F1/L2/L3+L5 → P3 operacions S5-S9 → P4 S10 →
  P5 S11 → P6 L4/D2/D1), with the decisions each step still needs, the rule «refactors and behaviour changes never share a
  ZIP», the parallel-work protocol and the backlog. Decided by David on 2026-12-20.
- **CHANGELOG rule changed (David):** every ZIP gets an entry; a ZIP that changes no served file uses this heading. It
  overrides the older «no CHANGELOG entry for tests/docs-only ZIPs» sentences of `OPTIMIZATION.md` §1b.
- **`CLAUDE.md`**: «Read first» now names `PLAN.md`. **`OPTIMIZATION.md`**: §1b rule 6 points to the new rule.
- Noticed, **not fixed here** (P0.4): the entry of version 113 below says `tests/dos.js` is not done while `MS-DOS.md` says it
  exists, and `HANDOUT.md` §0 stops at version 110.
- No served file changed: no bump, no proof needed beyond `tests/versions.js` staying green.

## Version 113 (2026-12-20) — the «MS-DOS 1988» look (option B); first delivery, completed and verified by «P0 of PLAN.md: version 113 closed» above

- **Nou:** `js/ui/estil.js`, `js/ui/dos.js` (renderitzador pur), `js/ui/dosPantalla.js` (shell), `css/dos.css`, fila «Estil» al menú, cablejat a `app.js`, `index.html` (script en línia, CSP a `_headers`).
- **No fet:** `tests/dos.js`, `npm run test:full`, `npm run lint`, escenari `tests/navegador/estil-dos.py`, ARCHITECTURE/README/HANDOUT. Només s'ha passat el nivell ràpid (28 de 30, en verd).

## Version 112 (2026-12-20) — `siJaSap` becomes the rule `jaSap` (plan `OPTIMIZATION.md`, task A2, second family; nothing the student sees changes)

- **`js/engine/conversation.js`**: `mecanismeSiJaSap` is gone; its logic is the rule `jaSap` of the registry `REGLES` (the
  season's level test is not taken again when the sets already showed the levels: it fixes the start from what Maryam knows,
  `fixaInicial`, and leaves by the exit `jaSap`). `esMecanisme` and the chain (`regles` → `segueix` → `pla`) lose the old key.
- **`content/dialogs/primer-dia.json`**: `provaNivell` carries `"regles": [{ "regla": "jaSap", "sortides": { "jaSap":
  "seguim" } }]` instead of `"siJaSap": "seguim"`. No id, text or connection changed.
- **`tests/dialogs.js`**: `siJaSap` leaves the vocabulary (24 keys), `regles` is also allowed on `pla`, the table `REGLES`
  gains `jaSap` (exit `jaSap`), and the rules are validated for **every** node type (before, only for the ones with options).
  The exit of `siJaSap` was never checked to exist and is now an edge of the graph. **`ARCHITECTURE.md`** §3.5 and
  **`prototip/maqueta.html`** (embedded dialog) follow.
- **Proof:** `npm run golden` identical to version 101 byte for byte; `npm run test:full` green; lint 0 errors, same
  warnings; `tests/dialogs.js` red for a wrong exit name, an exit naming no node and an unknown rule on `provaNivell`.

## Version 111 (2026-12-20) — dialog rules move into JS: `cal`/`sino` become `regles` (plan `OPTIMIZATION.md`, task A2, first family; nothing the student sees changes)

- **Design (David's answers, A2-a and A2-b):** a node refers to a rule of JS by a **name** and leaves by a **named exit**;
  the logic stays in `js/engine/conversation.js`, the JSON keeps only the names and the connections. `segueix*` will not be
  grouped: it disappears, as a rule with arguments, in a later family. A node carries an ordered list, `regles: [{ regla,
  args?, sortides }]` (a list and not one rule, because `nouTema` of `manteniment.json` will carry two).
- **`js/engine/conversation.js`**: `condicio()` is now the registry `REGLES` (name → function that returns `null`, the turn
  stays, or the name of an exit; the five conditions `valoracio`, `tria`, `prioritat`, `pregunta`, `altreTema` leave by
  `sino`), and `mecanismeCondicio` is `mecanismeRegles`, which walks a node's rules in order and takes the first exit.
  Same place in the chain (after `siJaSap`, before `segueix`). An unknown rule or a missing exit throws, as before.
- **`content/dialogs/*.json`**: the 6 nodes with `"cal"` + `"sino"` (`triaDia`, `prioritat`, `problemes`, `tancament` ×2,
  `nouTema`) carry `"regles": [{ "regla": …, "sortides": { "sino": … } }]`. No node id, no text and no connection changed.
- **`tests/dialogs.js`**: `cal` and `sino` leave the vocabulary and `regles` enters (25 keys); a table `REGLES` lists the
  exits each rule may leave by and checks every entry (known rule, exactly those exits, each a node); the edges of the graph
  include the exits of the rules. **`ARCHITECTURE.md`** §3.5: row `regles` in place of `cal` and `sino`, and the prose.
  **`prototip/maqueta.html`** rebuilt (`construeix.py`: only the embedded dialog changed, the map is the same).
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions); `npm run test:full` green; lint 0
  errors; `tests/dialogs.js` goes red, naming the node, for an unknown rule, for a wrong exit name and for an exit that names
  no node, and for the old `cal` key.

## Version 110 (2026-12-20) — the answer to «Necessito uns altres reptes» is a bubble of Maryam's (David's observation 5 *6*, step S2 of `OBSERVACIONS-v105.md`)

- **Why:** after the click, «D'acord: la propera sessió farem un pas més difícil.» (`repteFet`) or «Ho tinc apuntat…» (`repteNo`)
  showed as a plain grey `<p class="nota">` under the answers, outside Maryam's voice. David's decisions: both texts, unchanged
  (no sentence review), and only the new bubble animates.
- **`js/ui/screen.js`** (`case "final"`): `repteBombolla(v.repte)` renders `<div class="repte-resp"><div class="text">` with
  `bombolles()`, between `fiEpisodi()` and `.opcions.final`; the `<p class="nota">` is gone. It is a continuation bubble: it is not
  inside `.maryam` (no second name line, no `#missatge`, `gest` and `data-mateixa` are untouched), and `css/guia.css` takes its tail off.
- **Choreography:** «repte» is not in `SURTEN`, so the click redraws the whole `final` view at once. `pinta` (`js/app.js`) now sees
  «same `final` view, `repte` goes from `pot` to `fet`/`no`» and sets `#torn[data-nomes-bombolla]`; `css/guia.css` then cancels the
  entrance of Maryam's first bubbles, the card and the answers, and keeps `guia-entra` (0.25 s) on the new bubble only. The controls
  are inert for `ENTRA_BOMBOLLA` (0.25 s, `js/ui/coreografia.js`) instead of the whole turn's 0.45 s+. A fresh load of an end screen
  whose challenge was already answered (reload, other tab) gets the normal entrance, the bubble coming with the card.
- **Tests:** `tests/ui.js` renders `repte` = `fet`, `no` and `pot`: order card → bubble → answers, bubble text, no note, button only
  with `pot`. `tests/navegador/escenaris.py`: the bubble is `.fi-ep + .repte-resp`, no `p.nota`, and the computed animation names
  (none on the card and on Maryam's first bubble, `guia-entra` on the new one).
- **Proof:** `npm run golden` identical to version 101 (6063 sessions); fast tier, `engine.js`, `promeses.mjs` green; lint 0 errors
  (71 warnings, as before). The animation rules were also checked in Chromium on a minimal page with the real `css/guia.css` (with
  and without `data-nomes-bombolla`). `escenaris.py` itself does not reach the end screen in Claude's sandbox (stops at
  `[data-acc=anat]`, also on version 108 untouched): to run on David's side.

## Version 109 (2026-12-20) — the end of a session no longer offers «Vull tancar aquesta pestanya» (David's observation 5 *7*, step S1 of `OBSERVACIONS-v105.md`)

- **Why:** the student opens `guia` by hand, not from a script, so `window.close()` is refused by every browser and the
  button only ever answered «El navegador no em deixa tancar-la…». It was a button that never worked.
- **`js/ui/screen.js`** (`case "final"`): `<div class="opcions final">` holds two answers, `exits` («Vull veure els meus
  objectius») and `unaMes` («Vull fer la següent sessió, avui»); the `<p id="tancat" role="status">` line is gone.
  **`js/app.js`**: the `tancaPestanya` action is gone. **`js/voice/templates.ca.js`**: `tancaPestanya` and `noTanca` are gone.
  `css/` needed nothing: `.opcions.final` is generic.
- **Tests:** `tests/navegador/escenaris.py` expects the two answers and asserts there is no `[data-acc=tancaPestanya]` nor
  `#tancat`, and no longer clicks the button; `tests/ui.js` renders the `final` view and asserts its `data-acc` list is
  exactly `["exits", "unaMes"]`. `ARCHITECTURE.md` (the student's world, end of a session) updated.
- **Proof:** `grep -r "tancaPestanya\|noTanca" js css content` is empty; `npm run test:full` green (the fast tier and
  `engine.js`, `promeses.mjs` run separately), `npm run golden` identical to version 101 byte for byte (6063 sessions),
  lint 0 errors (71 warnings, as before). The browser walk `escenaris.py` could not be run to its end in the session's
  sandbox (it stops at `[data-acc=anat]` before the end screen, the same way on version 108 untouched): to run on David's side.

## Version 108 (2026-12-19) — `temporada.js`, sixth and last module out: `passos.js` (plan `OPTIMIZATION.md`, task A1; nothing the student sees changes)

- **`js/engine/passos.js` (new, 14 declarations, 377 lines)**: the plan of a chapter — the table of steps (`PASSOS`) and
  `planifica`, with `quedenTandes` (and the private `resten`, `MINUTS_TANDA`, `reserva`), the maintenance visits
  (`MANTENIMENT`, `DIES_PROBLEMES`), `repetit`, `millora`, `pissarres` and the quiet day (`DIES_TRANQUIL`, `diaTranquil`,
  and the private `TREU_TRANQUIL`). The top of the graph: it imports `dies.js`, `base.js`, `tanca.js`, `desviacions.js`,
  `repas.js` and `reptes.js`. The code and its comments were moved as they were; the file is Prettier-formatted (Prettier
  changes no node of the syntax tree, checked).
- **`js/engine/temporada.js`** (524 → 169 lines) is now only the header comment and the barrel: it re-exports the 9 public
  names of `passos.js` and every other module's, and imports nothing for itself. The 79 names that every importer sees are
  the same. **The split of `temporada.js` (task A1) is complete**: `base`, `tanca`, `desviacions`, `repas`, `reptes`,
  `passos`, one per page version (103–108).
- **`tests/ui.js`** (not served): the closure of modules of `simulador.html` now follows `export … from` as well as
  `import`, because `passos.js` is reached only through the barrel.
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions), the barrel exports the same 79
  names, `npm run test:full` green, lint 0 errors (71 warnings, as before; `temporada.js` is now Prettier-clean).

## Version 107 (2026-12-19) — `temporada.js`, fifth module out: `reptes.js` (plan `OPTIMIZATION.md`, task A1; nothing the student sees changes)

- **`js/engine/reptes.js` (new, 16 declarations, 173 lines)**: the warm-up's questions (`escalfament`, `DIES_ESCALFA`),
  «Necessito uns altres reptes» (`repte`, `demanaRepte`), the day's choice between a review and a new step (`triaToca`,
  `triat`, `TRIA_CADA`, `TRIA_IGUAL`), which goes first, the ladder or the skill that goes with it (`prioritatToca`,
  `prioritzat`, `PRIORITAT_CADA`, `acompanyant`) and the question that starts a level (`preguntaToca`, `preguntat`,
  `enPausa`, `PREGUNTA_PAUSA`). It imports `model.js`, `mastery.js` (`estat`), `dies.js` (`entre`, kept as the local `dies`),
  `base.js` and `repas.js`. The code and its comments were moved as they were; `acompanyant` and `enPausa` were private and
  are now exported for `PASSOS` (the barrel does not re-export them).
- **`js/engine/temporada.js`** (665 → 524 lines) imports from it the three names `PASSOS` and `planifica` use
  (`acompanyant`, `enPausa`, `escalfament`) and re-exports its 14 public names: the 79 names that every importer sees are
  the same. `reserva` stays in `temporada.js` (it uses `resten` and `MINUTS_TANDA`, which go with the plan's steps), and
  the imports `temporada.js` no longer needs (`copia`, `estatDe`, `totsFets`, `opcionsAvui`, `repasDe`) are gone.
  Fifth of the six modules.
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions), the barrel exports the same 79
  names, `npm run test:full` green, lint 0 errors (71 warnings, as before).

## Version 106 (2026-12-19) — `temporada.js`, fourth module out: `repas.js` (plan `OPTIMIZATION.md`, task A1; nothing the student sees changes)

- **`js/engine/repas.js` (new, 8 declarations, 112 lines)**: the spaced review of the mastered levels (`INTERVALS_REPAS`,
  `repasDe`, `repasPendent`), what has been done today (`repasFetAvui`, `opcionsAvui`) and the resource of a review,
  operacions or the multiple-choice questions by turns (`recursRepas`, `plaRepas`, `OPCIONS_SESSIO`). It imports `dies.js`
  (`entre`, kept as the local `dies`) and `base.js` (`nivellPartida`, `totsFets`). The code and its comments were moved as
  they were; `plaRepas` is now exported for `PASSOS` (the barrel does not re-export it).
- **`js/engine/temporada.js`** (728 → 665 lines) imports from it the five names `PASSOS` and the warm-up still use
  (`opcionsAvui`, `plaRepas`, `repasDe`, `repasFetAvui`, `repasPendent`) and re-exports its 7 public names: the 79 names
  that every importer sees are the same. The comment of the multiple-choice questions travels with `OPCIONS_SESSIO`;
  `DIES_ESCALFA` stays (it goes with the warm-up) with a one-line comment that points to it. Fourth of the six modules.
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions), the barrel exports the same 79
  names, `npm run test:full` green, lint 0 errors (71 warnings, as before).

## Version 105 (2026-12-19) — `temporada.js`, third module out: `desviacions.js` (plan `OPTIMIZATION.md`, task A1; nothing the student sees changes)

- **`js/engine/desviacions.js` (new, 12 declarations, 176 lines)**: the stalled level and the detours to a prerequisite
  (`fluixes`, `TANDES_FLUIXES`, `TANDES_EMBRANZIDA`, `desviacio`, `DIES_DESVIACIO`, `comprovat`, `centesimes`, `baixat`,
  `errorOpcions`) and the student stuck (`encallat`, `SESSIONS_ENCALLAT`, `SESSIONS_FLUIXES`). It imports `model.js`
  (`copia`) and `base.js` (`nivellPartida`, `totsFets`). The code and its comments were moved as they were.
- **`js/engine/temporada.js`** (894 → 728 lines) imports from it the six names `PASSOS` and `planifica` still use
  (`desviacio`, `encallat`, `fluixes`, `SESSIONS_FLUIXES`, `TANDES_EMBRANZIDA`, `TANDES_FLUIXES`) and re-exports its 12
  public names: the 79 names that every importer sees are the same. Third of the six modules of the split.
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions), the barrel exports the same 79
  names, `npm run test:full` green, lint 0 errors (warnings 72 → 71: `no-use-before-define` 15 → 14, `desviacio` is no
  longer used before it is defined in `PASSOS`; no code of it changed).

## Version 104 (2026-12-19) — `temporada.js`, second module out: `tanca.js` (plan `OPTIMIZATION.md`, task A1; nothing the student sees changes)

- **`js/engine/tanca.js` (new, 18 declarations, 218 lines)**: what counts as a chapter (`compta`, `MINUTS_CAPITOL`, `planFet`,
  `aLAtzar`, `SEGONS_MIN`, `BONES_ATZAR`), how a finished session is recorded (`registra`, `tancaSessio`, `capitolDe`,
  and the private `allarga` with `ALLARGA_CAPITOLS`, `ALLARGA_DIES`), the stop (`aturada`, `DIES_ATURADA`, `repren`) and the
  season going to the history (`fixaFinal`, `tanca`, `guany`). It imports `model.js`, `dies.js` (`entre`, kept as the
  local `dies`) and `base.js`. The code and its comments were moved as they were.
- **`js/engine/temporada.js`** (1074 → 894 lines) re-exports its 17 public names and imports from it only `capitolDe`;
  the 79 names that every importer sees are the same. Second of the six modules of the split.
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions), the barrel exports the same 79
  names, `npm run test:full` green, lint 0 errors (warnings 74 → 72: `no-shadow` no longer sees `compta` and `feta` as
  outer names of `temporada.js`; no code of theirs changed).

## Version 103 (2026-12-19) — `temporada.js`, first module out: `base.js` (plan `OPTIMIZATION.md`, task A1; nothing the student sees changes)

- **`js/engine/base.js` (new, 25 declarations, ~240 lines)**: the levels of a topic (`nivellConegut`, `nivellPartida`,
  `nivellActual`, `nivellAssolit`, `nivellDeProva`, `maxim`, `recomana`, `totDominat`, `novetats`, `jaSap`), the start of a
  season (`comenca`, `fixaInicial`, `durada`, `DURADES`) and the queries on what has been done (`feta`, `fet`, `fetAbans`,
  `fetAvui`, `encaraNo`, `darrera`, `totsFets`, `tandesAvui`, `CALC_VEGADES`). A leaf: it imports only `model.js`. The code
  and its comments were moved as they were.
- **`js/engine/temporada.js`** (1267 → 1074 lines) imports from `base.js` what the rest of the file uses and re-exports
  its 18 public names: the 79 names that every importer sees are the same. Seven names are now exported by `base.js` for
  the engine's own modules and are **not** re-exported (`feta`, `fet`, `fetAbans`, `encaraNo`, `darrera`, `totsFets`,
  `tandesAvui`). First of the six modules of the split (`base`, `tanca`, `desviacions`, `repas`, `reptes`, `passos`), one
  per page version.
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions), the barrel exports the same 79
  names, `npm run test:full` green, lint 0 errors (74 warnings, as before).

## Version 102 (2026-12-19) — `conversation.ves()` in small functions (plan `OPTIMIZATION.md`, task L1; nothing the student sees changes)

- **`js/engine/conversation.js` only** (besides the version bump). `ves`, the one move of the conversation to a node
  (complexity 46), is now `ves` + `recorreMecanismes` (the loop and its guard of 20 chained turns) + one function per
  mechanism: `mecanismeSiJaSap`, `mecanismeCondicio` (`cal`), `mecanismeSegueix` (`segueix*`) and `mecanismePla`, each
  returning the node to go on from or `null`. `exigeixNode` is the only place that throws «el torn … no existeix».
  Complexity: `ves` 14, `recorreMecanismes` 12, `mecanismePla` 11, the rest ≤ 5.
- `ves(D, model, to, ctx, { fix, acceptada })`: the last two arguments are one options object (`tria` is the only
  caller that passes them).
- **Proof:** `npm run golden` identical to version 101 byte for byte (6063 sessions), `npm run test:full` green, lint
  0 errors (the `complexity` warnings of `js/` go from 14 to 13).

## Version 101 (2026-12-19) — the level test's second chance (needs the OPERACIONS ZIP of the same day first)

David (chat, 2026-12-19): «el test inicial és massa estricte: la primera ocasió que l'Aran no encerta una qüestió en 2
intents, ja ha de tornar a la Maryam; jo faria que hi tornés després de dues ocasions de no èxit». His choices:
«Pregunta de reserva», every topic.

- **operacions** (`js/prova-reserva.js`, new; every level test: equacions, percentatges, sistemes, fraccions and the
  generic one of potències and triangle-rectangle): the first question not well done is followed by a spare of the same
  level (the next question is of the position «questions well done so far»), the test stops at the second one not well
  done, and a level passes with its questions well done, the spare among them. `config.js` allows 16 questions.
- **guia:** `temporada.nivellDeProva` reads it so (`RESERVA_PROVA` = 1; nothing after the second not well done);
  every test's address asks one question more (`totaloperations` 16, 7, 5, 10, 4, 11, 10; `tests/temes.js`); the
  test box of the mock (`vistes.provaFinsEscala`) ends with two not well done; the simulators ask each test question
  by its position (`js/simulacio`, `tools/aran`); `vendor/operacions` refreshed (with operacions' earlier changes to
  `resolucio.js` and `problemes.js`).
- **The contract** (`scripts/contracte.mjs`, `tests/contracte-guia.json`, copied to operacions and repas):
  `PROVA_PREGUNTES` 16, new `PROVA_RESERVA` 1, each vector's questions of the level of their position, three new
  vectors (a spare well done, two in a row not well done, everything well done after a spare).

## Version 100 (2026-12-19) — the review «L'Aran i la coherència tutorial», block 2: messages and the teacher

- **A2, feedback against the student's own last time:** `temporada.millora(done, sessions, R, prova)` compares the
  newest set with questions with the one before it of the same activity (that day, else earlier); `conversation.retorn`
  leaves `convo.millora` on the turn right after a set that did better, and that turn's `{millora}` says the node's own
  `millora` sentence once («Has millorat! Fixa't: la vegada anterior en vas fer 1 de 5 bé, i ara 2.»): `reveure`, `malament`,
  `deixem`. The next day's «Hola de nou!» says it too (`vistes.benvinguda.millora`, template `millorat`). Sets at
  random, only reported, unfinished, the level test and the exit set never count.
- **E1, the teacher's notice:** `informe.deixemDosDies`: the student's last two days with a set of the ladder (a
  level's `practica`) both on the same practice and neither with a set ≥ 80 % (= «Ho deixem per avui» twice at the same
  step). «Per a dilluns» says the step, the questions well done, the slip that failed most (errors.json `passos`, else
  Maryam's code in the student's words) and the newest failed answer («a 2x + 3 = 7 va escriure x = 5 (és x = 2)»);
  the class table's «Avís» too. Before the four-session `encallat`.
- **E2, the dose:** the class table's «Minuts 7 dies» (active minutes of the last 7 days up to the newest code, with a
  bar and its mark at `MINUTS_SETMANA` = 35, red below it) and the student's sheet («… els darrers 7 dies (fan falta uns
  35)»); `informe.temps.setmana`.
- **Texts:** David's review of version 99's sentences applied (`baixaBeDema`: «Aquest pas et surt bé. La propera sessió
  hi tornarem.»); block 2's new sentences to his sentence review.
- Tests: `capitols.mjs` (A2 in the chapters), `vistes.mjs` (the greeting), `informe.mjs` (E1, E2), `dialogs.js`
  (`{millora}` goes with a `millora` sentence that says {abans}, {ara} and {total}).

## Version 99 (2026-12-19) — Maryam keeps her word (David: «Sí, amb calma» ended the session)

David's screenshot: Teorema de Pitàgores, chapter 1, «La tornes a fer amb calma?» → «Sí, amb calma» → «Ja has acabat
la sessió d'avui», with the time bar at 2 of 15 minutes. Cause: the redo was cut by the minutes chosen
(`conversation.noHiCap`), and those minutes counted the activity's whole duration (`durada`, idle time included), not
its active minutes as the bar does. He asked for an exhaustive review of the dialogs' subgraphs.

- **Redo accepted, redo done:** an answer to `@activitat` («Sí, amb calma», «Sí, en faig més», «Practiquem-ho») is
  never cut by the time (`ves(…, acceptada)`).
- **The minutes used are the active ones** (`avui.usats`: `temps.tempsActiu` of the return's `visible`/`pauses`, with
  the resource's `pausa`; `durada` only when the sibling sends no `visible`), as the time bar.
- **Promises in the dialogs** (`segueix`, `segueixOpcio`, `segueixSino`; ARCHITECTURE §3): a turn that promises work
  for today is said only when that work really comes. `malament` («… i torna-ho a provar») → else `deixem`;
  `baixaBe`, `comprovaBe`, `embranzidaBe`, `embranzidaMal` → else new «…la propera sessió…» turns (`baixaBeDema`,
  `comprovaBeDema`, `embranzidaBeDema`, `embranzidaMalDema`, then the review and the close); `repasAraMal` («Avui hi
  tornarem») → else `repasMal`; manteniment's «Avui no: fem un repàs» only when a review or the problems are due, else
  `nouTemaRes` with «Avui no».
- **Routes:** `baixaBe` → `veure` (one check a day: «Tornem al d'ara» was followed by the prerequisite's check; the
  check comes the next session); `embranzidaBe`/`embranzidaMal` → `veure` (the step back's day is the step's, no
  «prioritat» in between); `problemes` «Sí» → `veure` (the problems the student just accepted come first).
- **New test `tests/promeses.mjs`** (in run-all; `PROMESES_N` walks per start, 40 by default, 300 for a deep run,
  `PROMESES_NOMES` one start, `PROMESES_MAI` the answers never taken): seeded random sessions of the three dialogs, every
  topic, every start, nine situations (normal, stalled, detour, review due, last chapter, two weak days, all mastered,
  all but one, no teacher yet) over three days, plus the first day and three maintenance cases; returns good, 4/5 or
  2/3, weak, weak or good taking 15 minutes, self-reported, too few, at random, unmatched, «Ara no». Invariants: P1
  `@activitat` opens the same activity at once; P2 a promise for today reaches an activity of its step before the end
  (the student's own exit settles it); P3 no loop. 75 of the 81 answers of the dialogs are taken; the 6 left are a new
  school year, the first day's «pocs» and «dades», «Sí, continuem» (answered by itself) and «complet» mid-session.
  Before the fixes it found the reported kind of failure (P1, «Practiquem-ho» too) and six broken promises. `tests/capitols.mjs`'s walk now fails when `@activitat`
  opens nothing.
- Texts: 5 new sentences, to David's sentence review.

## Version 98 (2026-12-19) — the review «L'Aran i la coherència tutorial», block 1: the weak student's path

David's answers in https://claude.ai/artifact/GDe98Sai8YCseGrmdGCjAF (slug `7b3ce4c0-c12b-40de-bfdd-c2e04cbdaea8`):
all «Sí, fes-ho» but B3. Block 1 is guia's engine only (no sibling change):

- **A1, start with a success:** `repeteixDarrer: true` on every topic of `content/temes.json` (it was Percentatges'):
  chapter 1 repeats the level the test passed. No effect when the test passed nothing (p = 0).
- **A3 + E2, end with a success:** new pas `exit` (`temporada.PASSOS.exit`) and nodes `exit`, `exitBe`, `exitMal` in
  `content/dialogs/capitol.json`, after the spaced review (`repas.buit` and `repasMal` → `exit` → `tancament`): when
  the day's last set is below 80 %, 3 questions of the highest mastered level below the day's (its `repas`), never
  stopped by the time (`PASSOS_DE_MES`); `avui.done` marks it `exit: true`.
- **A3, no «el pas següent» for a student without a success:** `seguent` gives nothing while the last
  `SESSIONS_FLUIXES` = 2 sessions of the season had no set well done (`encallat(…, quantes)`).
- **A4, one step back for momentum:** new pas `embranzida` (`temporada.PASSOS.embranzida`) and nodes `embranzida`,
  `embranzidaBe`, `embranzidaMal` after `comprova` (`comprova.buit` → `embranzida` → `triaDia`): a level with
  `TANDES_EMBRANZIDA` = 4 weak sets in a row (two days of «Ho deixem per avui»; after a detour from it, only the sets
  since it began: `fluixes(…, desDe)`) starts with the level below's `repas` (3 questions), else its practice; once a
  level a season (done entry `embranzida: n`). Its evidence is a review's (`conversation.PASSOS_CONFIRMA`), so a weak
  one makes the level below the level of the day at once.
- **A6, a season with no step gained goes on:** `temporada.allarga` (from `tancaSessio`, which now takes the topic):
  one chapter before the final test and nothing gained, +`ALLARGA_CAPITOLS` = 3 chapters, once, if the season is
  younger than `ALLARGA_DIES` = 28 days; the end screen adds `allargadaSerie`/`allargadaSimple`
  (`js/voice/templates.ca.js`, `js/vistes.js`).
- **Measured** (`tools/aran tracajson`, seeds 1–40 per persona, v97 → v98; the personas' numbers are invented, so
  structural only): Aran-4, sessions ending on a weak set 71 % → 44 %, sessions with no set well done 52 % → 24 %,
  longest run of them 5.9 → 2.7 (worst 16 → 5), «Ho deixem per avui» 21.6 → 19.9 a term, 23 exits (2.4 weak) and 2.6
  steps back a term; Aran-3, sessions ending weak 13 % → 6 %.
- **Texts:** David's sentence review (https://claude.ai/artifact/AWDRFJ6V3z8DEMz8aYDH51, 2026-12-19): 7 of the 8
  new sentences rewritten by him, applied verbatim (`exit`, `exitMal`, `embranzida`, `embranzidaBe`, `embranzidaMal`,
  `allargadaSerie`, `allargadaSimple`; `exitBe` approved as it was).
- **Fixed on the way:** `allarga` compares the levels known from the start (`nivellConegut(…, nivellPartida)`), not
  from level 1.
- Tests: `primer-dia.mjs` (chapter 1 repeats level 3; «Mira com es resol» checked without the repetition),
  `capitols.mjs` (the equations without `repeteixDarrer`, so each scenario starts where it says; a stalled level after
  its check goes one step back; a new case for `embranzida` and `exit`), `vistes.mjs`, `engine.js` (the plan's check in
  chapter 2), `dialogs.js` (`exit`, `embranzida`), `percentatges.mjs` (the equations repeat too), `temporada.mjs`
  (`fluixes` after a day; a season grows once).

## Version 97 (2026-12-19) — the review «Coherència de tots els temes»

David's answers in https://claude.ai/artifact/7sSWBxsg7bQXqZEdF9yVao (slug `37a1bcc6-5c19-4b0d-93d2-24c757cf0118`):

- **T1, T2 (operacions, with `guia`):** `js/paraules-maryam.js`: every board and the equations activity say «costat
  esquerre», «costat dret», never «membre» (David: «mai surti membre»), and «MCD»; the equations board ends each detail
  with the bridge «És el que en diem «passar el 4 a l'altre costat restant»». Maryam's own texts (`errors.json`,
  `skills.json`): «membre» → «costat» (skill ids unchanged).
- **E1:** equations step 5 (one denominator) has no prerequisite (it needs no sum of fractions); the skill
  `alg.eq1.denominadors` depends on `fra.mult-div`, not `fra.comu-denominador`.
- **E3 (David chose the step that exists):** new step 6 «equacions de 1r grau amb un menys davant d'una fracció»
  (`op.equacions.n5`, `op.equacions.n5.repas`, board `op.resolucio.equacions5`, skill `alg.eq1.menys-fraccio`); the
  problems are step 7. Several denominators stay for a later block.
- **E2, P2 (repas `&ids=`, only with `guia`):** `repas.full5.problemes` → `repas.full5.problemes.equacions` (91–94,
  97–100: one equation) and `repas.full5.problemes.sistemes` (91, 93, 98, 99, 100); `repas.full7.problemes` only 146,
  147, 128a, 129 (Pythagoras alone). A plan saved with the old id opens its season's list (`js/io/store.js`,
  `renomena`).
- **F1:** the fractions board (with `guia`) looks for «un múltiple comú … el més petit és el mcm», like the activity;
  step 3 of «Sumar i restar fraccions» has no prerequisite (prime factorisation is not the board's method).
- **F2:** nothing to change: the board already simplifies in a visible step and the activity never requires it (my
  point in the review was wrong).
- **P1 (operacions, with `guia`):** Pythagoras step 3 only with roots that cannot be simplified, also in the
  distractors.
- **PT1, PT2 (operacions, for everyone):** Potències' menu and boards put the negative exponent before scientific
  notation; the quotient board never divides by a¹.
- Tests: `tests/temporada.mjs`, `capitols.mjs`, `engine.js`, `informe.mjs`, `simulacio.mjs` follow the seven-step
  equations ladder (season gains, chapters, positions); fixture `primer-dia-v51.json` renamed resource.

## Version 96 (2026-12-18) — the review «Coherència», block 2

Approved by David in the review (https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip); needs the OPERACIONS ZIP of the
same day first.
- **R2** one worked example per step: Percentatges `op.resolucio.pct2a` (`&signe=1`, increases) and `pct2r`
  (`&signe=-1`, decreases) instead of the shared `pct2`; Equacions `op.resolucio.equacions1a` (`&formes=un-pas`) and
  `equacions1b` (`&formes=dos-passos`) instead of `equacions1`; Potències' step 1 lists three
  (`op.resolucio.potencies1–3`: product, quotient, power of a power), one a day: a level's `resolucio` may be a list
  (`temporada.pissarres`; `resolucio` takes the first not seen, `reveure` the first not seen or else the first).
  `tests/coherencia.mjs` no longer allows a shared one.
- **M1** the decimal is the reference method: the post-it «El 20% de 80 = 0,20 · 80 = ⋯». Then David (chat,
  2026-12-18): Aran may compute the 12 % of 30 as (12 · 30)/100 without knowing that 12 % = 0,12, so with `guia` the
  percentage of a quantity asks **the result first**, any way («12 % de 30 = ▢»), **then the decimal** as a reading,
  (12 · 30)/100 = ▢ · 30: a free step (`pas.lliure`, operacions `js/passos/joc-passos.js`): a wrong answer is
  explained and noted (`anotaError`, so the ÷100 detour still works) but costs no attempt; at the second the line is
  given and the question ends solved. The level test's step 1 too. The step-1 board with `&maryam=1` follows the set:
  the proportion, (12 · 30)/100, then «Expressa 12 % com un decimal: 0,12» (David's sentence).
- **M2** in every set of increases or decreases the first question asks the factor (operacions); the others only
  the new price, with David's instruction «Calcula el preu nou, després d'haver aplicat l'augment.» (or «… la
  rebaixa.»).
- **M3** operacions says «factor multiplicador» with `guia` (instructions, step names, diagnoses; the boards with
  `&maryam=1`, now on every percentage board's address).
- **M4** the ÷100 reinforcement in context: `op.pct.decimal` is now `op.pct.decimal.calcul` (`&formes=calcul`, steps
  1–2) and `op.pct.decimal.variacio` (`&formes=variacio`, steps 3, 4, 6), each level's prerequisite; the ÷100 detour
  (`temporada.centesimes`) takes the level's own prerequisite when it works on the same skill, else the topic's
  `recurs` (`op.pct.decimal.variacio`). New words `prerequisits["op.pct.decimal.variacio"]` (David's sentence: «com es
  troba el factor multiplicador d’un augment de percentatge (o d’una rebaixa)»).
- **P3** VAT in operacions' statements (the third question of an increases set: «… sense IVA. Amb l'IVA del 21 %, quant
  costa?»; of the price before: «… amb l'IVA del 21 % inclòs»); step 7's question says there will be new things.
- **Waiting screen** (David, 2026-12-18: «gairebé no es veu on ha de clicar»): «Torna a obrir l'activitat» is the main
  button, filled like a chosen answer in every theme (`js/ui/screen.js`, `css/guia.css`; scenario in
  `tests/navegador/escenaris.py`).
- Sentence review of the new texts: https://claude.ai/artifact/QEQ6gX9mb9x4v57BSYzuxb (slug
  `bc2117c2-67ce-4835-a2b7-16a8a0be23e0`; db `textos/<id>` {original, nou, quan}, `comentaris/<grup>`, `replica/<id>`):
  three sentences changed, applied verbatim.
- Docs: the rule «coherence with the siblings» (CLAUDE.md) and its checklist (`docs/temes/README.md`), asked by David
  for every topic to come; the review of every topic is open (HANDOUT §1 item 01).
- Simulator: the statements follow the page (the first variation question with the factor, VAT, `formes`). Vendor
  copies refreshed. Tests: `resources.js`, `temes.js`, `temporada.mjs`, `percentatges.mjs` (the detour per step),
  `capitols.mjs`, `informe.mjs`, `primer-dia.mjs` for the new ids; `tools/aran/aran.mjs`.

## Version 95 (2026-12-18) — the review «Coherència de les tres webs germanes», block 1

David's review https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip (slug `92896633-cc7f-4335-9a11-8137b49b67a9`; db
`respostes/<id>`, `replica/<id>`): 14 points yes, O1 «En parlem», then decided in the chat (record:
`docs/REVISIO-PROPOSTES.md`). Block 1 (this version, and a small OPERACIONS ZIP first); block 2 (operacions + guia:
R2, M1, M2, M4 in context, P3) is still to do.
- **S1** the level of the day is fixed for the session (`avui.nivellDia`, `conversation.ves`; read by
  `temporada.planifica` for `seguent` and `practica`): a set that masters the level no longer sends «el pas següent» two
  levels up, nor «una altra tanda del teu pas» to another step (simulated: 20–38 % of the next steps skipped one).
- **R1** «Mira com es resol» the first time a level is the level of the day unless already seen this season, even if
  «el pas següent» tried it (the rule was «no evidence on its skills»).
- **S2** a quiet day (`temporada.diaTranquil`, `DIES_TRANQUIL` = 14): after «Ho he trobat massa difícil», no `seguent`,
  `consolida`, `calc` nor `escalfa`.
- **O1 + O2** Percentatges in 7 steps: 1 calcular el %, 2 quin % és, 3 augments, 4 rebaixes, 5 preu d'abans,
  6 encadenats, 7 problemes. The abstract step «passar d'una fracció a un decimal i a un percentatge» is out (David:
  decimal ↔ % only inside a percentage or a variation); `op.fdp.b1`, `op.fdp.b2(.repas)` removed; step 2's prerequisite
  is `op.pct.decimal`. The graph agrees (`pct.calcul` and `pct.part` need `pct.centesimes`, which needs `fra.decimal`;
  also `pot.propietats` needs `nat.potencies`, not `pot.enteres`). Level test: `provaEscala` `[1, 3, 4, 6]` (operacions
  `js/percentatges/prova-nivell.js` `PASSOS`, its ZIP first). A season of percentatges started before keeps its
  `nivellInicial` number, which now names another step (no students yet).
  `content/errors.json`: the tags of `fraccio-decimal-percentatge` are no longer mapped (no resource opens that page);
  `FDP_DIBUIX` and `FDP_PERIODE` stay, with no source.
- **P1** the review worksheet from step 5, the price before (`consolida.desDe` = 5 of the new ladder; its resource's
  skills are now its blocks' own); the calc worksheet «un descompte» on step 4, the decreases.
- **P2** E9 again, one rule: a level's multiple-choice questions have the form of its operacions set; fewer than 3 →
  none. Equacions 1–2 and Fraccions-suma 2–3: none; Equacions 4 `75c–f`, 5 `76c, 76d, 77a, 77b`; Sistemes 1 (repas
  solves them by substitution) `85e, 85h, 86b, 86e`, 2 (reduction, multiplying) `85c, 85g, 86d`; Percentatges: ids by
  name (`repas.q.percentatges.calcul|part|augments|rebaixes|preu|encadenats`), the price before without 111, the
  chained ones `114, 280b, 115`. `tests/opcions.mjs` tests the mechanism on fixture levels.
- **M3** Maryam's words: «factor multiplicador», not «índex de variació» (`content/errors.json` names, `skills.json`
  checks; operacions' own texts in block 2).
- **T1** the simulator's percentage statements take `signe` and the level test's sign (`js/simulacio/enunciats.js`).
- **T2** `tests/coherencia.mjs` (in `run-all`): the ladder against the graph, shared worked examples (the two of R2
  listed until block 2), the review worksheet's levels, calc's level, the next step, the quiet day.
- Tests updated for the new ladder and rules: `engine.js`, `capitols.mjs`, `opcions.mjs`, `percentatges.mjs`,
  `canvi-tema.mjs`, `simulacio.mjs`. Mock rebuilt.

## Version 94 (2026-12-18) — «Començar de nou» in «Dades»

David: «Començar de nou» looks again like «El meu codi» (`.enllac`), right after «Canviar de tema» in «Dades», on a 10 %
grey ground (`.enllac.de-nou`). `tests/navegador/menu.py` updated.

## Version 93 (2026-12-18) — the activity in a layer (P2); two new topics, Potències and Teorema de Pitàgores

- **P2** (review «Propostes de canvis», David: «provem-ho ara, abans del pilot»): an activity that returns opens in a
  layer over Maryam's page, a full-screen frame with «Tanca ✕» above it (`js/app.js` `obreCapa`, `tancaCapa`,
  `deLaCapa`; `CAPA = false` brings back the same-tab way). The conversation's clock stops while it is open; the page
  behind is inert; the browser's «Enrere» closes it; «Obre-la de nou» reopens it. The sibling's «Torna a la Maryam»
  goes to `#r1` inside the frame; that inner Maryam never starts (`js/main.js`, new `js/io/marc.js`) and hands the
  result to the page around (`js/pestanyes.js` `retornDeMarc`: only its own origin, only its layer's window). CSP
  `frame-src 'self'` + the siblings that return (`_headers`, checked in `tests/ui.js`). New texts `T.capaNom`
  («Activitat»), `T.capaTanca` («Tanca ✕»). Browser: `escenaris.py` 7b rewritten (10 checks; Chromium's Local Network
  Access off in that suite, `LNA`), `vel.py` checks the layer's fade. ARCHITECTURE §7.1.
- **Potències** (`potencies`, 5 levels) and **Teorema de Pitàgores** (`pitagores`, 4 levels), only data: David's
  decisions in `docs/temes/TOPIC-POTENCIES.md`, `TOPIC-PITAGORES.md`. 29 resources (132 in all), 2 skills
  (`geo.pitagores-catet`, `geo.pitagores-arrels`). Their level tests use operacions' new generic module
  (`js/prova-nivell.js`, T3); needs the OPERACIONS ZIP of the same day first.
- **`tria: true`** (resources): an operacions page of multiple-choice questions, ONE attempt (`maxintents=1`, David:
  «Opcions, 1 intent»); its sets count as any set (`tests/resources.js`).
- Simulator: statements of both topics (vendor copies of operacions' `js/prova-nivell.js`, potencies' generators,
  `js/triangle-rectangle/problemes.js`; `scripts/operacions.mjs` ENTRADES), the generic level test's rule, and one
  attempt with a 1-in-4 guess for `tria` sets. `tests/simulacio.mjs`: 7 topics.
- The mock rebuilt (`prototip/maqueta.html`).
- David's sentence review of every new text (https://claude.ai/artifact/165a136VbJQLiFsvjPNfGU): all approved but
  Pitàgores' post-it, «a² = 3² + 4²» → «a² = b² + c²».

## Version 92 (2026-12-18) — David's sentence review of the new texts

https://claude.ai/artifact/6zPtCvpbt5jmEkDGTdfZ5W: the warm-up «Per començar, et faig dues preguntes ràpides.»;
`noTanca` «…Tanca tu la finestra: la feina ja està desada.»; `premiKanjiText` «…努力 (doryoku) vol dir «esforç»: la
força que dediques cada dia per superar-te.»; `premiMaryamText` «…de Maryam Mirzakhani (1977–2017), una matemàtica
brillant que va guanyar la Medalla Fields.»; percentages' step 8 «Ja saps treballar amb percentatges. Vols resoldre
problemes de la vida quotidiana?». The poll has no visible «Tria'n una» (David emptied it); screen readers still hear it.

## Version 91 (2026-12-18) — into an activity: a fade, not a «waiting» screen

- An activity that opens in this tab: no «Quan acabis, prem «Torna a la Maryam»…» screen any more (it showed for a
  blink before the page left). The page fades to 80 % black in 0.3 s (`.vel`, js/app.js `VEL_FOSC`) and then goes;
  every page of Maryam's comes in from 80 % black in 0.2 s (`body::after`). Reduced motion: no veil, no wait. Back
  with the browser's «Enrere» (a page kept whole): no veil, the screen of now. `pas(fer, { dibuixa: false })`.
- Test `tests/navegador/vel.py` (with and without motion).
- The chapters' browser test speaks the pilot's plain words (v90).

## Version 90 (2026-12-18) — the pilot's simplifications, the golden window, the teacher's tools checked

- **Pilot (David)**: «Sèries» commented out in index.html (and its label line in js/app.js); every student sees the
  plain words (`PILOT_SIMPLE` in js/app.js, also for a code saved with «Sèries» on). The choice of 6/9/12 sessions is
  commented out in index.html: a plan of 6 (the default). The actions `series` and `sessions` stay, never called.
- **The golden buttons** open a modal `<dialog id="premi-finestra">` in the middle (about a quarter of the screen),
  black and gold in the look of the avatar, no animation; × or a click outside closes it; the page behind at 15 %
  (`::backdrop` rgba(0,0,0,.85)). Escape closes only the window.
- **E11 in closed seasons**: `codiric.resumSessio` keeps the multiple-choice questions apart (`opcions`, `opcionsBe`,
  `opcionsCodis`, `opcionsEscalfa`, `opcionsRepas`, `opcionsAbans`, `op`); the analyser reads them.
- **The simulator** answers repas's multiple-choice questions (one attempt, a guess 1 in 4, an error tag when wrong).
- New browser test `tests/navegador/eines.py`: simulador.html (5 topics, whole seasons) → its codes → analitzador.html.

## Version 89 (2026-12-18) — the review «Coherència de la conversa»

David's review https://claude.ai/artifact/Cz2yCUg6A6kqc3bmqWHUxB (all yes; F1 20 %, C7 with his changes).
- **F1** the last exchange at 20 %.
- **C1** every answer on the student's side (right). **C2** no chevrons (the chosen answer keeps its ✓).
  **C4** one weight (400) for every answer. **C5** one corner (12 px).
- **C3** the activity: its label a bubble of Maryam's on the left, «D'acord» below on the right; no card.
- **C6** «Enrere» at the right end of Maryam's name line: every bubble starts at the same edge.
- **C7** the end of a session: «Vull veure els meus objectius», «Vull fer la següent sessió, avui», «Vull tancar aquesta
  pestanya: ja hem acabat» (new action `tancaPestanya`: `window.close()`; a browser closes only a tab a script opened,
  so when it refuses Maryam says `noTanca`). No «copy the code to change PC» (the menu has it), except with the reminder
  to send the code to the teacher, which keeps «Copia el codi».
- **C8** a question with 2–4 answers is a WhatsApp poll (`.opcions.enquesta`, «Tria'n una», a circle a row).
- New texts to David's sentence review: `triaUna`, `noTanca`.

## Version 88 (2026-12-18) — two fixes of the conversation's look

- **The last exchange at 15 %** (David: «dimmed al 15 %»): the fade now sits on the bubbles (`.hist > .b`,
  `--hist-opacitat`). Since version 80 the turn's entrance animated `.hist` to opacity 1 with fill «both», so with
  motion allowed the history showed at full strength (only «reduce motion» showed it faded, at 40 %). Checked with
  motion on in `tests/navegador/menu.py`.
- **«D'acord» alone on the right** only when it is alone (`:only-child`): the v86 rule also sent the end of the
  session's «Vull veure els objectius aconseguits» to the right.
- The review «Coherència de la conversa» (C1–C7: answers on the right, no chevrons, the activity card, one weight, one
  corner, «Enrere» on the name line, the end screen) is waiting for David's answers.

## Version 87 (2026-12-18) — repas's multiple-choice questions in the chapters

David's review «Encaix de repas» https://claude.ai/artifact/4UuDQ7hUNarmvcMvQZpMsU (decisions: `docs/REVISIO-PROPOSTES.md`).
- **E2** (repas, behind `?guia=`): `preguntes.html?f=N&ids=…&n=K&guia=…`, one question a screen, the four options in
  view, no hints, ONE attempt, the chosen option's diagnosis; back with each question's `id` and error tag (act
  «preguntes»). It never touches repas's own record.
- **E3** the exception to «two attempts», written in CLAUDE.md and checked by `tests/resources.js`.
- **E4** a resource with `opcions: true` never makes a level mastered nor takes it away: all well done "hold", else
  "learn".
- **E6** a level's spaced reviews alternate: operacions, then 3 of its questions (`opcions.repas`), then operacions.
  One wrong question leaves the level due: operacions at the next session.
- **E5** the warm-up (`escalfa`, new step after «Quanta estona…»; new text → David's sentence review): 2 questions of a
  mastered level that is not due, at most once every 7 days, never the season's first day, its last test, a day with a
  review due or with the day's choice. No evidence: it never puts a review off. «Ara no» goes on to the plan.
- **E10** one moment of questions a session (≤ 3).
- **E8** `errorsOpcions` (Equacions, Sistemes): the same Maryam code in 2 questions of a season → the detour to its
  prerequisite, as `centesimes`, once a code.
- **E9** first draft of each level's questions (`opcions` in `content/temes.json`, 28 resources `repas.q.*`): to
  David's review artifact.
- **E11** the analyser shows the questions apart («Preguntes d'opcions»: right, errors, the day's sets after them or
  not) and leaves them out of every other figure.

## Version 86 (2026-12-18) — percentages in David's order, the menu, «D'acord» on the right

- **Percentages, David's order** (`content/temes.json`): 1 direct %, 2 increases (also +21 % VAT), 3 decreases, 4 chained,
  5 what % is a part, 6 % ↔ decimal ↔ fraction, 7 original price, 8 everyday problems (repas). New activities
  `op.pct.augment`, `op.pct.rebaixa` (+ `.repas`) with operacions' `?signe=1|-1`; with `?guia=` a variation asks only
  the final amount, so both methods are right (the % then add/subtract, or the factor). New skill `pct.rebaixes`
  (`pct.augments` is increases only). Level test: steps 1, 2, 3, 4 (`provaEscala`, operacions `prova-nivell.js`).
  A season of percentages started before this keeps its `nivellInicial` number, which now names another level.
- **Fractions** (operacions): with `?guia=` never ask to simplify; any equivalent fraction is right.
- **«D'acord» / «Som-hi»** on the student's side (right).
- **Menu**: «Començar de nou» first, apart, a plain rectangle; «Nombre de sessions» (no topic); the mode as icons
  (half circle, sun, moon); two golden buttons at the foot, 力 and «Maryam», each with its line (new texts
  `premiKanjiText`, `premiMaryamText` → David's sentence review). «Sèries» off for a new student (`js/app.js`; the
  engine's `nouModel` keeps «serie» for old codes).
- **Bug**: the minutes worked since the last step were lost on a reload (6 of 15 min → 5): the page now saves on
  `pagehide`.

## Version 85 (2026-12-18) — the review «Propostes de canvis»

David's review https://claude.ai/artifact/CrgVjvxuC1HXTQGvC7RGAC (decisions and pending work: `docs/REVISIO-PROPOSTES.md`).
- **P1** an activity that returns opens in the same tab; the opening is saved before the tab leaves.
- **T2** the names of the steps and slips the analyser shows are data (`content/errors.json` `passos`).
- **X2** every done activity keeps the sibling's token `tk`.

## Version 84 (2026-12-18) — the buttons at rest

David, from three screenshots of version 83:
- The answers (`.opcio`) at rest: no white, a 10 % light grey over the ground (`--opcio-fons`), the edge in the
  student's colour (`var(--v)`); the hover rule (thick black edge, 20 % grey) unchanged.
- The main button («D'acord», «Som-hi») rests as any answer and turns «on» on hover, while pressed and once chosen:
  filled in the student's colour, or the look of the student's world (E1, version 82). The world's look no longer
  changes the font or the spacing (a hover moves nothing).
- The last exchange above the question (B5) at 40 %, not 50 %: it must not read as a question still open.

## Version 83 (2026-12-18) — bubbles and the acknowledgement

David's review «Mates-PRO · Bombolles i acusaments (versió 82)» (https://claude.ai/artifact/1ZwiRm35pLFtjCHYNrUPrF,
slug `049984fd-dda2-4a32-a981-02014606b968`; db `respostes/<id>`, `textos/<id>`, `replica/<id>`): 14 points; yes to
A1 (manner 2: the first line of the message), A2 (his wording), A3, A4, B1, B5, C1, C2 (with «escrivint…»), C3, C4;
no to B2, B3, B4 and D1 (no new font).
- **A1–A4** `js/voice/acusament.js` (new, pure; `tests/acusament.mjs`): the line Maryam says first when the student
  comes back, in bold on the first line; `app.js` `notaAcusa` after `C.retorn` (by message, by address, «Com t'ha
  anat?», `#prova`). Texts `ackRes1/2`, `ackBe1/2`, `ackMig1/2`, `ackMal1/2`, `ackFitxa`, `ackAlumne`, `ackNo`,
  `ackXifra`. The level test gets none (its next turn already thanks), so the proposed «Gràcies per fer la prova!» is
  not used. Every turn a result leads to now says `"valora": true|false` (31 turns in the three dialogs; checked by
  `tests/dialogs.js`; `prototip/construeix.py` run).
- **B1, C1–C4** Maryam's text in WhatsApp bubbles, one per line, «escrivint…» between them (`screen.bombolles`,
  `css/guia.css`, `coreografia.entraOpcions`); `#missatge` is now a `div` of `p.b`.
- **B5** the last exchange, faded, above the question (`.hist`).
- Tests: `tests/ui.js` reads `acusament.js` for its texts; `tests/navegador/escenaris.py` expects the acknowledgement
  once (113 checks).
- New text to David's sentence review: `ackXifra` «{k} de {n} bé.».

## Version 82 (2026-12-17) — the review UX/UI of version 81

David's review «Mates-PRO · Revisió UX/UI (versió 81)» (https://claude.ai/artifact/4wekZfGrQGxzkf9LkgSZPC, slug
`1fecd830-cb20-487b-ae83-d7568e85317f`; db `respostes/<id>`, `replica/<id>`): 18 points, 15 yes, E3 and E4 no (no
bubble, no sticker shadow on the answers), E2 «en parlem» (the footer motif off, its code kept as a comment), E7 a
font mock-up first (in the artifact; no font added).
- **B1** «Necessito uns altres reptes» (`cls: "apart"`) had no style at all: a quiet pill with a dashed edge.
- **B2 + K3** the progress bar and the topic (v80, fixed top right) are now one line at the top of Maryam's column,
  in the page's flow (`#linia` in `index.html`, `js/ui/progres.js`): «EQUACIONS · EPISODI 1 DE 6», the bar and
  «12 de 30 min» (`T.progres`, as the aria text). On a phone it no longer covers the text when scrolling.
- **B3** every `:hover` inside `@media (hover: hover)`, the same look on `:active` (no sticky hover on touch).
- **B4** `@media (pointer: coarse)`: ☰, ◀◀, the menu's pills and the swatches at 44 px.
- **T1** tablets held upright under 1024 px (taller than 5:4): the header above and Maryam's column centred, a bit
  lower; the menu comes down over the page. A square window keeps the computer's layout (`tests/navegador/menu.py`).
- **K1** keys 1–9 choose an answer, Enter the only one; the numbers show once the keyboard has chosen (`js/app.js`
  `tecla`, `numera`).
- **K2** the choreography 0.25 · 0.2 · 0.25 s in, 0.3 · 0.15 s out (`js/ui/coreografia.js`, `css/guia.css`, the
  avatar's gesture waits 0.25 s).
- **K4** from 1100 px the cloud of topics takes four notes a row, out of Maryam's column.
- **E1** the world (`html[data-avatar]`) tints Maryam's circle, the bar and the main button (six looks).
- **E5** the end of a session: a card «Episodi N completat» in the world's look, with the topic and one mark per
  episode; «Vull veure els objectius aconseguits» is the main button (`vistes` `episodi`, `screen.fiEpisodi`).
- **E6** «Mode» Auto · Clar · Fosc in «Aparença» (`colors.llegeixMode`/`aplicaMode`, localStorage `guia:mode`,
  `index.html`'s first inline script, so its hash in `_headers` changed).
- **P1** «Sèries» on takes the student's colour; «Torna» and «No» lose the forward chevron; the level test's card
  without a label is the button alone (`.activitat.nua`).
- **M1** phones: the licence line at the end of the page.
- **New texts** (to David's sentence review): `fiEpisodi` «Episodi {n} completat», `fiSessio` «Sessió {n} completada»,
  `modeNom` «Mode», `mode_auto` «Auto», `mode_clar` «Clar», `mode_fosc` «Fosc».
- Tests: `tests/ui.js` knows the `mode_` keys; all of `run-all.js` and the browser walks pass.

## Version 81 (2026-12-17) — the footer motifs, richer and in slow motion

The still motif that precedes «Versió N» is redrawn for each avatar and now moves very slowly (CSS only, `css/guia.css`,
`html[data-avatar]`; `::before` is the motif, `::after` a second piece): escenari an equaliser, cinema a sliding film
strip, magia two stars twinkling out of step, esports a pitch with a rolling ball, manga a drifting screentone with a
speed line, videojocs three pixel hearts (the last one blinks). With reduced motion every animation stops and the base
state stays as a still drawing.

## Version 80 (2026-12-17) — topic and episode under the bar

Top right, under the progress bar: the topic and «Episodi N de M» («Sessió» with «Sèries» off), dimmed to 60% after 10 s.

## Version 79 (2026-12-17) — the avatar's gesture and footer motif

When Maryam's message has a «?», one time in three a short CSS animation of the chosen avatar plays after her name
(`js/ui/gest.js`); none with reduced motion or during the chapter's animation. A still motif of the avatar precedes
«Versió N» (CSS only, `html[data-avatar]`); it is hidden with the version number outside beta.

## Version 78 (2026-12-17) — the analyser: a feedback paragraph per student

`informe.retorn`: steadiness, level, questions well done and one action, by fixed rules; `analitzador.html` shows it
first, editable, with «Copia»; the cards («Fitxes») keep the details. Texts not yet reviewed by David; edits are not
saved.

## Version 77 (2026-12-17) — the simulator: a new standard speed

`LENT` 2 (the standard x1 is the former ×2); speeds x0,5, x1, x3, x5, x20; a screen stays at most 3.5 s at x1 (Maryam's
introduction stayed 18 s).

## Version 76 (2026-12-17) — the gain from the corrected start

`temporada.tanca` and `informe.js`: the gain is measured from `corregit` when «baixa» corrected the level test
(it gave −300 % to a student placed too high). Tests `informe.mjs`, `capitols.mjs` updated; ARCHITECTURE B3.

## Version 75 (2026-12-17) — the five Aran send their codes; the analyser reads a Form's spreadsheet

David's idea, for his open question (HANDOUT §1b: can the analyser judge Maryam's own work?). `simulador.html` keeps
each student's code every simulated Friday (the class routine) and at the end, and offers at the end «Copia els 5
codis finals», «Copia tots els codis» and «Baixa el full de càlcul (CSV, com Google Forms)» (Marca de temps, Nom,
Codi; `codificaRic`, the real code). `js/analisi/informe.js` `netejaNom`: a row of a spreadsheet (a Form's CSV, cells
with tabs) gives its last cell before the code as the name, so a real Form's export pasted whole is read too.
Checked end to end: the CSV of a simulation pasted into `analitzador.html` gives the five Aran.

## Version 74 (2026-12-16) — Percentatges' level test: two problems at steps 2 and 3

David's decision: with one problem a step, one lucky or unlucky answer placed the student (the simulator: Aran-3
tested 6, final 2, really 4). `provaEscala.perPas` may now be a list, one count per step tested
(`temporada.nivellDeProva`, `vistes` test box, `tests/temes.js`, `tests/temes-temporada.mjs`, `tests/canvi-tema.mjs`); Percentatges
`[2, 2, 1, 1]`, `op.pct.prova` `totaloperations=6`. Needs `OPERACIONS-prova-percentatges.zip` live first
(`js/percentatges/prova-nivell.js` `PER_PAS`); the contract is unchanged; `vendor/operacions/` refreshed.

## Version 73 (2026-12-16) — «simulador», a quarter of the speed

`simulació.html` is now `simulador.html` (David; he deletes the old file by hand) and says «Simulador»; every time on
screen is 4 times longer (`LENT` in `js/simulacio/pagina.js`).

## Version 72 (2026-12-16) — `simulació.html`: the five Aran, live, for the teacher

David's request: a page where the teacher picks a topic and watches the five Aran (`tools/aran/`, «Maryam i els cinc
Aran») live with the real Maryam, day after day, each exercise of step-quiz.net one by one. His decisions (dialog of
2026-12-16): until each one finishes the **first season** (or the 18th of June); with **Sistemes**, the five already
master Equacions up to level 4; each exercise with its **real statement** (step-quiz.net's generators, copied);
**five columns** on the same day (one at a time on a phone).
- `simulador.html` + `js/simulacio/pagina.js` + `css/simulacio.css`: the topic as post-its, then five phones; each
  shows the very screen the student sees (`js/vistes.js` → `js/ui/screen.js`), the answer pressed marked; an activity
  shows step-quiz.net's tab, each exercise with its statement, then how it went (attempts, seconds, the solution); the
  level test stops where it stops. Above each phone, for the teacher only: season and chapter, the level Maryam
  believes and the simulated student's real level, today's active minutes and questions. Controls: pause, step by
  step, next day, to the end, speed ×1–×20; the days lived can be watched again (a chip per day, a dot per student).
  `?tema=…&llavor=…` repeats a simulation. No storage, no inline script (the CSP).
- `js/simulacio/aran.js`: one student walking the real engine as `js/app.js` does (prepara, vista, tria, obre,
  retorn, rebutja, demanaRepte); every activity comes back through the return protocol (`escriu` → `llegeix` →
  `accepta` → `tradueix`), as step-quiz.net sends it. Pure, seeded: the same seed, the same walk.
- `js/simulacio/alumne.js`: the audit's student model, for every topic without a number per topic: level n of a topic
  is the point `posicio` of the persona's curve L1..L6 (Equacions as before; Percentatges' 6 levels spread over
  L1..L5; problems L6). On today's dialogs: «Necessito uns altres reptes» and «Vull fer una mica més» are the end
  screen's buttons (`tools/aran/aran.mjs` still picks an answer 4 at the weekly close that no longer exists).
- `js/simulacio/persones.js`: the personas, moved from `tools/aran/persones.mjs` (which now re-exports it), with
  `nom`, `descripcio` and Aran-5's `reinicia` written out; the numbers are unchanged.
- `js/simulacio/enunciats.js` + `vendor/operacions/` (28 modules, verbatim, operacions `c8f6d23`):
  step-quiz.net's own generators with each activity's parameters; `scripts/operacions.mjs <operacions>` refreshes
  the copies. repas and calc have no statement here. Fractions use the generator of their «Mira com es resol» (the
  activity's is inside its page).
- Tests: `tests/simulacio.mjs` (5 topics × 5 Aran × 2 seeds to the end, the same seed the same walk, every
  step-quiz.net exercise with a statement, the copies as the script makes them); `tests/ui.js` checks
  `simulador.html` (its modules preloaded, versions, CSP) and that imports into `vendor/` carry no `?v=`;
  `scripts/bump.mjs` also bumps `simulador.html`.

## Two attempts, always (2026-12-16; content only, page version unchanged)

Llenguatge algebraic opened by Maryam gave 4 attempts (its address had no `maxintents`). David: always two, for every
topic now or to come. `content/resources.json`: `maxintents=2` on `op.llenguatge-algebraic`, its `.repas`,
`op.enters`, `op.expressions.distributiva`; `tests/resources.js` refuses an operacions activity that returns without
it; operacions forces 2 with `?guia=` (its ZIP of the same day, `js/config.js` `INTENTS_GUIA`). `CLAUDE.md` says the rule.

## Version 71 (2026-12-16) — only the version number

Version 70 showed no post-its in Barcelona, on a computer and on a phone: Cloudflare served the old
`js/engine/conversation.js` under the new address `?v=70` (the options without `exemple`), while `screen.js` and
`vistes.js` were new. Cloudflare Pages ignores the query string, and `_headers` lets `/js/*` be kept for a year, so a
request for `?v=70` answered with the old file, probably while the deployment was still spreading, stayed in that
city's cache. New addresses (`?v=71`) end it. If it happens again: Cloudflare → step-quiz.net → Caching → Purge
Everything, or one more version.

## Version 70 (2026-12-16) — «Quin tema vols millorar?» as a cloud of post-its

David's design, decided in «Maryam · El núvol de temes» (https://claude.ai/artifact/KGyDRY1a1baDFmUJKh8wKR, slug
`93ff4bb0-0f0e-4dce-95ee-76dbb8b2865c`; db `exemples/<topic>`, `comentaris/<topic|general>`, `replica/…`), for the
15–20 topics to come.
- Each topic is a post-it: its title and its example in handwriting (Patrick Hand). The notes keep reading order (a
  grid: rows on a computer, two columns on a phone), each moved ≤ 8 px and turned ≤ 3° at random, the same all day.
  Two colours alternate topic by topic, orange and green; both shift a little every day (the session's day). Hover or
  keyboard focus: light grey at 35 % over the note. Topics not yet open are not shown (as before).
- New field `exemple` in `content/temes.json` (required; David's choices: «3x + 5 = 20», «El 20% de 80 =\br
  \frac{20 \cdot 80}{100} = \cdots», «2x + y = 7 ; x − y = 2», «2/3 + 1/4», «2/3 · 5/7»). Handwriting marks: `\br`
  new line, `\frac{a}{b}` or `a/b` fraction, `\cdot` ·, `\cdots` ⋯, «;» between a system's equations.
- Code: `js/ui/postit.js` (new, pure: `escriuMa`, `colors`, `postits`), `conversation.opcions`/`torn` carry
  `exemple`, `vistes` gives the turn `nuvol` (the day) when every option is a topic, `screen.js` draws it, `app.js`
  lets the other notes go when one is chosen; styles in `css/guia.css`. Tests: `tests/postit.mjs` (new),
  `tests/temes.js` (`exemple`), the browser walk (`escenaris.py`: the post-its and their titles).

## Texts of version 69 reviewed (2026-12-16; content only, page version unchanged)

David's sentence-by-sentence review «Maryam · Textos nous de la versió 69» (slug
`4156c2a7-a24e-4cb7-a432-892c778ae329`): 45 of 49 sentences approved as they were; four applied verbatim. `primer-dia`
`docent`: «Una pregunta, per començar: tens un professor o una professora de Matemàtiques?». Sistemes: `provaIntro`
«Et proposo uns quants sistemes d'equacions. …», level 3's `nom` «resolució de problemes on planteges un sistema
d'equacions», level 3's `pregunta` «Ja domines el mètode de reducció. Vols practicar la resolució de problemes amb
sistemes d'equacions?». Mock rebuilt; `docs/temes/TOPIC-SISTEMES.md` updated.

## Version 69 (2026-12-16) — a topic is only data; three new topics; no course question

David's review «Maryam · Valoració, Fraccions i Sistemes» (https://claude.ai/artifact/1bwajuNcdJSGAz34egaM3b, slug
`04e0ece4-5ca7-4617-a6d5-98e75c85a2de`; 15 points, all answered). Decision records: `docs/temes/`. Goes with
`OPERACIONS-temes.zip`, which must be live first (the topics' activities).
- **V2, topics as data** (David: «absolutament prioritària», 15–20 topics to come). No dialog names a topic any more:
  - «Quin tema vols millorar?» (`primer-dia` `triaTema`) has `temes: { to }`: one answer per topic of
    `content/temes.json`, in its order (`conversation.opcions`; `visibles`, `torn`, `tria` use it).
  - Chapter 0's level test is a plan step, pas `"prova"` (`primer-dia` `provaNivell`, `temporada.planifica`), as the
    final test (pas `"final"`): the season's topic's `prova`. Its first words are the topic's `paraules.provaIntro`
    (the approved texts of the old nodes, verbatim). `actZero`, `actZeroPct` and `perTema` are gone; «Prefereixo
    tornar a començar» goes to `provaNivell`. Both level tests are never «at random» sets (`PASSOS_PROVA`).
  - `conversation.inicia` reaches its first turn through `ves`, as any other turn (a plan step, a `cal`, `siJaSap`,
    `saltaSiUna`); `sessioNova` is the new session, also for «Canviar de tema».
  - Every topic gives `provaEscala` (Equacions `{ passos: [1–5], perPas: 3 }`; its `provaTotes` box label said 10, it
    is 15). The test box (#prova) of a level test has one button per level the topic's test can reach
    (`vistes.caixaProva`).
  - The mock embeds `content/temes.json` (topic answers, the test step, `{provaIntro}`); `prototip/mapa.py` too.
- **V3, the topics' data checked:** `tests/temes.js` (every field known, every resource of the right kind, levels with
  skills of their own, `repas` on every level but the last, `provaEscala` = the sibling's totaloperations,
  `requereix` without circles); `tests/temes-temporada.mjs` lives a whole season of every topic from its data (all
  right to «tema acabat»; all wrong, 30 visits). `tests/dialogs.js`: no dialog names a topic.
- **Topics:** «Sistemes d'equacions» (`sistemes`, `docs/temes/TOPIC-SISTEMES.md`), «Sumar i restar fraccions»
  (`fraccions-suma`) and «Multiplicar i dividir fraccions» (`fraccions-producte`, option B: two independent topics,
  `docs/temes/TOPIC-FRACCIONS.md`); 23 resources; skill `fra.suma-multiple` (levels 2 and 3 of the sums had one skill
  and would have been mastered together). Equacions level 5's prerequisite: `op.fraccions.suma3` (T3).
- **`requereix: { tema, nivell }`** (S1): Sistemes only once Equacions level 4 is reached
  (`temporada.nivellAssolit`: mastered by sets, placed by a level test, or reached in a closed season); in
  `conversation.temaOfert` and in the fallback of `visibles`.
- **C1, the course is not asked** (David: «deixa la funcionalitat preparada»): turn `curs` gone; «Hola!» → who teaches
  the student (its text now opens «Una pregunta, per començar: …», to David's review); after a finished season,
  straight to the topic's choice; a new school year asks who teaches again. `profile.curs` stays in the model (null for
  a new student), and the topics' `cursos` filter it when known; the summary CSV has «Curs» only when a code says it.
  How to bring the question back: ARCHITECTURE §4 «Not asked any more».
- **Tests:** the walks of `tests/primer-dia.mjs`, `canvi-tema.mjs` (the gate, every topic's test), `vistes.mjs` (the
  box), `capitols.mjs` (a stalled level 5 goes to the fraction sums), `acabat.mjs`, `retorn.js`, `io.js`,
  `informe.mjs`; the browser walks `tests/navegador/escenaris.py`, `paraules.py`; `tools/aran`.
- **New texts** (the three topics, the first question, the cards of the new activities): to David's review, sentence
  by sentence, in «Maryam · Textos nous de la versió 69», https://claude.ai/artifact/94xrPqEewNPq7oPmqGtcs2, slug `4156c2a7-a24e-4cb7-a432-892c778ae329` (db `textos/<id>` = `{original, nou, quan}`, only the changed ones).
- **Docs:** `docs/temes/` (V4: a decision record per topic, updated at the end of every review), `CLAUDE.md`
  (the method; topics as data; Maryam's activities), the notes of `content/temes.json` and `content/skills.json`.
- **V1, the documents slimmed** (a ZIP of its own, `GUIA-docs.zip`, after this version's; no code): `HANDOUT.md`
  rewritten as the current state, where things are and what is open (124 lines, from 582; «one fact, one place»);
  `ARCHITECTURE.md` says only how things work today (the version numbers, dates and audit ids of its paragraphs are
  gone: they are this file's), with the schema of the dialogs and topics brought up to date; `CLAUDE.md` points to
  the reviews of `HANDOUT.md` §3. The former files: `docs/arxiu/HANDOUT-v68.md`, `docs/arxiu/ARCHITECTURE-v69-historia.md`.

## Version 68 (2026-12-15) — the analyser counts the «Ara no»

David's decision (after the review on student choices: a «no» that postpones is fine, the teacher should see it).
- **Engine** (`js/engine/conversation.js` `rebutja`): «Ara no» on an activity keeps its resource in
  `model.avui.rebutjades` (at most `ARA_NO_MAX` = 20), and the saved session keeps it. Maryam decides nothing with it.
- **Rich code** (`js/io/codiric.js`): a session's `rebutjades` is a list of ids (checked); in short, only how many.
- **Analyser** (`js/analisi/informe.js` `rebutjadesDe`, `NO_PER_A_DILLUNS` = 3; `pagina.js`): the last 14 days'
  «Ara no» in each report («Per activitat», by activity, named by the resource's label), a class-table column, a CSV
  column, and «Per a dilluns» (after «encallat») from 3 in two weeks. New texts: to David's review.
- **Tests:** `tests/engine.js`, `tests/codiric.mjs` (2f), `tests/informe.mjs`.

## Version 67 (2026-12-15) — «On s'equivoca» names the slips

- **Analyser** (`js/analisi/informe.js` `onSEquivoca`, `PAS_DE_ERRADA`; `pagina.js`): the known slips of every step,
  not only the denominators', each under its step: «En treure parèntesis: suma el número de fora en lloc de multiplicar
  2 · …». The names are `NOMS_ERRADA`, approved by David in version 66; the line follows the approved «En treure
  denominadors:» one, so no new sentence. `onSEquivoca` returns `errades` (grouped by step) in place of `denominadors`.
- **Tests:** `tests/informe.mjs`.

## Version 66 (2026-12-15) — samples of failed answers (A3) and «Per comentar a classe» (D2)

David's decisions of 2026-12-15 (`docs/FASE2-GENER.md` §3). Goes with an operacions ZIP (the samples).
- **Returns** (`js/io/retorn.js`, ARCHITECTURE §7.2): a question may carry `mostres`, up to 2 `{ eq, etiqueta,
  escrit, bo }`, strictly checked. For the analyser only.
- **Rich code** (`js/io/codiric.js`, §8.2): `[…, pistes, flags, mostres]`; `limitaMostres` keeps only the last 14
  days before the student's latest session, at most 20, the newest.
- **Analyser** (`js/analisi/informe.js` `perComentar`, `NOMS_ERRADA`, `mostres` in each report; `pagina.js`): «Per
  comentar a classe», the 5 most repeated slips with an example and no names. New texts: to David's review.
- **Contract:** one more return (samples) and three more rejected (3 samples, an extra field, HTML in `eq`); copied
  to operacions and repas.
- **Tests:** `tests/retorn.js`, `tests/codiric.mjs` (2e), `tests/informe.mjs`.

## Version 65 (2026-12-15) — the pedagogy review, first batch: richer returns, «On s'equivoca», «Per a dilluns», «Força» by weeks

Review artifact «Maryam · Pedagogia i acompanyament», https://claude.ai/artifact/TApmEnvNWcyheGAJCR2W9f (David's
decisions and Claude's answers in its db). Goes with two sibling ZIPs (operacions: A1, A2, B1; repas: A5).
- **Returns** (`js/io/retorn.js`, ARCHITECTURE §7.2): a question may carry `pistes` (0–20), `opcions`, `resolucio`
  (booleans; repas); `nivell` may now come on every equation of a set (operacions marks each with its level in guia
  mode); the new tags `PAS_*`/`DEN_*` map to no code. All of it for the analyser only: `tests/engine.js` checks that a
  set with levels, hints and step tags leads Maryam to exactly the same place.
- **Rich code** (`js/io/codiric.js`, §8.2): a question array gets `[…, pistes, flags]` only when it has any.
- **Contract** (`scripts/contracte.mjs` → `tests/contracte-guia.json`): an equations set with levels and step tags, a
  repas block with hints/options/solution, two more rejected returns. Copied unchanged to operacions and repas.
- **Analyser** (`js/analisi/informe.js`, `pagina.js`): «Per a dilluns» above the class table (`perADilluns`, at most
  6 students, reason + action; `encallatNivell`: 10 equations of a level since the last 3 well done in a row); «On
  s'equivoca» in each report (`onSEquivoca`, 14 days); minutes a week; «Avís» says «encallat al nivell N». The class
  table is found by id when sorting (it is no longer the first table).
- **«Força» by weeks** (C1, `js/engine/exits.js` `setmanes`): weeks in a row with 3 days worked (or as many as the
  week's school days); holiday weeks neither break nor add; the week under way breaks nothing. «Objectiu»: this week's
  days. The analyser keeps the days in a row. New texts `exForcaAra`, `exForcaRecord`, `exObjectiu`: to David's
  sentence review.
- **Docs:** ARCHITECTURE §4.1 (analyser), §7.2, §8.2; `docs/FASE2-GENER.md` §3 (F1: what the pilot needs, and the
  review's decisions for phase 2 and the discarded points).
- **Tests:** `tests/retorn.js`, `tests/codiric.mjs`, `tests/engine.js`, `tests/informe.mjs` (group 7), `tests/exits.mjs`
  (weeks).

## Version 64 (2026-12-15) — «Percentatges», block B: the topic is offered; «Canviar de tema»

Plan: `docs/percentatges/GUIA-percentatges-plan.md` (block B); ARCHITECTURE §4.1 «Choosing and changing topic».
- **First day:** «Quin tema vols millorar?» (`triaTema`, now a `choose`) offers «Equacions» and «Percentatges» to 3r
  and 4t (each topic's `cursos`); a topic mastered, or the one just left by «Canviar de tema», is not offered; with
  one left it is taken by itself (`saltaSiUna` counts the options shown: `conversation.visibles`, `temaOfert`).
  Percentatges has its own level test turn `actZeroPct` (`op.pct.prova`, David's approved text, no «Ara no», no
  self-check questions); `actZero` has `perTema`, so chapter 0 left halfway and «Prefereixo tornar a començar» open the
  season's own test. New dialog field `startTema`.
- **«Canviar de tema»** (E1): a menu button (group «Dades»), only while another topic can be chosen
  (`conversation.altreTema`); a confirmation screen (view `canviTema`); `conversation.canviaTema` closes the season as
  `canvi-tema` (analyser: «tancada per canvi de tema»), or ends a finished topic's maintenance, and goes at once to
  the topic choice, in the session under way or in a new one the same day. «← Enrere» undoes it.
- **Maintenance visits** (B1): `manteniment.json` starts at `nouTema` (`cal: "altreTema"`): «Ja domines tot el que
  tinc {deTema}. Vols començar un tema nou?» → the first day's topic choice, or «Avui no: fem un repàs». `inicia`
  honours a `cal` on the first node. A new season clears `model.acabat`.
- **Mock (#prova):** the level test's simulated questions reach any level (Percentatges' step 6).
- **CSS:** `.peu .enllac[hidden]` hides a menu button.
- **Tests:** new `tests/canvi-tema.mjs` (8 groups); `tests/dialogs.js` checks `perTema`, `startTema`, `cal:
  altreTema` and that every topic has its option and its own level test; the first-day walks choose «Equacions»
  (`primer-dia.mjs`, `retorn.js`, `acabat.mjs`, `vistes.mjs`, browser `escenaris.py`, `paraules.py`); `acabat.mjs`
  answers the offer; `tests/ui.js` draws `canviTema`; `escenaris.py` walks Percentatges and «Canviar de tema»;
  `menu.py` counts only visible buttons.
- New student texts (menu button, confirmation, maintenance offer, two mock labels): approved by David as they are,
  review artifact «Maryam · Textos del canvi de tema», https://claude.ai/artifact/FDE6qsXhUXjmbaiKHNaxLQ.

## Version 63 (2026-12-15) — «Percentatges», block A: engine, content and tests (the topic is not offered yet)

Review artifact «Maryam · Pla de Percentatges a la guia» (18 points, all approved by David);
`docs/percentatges/GUIA-percentatges-plan.md`. `OPERACIONS-percentatges-v2.zip` is already live (level test
`percentatges.html?prova=nivell`, micro-activity `tipus=decimal`, one-digit percentages with Maryam). No change for a
student of Equacions.
- **Content:** topic `percentatges` in `content/temes.json` (cursos 3r–4t, steps 0–7, `prova`, `provaEscala`,
  `repeteixDarrer`, `centesimes`, `consolida`, `calc` on steps 3, 5, 6, `pregunta` on step 7, `paraules`,
  `prerequisits`); skills `pct.part`, `pct.invers`, `pct.encadenats`, `pct.centesimes` (and the checks of `pct.calcul`
  and `pct.augments` rewritten); 25 resources (operacions sets and their reviews, the level test, the micro-activity,
  «Mira com es resol» 1–5 of percentages, repas full 6, three calc worksheets); 10 error codes (`PCT_*`, `FDP_*`).
- **Engine** (ARCHITECTURE §4.1, «A topic's own rules»): `nivellDeProva(preguntes, provaEscala)`; `temporada.repetit`
  (`repeteixDarrer`); `temporada.centesimes` (the ÷100 detour, from `conversation.retorn`); pla step `calc` and node
  `calc` of `capitol.json` (`CALC_VEGADES` = 2).
- **Tests:** new `tests/percentatges.mjs` (the test's placement with «no el sé» after 0–3 problems, the repeated
  step, the ÷100 detour, calc once and twice, step 7's question, a seeded walk of whole seasons from every step);
  `tests/temporada.mjs` checks every topic's named activities; `tests/dialogs.js` knows the `calc` step.
- Built on version 62: `nivellDeProva` keeps `PER_NIVELL_PROVA` = 3 for the equations; `planifica` works with no season
  (maintenance) and `repetit` only with one; `tests/dialogs.js` knows `mRepas`, `mProblemes` and `calc`. David's
  decision: no self-check questions for a level test that does not come back (as P5).
- Not yet: the topic in «Quin tema vols millorar?», its chapter 0 turns and «Canvia de tema» (block B, after David
  reviews the texts); step 1's «Mira com es resol» (David's board).

## Version 62 (2026-12-15) — audit «Maryam i els cinc Aran», phase 1, second block

David's decisions of 2026-12-14 (`docs/FASE2-GENER.md` §2). Goes with `OPERACIONS-v62.zip` (the level test, 3 a
level) and the regenerated `tests/contracte-guia.json` copied into it. New student texts await David's review
(HANDOUT §0).
- **B1 «tema acabat»** Once every level of the topic is mastered (`temporada.totDominat`), the season closes with its
  own texts (`capitol` `final.dominat`, `acabada.dominat`), `model.acabat = { tema, day }` is set, `dema` is
  `DEMA_ACABAT`, and no new season opens by itself: `conversation.triaDialeg` gives the new dialog
  `content/dialogs/manteniment.json` while there is no season and `acabat` is set. A maintenance visit: the spaced
  review that is due (`PASSOS.mRepas`), then a repas problems worksheet once every `DIES_PROBLEMES` (7) days
  (`PASSOS.mProblemes`); nothing due → «Per avui ja està…». A review or worksheet that goes badly clears `acabat`
  (effect `acabat: false`), so the next visit starts a season again. `planifica` accepts these two steps with no
  season. The analyser's «Avís» column says «tema acabat».
- **E2 the level test: once, longer, only evidence counts.** (1) A new season does not repeat the test when the levels
  are already known: `primer-dia` `actZero` has `siJaSap: "seguim"`, taken by `ves` when `temporada.jaSap` (the zero
  comes from `nivellConegut`). (2) Levels only assumed by the test (≤ `nivellPartida`, never shown by a set) are
  checked with a short review when nothing else is due (`repasPendent` → `{ suposat: true, retard: -1 }`); a `gap`
  there brings the level down (`temporada.baixa`). `triaToca` ignores them. (3) «Ara ja resols…» (`novetats`) names
  only mastered levels. (4) 3 questions a level, 15 in all: `PER_NIVELL_PROVA` 3, `op.equacions.prova`
  `totaloperations=15`, 10 minutes; operacions `PER_NIVELL` 3, and its `config.js` allows 15 questions with
  `?prova=nivell` only (its maximum was 10, so the 15-question test of 2026-12-13 had been cut to 10).
- **E4 the teacher in the loop.** `localStorage` `guia:copiat` (last «Copia el codi») and `guia:recordat`;
  `vistes.recordaCodi`: a reminder on the end screen (`T.recordaCodi`) after 7 days without copying, then 5 days
  later, then every 3 days until copied. `temporada.encallat` (`SESSIONS_ENCALLAT` 4 sessions without a set
  ≥ 80 %): the end screen says `T.encallat`; the analyser's «Avís» column lists «encallat» and «codi de fa N dies».
- Tests: new `tests/acabat.mjs` (7 groups: B1, E2, E4); the level-test helpers of `temporada.mjs`, `vistes.mjs`,
  `primer-dia.mjs`, `engine.js`, `io.js`, `retorn.js`, `capitols.mjs` and `navegador/escenaris.py` at 3 a level;
  `capitols.mjs` `CAPITOLS_RAPID=1` skips the long walk. `node tests/run-all.js` green; browser `escenaris.py` 99/99,
  `capitols.py` 57/57, `paraules.py` 7/7, `menu.py` green. Prettier run on the whole repo.

## Version 61 (2026-12-14) — audit «Maryam i els cinc Aran», phase 1, first block

Strategy + pedagogy audit of version 60 with five simulated student personas (review artifact «Maryam i els cinc
Aran», slug `93fd8367-a925-4ed6-9592-1528ac4e14ad`; `docs/FASE2-GENER.md` has what is left). David's decisions of
2026-12-14. New student texts await his review (HANDOUT §0).
- **B2** `capitol.json` `malament` no longer promises a worked example that never comes (it is only reached at the
  problems, level 6, which have none): «Aquesta tanda t'ha costat. Llegeix amb calma què et demana cada problema i
  torna-ho a provar.»
- **B3** No praise for a result the student only reported («Com t'ha anat?», `font: "alumne"`): the praising turns
  (`be`, `beSeguent`, `repasBe`, `repasAraBe`, `desviaBe`, `baixaBe`, `comprovaBe`) have an `alumne` text («D'acord,
  ho tinc apuntat.»), used while `convo.informat` (set by `conversation.retorn`, cleared by the next choice). The
  waiting view offers «Com t'ha anat?» only `vistes.ESPERA_ANAT` (3 min) after the activity was opened
  (`pending.obert`, set by `js/app.js`; the page redraws itself then). The analyser counts such activities
  (detailed CSV «Només dit per l'alumne»; short sessions keep `informats`). «Com creus que t'ha anat?» is asked once
  a week (`tancament` has `cal: "valoracio"`, `sino: "fi"`; `conversation.valoracioToca`, `VALORACIO_DIES` 7), and
  «Necessito uns altres reptes» left it: a button of the end screen while a season is under way
  (`temporada.demanaRepte`: the same rule, `repte`; the session's `challenge` "up"; texts `repteDemana`, `repteFet`,
  `repteNo`).
- **B4** «Hola de nou!» with no season under way says «Avui comencem una temporada nova.» (`T.aprenent`; David's
  words), not the old «Encara estic aprenent…».
- **B5** «Prefereixo tornar a començar» no longer ends the visit: `reinici` goes on (`dialeg: "primer-dia"`) with
  the new season's level test; `fiReinici` is gone. `tests/dialogs.js` accepts a `dialeg` to a choose or activity node.
- **P5** The level test cannot be skipped: no «Com t'ha anat?» in its waiting view (`sensAraNo` → no options,
  `T.esperaProva`), no student-reported result in `actZero`, and the self-check ladder `z1`–`z5` is gone.
- Tests: `tests/capitols.mjs` (B3, B5, the weekly close; the challenge through `demanaRepte`), `tests/vistes.mjs`
  (the level test and the 3 minutes), `tests/informe.mjs`; browser suites updated (`envelleix`: an opening aged by
  hand). `node tests/run-all.js` all green; browser `escenaris.py` 99/99, `capitols.py` 57/57, `paraules.py`, `menu.py`.

## Version 60 (2026-12-14) — technical audit of version 57, third block: one list of the sites, storage, the nightly check

Review artifact «Mates-PRO · Auditoria tècnica v56»; all approved by David. No change for the student.
- **A3** `js/webs.js`: the sibling sites (app, origin, GitHub copy, whether they return) and Maryam's own addresses,
  the only list. `launch.js` (the GitHub copies), `pestanyes.js` (`ORIGENS`), `retorn.js` (`APPS`),
  `tests/resources.js` (each resource's host) and `scripts/contracte.mjs` (the `mirall` vectors) read it; the
  values are the same as before, and `tests/contracte-guia.json` is unchanged byte for byte (the siblings' copies
  stay valid). A module, not `content/webs.json`: its readers need it synchronously, and a JSON import needs newer
  browsers. `tests/contracte.js` also checks that each sibling's Maryam hears it (`ORIGENS`).
- **A4** `store.desa` keeps the sessions of closed seasons in short (`codiric.escurca`, the code's `resumSessio`);
  measured: two school years of whole sessions ~1.25 M characters, in short ~140 K. Test in `tests/io.js`.
- **A5 + A2's nightly check** `scripts/germans.mjs` (each sibling's copy of the contract, byte for byte, and its own
  test) and `scripts/recu.mjs` (`content/recu.json` against recu's map: 78 sabers, all equal today); the workflow
  `.github/workflows/germans.yml` is added by David (HANDOUT §0). `tests/germans.mjs` tests both on fake checkouts.
- Tests: `node tests/run-all.js` all green; ESLint 0 errors.

## Version 59 (2026-12-14) — technical audit of version 57, second block: cleanup

Review artifact «Mates-PRO · Auditoria tècnica v56»; all approved by David. No change of behaviour except N6.
- **A1** `js/app.js` split (from about 850 lines to about 720): `js/vistes.js` (what the screen shows for a model:
  `prepara`, `vista`, `vistaExits`, `ANAT`, `simula`; pure, every input in `e`) and `js/pestanyes.js` (which tab is
  Maryam: `reclama`, `altra`, `retornDeMissatge`, `ORIGENS`; pure). `js/app.js` keeps the side effects (saving, the
  token, drawing) and the tab's state in one block at its top. New `tests/vistes.mjs` (9 groups, node only); both
  modules have their `modulepreload`.
- **N1** No history in the comments of `js/`, `css/` and `index.html` (page versions, dates, review ids, artifact
  links): each says why, or «David's decision». Checked: the syntax trees of `js/` are unchanged. The two inline
  scripts of `index.html` changed only in comments: their new `sha256` are in the CSP of `_headers`.
- **N2** Dead code out: `#capitol` (its CSS, the four `capitol*` templates, `progres.pintaCapitol`), the day's icon
  (`.bandera-icona`, `ICONES_DIA`), `.enllacos`, `#paraules`, the commented-out «Els meus èxits» of the menu. The
  browser tests check there is no `#capitol`.
- **N3** Three docblocks of `conversation.js` back above their functions (`diu`, `inicia`, `tria`); an orphan one of
  `js/app.js` removed.
- **N5** 6 · 9 · 12 only in `temporada.DURADES`: `menu.pintaSessions` draws the buttons from it (`SESSIONS` gone).
- **N6** The first day no longer asks the calculator (`calc`) nor, in 4t, the itinerary (`itinerari`): `curs` → `docent`
  → `triaTema`; nodes `docent4`, `itinerari`, `calc` deleted (17 turns). The fields stay in the model (null). How to
  ask them again: ARCHITECTURE §4 «Not asked any more» (David: it may be useful some day). Prototype rebuilt.
- **N7** Finished audits and tracks to `docs/arxiu/` (`AUDIT-v37.md`, `AUDIT-v38.md`, `AUDIT-MERGED-v39.md`,
  `TODO-v39.md`, `PEDAGOGY-TRACK.md`, with a README); `HANDOUT.md` §0 trimmed (the former §0 is §7, word for word).
  The originals at the root are deleted by hand in GitHub's web UI.
- Tests: `node tests/run-all.js` all green; ESLint 0 errors.

## Version 58 (2026-12-14) — technical audit of version 57, first block: bugs and the contract with the siblings

Review artifact «Mates-PRO · Auditoria tècnica v56» (https://claude.ai/artifact/CdGRfhY1RWwaHvAmwDZy2b); all approved
by David.
- **B1** The 25 `modulepreload` links of `index.html` are relative (`js/…`, was `/js/…`): on the GitHub copy
  (`step-quiz.github.io/guia/`) every one was a 404 and the page loaded its modules one level after another.
  `tests/ui.js` now expects relative paths.
- **B2** `store.carrega` returns the model it checked (over a blank one): a field no older version saved comes with
  its blank value instead of `undefined`. Test in `tests/io.js`.
- **B3** An option with `dialeg` reaches the other dialog's turn through `ves`, like any turn (a plan, a condition, an
  end or a one-answer turn there now work); the dialogs come in `ctx.dialegs` (`js/app.js`), and a dialog missing
  there is an error. Test in `tests/engine.js`; the tests' `ctx` carry the dialogs.
- **B4** A result by message makes the tab Maryam (`reclama`) only once it counts.
- **B5** `temporada.fluixes` of a level with no skills is 0 (was `Infinity`: «stalled» at once). Test in
  `tests/temporada.mjs`.
- **N4** The 4 ESLint errors of the tests (`prefer-const`): 0 errors now.
- **A2** The contract with operacions and repas as test vectors (ARCHITECTURE §7.5): `scripts/contracte.mjs` writes
  `tests/contracte-guia.json` from guia's own code; `tests/contracte.js` checks it is up to date and holds. The clock
  keeps at most `PAUSES_MAX` = 1000 pauses (the reader's limit, now imported by `retorn.js`); `PER_NIVELL_PROVA` = 2
  is exported by `temporada.js`. With `OPERACIONS-contracte.zip` (their copy and `tests/contracte-guia.test.js`; no code
  change) and `REPAS-contracte.zip` (the same, and its clock aligned: it compared unrounded seconds, so 59.5 s was no
  pause, and its snapshot could hold 1001 pauses).
- Tests: `node tests/run-all.js` all green; ESLint 0 errors.

## Version 57 (2026-12-14) — the end of a session; the day goes on while minutes are left

- **The end screen** (David): «La sessió d'avui s'ha acabat, moltes gràcies!» and «Portes fetes n de m sessions»
  («Portes fets n de m episodis» with «Sèries»; n = the season's sessions done, today's included if it counted). Gone:
  tomorrow's plan in the end text (still kept for «Hola de nou!»), the chapter / director's cut / «no compta»
  sentences (`fetNou*`, `fetTall*`, `fetNo*`), the first day's series sentence (`serie*`), and the «…, amb un pas més
  difícil» of R3 at the end (the harder step still comes next day). Three buttons alike, no «›»: «Vull copiar el codi
  per canviar de PC» (the code's card without title or note: `screen.codi(true)`), «Vull veure els objectius
  aconseguits», «Vull fer la següent sessió, avui».
- **The first day counts** (David: «Portes fetes 1 de 6 sessions»): since version 55 it always goes on into chapter
  1's plan, so its session is chapter 1 when it counts (`registra`, `tancaSessio` and `capitolDe` no longer skip the
  zero day); a season of 6 ends a day earlier.
- **Bug** (David: 15 minutes, a set announced as 8 done in 2, and the session ended): a further set depended on a
  number of sets per minutes chosen (15 → 1); now on the minutes really used (`quedenTandes`: minutes left; an
  activity that does not fit is still not started, §5.2). What goes with the topic (D2) keeps the last set that fits
  (`reserva`: fewer than 2 × 8 minutes left).
- Tests: `tests/temporada.mjs`, `tests/engine.js`, `tests/capitols.mjs`, `tests/ui.js`; browser `escenaris.py` 99/99,
  `capitols.py` 57/57, `paraules.py` 7/7, `menu.py` 27/27.

## Version 56 (2026-12-14) — the equation sets with 2 attempts

- Every `equacions.html` set Maryam opens carries `maxintents=2` (David: «el nombre d'intents ha de ser 2»; «bé» is
  already the 1st or 2nd attempt); `tests/resources.js` checks it.
- operacions (`OPERACIONS-v57.zip`): those sets show neither «Codi», nor «Mira com es resol una equació com aquesta»,
  nor «Sessió 1 de 1», and «Intents» is not red. (`OPERACIONS-v56.zip`, the same day, was the calmer worked example:
  no detail buttons, «Torna a la Maryam» 0.5 s after the last animation, the first-time introduction; no guia change.)

## Version 55 (2026-12-14) — straight from the test to work; every Maryam set ends with «Torna a la Maryam»

- **No «Continuem ara?»** (David: the student must not be offered «Ho deixem per avui»): after the level test the
  conversation goes straight on to chapter 1, «Quanta estona vols dedicar avui a fer Matemàtiques?» (`seguim` keeps
  one answer, `saltaSiUna`, so `retorn` hands over at once; `tests/dialogs.js` counts a hand-over as an end). The
  first day's end screen still says what the series is.
- operacions (`OPERACIONS-v55.zip`): **every activity opened by Maryam** ends its last question with «Ja està,
  gràcies!» and «Torna a la Maryam» in a neutral banner (no points, no «Intents esgotats», no «Veure resultats», no
  final screen; `js/game-core.js` `acabaPregunta`). And `resolucio.html` keeps `guia=` in the address it rewrites
  (before, the address showed only `activitat`, `nivell` and `exercici`: the mode was on, but a reload lost it).
- Tests: `tests/primer-dia.mjs`, `tests/retorn.js`, `tests/dialogs.js`; browser `escenaris.py` 99/99, `paraules.py`
  (through chapter 1 to the end). operacions: `prova-guia.js` (13), `prova-resolucio-guia.js` (10).

## Version 54 (2026-12-14) — the level test, only the equations

David: «hem de continuar simplificant la UI».

- The level test's card has no label («Situació actual» gone; `op.equacions.prova` and `actZero` without `label`;
  `screen.etiqueta` draws none; the plan's `label` is null, not the resource's id). Its card says only «D'acord».
- operacions (`OPERACIONS-v54.zip`): `equacions.html?prova=nivell` opened by Maryam (`guia=<token>`) shows only
  «Equació N», the equation and «Intents» (never red): no «Codi», no «Mira com es resol», no points, no «Sessió 1 de
  1», no «Prova de nivell»; the last equation ends with «Ja està, gràcies!» and «Torna a la Maryam» at once, in a
  neutral banner (no «Intents esgotats», no «Veure resultats», no final screen). And `resolucio.html` loads
  `js/guia.js` only in guia mode (its static import of version 53 broke `tests/check-repo.js` §5 and §7).
- Tests: `tests/dialogs.js`, `tests/resources.js`, `tests/temporada.mjs`, `tests/primer-dia.mjs`; browser
  `escenaris.py` 99/99, `capitols.py` 57/57. operacions: `tests/navegador/prova-nivell.js` (16).

## Version 53 (2026-12-14) — fewer turns before the work, one button a card, the worked example comes back

David, the same day (still «Maryam gets to work ASAP»). ARCHITECTURE §4.1 «The first day since page version 52»
(version 53 paragraph), §7.4, §12.

- **First day**: «Quin tema vols millorar?» is not asked while it has one answer (node flag `saltaSiUna`: the one
  answer is taken; with «Percentatges» the turn comes back by itself); the season's turn («Ho farem com en una
  sèrie…») is gone: the end screen of the season's first day says it (`serieSerie`/`serieSimple`, js/app.js), and
  `startSeason` is the level test.
- **«Hola de nou!»** without «No sóc jo: vull començar de zero» (David helps that student himself; «Començar de nou»
  is in the menu).
- **The cards**: one button, «D'acord» (was «Som-hi»); no «Ara no» on any card (the engine keeps `rebutja`).
- **The menu's length row** says «Nombre d'episodis de la temporada «Equacions»» (Sèries on) or «Nombre de sessions
  per millorar «Equacions»» (off); with no topic yet «Nombre d'episodis per temporada» / «Nombre de sessions»
  (`menu.pintaSessions`, the topic's `titol`). The «Sèries» switch also says the end screen and «Hola de nou!» again.
- **«Mira com es resol» comes back** (`tornada: true`, `act: "resolucio"` on `op.resolucio.*`): its link carries
  `guia=<token>`; operacions' `resolucio.html` then shows one example without the level or the other buttons and,
  at its last step, «Torna a la Maryam» (`OPERACIONS-v53.zip`). Coming back is «Ja ho he vist» with the real minutes
  (`conversation.retorn`); the waiting view says «prem «Torna a la Maryam»» and keeps «Ja ho he vist» / «No ho he
  pogut veure» for a closed tab. Minutes by level (David): 1 at levels 1–2, 2 at 3–5.
- Tests: `tests/primer-dia.mjs` (the topic taken, `tornada`), `tests/resources.js` («1 minut», `tornada`),
  `tests/ui.js`, `tests/capitols.mjs`; browser `escenaris.py` 99/99, `capitols.py` 56/56, `paraules.py` 7/7,
  `menu.py` 27/27. operacions: `tests/navegador/prova-resolucio-guia.js` (9).

## Version 52 (2026-12-14) — Maryam gets to work at once (review «Mates-PRO · Versió 52»)

David's principle: «that Maryam gets to work ASAP with the student, so that she doesn't lose his/her attention and
motivation». Review https://claude.ai/artifact/5mbiANSVA1atwPfg2hGuon (P1–P3, S1, D1–D3). ARCHITECTURE §4.1 «The first
day since page version 52», D2, D3; §12.

- **The first day is chapter 0 only** (`content/dialogs/primer-dia.json`): profile, topic, season, the level test,
  then «Gràcies! Ja sé per on començar. Continuem ara?» (D1): «Sí, continuem» → chapter 1's plan in the same session
  (option `dialeg`; `avui.desDe`), «Ho deixem per avui» → the end. Gone: the length question, the time before the
  test, «Què esteu fent ara a classe…» and the diagnosis after the test (z6 and the rest).
- **The level test** (P1–P3): «Situació actual», David's words, no number of equations, no «Ara no» (`sensAraNo`);
  2 a level up to 10, `maxintents=2` (`content/resources.json`; operacions ZIP `OPERACIONS-v52.zip`).
- **Sessions in the menu** (S1): «Sessions de la temporada» 6/9/12 under «Dades», 6 by default. «Els meus èxits» out of
  the menu.
- **The algebraic language beside the equations** (D2): the priority question at chapter 2 and every 4 chapters;
  `acompanyaAbans`/`acompanyaDespres`; the day's last set kept for it; mastered and reviewed like a level.
- **Word problems with the student's yes** (D3): level 6's `pregunta`; «Encara no» → asked again after 3 chapters.
- **Screen**: «Enrere» is an icon before the question; no summary line («Equacions · Comencem»); the licence without
  its pill, smaller.
- Engine: `temporada.js` (`prioritatToca`, `prioritzat`, `preguntaToca`, `preguntat`, `enPausa`, `reserva`,
  `acompanyant`), `conversation.js` (effects `prioritat`, `pregunta`; `{acompanyaNom}`, `{preguntaNivell}`; `delPla`),
  `codiric.js` (`temporada.prioritat`, `preguntats`; `avui.desDe`).
- Tests: `tests/primer-dia.mjs` (new, 540 paths); `tests/capitols.mjs` (D2, D3; 231 cases); `tests/dialogs.js`
  (`dialeg`, `cal`, `sensAraNo`); `tests/resources.js` (a level test's label says no number); `tests/engine.js` walks
  the version-51 first day (`tests/fixtures/primer-dia-v51.json`); `retorn.js`, `io.js` the new one. Browser:
  `escenaris.py` 93/93 (rewritten first day, D3 in the test box), `capitols.py` 56/56, `paraules.py` 7/7, `menu.py`
  24/24 (sessions).

## Version 51 (2026-12-14) — the chapters' texts without the topic (nothing new for the student)

- `content/temes.json`: each topic's `paraules` (8 words and phrases); `content/dialogs/capitol.json`: 16 texts say
  `{tema}`, `{elTema}`, `{aElTema}`, `{deTema}`, `{unesQuantes}`, `{unesComPrimerDia}`, `{alguna}`, `{provaTotes}`
  instead of «equacions»; «Prefereixo tornar a començar» → `{ comenca: "@tema" }`. With Equacions all 318 texts read
  exactly as in version 50.
- Engine: `conversation.paraulesTema`, `PARAULES_TEMA`; `torn(D, R, model, temes)`; tomorrow's plan stored filled.
  `js/app.js`: the turns and the mock buttons with the topic's words.
- Tests: `tests/dialogs.js` (no topic named in the chapters, known placeholders, every topic gives every word);
  `tests/capitols.mjs` (no placeholder left unfilled on any of the 304,528 paths; a made-up second topic gets its own
  words, its restart keeps its topic; 229 cases).

## Version 50 (2026-12-14) — the GitHub Pages copies, and the menu (David, 2026-12-13)

- **GitHub Pages copies** (ARCHITECTURE §1): when step-quiz.net is not served by Cloudflare, `https://step-quiz.github.io/guia/`
  opens `…github.io/operacions/`, `/repas/`, `/llibre/` instead of step-quiz.net (`js/io/launch.js` `mirall`) and
  accepts results from `https://step-quiz.github.io` (`js/app.js` `ORIGENS`). Two sibling ZIPs go with it:
  `OPERACIONS-github.zip` and `REPAS-github.zip` (each returns to the Maryam of its own domain). Tests: `tests/ui.js`.
- **The menu** (ARCHITECTURE §12): ☰ left of «Mates PRO» instead of the day's icon (commented out); no «Menú» button;
  «La meva feina» → «Dades»; «Carregar un codi» in the menu beside «Començar de nou», and no «Ja he parlat amb la
  Maryam en un altre ordinador» in the conversation; «Paraules» → the switch «Sèries»; a click outside folds the
  menu; on phones it opens from the top. Browser tests: `menu.py` (rewritten, 20 checks), `escenaris.py` 91/91,
  `capitols.py` 59/59, `paraules.py` 8/8.

## Version 49 (2026-12-13) — voice, the close, challenges, the day's choice, the analyser (review «Mates-PRO · Versió 49»)

David answered all 15 points «Sí» except V1, where he wrote the greeting himself. ARCHITECTURE §4.1 («Voice, the close,
challenges and the day's choice»), §5.1, the analyser paragraph, and axiom 2.
- **Voice (C7: V1–V5)**: the greeting «Hola! Sóc un programa informàtic i m'han posat com a nom Maryam. T'ajudaré a
  millorar…» (David's text); 13 sentences from «nosaltres» to «jo» (Crec, Ja ho veig, «la pàgina t'explicarà», «mira
  com es resol», «veuràs com es resol», «practicant és com s'aprèn»); the first day asks «I a classe de Matemàtiques,
  tens un professor o una professora?» after the course (`profile.docent`); students who began before are asked once
  (`startDocent`); `{docent}`; the load-failure notice says «el teu professor o la teva professora».
- **The close (I1: F1, F2)**: «Ho he trobat massa difícil» with ≥ 80 % of ≥ 5 questions → «Avui n'has fet bé {bones} de
  {total}: et surt millor del que et sembla.»; the analyser marks «Falsa seguretat» and «Es valora per sota» (report
  and summary CSV).
- **Challenges (I2: R1–R3)**: «Necessito uns altres reptes» with ≥ 80 % on the level of the day → mastered from that day
  (`skill.repte`), the next level next session, the review at +2 days as its second day; the end text promises «un pas
  més difícil» only then.
- **The day's choice (C8: T1, T2)**: «Avui tries tu: comencem amb un repàs o amb un pas nou?» («Un repàs», «Un pas nou»,
  «M'és igual») when a new level starts and a mastered level can be reviewed, every 3 chapters (6 after «M'és igual»).
  New text for the review chosen: «Doncs comencem amb un repàs ràpid d'una cosa que ja domines.» (not in the review:
  to confirm with David); its «Això s'ha refredat una mica. Avui hi tornarem.» is the track's approved text.
- **Analyser (I3, I4: A1, A2)**: levels of the season with their origin and days without evidence; the class's errors of
  the last 14 days with the students' names. **AI rules (I8: D1)** in ARCHITECTURE axiom 2.
- Dialog features: `cal`/`sino` (a turn only when a condition holds), `siBe`, `araNo`, `startDocent`; evidence for a
  review chosen at the start as for the end review.
- Tests: `tests/capitols.mjs` (304,528 paths, 228 cases; new scenarios for V3, F2, R1–R3, T1, T2: each rule reverted
  makes them fail), `tests/informe.mjs` (calibration, origins, class errors), `tests/engine.js` (928,848 first-day
  paths), `tests/dialogs.js`; browser `escenaris.py` 91/91, `capitols.py` 59/59, `paraules.py` 9/9, `menu.py` OK, and
  the new turns on the real page.

## Version 48 (2026-12-13) — the rest of the pedagogy track, with David's changes (`PEDAGOGY-TRACK.md` steps 2–5)

Ported by hand from `GUIA_pedagogy.ZIP` (built on version 39) with David's decisions in the review artifact «Mates-PRO ·
Agents A i B» (B1–B5, C3, C4, I5) and two questions of 2026-12-13 (the review «sempre que toqui», its four texts).
- **Down to the prerequisites** (step 2; ARCHITECTURE §4.1): a level that stalls (3 sets below 80 % in a row) gets one
  set of its prerequisite (`comprova`; `prerequisit`, `prerequisits` in `content/temes.json`); below 80 % a detour of up
  to 3 days of practice (`desvia`, `desvia2`; `temporada.fluixes`, `desviacio`, `comprovat`). Texts of B4:
  `desvia` «Uns quants dies practicarem {prerequisit}, i després tornarem a les equacions.», `desviaBe` «Aquesta tanda
  t'ha sortit bé.», `comprovaMal` «Això també costa una mica. Uns quants dies practicarem {prerequisit}, i després
  tornarem a les equacions.»; the rest as approved in the track.
- **The level test of 3 a level** (step 3): `op.equacions.prova` opens step-quiz.net's test with `totaloperations=15`
  (label and `actZero` «fins a 15 equacions · uns 10 minuts»; mock sims «Les 15 equacions bé», B5). **Now David can
  upload `OPERACIONS_pedagogy.ZIP`** (never before this version).
- **Going down a level, with B3** (step 3): pas `baixa`; a start that was too high is corrected in
  `temporada.corregit`, apart from `nivellInicial` (the test's figure): `temporada.nivellPartida` is what the chapters
  work from; the analyser shows «prova 3, corregit 2», the summary CSV has «Nivell corregit», and the gain is measured
  from the test.
- **The spaced review at the end of the chapter** (step 4 with B1, B2, C3, C4, I5; ARCHITECTURE §5.2): pas `repas`
  after the day's plan, whenever one is due (the minutes do not stop it); «Ara no» there only skips it; only a first
  attempt counts; 3 of 3 advances (+2, +7, +21, +60 days, then every 60 days: never closed), 2 of 3 «hold» (same
  interval again), ≤ 1 `gap` (the level of the day from the next session). New evidence kind `hold`
  (`js/engine/mastery.js` doc). New texts approved by David: `repas` «Acabem amb un repàs ràpid d'una cosa que ja domines,
  perquè no se t'oblidi.», `repasBe` «Encara te'n recordes. Molt bé!», `repasMig` «Gairebé tot bé. D'aquí a uns dies ho
  repassarem una altra vegada.», `repasMal` «Això s'ha refredat una mica. La propera sessió hi tornarem.». Five
  resources `op.equacions.*.repas`.
- **Sets answered at random** (step 5): no evidence, not one of the day's sets; node `rapida` offers to redo it calmly
  (`defaults.rapida`); analyser's detailed CSV «Tandes a l'atzar»; the short code keeps the count.
- Rich code: `corregit`, `comprovats`, `baixats`, `desviacio`, `atzar` validated (`codiric`); `tests/codiric.mjs` §4 no
  longer fails about once in 60 runs on deflate's padding bits (the track's fix).
- Tests: `tests/capitols.mjs` walks every path also with a stalled level, a detour under way and a review due, and a
  set at random (139,696 paths, 224 cases), plus scenarios for steps 2–5 with David's changes (each of B1, B2, B3, C3,
  C4 and I5 reverted makes them fail); `tests/dialogs.js` (new steps and effects; the review may stand where the close
  is), `tests/resources.js` (labels, reviews, prerequisites' words), `tests/informe.mjs`, `tests/codiric.mjs`. Browser:
  `escenaris.py` 90/90, `capitols.py` 59/59, `paraules.py` 9/9, `menu.py` OK; a one-off check of the new turns on the
  real page (`repas`, `comprova`, `desvia`, `baixa`, `rapida`, `repasMig`).
- Simulated (30 students a type, a school term; version 47 → 48): levels Maryam takes as mastered at the end that are
  weak for the student (latent < 0.7): T2 6 % → 0–2 %, T3 0 % → 0 %; T1 masters almost nothing either way (0.4–0.7
  levels, nearly all weak, → 0.03–0.27). Reviews a student in the term: T2 4–6, T3 3.5–4 (≈ 60 % 3 of 3, ≈ 30 % 2 of 3,
  ≈ 5–10 % ≤ 1). T1 is checked on the integers in 29–30 of 30 cases and goes on a detour in 20–24. Final levels are a
  little lower (T2 30 min 4.4 → 4.1, T3 30 min 5.7 → 5.5): the stricter test and reviews that no longer pass with 2 of
  3. All student parameters are invented: structure and comparisons only.

## Version 47 (2026-12-13) — four corrections from the pedagogy track (`PEDAGOGY-TRACK.md`, steps 1 and 3)

Found by simulating students over a school term against the real engine (another session's work on version 39,
delivered as `GUIA_pedagogy.ZIP`, which could not be uploaded over version 46: 23 of its 28 files had changed since).
David's review artifact «Mates-PRO · Agents A i B» (points U1, U3): port the corrections first, the rest of that track
in a later version. Measured with the same simulator on version 46: 24 of 30 good students (30 minutes a day) who
started at level 1–4 spent the whole term (56–73 sessions) on the same two levels, with no chapter counted; on
version 47 the same 24 finish their season in 6–13 sessions.
- **The level of the day** (`temporada.nivellConegut(model, escala, desDe)`, `nivellActual`; also the final level in
  `conversation` and the analyser's «ara»): the levels up to the start count as known. Before, a student who started
  at level ≥ 1 never got past the level just above the start.
- **The final test is no set of the levels** (`planifica` step `final` → `pla(escala.prova, n, [])`): its score no
  longer becomes ok/gap on all five levels, which wiped the mastery of the levels mastered by sets just before the
  final level was set.
- **The review worksheet** (`consolida`) below 80 % says `learn`, not `gap` (`conversation.efectesDe`): with D2
  (version 46) each level it took away needed two new days.
- **A chapter = today's plan done, or 15 active minutes** (`temporada.planFet`, `aLAtzar`, `registra(…, pla)`,
  `tancaSessio(…, R)`; `model.avui.plantat` set by «Ara no», by leaving at `obert`/`pocs`, by too few questions
  twice). A set answered at random (median < 10 s a question and ≤ 2 of 5 well done) does not make the plan done.
  New text `T.fetNoSerie` / `T.fetNoSimple` («…cal acabar el que t'he proposat, o fer 15 minuts de feina…»), approved
  by David on 2026-12-13 in the pedagogy track.
- Tests: `tests/capitols.mjs` four new cases (each fails on version 46); all suites green; browser `escenaris.py`
  90/90, `capitols.py` 59/59, `paraules.py` 9/9, `menu.py` OK.
- Not in this version (next, with the changes David decided): the level test of 3 a level (`OPERACIONS_pedagogy.ZIP`:
  upload it only after the guia version that opens the test with `totaloperations=15`; this one still asks for 10,
  which would stop the new test at level 3), going down a level, the prerequisites' detour, spaced review, the «a l'atzar»
  dialog turn.

## Version 46 (2026-12-13) — the rest of the merged audit (`AUDIT-MERGED-v39.md` C1–C5, P3, D1, D2)

Behaviour-neutral (proved: 300 simulated students give identical models and reports before and after; comments-only
changes give identical code under terser; all suites green after each step):
- **C2**: one day module, `js/engine/dies.js` (`numero`, `dia`, `desplaca`, `entre`, `diaSetmana`, `cursEscolarDe`;
  checked against Date for every day 1900–2100, `tests/dies.mjs`), and `diaDe(ms)` in `js/io/rellotge.js`; one count
  of a session's active minutes, `temps.minutsSessio` (there were three). **One clock:** the school year of «Esports»
  now comes from this computer's clock, as the day of every session (it came from the server's `Date` header).
- **C1**: `js/app.js` 894 → ~740 lines: `js/ui/menu.js`, `progres.js`, `imant.js` (`grups`, now tested),
  `coreografia.js`; the page starts from `js/main.js` → `arrenca()` (nothing runs while modules load). Long
  functions cut: `informe()` 160 → 60 lines (`regularitat`, `preguntesIErrors`, `temporadesDe`), `retorn`
  (`ajuntaPreguntes`, `efectesDe`, `senseCoincidencia`), `ves` (`acabaSessio`), `planifica` (a table, `PASSOS`).
- **C3**: `package.json` (no dependencies: `npm test`, `npm run lint`, `npm run format` through npx, so Cloudflare
  never installs anything), `eslint.config.mjs` (0 errors, 29 warnings), Prettier (`js/` formatted; tests, CSS and
  HTML left as they are); unused `catch` bindings dropped.
- **C4**: project history out of code comments (audit ids, page versions, dates); the why and David's decisions stay.
- **P3**: `node scripts/bump.mjs` makes a new version in one command; `tests/versions.json` holds the fingerprint of
  every served `.js`/`.css`, and `tests/versions.js` fails if one changed while `VERSIO` did not.
Behaviour changes:
- **D1**: a conversation left halfway on an earlier day (no activity open, its clock stopped ≥ 4 hours ago) is
  closed on its own day and today starts as usual; with nothing done in it, it is dropped. Crossing midnight while
  working still ends with its own end screen. `conversation.tancaDiaAnterior`; `vistaDe` no longer changes the model
  in place.
- **D2** (David's decision; changes ARCHITECTURE §5.1): mastery counts only the «ok» days after the last gap.
- **C5**: docs up to date (README, TODO, ARCHITECTURE: modules, mastery, D1, **known limitation D4**; HANDOUT §0, §3).

## Version 45 (2026-12-13) — the return from the activities (`AUDIT-MERGED-v39.md` B5 + D3)

- **B5**: a result was counted only if the student had pressed «Som-hi»: a link opened with a long press («obre en
  una pestanya nova»), from the context menu, or after «← Enrere», brought back a result that was ignored in
  silence. Design (a) of the audit: the token of each link is saved when the link is drawn (`model.ofertes`, the
  last 5; `ofereix` in js/app.js), and `retorn.accepta` takes a result with one of them for the activity the
  conversation is on, noting the opening first. All the existing checks stay (origins, size, strict `llegeix`,
  once: `ofertes` is emptied when a result counts). A result that does not count now says so (`T.retornIgnorat`).
- **D3**: `content/resources.json` declares each returning resource's `act` (the sibling's page / repas block;
  `tests/resources.js` checks it against the address), and a result of another page is refused. Limit: the level
  (`nivell=`) is not sent by operacions, so editing it is still not caught (ARCHITECTURE §7).
- Tests: `tests/retorn.js` (which results count), `escenaris.py` 90 (opened without «Som-hi»; «Som-hi» then
  «← Enrere»; the same result twice). `prototip/maqueta.html` rebuilt (resources.json changed).
- New student text, for David's review: `T.retornIgnorat`.

## Version 44 (2026-12-13) — robustness and cleanup (`AUDIT-MERGED-v39.md` B6–B10, D5, P7)

- **B6** (js/io/store.js): saved work that cannot be read is no longer lost at the next save. Broken JSON, or a
  model whose frame is wrong (`store.usable`: `skills: null` used to send every load to the error view), is copied
  once to `guia:v1:bak` and the page starts afresh with a notice (`T.memoriaTrencada`); a newer schema is not
  written over at all (`T.memoriaNova`). The check is lenient on purpose: the audit's idea of reusing the rich
  code's strict `modelValid` would have taken work saved by older versions (questions with only `{bona, codis}`)
  for broken: `capitols.py` showed it.
- **B7** (js/io/codiric.js): a decoded code keeps only the fields a model has: a hand-made `__proto__` no longer
  becomes the model's prototype, and unknown keys no longer travel on into every later code.
- **B8**: without `CompressionStream`/`DecompressionStream` a notice says the code cannot be made (`T.senseCodi`).
- **B9**: `rep` (a sibling's result) is guarded like `pas` (a failure is a notice, not a page that stops at
  start-up); `ACCIONS.anat` reads everything inside its step; a finished session's clock no longer grows
  (`anotaTemps`); `pausa: 0` is no longer read as 3 (`?? 3`, three places); `posaVars`/`omple` use `Object.hasOwn`;
  `json()` keeps its 10 s timer over the body too; `FESTES` (unused) removed; `nivellDeProva` loop written out.
  Not done: the emoji of `ui/estetiques.js` (visible: to ask David); `cursEscolarDe("2099-12-01")` = «2099-00» is
  right («2099-2100»).
- **B10**: the short code of version 1 is gone (`js/io/codec.js`; David: nobody has one). A pasted non-`TM2.` text
  → `T.codi_illegible`; `T.codi_curt`, `codi_lletres`, `codi_equivocat` removed; `content/skills.json` is no longer
  loaded by the student page; the append-only rule for skills, errors and plans no longer holds. `tests/io.js`: the
  400 simulated students now travel by rich code (1 165 round trips), and every engine state passes `modelValid`.
  **The file must be deleted by hand in GitHub** (the upload workflow never deletes): `tests/ui.js` now checks the
  modules *imported* by the page, so a stale `codec.js` does no harm meanwhile.
- **D5** (js/ui/screen.js): resources that return nothing (book, calculator…) open with `rel="noopener"`.
- **P7**: `LICENSE` (content CC BY-NC-SA 4.0, code MIT, as the footer says) and `.gitignore`.
- New student texts, for David's review: `T.memoriaTrencada`, `T.memoriaNova`, `T.senseCodi`.

## Version 43 (2026-12-13) — the calendar holds several courses (`AUDIT-MERGED-v39.md` B3, parts 1–2)

- `content/calendari.json` is now `{ cursos: [...] }`, one entry per school year (only 2026-2027 yet: David will
  give the 2027-2028 dates). `exits.cursos` reads both forms (a browser may have the old one cached).
- `exits.lectiu`: after the last known course, Monday to Friday (from the day of the year that course began); the
  summer between two known courses and the one after the last do not count. Before, every day after 2027-06-21
  was «not a school day»: three days in a row in September 2027 gave `{ ara: 0, record: 0 }` and no «Força»; now 3/3.
- The walks over days (`ratxes`, the analyser's regularity) had a cap of 800 days (~2.2 years): now `DIES_MAX`
  (12 years). Tests: `tests/exits.mjs` (several courses, summers, the old form, four years of history).

## Version 42 (2026-12-13) — a pasted code no longer replaces another computer's work silently (`AUDIT-MERGED-v39.md` B4)

- **B4**: whether a code may replace this browser's work was decided by `nSessions` alone: with the same count on two
  computers (or a larger count of a different history) the code replaced the local work without asking. Now
  `model.queFerAmbCodi(local, codi)` compares the sessions themselves (start times `inici`, as B2): `usa` (nothing
  done here is lost: no question), `antic` (the code is older: `T.codiAntic`, as before) or `diferent` (both have
  work the other lacks: new `T.codiDiferent`). Today's session counts only once an activity is done in it. Models
  without start times: last day, then number of sessions. Tests: 14 cases in `tests/codiric.mjs`; browser:
  `capitols.py` 12–13 (56 checks).
- New student text, for David's review: `T.codiDiferent` «Aquest codi no té tota la feina que has fet en aquest
  ordinador: aquí n'hi ha fins al {local}. Si el fas servir, perdràs la que el codi no té.»

## Version 41 (2026-12-13) — the analyser finds and tells students apart (`AUDIT-MERGED-v39.md` B1, B2)

- **B1**: a one-word name on its own line after a code («Anna⏎TM2.…⏎Biel⏎TM2.…», no blank lines) was glued to the
  end of that code: the code became unreadable and the names shifted. Now `trobaCodis` only collects the lines after a
  code as *candidates* and `resolCodis` lets zlib's check decide (a code reads with exactly its own pieces): the
  longest readable join wins, and a piece left over right before the next code is that code's name. Also: «Anna: <codi>
  gràcies», «<codi>.», a signature after the code and mail quotes («> ») now read. Tests: `tests/informe.mjs` §1b.
- **B2**: codes were grouped by their label, so two «Marc» (or two e-mails beginning «Aquí tens el meu codi:») made
  one report. Now `agrupaAlumnes` groups by history: `model.inicis` / `model.mateixAlumne` (js/engine/model.js; B4 will
  use them too): two codes are the same student if their sessions share a start time. Same label, two students: two
  reports («Marc (2)» when the labels coincide) and a notice in `#estat`; codes with no start times fall back to the
  label, with a notice. `darrerCodi` is gone (replaced by `agrupaAlumnes`). ARCHITECTURE.md §4.1 «The analyser».
- New teacher-facing texts (the two notices in `#estat`): for David's review.

## Version 40 (2026-12-13) — first fixes of the merged audit (`AUDIT-MERGED-v39.md`)

- **P1**: `tests/navegador/capitols.py` failed 50/51 on «codi més antic, «Sí»: el fa servir». Not an app bug: the test
  clicked 0.5 s after the turn was drawn, while `clic` still ignores the options (`ENTRA_OPCIONS` = 0.9 s); the «No»
  check before it passed vacuously. Now 51/51, and «No» must also make the question go away.
- **P1 (accessibility, David: yes)**: during those 0.9 s every control of the turn (`[data-acc]` but forms) is
  `inert` (`pinta` in js/app.js): a keyboard or screen-reader user can no longer «press» an option with no effect.
  Not with reduced motion (no wait there). Nothing visible changes. Playwright's clicks now wait for it by themselves.
- **B3, part 3**: `node tests/run-all.js` prints a loud warning from 60 days before the last `fi` of
  `content/calendari.json` (a warning, never a failure: David, 2026-12-13, because of the upload gate). Parts 1–2
  (several courses, Monday–Friday fallback) come later. Yearly checklist in `HANDOUT.md` §0.
- **P2 + P6a** (in `.github/workflows/unzip-upload.yml`, edited by David in GitHub's web UI): the tests run on every
  uploaded ZIP; if they fail, nothing is kept and the run ends red, as for a broken ZIP; `actions/checkout` pinned by
  commit SHA (v7.0.1).
- Docs: this file gains version 39; `HANDOUT.md` §0 (state, the merged audit and its decisions, upload gate, summer
  checklist); `TODO-v39.md` items 1–2 done; `AUDIT-MERGED-v39.md` added, with every decision recorded.

## Version 39 (2026-12-12) — fixes from the second code audit (`AUDIT-v38.md`)

- Fixes AUDIT-v38 points B1 (session resumed on a later day), B2 (last chapter), B3 (partial returns), B5 (level 6
  without `resolucio`), B6 (watchdog vs. slow load), B7 (season attribution in the analyser), B8 (`superada` inputs),
  B10 (analyser robustness), B11 (re-entrancy) and B12 (`answer: "no"`). Not done: B4 (calendar) and B9 (unreadable
  saved model), now B3 and B6 of `AUDIT-MERGED-v39.md`.
- An older continuation code no longer replaces newer local progress without asking (`T.codiAntic`, `T.usaCodi`).
- New student texts to review: `malament`, `reveure` (content/dialogs/capitol.json), `T.codiAntic`, `T.usaCodi`.
- Written up on 2026-12-13 from `TODO-v39.md`: no CHANGELOG entry had been made with the version.

## Version 38 (2026-12-12) — fixes from the code audit (`AUDIT-v37.md`)

- **B1** (severe): in a 15-minute chapter, «Sí, en faig més» after a repàs worksheet with too few questions said «Ja
  domines tots els passos!» and looped for ever. `@activitat` now reopens the activity the plan had chosen
  (`convo.plaActivitat`); a short visit is marked `parcial` in `avui.done` and is not a set (`tandesAvui`); finishing
  it skips the time guard; `pla` nodes may have `buitTandes` (`practica` → `tancament`). New `tests/capitols.mjs`
  (P2): every path of `capitol.json` for 15/30/45 minutes, every starting level, ordinary and last chapter.
- **S1** (severe): the analyser printed numbers from a code unescaped; a hand-made code ran script in the teacher's
  browser. Every value is escaped (`num`, `dataCurta`, `esc`); `descodificaRic` refuses models with fields of the
  wrong type (`modelValid`); the CSV prefixes `'` to formula-like cells. **R4**: inflating stops past 8 MB.
- **S2**: `_headers` sends a Content-Security-Policy (own scripts + hashes of the four inline scripts of
  `index.html`), `nosniff` and a referrer policy; «Torna a carregar» lost its `onclick`. `tests/ui.js` checks the
  hashes and that no HTML has `on…=`.
- **R1**: a saved conversation the engine cannot continue no longer blocks the page: `convo`/`pending` are forgotten
  and «Hola de nou!» is shown. **R2**: a step the engine refuses redraws the turn with a notice (no blank screen).
- **B2**: «Hola de nou!» no longer says «podem tornar a fer la conversa del primer dia» when the next session is a
  chapter. **B3**: «Victòria» says «{n} exercicis ben resolts, sense ajuda» (it said «a la primera», false since
  version 21); the analyser says «Ben fetes». **B4**: sessions carry their season number (`sessio.temporada`); the
  short code summarises by it.
- **C4**: no import map (it never matched since version 36); `modulepreload` stays. **D1**: ARCHITECTURE §1, §2,
  §3.5, §4, §8.2, §10, §12, `js/versio.js` and `js/engine/exits.js` brought up to date. `tests/navegador/menu.py`
  expected five menu buttons (six since version 26).

## Before version 38 (from HANDOUT §5, unedited)

**Rich code (version 2, `js/io/codiric.js`, ARCHITECTURE §8.2): done in page version 12**, with «Vull fer una mica més» and `content/calendari.json`. **Version 36** (David, 2026-12-12): **bug on David's phone** («The requested module './exits.js' does not provide an export named 'numero'», phase html): his browser ignored the import map, asked for `/js/engine/exits.js` with no `?v=` and used a copy cached for good (`_headers`: /js immutable) from before version 25. Reproduced with Playwright (map stripped + a stale plain copy): fails at v35, works now. Fix: **every import between modules carries `?v=VERSIO` itself** (tests/ui.js checks it; the map stays as a second guard; CLAUDE.md has the bump command). Progress bar: a stopwatch icon instead of «N de M min» (still the aria-valuetext), and the activities as yellow highlights on the bar itself, where each one finished (`minut` of each done item, in active minutes; as a video's timeline). **Version 35** (David, 2026-12-12): the session's progress bar, top right (`#progres`, `pintaProgres` in js/app.js, css «.progres»): today's active minutes (`temporada.minutsSessio`) over the minutes chosen, a mark at 15 minutes when the session can be a chapter, a dot per activity finished; redrawn at every step and every 20 s; hidden until the minutes are chosen. The short code (C3, ARCHITECTURE §8.2): the sessions of a closed season travel in short (`resumSessio`: `resum: true`, counts, no `done`); the analyser, «Èxits» and `minutsSessio` read them. New texts `progres*` (to review). Browser: `capitols.py` (45). **Version 34** (David, 2026-12-12): the series, step 6: the analyser (ARCHITECTURE §4.1 «The analyser»): `informe` gives `temporades` (closed and under way: levels at the start and now, top, gain %, chapters, director's cuts, minutes, questions) and `detall` (one line per session; sessions keep `capitol` since this version); the class table adds Temporada · Nivell · Guany; each report a «Temporades» table and «Copia el darrer codi»; several codes with the same name: only the most recent work counts (`darrerCodi`); «Descarrega el detall per sessió (CSV)» (`detallCsv`); the summary CSV gains the season's columns. The short code (C3) waits for David's decision. **Version 33** (David, 2026-12-12): the series, step 5: the end of the season (ARCHITECTURE §4.1 «The end of the season»): `pla` step `final` (the level test in the last chapter, or once all is mastered), effect `{ final: "prova" }`, `novetats` and the turn `acabada` («Ara ja resols …»; `senseNovetats`), the season closes as `acabada` when that session ends, `startNoSeason` (primer-dia → `curs`); levels' `nom` and the topic's `prova` in temes.json. New student texts to review: artifact «Mates-PRO · Textos del final de temporada». Browser: `capitols.py` (39). Next: step 6, the analyser. **Version 32** (David, 2026-12-12): the series, step 4 complete: the chapter's plan (ARCHITECTURE §4.1 «The chapter's plan», §3.5 the `pla` node): `content/dialogs/capitol.json` (22 turns, the dialog of every chapter; `triaDialeg`; `aturada` moved there), `temporada.nivellActual` / `planifica`, levels with `practica` / `resolucio` and the topic's `consolida` in `content/temes.json`, 8 new resources (with a `label`: «Mira com es resol» ×4, equations of one step, of two steps, levels 3 and 4), `catalogue` keeps old codes' plans (the first dialog first). Operacions ZIP «OPERACIONS-formes» (`?formes=un-pas|dos-passos`, guia mode only). New student texts: the turns of `capitol.json` and the resources' labels, to review. Browser: `capitols.py` (33). **Version 31** (David, 2026-12-12): the «PRO» sticker of the header takes the student's colour (`var(--v)`, white text; it was pink). **Version 30** (David, 2026-12-12): the series, step 4 of 6 (ARCHITECTURE §4.1 «Chapters since page version 30»): a finished session becomes a chapter, a director's cut or nothing (`tancaSessio`, `model.avui.capitol`, `minutsActius` in the session); the end screen says so and, for a new chapter, plays the avatar's animation once (`js/ui/festa.js`; designs approved by David in the review artifacts «Mates-PRO · Animacions de capítol», slug `b8eeb321-c6d5-4a13-b82b-d835f2bd1617`, and «Mates-PRO · Esports: 5 propostes», slug `993d4460-917a-4e08-9552-be9e60fc54b1`: Esports = E1, the swinging medal); `#capitol` «Temporada 1 · Equacions · Capítol 4 de 9» above Maryam's words; stopped season (node `aturada`, effect `repren`) and new school year (node `cursNou`, `curs-nou`); `{temporada}` in dialog texts. New student texts (templates `capitol*`, `fet*`; nodes `aturada`, `cursNou`): approved by David as they are (review artifact «Mates-PRO · Textos del pas 4», slug `2215043c-5ad0-4034-bbac-d62cff30267a`). Pending in step 4: the planner by level. Browser check: `/home/claude/proves/ui/capitols.py` (26). **Version 29** (David, 2026-12-12): the header in design «B · Adhesiu» (Design canvas «Mates-PRO · Estètica del rètol», https://claude.ai/artifact/MWmYKAegkb7NPLgVr9dSJg): thick black edge, hard shadow, the day's line icon (SVG, `ICONES_DIA` in js/app.js; no more emojis) on a yellow circle, «Mates» 800 + «PRO» pink sticker turned −6°; the rest of the page unchanged. The avatar is no longer in the header (`#avatar-cap` and `pintaAvatar` gone): it will be the chapter's little animation (proposals: review artifact «Mates-PRO · Animacions de capítol»). The menu starts at 92 px on wide screens. No webfont: system-ui 800 (Bricolage Grotesque of the mock-up could be vendored, OFL). **Version 28** (David, 2026-12-12): the product is called **«Mates-PRO»** now (was «TOP-Mates»: page titles, header, templates `titol`/`marca`, the analyser's CSV name; artifact titles of before keep the old name); the top bar is fixed to the window and 3 px (was 6 px in the flow: it scrolled away halfway and looked «irregular»), in Maryam's page and the analyser. Hover on the answers: a 20% grey ground (#CCC; dark mode: the card lightened 20%) with the text in its own colour (was #666 with white text); the thick border stays. **Version 27**: the series, step 3 of 6: chapter 0 is measured: activity `actZero` → step-quiz.net's level test (`op.equacions.prova`; operacions ZIP «OPERACIONS-prova-nivell»: `js/equacions/prova-nivell.js`), each question returns `nivell` (retorn.js accepts it, the rich code keeps it as 8th array element), `nivellDeProva` gives the level; result conditions `{ nivell: { min } }` and `{ font: "alumne" }`, effect `{ temporada: { zero: "prova" } }`; all 5 levels → z6 (the word problem, self-check); a student-reported return → the self-check ladder. Browser: escenaris.py builds the level test's return (`fes_prova`). **Version 26**: the series, step 2 of 6: profile (4t: Matemàtiques A/B; calculator), the topic («Equacions»), the start of season 1 and chapter 0 (provisional self-check ladder z1–z6), the recommended length and the choice of 6/9/12, all in primer-dia; `startSeason`/`startChapter` for returning students (node `continua`); «Paraules» in the menu's «Aparença» (model.vocab, `simple` texts); the «Esports» avatar says «CURS · · · {curs}». Browser checks: `/home/claude/proves/ui/escenaris.py` (81) and `paraules.py` (9). **Version 25**: the series, step 1 of 6 (ARCHITECTURE §4.1; David's review artifact «TOP-Mates · Sèrie, temporades i capítols», slug `162c78cd-9089-4e48-af2e-89c17b29c4c9`, db `respostes/*`, `general/comentari`, `replica/*`): model schema 2 (`profile.itinerari`, `vocab`, `temporada`, `historial`; store migrates 1 → 2; a schema-1 rich code decodes as 2), pure `js/engine/temporada.js` (seasons, chapter 0, 6/9/12, chapters of ≥ 15 active minutes, one a day + director's cut, stopped seasons, school year, normalized gain, close to the history), `content/temes.json` (Equacions ladder 0–6), `tests/temporada.mjs`. Nothing visible yet. **Version 24**: the watchdog (index.html) reloads the page once by itself when the first screen has not been drawn after 6 s (`sessionStorage` «guia:reintent», forgotten when a real turn is drawn; never on the error view, or the dying page would forget it and reload every 6 s), and only then shows «Torna a carregar», with a detail: the phase reached (`<html data-fase>`: html → codi → dades → memoria) and the modules that never answered (`performance` entries vs the modulepreload links). `json()` gives up after 10 s. Cause of David's report (stuck at «Un moment…» mid-conversation after Chrome's «Lloc web per a ordinador» on his phone) not reproduced here (Android mobile → desktop, same storage, three points of the conversation): the detail will say where it stops. **Version 23**: maths in Maryam's texts on a piece of squared paper (David, 2026-12-11, after the notebook of `step-quiz/errades`): the mark `\m…\m` (js/voice/narrator.js, the mock's `fmt`, tests/dialogs.js) → `span.quad` (css/guia.css: white paper, 12 px pale-blue grid, blue ink, Patrick Hand from vendor/fonts, OFL; dark paper in dark mode), inline in the sentence (variant A, chosen over a big block on its own line). Used in the four maths expressions of primer-dia. **Version 22**: recu's whole map in the graph (108 new skills, 128 in all; `content/recu.json` snapshot; ARCHITECTURE §3.1); the v1 code reads only the first 20 (`SKILLS_V1`). Titles pending David's review. **Version 21** (review artifact «Pauses i ben feta», slug `1ec13294-84b1-4ddf-9577-d75d23792eb1`, db `decisio/*` and `replica/*`): the pause scale (`pausa` in content/resources.json) set by David — 3 min for conversa, enters, llenguatge algebraic and distributiva; 4 for equacions n1/n2 and both repas sheets; **«well done» = first or second attempt, no help** (`INTENTS_BONA = 2`); `bona` is recomputed on reading, so the whole history follows. **Version 20**: no blinks — Maryam's icon and name are kept from turn to turn (`pinta` keeps the `.qui` node); the chosen answer gets `.triada` (accent tint, ✓), the others go down and out, then the whole turn leaves together (`#torn.marxa`); no hover under a still mouse on a new turn (`.quiet-hover`); hover fades in 0.18 s; «Som-hi» only darker. Final view: «Mira els teus èxits» first. Loading: `modulepreload` for every module, the calendar fetched with the rest, and `_headers` keeps /js/* and /css/* for good (they always go with ?v=; analitzador.html has its own import map): first screen 1.7 s → 1.1 s on simulated 4G. **When bumping VERSIO, replace ?v= in index.html AND analitzador.html.** **Version 19**: texts reviewed by David (artifact «TOP-Mates · revisió de textos», slug `a587ca70-9902-4c26-86a3-f98149e9dc21`); `errors.json` gains `alumne` (plain name for «Superació»); `{curs}` from the server's Date header (`cursEscolar` in js/app.js); **import map in index.html: every module with `?v=N`** (David's phone was stuck at «Un moment…»: a cached old module lacked an export); tests/ui.js checks the map; the watchdog (`#vigia`, 6 s) offers «Torna a carregar» and shows the error. **Version 18**: «Estil» → «Avatar»; the avatar's icon, soft, right of TOP-Mates (`#avatar-cap`); «Codi copiat» on the button itself, green; type scale «B» in `css/guia.css` (`--f-conversa` 19 / `--f-secundari` 16 / `--f-menu` 14 / `--f-peu` 12; phones 17/15): **every new text uses one of these four**; a single option fades in 0.3 s. **Version 17**: turn timings 0.4 / 0.5 / 0.4 / 0.6 / 0.3 s (single option still 0.6 s); the left column has 10 px of room on every side (rings and shadows never cut); an open menu outlines the whole column (`.peu.obert`) and ☰ looks pressed; «Versió N» back in the bottom bar, at the right. **Layout of version 16 (David, 2026-12-11)**: from 760 px wide, «TOP-Mates» fixed at the window's top-left and the ☰ menu just below it (left column, 250 px), Maryam's column to its right; phones keep header above and menu below. Maryam's name 18 px, her words 19 px (17 on phones). Answers as wide as their text, with the «imant» (js/app.js `grups`: answers within 78% of the widest of their group take its width; redone on resize). Hover on answers: #666 ground, white text. CC badge #666. **Footer menu (page version 15)**: ☰ «Menú» folds/unfolds everything; groups «La meva feina» (Els meus èxits, El meu codi, Començar de nou) and «Aparença» (Color, ✦ Estil: one choice panel at a time; no «Amaga» buttons); Escape folds; a «feina» item folds the menu. `BETA` in `js/versio.js`: **set it to false for the final version** (David: no «Versió N» then). Browser check: `/home/claude/proves/ui/menu.py`. **Teacher's analyser done**: `analitzador.html` (guia.step-quiz.net/analitzador.html; `js/analisi/informe.js` pure + `js/analisi/pagina.js`, `css/analitzador.css`, `tests/informe.mjs`). Everything stays in the teacher's browser. «Superació» and the analyser's «superat» share `superada()` (js/engine/exits.js: ≥ 2 times, then ≥ max(5, 2 × usual gap) clean questions). «Èxits» done in page version 13 (`js/engine/exits.js`, `js/ui/estetiques.js`, `css/exits.css`, `tests/exits.mjs`; footer «Els meus èxits» + ✦ next to «Color»). Next: the analyser. Earlier plan was: the analyser, then «Èxits» (design: artifact https://claude.ai/artifact/1qj5ENNe4b3t5co4np7Aa7, slug `06cda11b-c8f1-4b57-bc51-6e039ed94a84`, db `revisio/*` and `replica/*`: all six aesthetics kept; five kinds Força, Victòria, Superació, Esforç, Objectiu; sports icons only for sports).
