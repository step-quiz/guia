# TOPIC-EQUACIONS — decision record

Equacions de 1r grau (`content/temes/equacions.json`). Older decisions: `docs/architecture/learner-model-chapters.md`
(P1–P11, B1–B3, A3, A4, S1, S2, R1, R2) and `docs/architecture/content-model.md`.

## 2027-01-01 — ½x = 8, for February (survey for MaryamH, P4; it holds although MaryamH is paused)

David's pupil of B6 «és capaç de resoldre 3x=12 però incapaç d'entendre com s'ha de resoldre ½x=8». Of 360,000 equations of every step, none has a lone fraction of x (`docs/MARYAMH.md` §8): Maryam can neither see that difficulty nor practise
it. Decision: **«Sí, al febrer, també per a MaryamD»**; not before, because nothing changes for the pupils in January. Nothing is done yet:

- operacions: two forms at step 1, x/a = b and −x/a = b, written ⅓x or ½x as he does (also −3x = 12, which already comes out); the hint and the board of that step for them, with its reason («la tercera part de x és 12»); two attempts as everywhere; the
  samples and the slips (divides instead of multiplying: 12 : 3 = 4; the sign).
- His scheme, on the board or as an example: «3x=12, −3x=12, ⅓x=12, −⅓x=12…»; a draft of its sentences is case 9 of the artifact «Deu exemples per corregir».
- guia: `vendor/operacions/` refreshed, the contract, the simulation (`js/simulacio/`), `paper.js` (`pasDe` takes a «/» for a denominator of step 5: these belong to step 1).
- Check first: how often they come out, so that step 1 does not become harder for a beginner (the first activity and the first two of each set stay as they are).

## 2026-12-31 — the pedagogical audit, before the pilot (version 165)

David quoted the audit («Ha restat 3. Ningú no li diu què ha de mirar», «ensenyar el perquè que les pissarres ja tenen escrit i amaguen») and chose, of the
options asked:

| Decision | Where |
|---|---|
| Each board opens only the detail of its own new step («Només el del pas nou»); «Aïlla la x» has one. It changes «res que distregui» (2026-12-14) | operacions `js/equacions/resolucio.js` `PAS_NOU`, `js/pissarra/formules.js` `ambElPerque` |
| 3x = 21 → 18, 24 or 63: «El 3 multiplica la x. Per tant, per aïllar-la no has de restar, sinó dividir.» Any other slip that is not a known one: its check, or the calculation to go over. Not in the test | operacions `js/equacions/pistes.js` |
| The sets with parentheses, only 3 and 4 steps until one goes well («Fins que en superi una»); after a set below 80 %, again | `curtes` in `op.equacions.n3`, `mastery.beDesDelForat`, `vistes.adrecaDe`; operacions `genSenzilla` |

Figures behind the last one (each step right 80 % of the times, one slip allowed an equation, two sets a session): a good set, 30 % now and 71 % short; the
step mastered in 14.5 sets (8.5 sessions) before, 8.0 (5.2) now; 3.4 (2.6) if they stayed short until it is mastered, which he did not choose.

## 2026-12-24 — review «Primera activitat flexible» (slug `ad5e41d3-a2cd-4aa7-935a-4001135d1ce7`), version 157

David's worry, in his words: «Un aspecte pedagògic»; Maryam «practica, però no ensenya», «procediment sense comprensió», and «l'alumne
comença fent una suposada prova de nivell … I un cop acabat això, la següent cosa que fa és... Un altre cop les mateixes activitats!».
His idea: «una primera activitat més flexible que va preguntant segons va veient com respon i com encerta l'alumne», in which the student
«pot anar dient sempre que vulgui "això em surt fàcilment" o bé "això recordo que em costava"».

| ID | Decision | Where |
|---|---|---|
| A, D | Yes: one step at a time, with equations that grow (each is the one before plus one thing) | operacions `js/primera/regles.js`, `js/equacions/primera-families.js` |
| B, C | B «No» («No m'agrada aquesta»); C discarded | — |
| F1 | «Això em surt fàcilment» has to be proved: that equation is done all the same, and if it comes out at once the student goes up two steps. «S'ha de demostrar, sobretot quan l'alumne ha mentit… En canvi, un alumne que diu que li surt i després es compleix, l'anem coneixent com a persona acomplidora i que te'n pots refiar» | `regles.js` `diu`, `resposta` |
| F2 | The word is worth what it has been worth, and nothing is said about it. «Un alumne incoherent anirà acumulant un historial de mitges veritats que faran que Maryam sigui més prudent […]. A mida que vagi dient la veritat, anirà recuperant la confiança», with a statistical model that balances false positives and false negatives | operacions `js/confianca.js` (beta reputation, Jøsang and Ismail 2002; threshold of Elkan 2001) |
| F3 | «Això recordo que em costava» gives help before failing: a similar one solved on the board, then their own; no mistake | `regles.js` `pissarra` |
| F4 | Only these two sentences before an equation («No recordo res» goes from this activity). «M'havia despistat», first a button under the board all the time, is now one of the five answers at the end of an explanation (below) | `js/primera/pantalla.js` |
| R1–R4 | Clean exercises; one success a step until the first stumble, then two in a row; one step back before deciding; it ends with half-solved equations | `primera-families.js`, `regles.js` |
| S1 | **«No».** «No volem saturar l'alumne amb informacions. L'alumne ja ha escoltat massa vegades que no és bo en matemàtiques. No cal dir-li res que podria recordar una avaluació»: no summary, no points, no «Intents: 2» | operacions `css/primera.css`; the end is «Gràcies! Ja sé per on començar.» |
| S2 | Kept for each step: it came out, recovered, only said, to work, not known; the recovered ones come back at +2 days. «També hem de guardar quina confiança ens dóna l'alumne, és a dir, la correlació entre les seves opinions i els seus èxits reals» | `temporada.zero.passos`, `model.paraula`, `js/engine/repas.js` |
| S3 | The gain counts from what came out before any explanation; the final test stays as it is. The class test before and after the pilot: «la faré jo» | `base.fixaInicial`, `nivellGuany` |
| T1, T2 | Equacions first; before the January pilot, with today's level test ready to come back | `primera` of `content/temes/equacions.json` (take it out and rebuild) |

**Answered in dialogs, the same day:** always step by step, as today; the explanation on the animated board; the student never sees
the attempts (there are two); the end is «Gràcies! Ja sé per on començar.»; once trusted, the student is believed and the equation is skipped;
an equation too hard is worse than one exercise more (counted four times worse); the two sentences only in the first activity for now;
the trust only for the teacher, in the analyser; what is new in each equation is **not** marked in yellow («Treure'l del tot»: it
pointed at a term the step was not about); Percentatges: after this (version 158, the same activity: `docs/percentatges/GUIA-percentatges-plan.md`).

**The end of an explanation**, after David tried it («"M'havia despistat" és molt molt estrany que estigui tota l'estona. De fet, no m'agrada. Hi hauria
d'haver diverses opcions i només al final de l'explicació!»): while the student watches, no button but the board's arrows; at the last step «Com
ho veus, ara?» and, after a failure, five answers:

| Answer | What comes next |
|---|---|
| «Ara ho veig clar» · «Res a dir» (his own; nothing is noted) | a similar one, alone |
| «Encara no ho veig clar» | a half-solved one, what is new already done, and then a whole one; if that does not come out either, Maryam explains it again before the set |
| «M'havia despistat» | another one, alone; at the first attempt the failure is forgotten; if not, Maryam trusts them a little less |
| «Vull veure'n una altra» | a second explanation with another equation; once in a row, then the button is gone |

After an explanation the student asked for («Això recordo que em costava»): «Sí, ara millor» (their own equation) and «Encara no ho veig clar». The
analyser shows what each student said, and the class step by step («Així sabràs quines explicacions no s'entenen»).

**How many equations there will be** (David, 2026-12-25, on a screenshot of «Equació 7»; version 159, every topic): «Has d'indicar, en la primera sessió
que Maryam fa amb l'alumne Aran, quantes equacions (o quantes preguntes, en altres temes) hi haurà, per l'alumne usuari no ho sap i no pot
preveure quanta estona hi estarà.» Maryam says «Et proposo 8 equacions, com a màxim.», and the page, «Equació 3 de 8». The activity had no limit: 8 is
Claude's choice, measured (`learner-model-series.md`, «The flexible first activity»), told to David. The same day: no «Resol-la pas a pas» under
the title of an activity Maryam opens.

**From the activity to the chapters** (dialog): the sets and boards of the chapters were longer than the activity's equations. The first two
exercises of every set of 5 are simple («Dues de senzilles»: positive numbers, one thing of each; operacions `genSenzilla`), and so is the
first board of each step («La primera, senzilla»; field `neta` of the resource); the rest, as before. This takes the place of B8 and B14's
openings (x + a = b still opens step 2; one bracket, step 4); the lone minus before a bracket (B14) now comes in the fourth one.

**The texts, sentence by sentence** (review `5d9b3360-4d1e-48c7-93fb-5e5db8b2b6d1`, 58 sentences; David, the same night):

| Where | Decision |
|---|---|
| Before the activity | The sentence that announced the two buttons goes; «Si alguna no et surt, no et preocupis: jo t'ajudaré.» |
| Everywhere | «Has d'evitar el genèric masculí "junts".» Also out of the board's strip («Aquesta, mirem-la.») and of the analyser |
| How each equation is introduced | «No m'agrada que entris en detalls […]. No vull que diguis "parèntesis, fraccions, signe menys". Vull que busquis moltes fórmules equivalents per dir "et proposo una equació més complexa" o bé "ara faràs una equació més senzilla"»: `TEXTOS.complexa` (12) and `TEXTOS.senzilla` (9) of operacions `js/equacions/primera.js`, another one each time (`js/primera/torns.js` `perTorns`); none says «més llarga» or «més passos», which are not always true |
| The first half-solved one | «En aquesta equació jo t'ajudo a començar.» (since 2026-12-29; first, «Aquesta la fem a mitges: l'últim pas et toca a tu.») |
| When Maryam explains it again | «Gràcies per la teva confiança. Mira com es resol una altra, amb calma.» |

**Decided by Claude, on simulations** (guia's personas; invented numbers, good for comparing): what the student says never decides the place by
itself. A second «em costava» at a step is noted and the equation tried all the same: when it decided («aquí és on ha de treballar»), an
insecure student who could do more was left below what they know 4 times out of 5, and ended the season one level lower. A slip is
forgotten only while the student's word still counts (`SALT`): someone who always says «M'havia despistat» would end too high. Whatever a student
says at the end of the explanations, the place found hardly changes (within reach 82 → 84 % of the times for a sincere one).

## 2026-12-23 — review «Auditoria en quatre passades» (slug `fa6b27a3-ba7d-4176-9ffc-0fe09591aad0`)

Three independent audits by Claude (each without reading the others or any older audit) and one by Gemini, on guia +
Equacions (guia `e0951a4`, version 149); every finding checked by reproducing it. 98 defects (12 serious, 56 medium, 30
minor). David answered the 98 on 2026-12-23: all «Sí, fes-ho»; two with a comment (B10, C23).

| ID | Decision | Where |
|---|---|---|
| A1, A3 | With Maryam, repas counts the exercises done again in that opening; an expired opening goes on | repas `js/guia.js` (`refets`, `renovada`) |
| A2, A4, A6, A8, A9 | No work lost between tabs, screens and codes | `js/app.js`, `conversation.perAlCodi` |
| A7 | A level test with skipped questions is resumed past 16 | operacions `js/guia.js` `llegeixProgres` |
| B1–B5, B16 | The level comes from what was really shown; a weak review opens a gap at that level only | `js/engine/base.js` (`forat`, `nivellSabut`) |
| B7, E4, E19 | The teacher's link starts exactly at its step, also with a season under way | `base.mouAlPas` |
| B8, B14 | The sets grow: step 2 opens with x + a = b, step 4 with one bracket (now and then a lone minus before it) | operacions `math-engine.js` `graduada`; `content/skills.json` |
| B10 | «treu el botó de 45»: 15 or 30 minutes | `content/dialogs/capitol.json` |
| B11 | The consolidation sheet from step 6 on | `consolida.desDe` |
| B12, E10 | «El pas següent» is a taste: neither a gap nor «stuck» | `tast` |
| D3, D10–D12 | The box: the cursor on it, «+6» accepted, words of the board, the solution also at the last equation | operacions `js/equacions/equacions.js`, `js/arrencada.js`, `js/game-core.js` |
| D2, D6, D8, D9 | repas: own fonts, straight to the first pending exercise, no «nivell avançat», no code buttons | repas `css/estil.css`, `js/hub.js` |
| C1, C3–C5, C7, C8, C10, C13–C17, C19, C20, C22 | What Maryam says is true: the wordings of `CHANGELOG.md`, version 154 | `content/dialogs/`, `js/voice/templates.ca.js`, `tanca.ultimaProxima` |
| C2 | After «Ho deixem per avui» the next day opens with the board, as promised | `passos.promesa` |
| C23 | «Dir-ne sempre «equacions amb la incògnita als dos costats»» (step 3) | `equacions.json`, `skills.json` |
| C26 | A finished topic whose review goes badly goes on at that step | `model.torna` |
| C6, C9, C11, C12, C18, C21, C24, C25, C27 | What Maryam counts | `CHANGELOG.md`, version 154 |
| E1–E29 | The analyser and the code | `CHANGELOG.md`, version 154 |

**Approved sentence by sentence on 2026-12-23, with no change (guia version 155 and repas)** (artifact «Textos de l'auditoria», slug `cef0329d-6d9d-44f0-978d-90efe57cacca`): B6 (8–12 exercises for the consolidation sheet), D4
(problems 91, 93, 98 with one unknown), D5 (diagnostics), D7 (worked solutions with x on the left, «costat»), D13 (first-error
messages that give the result away).
