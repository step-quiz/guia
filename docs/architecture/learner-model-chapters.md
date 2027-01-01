# Architecture annex — Learner model: chapters, the plan and the end of the season

Sections: §4.1 (second part). Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

Continues §4.1 «The series: seasons and chapters», which starts in [`learner-model-series.md`](learner-model-series.md).

**Chapters.** When a session ends (`conversation.ves` reaches an end
node) with a season under way, its active minutes are worked out (`minutsSessio`: Maryam's page with
`pausaConversa`, every activity with its `pausa`; ctx carries `R` and `pausaConversa`) and kept in the session record
(`minutsActius`), and `tancaSessio` decides what it was, left in `model.avui.capitol` = `{ estat, n, de }`:
`"nou"` (a new chapter: ≥ 15 active minutes and ≥ 1 activity, counting every session of that day together, so 10 + 10
minutes make a chapter; or this session's plan done, `planFet`), `"tall"` (the day already has its chapter: the director's cut, its minutes add to it) or
`"no"` (not a chapter yet); nothing on the day of chapter 0 (that day is chapter 0, never one of the 6/9/12, A7) nor
once all the chapters are done (the end of the season, below). The end screen says it first
(templates `fetNou…`, `fetTall…`, `fetNo…`, in either vocabulary) and, for a new chapter only, plays the avatar's
little animation once (`js/ui/festa.js`: notes, popcorn, sparkles and a comet, a swinging medal, «SUGOI!», coins;
under 3 s, no sound, `pointer-events: none`, just below Maryam's words; never with reduced motion; not again after a
reload: `sessionStorage` «guia:festa»). No summary line is drawn above Maryam's words (David: «elimina totes les
línies de resum»; `capitolDe` is still used by the end texts). `conversation.inicia`: a season begun in an earlier school year is
closed (`curs-nou`) and the talk starts at `D.startNewYear` (node `cursNou`, then the profile); a season under way
with ≥ 14 days without a chapter starts at `D.startStopped` (node `aturada`): «Continuem» (`{ temporada: { repren:
true } }`: the 14 days count from that day, `temporada.represa`) or «Prefereixo tornar a començar» (`triaTema`: the
season is closed `no-acabada` and the next one starts, with its number: `{temporada}` in the node `temporada`, and with
its level test, which the rule `jaSap` no longer skips after that answer; version 154). The last day worked counts, whether the
session became a chapter or not (`aturada`).
**The chapter's plan** (David's decisions P1–P11 of the review «Mates-PRO · Pla del capítol»; P9 no). A season under way of this school year talks with
`content/dialogs/capitol.json` (`conversation.triaDialeg`; the first day, chapter 0 and a new school year keep
`primer-dia`): «Continuem…» → the minutes (15 or 30; the 45 went, David, 2026-12-23) → the plan. The level of the day
is `nivellActual` = the first one above the starting level and every mastered level (P1; mastered = 80 % on two days, §5.1): `nivellConegut(model, escala,
nivellInicial)`, which takes the levels up to the start as known (they are never practised). **A gap** (`base.forat`,
version 154): a level at or below the start whose latest evidence of this season is `gap` is the level of the day by
itself, once; its next good set closes it and the student goes back to the step they were on. Before, one weak review
took away every level from there up. `nivellSabut` = the levels mastered on top of the ones the topic's latest level
test took as known: `totDominat` (the topic is finished only with no gap left), the start of a new season and the
analyser read it. **The level of the day
is fixed for the session** by its first set or worked example of the ladder (`avui.nivellDia`, set by
`conversation.ves`): a set that masters it moves neither «el pas següent» nor «una altra tanda del teu pas» one level
further (review «Coherència», S1, version 95; before, the next step skipped a level in 20–38 % of the simulated cases).
The first time a level is the level of the day it starts with «Mira com es resol» (step-quiz.net `resolucio.html`, P3)
unless that worked example was already seen this season (or the last day ended with every set of the level badly done:
`deixem` promises «ho tornarem a mirar pas a pas», and `passos.promesa` opens the next day with the board; a step
already worked on says so, `tornat`, not «un pas nou»; version 154), **even if «el pas següent» tried the level before** (R1,
version 95: the rule was «no evidence yet», and 79 % of the new steps of simulated Percentatges seasons were practised
without ever seeing theirs); then a set of the level; well done (80 %) → a set of the next level (marked `tast: true` in the plan and in
`avui.done`: a weak one is evidence `learn`, never `gap`, and counts neither for a detour nor for «stuck»; version 154); badly → «Mira com es
resol» again and a second set; badly again → the next session (P4). A further set depends on the minutes left
(`temporada.quedenTandes`). **No «el pas següent» after two weak sessions** (A3, version 98): while the student's
last `SESSIONS_FLUIXES` = 2 sessions of the season had no set well done (`temporada.encallat` with that count;
`SESSIONS_ENCALLAT` = 4 stays the teacher's alarm), `seguent` gives nothing: the day of the first «Molt bé!» ends on
it, not on a set of a step not worked yet. **Only the final test left** (`tanca.ultimaProxima`, version 154): when, with today's session, the next one is the
season's last, Maryam promises nothing else: the nodes' `ultima` wording, no `dema`, and the end screen announces the
test («La propera sessió farem la prova final.»). Not when the season is about to grow (`allarga`). **A quiet day** (S2, `temporada.diaTranquil`): when the student's latest «Com t'ha anat?»
was «Ho he trobat massa difícil», at most `DIES_TRANQUIL` = 14 days ago, the session keeps to the level of the day and
the review at the end: no `seguent`, `consolida`, `calc` nor `escalfa`. A level's `resolucio` is one worked example or
a list of them (`temporada.pissarres`; Potències' step 1, the three properties): the first one not seen yet, one a
day; after a set that went badly (`reveure`) the first not seen, else the first (version 96, R2). No two levels share
one (`tests/coherencia.mjs`). Equacions' levels → activities (P6): 1
`equacions.html?nivell=1&formes=un-pas`, 2 `&formes=dos-passos` (guia mode only), 3 `nivell=2`, 4 `nivell=3`, 5
`nivell=4`, 6 repàs full 5 problemes; step-quiz.net's own mix of earlier levels is kept (P7, «barreja»). From level 5, in sessions of 30 minutes
or more, once a season (`consolida.desDe` is 6 now: from level 6, when the forms it mixes have been worked; David, 2026-12-23):
the repàs full 5 worksheet (P8); below 80 % it is evidence `learn` on its skills, never
`gap` (it mixes levels the student mostly mastered, and one weak sheet took the known level from 5
to 1). Every level mastered → «Ja domines tots els passos…» (P11;
then the final test, «The end of the season» below). The aturada turn lives in `capitol.json`; «Prefereixo tornar a començar» closes the season
and the next session starts the new one at chapter 0 (`primer-dia`, `startSeason`). No error-specific advice in the
chapters (P9: no).

**The rest of the pedagogy track** (`docs/arxiu/PEDAGOGY-TRACK.md` steps 2–5, with David's decisions of the review
«Mates-PRO · Agents A i B»). The order of the steps at the start of a chapter is `final` → `desvia` → `baixa` → `comprova` → `embranzida` (v98) → `veure`, and every
end of the day's plan (`practica`'s `buitTandes`, `practica2`, `deixem`, `desvia2`, and `defaults.noTime`) goes to the
spaced review `repas`, then the exit `exit` (version 98), before the close `tancament`.

*Down to the prerequisites* (step 2). The sets of the equations at step-quiz.net only tag `EQ_TRANSPOSICIO_SIGNE` and
`EQ_SIGNE_COEFICIENT` (`content/errors.json`), never an integer error, so no error code can say that the trouble is
below the level: the signal is **the level stalling**, `temporada.fluixes` ≥ `TANDES_FLUIXES` = 3 (its last sets all
below 80 %: `gap` at the end of its skills' evidence; a level with no skills has 0). A level may name a `prerequisit` in `content/temes.json` (levels
1 `op.enters.n2` (products and divisions), 2 and 3 `op.enters.n1` (sums and differences; David, version 150), 4 `op.expressions.distributiva`, 6 `op.llenguatge-algebraic`; level 5 none yet: fractions and the
l.c.m. have no verified activity), and the topic its words for the student (`prerequisits`, `{prerequisit}`).
`comprova` offers one set of it, once a level a season (`temporada.comprovats`), unless its last set went well already:
≥ 80 % → `comprovaBe` and the level as before; below → `comprovaMal` («Això també costa una mica. Uns quants dies
practicarem {prerequisit}, i després tornarem a les equacions.», B4), `{ temporada: { comprova: "desvia" } }` starts a
detour (`temporada.desviacio` = `{ nivell, recurs, skills, nom, des }`) and `desvia2` gives a second set if today's
minutes allow. While `temporada.desviacio(model)` is under way, each chapter starts at `desvia` («Uns quants dies
practicarem {prerequisit}, i després tornarem a les equacions.»; a set ≥ 80 % → `desviaBe` «Aquesta tanda t'ha sortit
bé.», B4: no praise beyond the evidence); it ends when the prerequisite is mastered or after `DIES_DESVIACIO` = 3 days
of practice after the day it started (days, not chapters), and the stalled level comes back.

*Fair placement* (step 3, with B3). With 2 equations a level all well done, 6,000 simulated students were placed right
53 %, below 17 %, above 30 %; the errors do not cost the same, since a student placed too low climbs back by sets
while Maryam never went below the start by herself. 3 a level all well done, stopping at the first one not well done,
gives 60 % / 23 % / 18 %: operacions' test now (`totaloperations=15`). *Going down:* pas `baixa`: when the level of the
day stalls and the level just below is ≤ the start (`temporada.nivellPartida`) and was never shown by a set, Maryam
first gives a set of that level, once a level a season (`temporada.baixats`): ≥ 80 % → `baixaBe`, the placement holds
and the prerequisite check follows; below → `baixaMal`, `{ temporada: { baixa: true } }` (`temporada.baixat`) and its
«Mira com es resol». **B3:** the corrected start is kept apart, `temporada.corregit`; `nivellInicial` stays the test's
figure. `nivellPartida(t)` = `corregit` if set, else `partida` (a flexible first activity,
[`learner-model-series.md`](learner-model-series.md)), else `nivellInicial`: it is what `nivellActual`, the final level's
floor, `novetats` and the spaced review use. The teacher sees both («prova 3, corregit 2» in the analyser; the summary
CSV's «Nivell corregit») and **the gain is measured from the corrected start** (David, 2026-12-17; it was from the
test until v75, which gave −300 % to a student placed too high: test 6, corrected 0, final 3 of 7; `base.nivellGuany`:
after a flexible first activity, from the lower of `nivellInicial` and `corregit`). The history keeps `corregit` too. It may go down again,
one level each time (a weak *review* no longer lowers the start: it opens a gap, above; only «baixa» and «embranzida» do).

*One step back for momentum* (A4, version 98, pas `embranzida`, after `comprova`: `comprova.buit` → `embranzida` →
`triaDia`). A level with `TANDES_EMBRANZIDA` = 4 weak sets in a row (two days of «Ho deixem per avui»; after a detour
from it, only the sets since the detour began: `fluixes(model, nivell, desDe)`) starts the chapter with a short set
of the level below: its `repas` (3 questions), else its practice; once a level a season (the done entry carries
`embranzida: n`), never during a detour nor when «baixa» went to that level this season. Node `embranzida` («Fem un
pas enrere per poder avançar més.»): ≥ 2 of 3 → `embranzidaBe` («Això ja et surt bé. Tornem al pas actual.»), else `embranzidaMal` («Aquest pas ha quedat oblidat: avui el practicarem.»).
Its evidence is a review's (`conversation.PASSOS_CONFIRMA`: 3 of 3 ok, 2 of 3 hold, less gap), so a weak one takes
the level below's mastery away and it is the level of the day at once (with its «Mira com es resol» if not seen this
season); a level ≤ the start done badly corrects the start as «baixa» does.

*The spaced review at the end of the chapter* (step 4 with B1, B2, C3, C4, I5; §5.2 has the rule). Pas `repas`
(`planifica`: `repasPendent`, at most one a session) stands after the day's plan, so the session ends with something
the student already knows (I5: «Acabem amb un repàs ràpid d'una cosa que ja domines, perquè no se t'oblidi.»), and
**whenever one is due**: neither the day's sets nor the minutes chosen stop it (David: «sempre que toqui»;
`conversation.noHiCap` skips it, and `defaults.noTime` goes to `repas`). Not after «Ara no», «Ho deixem aquí» or the
final test (those go straight to `tancament`). «Ara no» at the review only skips it: no `plantat`, the chapter still
counts, and the review stays due (B1). Outcomes:
`repasBe` (3 of 3: «Encara te'n recordes. Molt bé!»), `repasSegon` (the three well done, not all at the first attempt: «3 de 3 bé.
Com que no tot t'ha sortit a la primera, d'aquí a uns dies ho repassarem una altra vegada.»), `repasMig` (2 of 3: «Gairebé tot bé.
D'aquí a uns dies ho repassarem una altra vegada.»), `repasMal` (≤ 1: «Això caldrà reforçar-ho una mica. Un altre dia hi tornarem.»):
the level is no longer mastered and is the level of the day from the next session.

*Ending on a success* (A3 + E2, version 98). After the review (`repas`'s `buit`, and `repasMal`), pas `exit`
(`PASSOS.exit`): when the day's last set with questions (not at random, not the level test) is below 80 % and no exit
was done today, 3 questions of a step the student masters: the `repas` of the highest mastered level below the day's
(one not done today if there is one), marked `exit` in `avui.done`. Node `exit` («Abans d'acabar, les últimes activitats.»; ≥ 2 of 3 → `exitBe` «Això ja ho tens. Fins a la propera!», else `exitMal` «Avui t'ha costat, però hi has dedicat temps, i això compta. A la propera sessió hi tornarem amb calma.») → `tancament`. Like the review, the time chosen does
not stop it (`PASSOS_DE_MES`). The exit set has no skills: it measures nothing, so a weak one takes nothing away.
Nothing below the day's level is mastered (level 1, or a test that passed nothing): no exit. Measured with
`tools/aran` (40 seeds each, v97 → v98; invented numbers, structural only): Aran-4's sessions ending on a weak set
71 % → 44 %, sessions with no set well done 52 % → 24 %, longest run of them 5.9 → 2.7 (worst 16 → 5); Aran-3 13 % →
6 %.

*Feedback against the student's own last time* (A2, version 100). `temporada.millora` compares the newest set with
questions of the session with the one before it of the same activity (earlier that day, else in an earlier session):
when it did better, `conversation.retorn` leaves `convo.millora = { node, abans, ara, total }` on the turn the set led
to, and that turn's `{millora}` becomes its own `millora` sentence («Has millorat! Fixa't: la vegada anterior en vas fer {abans}
de {total} bé, i ara {ara}.»; `reveure`, `malament`, `deixem`), on that turn only. «Hola de nou!» says the last
session's improvement too (`vistes`, template `millorat`). Sets at random, only reported, unfinished, the level test
and the exit set do not count; two sets of different lengths are not compared.

*Sets answered at random* (step 5). In a chapter's set (pla node, not the final test) `conversation.ajuntaPreguntes`
checks `aLAtzar`: such a set is marked `atzar` in `avui.done`, records no evidence, is not one of the day's sets
(`tandesAvui`) nor the plan, and goes to `defaults.rapida` (node `rapida`: «Aquesta tanda ha anat molt de pressa, i
així no sé com et surt. La tornes a fer amb calma?» → «Sí, amb calma» `@activitat` / «Ara no»); a second one at the
same node is «Ara no» (`comAraNo`). So random sets no longer feed a stall, a detour, going down or a review. The
teacher's detailed CSV has «Tandes a l'atzar» (the short code keeps the count, `atzar`).

**Voice, the close, challenges and the day's choice** (David's decisions; ideas C7, C8, I1, I2 of the review «Agents
A i B»).
- *Voice* (C7): Maryam always speaks as «jo» (no «creiem», «ja ho veiem», «t'explicarem»: what a sibling page
  explains, she says the page explains); she says once, in the first greeting, that she is a program («Hola! Sóc un
  programa informàtic i m'han posat com a nom Maryam.», David's words). The first day asks who teaches the student
  first («Una pregunta, per començar: tens un professor o una professora de Matemàtiques?», `docent` →
  `profile.docent`);
  a season's student who began before is asked once at the next chapter (`D.startDocent` = `docentAra`, then «hola»).
  `{docent}` in a text, and `conversation.docent(model)`: «el teu professor», «la teva professora», or both while
  unknown (the load-failure notice says both: it shows when no script ran).
- *The close against the day* (I1): `fetAvui(model, escala)` = today's questions (not a set at random, not the level
  test). «Ho he trobat massa difícil» with ≥ 80 % of at least 5 → `dades` («Avui n'has fet bé {bones} de {total}: et
  surt millor del que et sembla.», option `siBe`) before the end. The teacher sees «Es valora per sota» (§4.1 analyser,
  `informe.calibratge`); «Falsa seguretat» went (version 154): its two answers no longer exist in the dialogs.
- *Challenges* (I2 with R1–R3): «Necessito uns altres reptes» when every skill of the level of the day had a set ≥ 80 %
  today (its last evidence) → `temporada.repte`: `skill.repte` = the day and the level counts as mastered from that
  one day (`mastery.estat`); the next session goes on to the next level (one level each time, never straight to the
  problems); its spaced review at +2 days is the second day (3 or 2 of 3 confirm it, ≤ 1 opens it again). Only then
  does the end text add `challengeUp` («, amb un pas més difícil»; before, it was added whatever the score).
- *The day's choice* (C8 with T1, T2): node `triaDia` (rule `tria`, exit `sino` → `veure`, after `comprova`), «Avui tries
  tu: comencem amb un repàs o amb un pas nou?» only when it is real (`temporada.triaToca`: the level of the day has no
  evidence yet and some mastered level above the start can be reviewed), at most once every `TRIA_CADA` = 3 chapters,
  `TRIA_IGUAL` = 6 after «M'és igual», once a day (`temporada.tria` = `{ day, r }`). «Un repàs» → pas `repasAra`: a
  review now, the closest to due even if not due (`repasPendent(…, true)`), judged as the end review
  (nodes `repasAraBe`/`Segon`/`Mig`/`Mal`, «…Avui hi tornarem.»), «Ara no» only skips it (`araNo: "veure"`), then
  the new step; «Un pas nou» → the new step and no review at the end today; «M'és igual» → Maryam's own plan.

**The end of the season.** In the season's last chapter (or as soon as every level is
mastered, P11) the plan starts with the final test (`pla` step `final`: the topic's `prova` in temes.json, the same
level test as chapter 0, B2); its result `{ temporada: { final: "prova" } }` sets `nivellFinal` = the level reached,
never below the levels Maryam knows mastered — from level 1, or above the starting level; the start itself is no floor
(a test the student only reported measures nothing: `null`, no gain); the test's plan carries no skills, so its score
is no evidence on the levels,
`provaFinal` (the day) and `novetats`: the levels gained above the starting one, by their plain names (`nom` of each
level in temes.json). The turn `acabada` says «Això ja ho saps fer: {novetats}» (with nothing new, its `senseNovetats`: only
effort, never a failure, B4; no level number ever, B1). When that session ends, its chapter is counted and the season
goes to the history as `acabada` (with `novetats`; the teacher's figures: levels, gain, chapters, minutes). The next
session asks the topic (`primer-dia` `startNoSeason` → `triaTema`), and season n + 1 starts with
its chapter 0.
