# HANDOUT — `guia` (tutor «Maryam»): cold-start briefing

Audience: a new Claude session. Talk to David in Catalan; every `.md` is English. Read this file, then `CLAUDE.md`
(the rules), then `ARCHITECTURE.md` (how it works: §2 the layers, §4.1 the series, §12 the screen). **One fact, one
place:** this file says what there is, where it lives and what is open; `CLAUDE.md` holds the rules, `ARCHITECTURE.md`
(the core) and `docs/architecture/` (its annexes, by topic: the table at the end of the core says which) how it works today, `CHANGELOG.md` what each page version changed, `docs/temes/` David's decisions per topic. The code
is ground truth: where a document disagrees with it, fix the document.

## 0. State — page version 145 (2026-12-22). Master plan: `PLAN.md` (read it after this file)

- **Version 145 (2026-12-22):** «No recordo res» at the level test (guia: return field, placement, analyser count, contract; operacions: the button). Deliver operacions before guia. Next: PLAN §7 step 6b.
- **Version 144 (2026-12-22):** P3, the strip = school days with ≥ 10 active minutes of the last 10 (CHANGELOG v144). Next: «No recordo res» (operacions + guia), then PLAN §7 step 6b.
- **Version 143 (2026-12-22):** P1 (quiet days end after a later set well done), Aran-6 (E1), tools/aran C2; table in CHANGELOG v143. Next: PLAN §7 step 6b, ZIP 8 (P3). Designed, not built: «No recordo res» in level tests (PLAN §7).
- **Version 142 (2026-12-21):** nightly fixed for GitHub's runner, the end screen fits short windows, R1, C1; David's audit decisions recorded (CHANGELOG v142). Next: PLAN §7 step 6b.
- **Version 141 (2026-12-21):** David's sentence review (6 of 41 changed) and checks applied: the strip 17 px and its spoken %, the switch's knob centred (own class `.commutador`). Target devices: PC, laptop, tablet (CLAUDE.md). Open: the external audit `docs/AUDIT-v140.md`, David's decisions in artifact «Auditoria v140: què en penso» (CHANGELOG v141, PLAN §7).
- **Version 140 (2026-12-21):** review «Auditoria v101–v136», ZIP 4: V4 «Obrint» one at a time, V3 strip test (`tests/navegador/franja.py`), V2 `tools/aran` fixed and the S10 table; T5 nightly done by David. Open: David's checks (artifact `54c13faa-…`, CHANGELOG v140). Next: `PLAN.md` §7 step 6 (texts).
- **Version 139 (2026-12-21):** review «Auditoria v101–v136», ZIP 3: no typing dots (the next bubble shows empty, then fills) and one switch «Estil MS-DOS 1988». Next: `PLAN.md` §7 steps 4–6 (nightly, checks, texts).
- **Version 138 (2026-12-21):** review «Auditoria v101–v136», ZIP 2b: comments only, shorter and without history (David: minimal comments); AST identical, golden unchanged. Next: `PLAN.md` §7 step 3 (U1, U2).
- **Version 137 (2026-12-21):** review «Auditoria v101–v136», ZIP 2: «of the season» by the season number everywhere (`deLaTemporada`, the strip first), `#prova` with `intents`, strip hidden in the DOS look, the DOS font credit, the mock's own CSP, dead code. Next: `PLAN.md` §7 step 2b (comments).
- **Version 136 (2026-12-21):** L4: comments without their chronicle. D2 and D1 followed (no bump). Next: `PLAN.md` §7 (review «Auditoria v101–v136»).
- **Version 135 (2026-12-21):** S11: the effort strip (CHANGELOG v135). Browser check pending.
- **Version 134 (2026-12-21):** S10: chapter 1 skips the repetition after a clean level test (CHANGELOG v134). Pending: `tools/aran` before/after table. Next: S11 (D7–D10).
- **Versions 132–133 (2026-12-21):** S6+S7 (v132) and S8 (v133) of `OBSERVACIONS.md`, vendor refreshes of operacions (CHANGELOG v132, v133). S9 (board example = the set's first exercise) is done in `operacions` only, guia stays at 133 (`Sense versió` entry). Next: S10 (`PLAN.md` §0, D6).
- **Version 131 (2026-12-20):** tasks L3+L5 of `OPTIMIZATION.md`: `arrenca()` (`js/app.js`) is an index of seven functions in the original order (`connectaMenu`, `pintaMarca`, `connectaEsdeveniments`, `carregaContingut`, `carregaMemoria`, `pintaPrimera`, `connectaEntrada`), and the one-letter names (`D`, `DS`, `R`, `C`, `P`, `T`) have a glossary at the top of `js/app.js` and in `ARCHITECTURE.md` §2.1; no behaviour change (the start trace is identical to v130; golden and the fixtures green). After touching `arrenca` or what it calls, run `tests/navegador/pinta-fixat.py` by hand. Next: P3 of `PLAN.md` (S5 first; it needs David's decision D2).
- **Version 130 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `dibuixa` (`js/ui/dos.js`) split into a table `DIBUIXOS`, pinned first by the new `tests/dos-fixat.mjs` (564 views; run it by hand after touching `js/ui/dos.js`); no behaviour change. **L2 is done: 15 of 15.** Next: L3+L5 (`arrenca()` of `js/app.js`).
- **Version 129 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `pinta` (`js/app.js`) split by region of the screen, pinned first by the new browser test `tests/navegador/pinta-fixat.py` (284 snapshots of the DOM; run it by hand after touching `pinta` or what it calls: start the server in the same shell command, see the file's header); no behaviour change. L2: 14 of 15 done; next `dibuixa` (`js/ui/dos.js`).
- **Version 128 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `vistaHTML` (`js/ui/screen.js`) is now a table of one renderer per kind of view, pinned first by the new `tests/pantalles-fixat.mjs` (563 screens hashed; run it by hand after touching `js/ui/screen.js`, `js/ui/postit.js` or the templates; a meant change of a text rewrites its fixture); no behaviour change. L2: 13 of 15 done; next `pinta`.
- **Version 127 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `fesla` (`js/simulacio/aran.js`) split by step, pinned first by the new `tests/aran-fixat.mjs` (210 walks of the simulation hashed; run it by hand after touching `js/simulacio/`); no behaviour change. L2: 12 of 15 done; next `vistaHTML`.
- **Version 126 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `diu` (`js/engine/conversation.js`) split by family of placeholder, pinned first by the new `tests/diu.mjs`; no behaviour change. L2: 11 of 15 done; next `fesla`.
- **Version 125 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `retorn` (`js/engine/conversation.js`) split by path, pinned first by the new `tests/retorn-motor.mjs` (hand-made cases of every path: the golden traces left 13 of its 29 conditions at one side only); no behaviour change. 5 functions left over `complexity` 30: `dibuixa`, `vistaHTML`, `diu`, `fesla`, `pinta`. Next: `diu` (`js/engine/conversation.js`; golden).
- **Version 124 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `efectesDe` (`js/engine/conversation.js`) split by rule, pinned first by the new `tests/efectes.mjs` (hand-made cases of every rule); no behaviour change. 6 functions left over `complexity` 30: `dibuixa`, `retorn`, `vistaHTML`, `diu`, `fesla`, `pinta`. Next: `retorn`, then `diu` (`js/engine/conversation.js`; golden).
- **Version 123 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `falla` (`js/io/retorn.js`) split by family of fields, pinned first by a new check of `tests/retorn.js` (limits and types of every field, order of the codes); no behaviour change. 7 functions left over `complexity` 30: `dibuixa`, `efectesDe`, `retorn`, `vistaHTML`, `diu`, `fesla`, `pinta`. Next: `efectesDe`, `retorn`, `diu` (`js/engine/conversation.js`; golden).
- **Version 122 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `deixemDosDies`, `opcionsDe` and `onSEquivoca` (`js/analisi/informe.js`) split, pinned first by 20 more hand-made cases of `tests/informe-fixat.mjs` (120 cases; 117 since version 134); no behaviour change. 8 functions left over `complexity` 30: `dibuixa`, `falla`, `efectesDe`, `retorn`, `vistaHTML`, `diu`, `fesla`, `pinta`. Next: `falla` (`js/io/retorn.js`).
- **Version 121 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `informe` (`js/analisi/informe.js`) split by section of the report, pinned first by `tests/informe-fixat.mjs` (100 cases, fixture `tests/fixtures/informe-v120.json`); no behaviour change. 11 functions left over `complexity` 30 (3 more in `informe.js`: `deixemDosDies`, `opcionsDe`, `onSEquivoca`). Next: those three.
- **Version 120 (2026-12-20):** task L2 of `OPTIMIZATION.md`: the `enunciat` arrow of `js/simulacio/enunciats.js` split into one function per kind of activity (table `ENUNCIATS`), pinned first by `tests/enunciats.mjs` (157 cases, fixture `tests/fixtures/enunciats-v119.json`); no behaviour change. 12 functions left over `complexity` 30. Next: `informe` (`js/analisi/informe.js`).
- **Version 119 (2026-12-20):** task L2 of `OPTIMIZATION.md`: `vista` split by view type (`js/vistes.js`); no behaviour change. 13 functions left over `complexity` 30 (incl. `dibuixa` of `js/ui/dos.js`, new since v113). Next: the `enunciats.js` arrow, then `informe`.
- **Version 118 (2026-12-20):** task F1 of `OPTIMIZATION.md`: Prettier over `js/`, `scripts/`, `tools/` (formatting only; golden identical). Next: L2 (the 13 functions over `complexity` 30).
- **Version 117 (2026-12-20):** task A2 of `OPTIMIZATION.md`, family 4 (`pla` → rule `pla`; A2-c: `araNo` an exit, the flags stay); no behaviour change (golden identical). **A2 is done.** Next: F1 (formatting only).
- **Version 116 (2026-12-20):** task A2 of `OPTIMIZATION.md`, family 3 (`segueix*` → rule `segueix`); no behaviour change (golden identical). Next: A2-4 (`pla`).
- **Version 115 (2026-12-20):** step S4 of `OBSERVACIONS.md`: the end screen fits the viewport (`--llic-reserva` padding at all widths, scroll into view in `pinta`, tighter spacing ≤ 520 px); check `tests/navegador/final-viewport.py`. Next: P2 of `PLAN.md` (A2-3).
- **Version 114 (2026-12-20):** step S3 of `OBSERVACIONS-v105.md` (`OBSERVACIONS.md`): «Copia el codi» on every end screen, in the row of the completion card (`.fi-fila`; CHANGELOG v114; reverses review decision C7). Next: S4 (end-screen layout in the viewport), then P2 of `PLAN.md`.
- **Version 113 (2026-12-20):** optional «MS-DOS 1988» look (see the section at the end); verified by `tests/dos.js` and `tests/navegador/estil-dos.py`. Open: `MS-DOS.md` §2.1, §2.5, §2.6.
- **Version 112 (2026-12-20):** task A2 of `OPTIMIZATION.md`, family 2 (`siJaSap` → rule `jaSap`); no behaviour change.
- **Version 111 (2026-12-20):** task A2 of `OPTIMIZATION.md`, family 1 (`cal`/`sino` → `regles`); no behaviour change.
- **Version 110 (2026-12-20):** step S2 of `OBSERVACIONS-v105.md`: the answer to «Necessito uns altres reptes» (`repteFet`,
  `repteNo`) is a Maryam bubble between the episode card and the answers, and only that bubble animates (`#torn[data-nomes-bombolla]`,
  CHANGELOG v110). Next: S3 (the file's §2 and status table).
- **Version 109 (2026-12-20):** step S1 of `OBSERVACIONS-v105.md` (David's five observations, fixed one step per ZIP):
  the end screen lost «Vull tancar aquesta pestanya» (`tancaPestanya`, `noTanca`, `#tancat`), which could never work
  (CHANGELOG v109). Next: S2 (see that file, §2, and its status table). Read it before touching the end screen.
- **Version 108 (2026-12-19):** task A1 of `OPTIMIZATION.md`, step 6 of 6 — **A1 is done**: `js/engine/passos.js` (the
  plan of a chapter: `PASSOS`, `planifica`, the day's minutes) split out of `temporada.js`, which is now a barrel over
  six modules (CHANGELOG v108); no change of behaviour (golden traces identical to version 101). Next of that plan:
  A2, which needs David's OK on the design first (`OPTIMIZATION.md` §6, A2-a and A2-b).
- **Version 107 (2026-12-19):** task A1 of `OPTIMIZATION.md`, step 5 of 6: `js/engine/reptes.js` (the warm-up, the
  challenge, the day's choices and the level's question) split out of `temporada.js` (CHANGELOG v107); no change of
  behaviour (golden traces identical to version 101). Next: `passos`, the last one.
- **Version 106 (2026-12-19):** task A1 of `OPTIMIZATION.md`, step 4 of 6: `js/engine/repas.js` (the spaced review of the
  mastered levels and its multiple-choice questions) split out of `temporada.js` (CHANGELOG v106); no change of
  behaviour (golden traces identical to version 101). Next: `reptes`, then `passos`.
- **Version 105 (2026-12-19):** task A1 of `OPTIMIZATION.md`, step 3 of 6: `js/engine/desviacions.js` (the stalled
  level, the detours to a prerequisite, the student stuck) split out of `temporada.js` (CHANGELOG v105); no change of
  behaviour (golden traces identical to version 101). Next: `repas`, then `reptes`, `passos`.
- **Version 104 (2026-12-19):** task A1 of `OPTIMIZATION.md`, step 2 of 6: `js/engine/tanca.js` (chapters, registering and
  closing a session, the stop, the end of the season) split out of `temporada.js` (CHANGELOG v104); no change of
  behaviour (golden traces identical to version 101). Next: `desviacions.js`, then `repas`, `reptes`, `passos`.
- **Version 103 (2026-12-19):** task A1 of `OPTIMIZATION.md`, step 1 of 6: `js/engine/base.js` (levels, the start of a
  season, what has been done) split out of `temporada.js`, which re-exports its public names (CHANGELOG v103); no change
  of behaviour (golden traces identical to version 101). Next of that plan: A1's `tanca.js`, then `desviacions`,
  `repas`, `reptes`, `passos`, one per ZIP.
- **Version 102 (2026-12-19):** task L1 of `OPTIMIZATION.md`: `conversation.ves` split into one function per mechanism
  (CHANGELOG v102); no change of behaviour (golden traces identical to version 101). Next of that plan: A1, which
  needs David's OK on the list of modules first.
- **Version 101 (2026-12-19):** the level test's second chance (CHANGELOG v101): one question not well done has a
  spare of its level, the second ends the test, every topic (operacions `js/prova-reserva.js`; guia `nivellDeProva`,
  `RESERVA_PROVA`; every test's `totaloperations` + 1). Three ZIPs: OPERACIONS first, then GUIA and REPAS (the
  contract copy). Then block 3 (B1, Percentatges' guided set with operacions' «Esvaïment», tried by David with
  `guia=1` before Maryam uses it).

- **Version 100 (2026-12-19):** block 2 of the review «L'Aran i la coherència tutorial» (CHANGELOG v100): «Has
  millorat…» after a weak set that did better and in the next day's greeting (A2); «Per a dilluns» after two days of «Ho
  deixem per avui» at the same step, with the step, the slip and a real answer (E1); the class table's «Minuts 7 dies»
  against 35 (E2). Its new texts are at David's sentence review (https://claude.ai/artifact/Ee72uegURtD4qBfXGUdQzH,
  slug `6e750a3b-97f7-407a-b57c-2fc2d274fe66`, db `textos/<id>` {original, nou, quan}; the page shows the analyser's
  template literals with {pas}, {bones}…: apply by hand in `js/analisi/informe.js` `perADilluns`, `js/analisi/pagina.js`
  `avis`/`COLS`/`setmana`/«Temps de feina», `content/dialogs/capitol.json` `millora`, `js/voice/templates.ca.js`
  `millorat`); then `GUIA-v100.zip` (cumulative from `origin/main`). Next: block 3 (operacions, Percentatges' guided set,
  step by step with David).

- **Version 99 (2026-12-19):** Maryam keeps her word (CHANGELOG v99): an accepted redo is never cut by the time, the
  minutes used are the active ones, turns that promise work for today (`segueix`) are said only when it comes, and
  `tests/promeses.mjs` walks the three dialogs for every topic checking it. Any new turn that announces what comes next
  gets `segueix` (and the test's `PROMESES` list).

- **Version 98 (2026-12-19):** block 1 of the review «L'Aran i la coherència tutorial» (artifact
  https://claude.ai/artifact/GDe98Sai8YCseGrmdGCjAF, slug `7b3ce4c0-c12b-40de-bfdd-c2e04cbdaea8`, db
  `respostes/<id>` David, `replica/<id>` Claude; CHANGELOG v98): the weak student's path. Every topic starts its
  season with a success (`repeteixDarrer`, A1); a session whose last set is weak ends with 3 questions of a mastered
  step (`exit`, A3 + E2); no «el pas següent» after two sessions without a set well done (A3); two days of «Ho deixem
  per avui» on a step → one step back «per agafar embranzida» (pas `embranzida`, A4); a season with no step gained
  grows once by 3 chapters (`allarga`, A6). Measured with `tools/aran` (Aran-4, 40 seeds): sessions ending weak 71 % →
  44 %, sessions with no set well done 52 % → 24 %.
- **Version 97 (2026-12-19):** the review «Coherència de tots els temes» applied (CHANGELOG v97): Maryam's words in
  every board («costat», «MCD»), a 7-step equations ladder, chosen problems in repas (`&ids=`), Pythagoras' roots,
  Potències' order. Delivered as three ZIPs: OPERACIONS, REPAS, GUIA.
- **Version 96 (2026-12-18):** block 2 of the review «Coherència» (CHANGELOG v96): one worked example per step (R2),
  the decimal as the reference method, read after the result in step 1 (M1 and David's chat decision), the factor
  asked in every variation set (M2), «factor multiplicador» in operacions (M3), the ÷100 reinforcement in context
  (M4), VAT in the statements (P3), the waiting screen's «Torna a obrir l'activitat» as the main button. David's
  sentence review applied; two new sentences (operacions `decimalLectura`, `fraccioLectura`) were added to the same
  artifact after it. Delivered as two ZIPs: OPERACIONS first, GUIA after (cumulative from `origin/main`).
- **Version 95 (2026-12-18):** the review «Coherència de les tres webs germanes» (artifact
  https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip; record `docs/REVISIO-PROPOSTES.md`), block 1: the level of the day
  fixed for the session (S1), «Mira com es resol» the first day a level is the level of the day (R1), the quiet day (S2),
  Percentatges in 7 steps (O1–O2, the abstract fraction step out), the leftovers of version 86 (P1), E9 redone with one
  rule (P2), «factor multiplicador» (M3), the simulator's signs (T1), `tests/coherencia.mjs` (T2). Two ZIPs:
  OPERACIONS (the level test's new steps) first, then GUIA. **Block 2 is open** (§1).
- **Version 93 (2026-12-18):** the activity opens in a layer over Maryam's page (P2; ARCHITECTURE §7.1, `CAPA` in
  `js/app.js`), and two new topics, **Potències** and **Teorema de Pitàgores** (`docs/temes/TOPIC-POTENCIES.md`,
  `TOPIC-PITAGORES.md`), whose level tests are operacions' new generic module `js/prova-nivell.js` (T3). Delivered as
  two ZIPs: OPERACIONS first, then GUIA. CHANGELOG v93.
- **Versions 85–92 (2026-12-18, one long session):** read CHANGELOG v85–v92 and `docs/REVISIO-PROPOSTES.md` (every
  review of that day: David's answers, what was done, what is pending, with the artifacts' links). In short:
  same-tab activities (v85, fade to 80 % black since v91); percentages in David's order (v86); repas's
  multiple-choice questions in the chapters (v87: reviews alternating with operacions, warm-up, error detector, the
  analyser's «Preguntes d'opcions»; repas's new `preguntes.html`); the conversation made coherent (v89: the student's
  answers on the right, no chevrons, a question with 2–4 answers is a WhatsApp poll, the activity's label a bubble,
  «Enrere» on the name line, the last exchange at 20 %); the pilot (v90: no «Sèries», a plan of 6 sessions, both
  commented out, `PILOT_SIMPLE` in `js/app.js`); the golden buttons' window (v90); texts reviewed (v92).

- **Product.** «Mates-PRO»: Maryam, a tutor without AI at `guia.step-quiz.net` (mirror `step-quiz.github.io/guia/`),
  talks to a 3r–4t ESO student every day and routes them, one thing at a time, to activities of the sibling sites.
  Not yet announced to students: `BETA = true` in `js/versio.js` (the footer shows «Versió N»; false for the final
  version).
- **Version 83**: Maryam in chat bubbles and the acknowledgement after a return (CHANGELOG v83, David's review
  «Bombolles i acusaments», slug `049984fd-dda2-4a32-a981-02014606b968`, closed).
- **Version 82** (`VERSIO` in `js/versio.js`): David's review UX/UI of version 81 applied (CHANGELOG v82; ARCHITECTURE
  §12 «The layout», «The student's world»). Version 72: `simulador.html`, the five Aran live for the teacher.
  Version 69 (a topic is only data, three new topics, the course not asked) needed operacions' ZIP of the same day.
- **Topics** (`content/temes.json`; one season = one topic):

| Topic (`id`) | Levels | Notes | Decisions |
|---|---|---|---|
| Equacions (`equacions`) | 1–7 | `acompanya`: algebraic language | ARCHITECTURE §4.1, CHANGELOG |
| Percentatges (`percentatges`) | 1–7 | | `docs/percentatges/` |
| Sistemes d'equacions (`sistemes`) | 1–3 | offered from Equacions level 4 (`requereix`) | `docs/temes/TOPIC-SISTEMES.md` |
| Sumar i restar fraccions (`fraccions-suma`) | 1–3 | | `docs/temes/TOPIC-FRACCIONS.md` |
| Multiplicar i dividir fraccions (`fraccions-producte`) | 1 | | `docs/temes/TOPIC-FRACCIONS.md` |
| Potències (`potencies`) | 1–5 | generic level test | `docs/temes/TOPIC-POTENCIES.md` |
| Teorema de Pitàgores (`pitagores`) | 1–4 | multiple choice, one attempt (`tria`) | `docs/temes/TOPIC-PITAGORES.md` |

## 1. Open — to do with David (propose first; he decides)

00. **Block 2 of the review «Coherència»**: delivered (version 96). Open: David's review of the two sentences added
   to the sentence-review artifact (group E: operacions `js/percentatges/strings.js` `enunciat.decimalLectura`,
   `enunciat.fraccioLectura`); on «Revisa artifact», apply them verbatim.
000. **Version 98 delivered (2026-12-19)** as `GUIA-v98.zip` (cumulative from `origin/main` = v97 + simulator):
   block 1 of the review below, with David's sentence review applied. Next: block 2 (below). The operacions README
   note for A5 goes with block 3's ZIP.
001. **Review «L'Aran i la coherència tutorial»** (§0 v98 for the link; David's answers 2026-12-19: all «Sí, fes-ho»
   but B3 «No»). Blocks, each shown to David before its ZIP: **1** (v98, done) A1, A3, A4, A6, E2's filling minutes;
   **2** (v100, done) guia's messages and teacher: A2 (feedback against the previous set of the same step, and tomorrow's
   greeting), E1 (the teacher's notice after two days of «Ho deixem per avui» on a step: the step, the most repeated
   error, one real answer), E2's weekly active minutes in the analyser against the 35-minute line; **3** operacions,
   Percentatges first, step by step, human in the loop (David): B1 a guided set (faded worked example) that David
   tries alone with `guia=1` before Maryam uses it; then A5, one hint per step. **A5 note (David): «Aquest no el sé»
   stays in Percentatges only, for now**; **4** operacions: B2 «La idea» cards on the boards (no new repository; texts
   to David's sentence review first, Percentatges first), D1 mixed review (`&nivells=…`); **5** errades
   (errades.step-quiz.net, repository not in this session yet: ask David) C1–C3, flash lessons «1 de 3 té un error»,
   Equacions and Percentatges first. Known limit of A1/A3: a student whose test passed nothing (p = 0) has no step
   to repeat nor a mastered one to end on: B1 is meant for them.
01. **Review «Maryam · Coherència de tots els temes»**: done in version 97. Open for a later block: equations with
   several denominators (a new operacions level, board and tests, then a guia step; David, 2026-12-19).
1. **Open with David** (details and links: `docs/REVISIO-PROPOSTES.md`, «Pending»): E9, which repas questions go to
   each level (artifact https://claude.ai/artifact/ThxE7CWVcpy3dQzPZvw2p5, a draft is live meanwhile); the first
   review's postponed points (D1–D4, T3 for the four older tests, T4, T5, F2, X5, X6, A1, A4) and the comparison doc's edits R1–R3; a fade-in on
   the sibling pages too (operacions and repas, behind `?guia=`), offered, not asked yet. After the pilot: undo the
   pilot's simplifications (`PILOT_SIMPLE = false`, uncomment «Sèries» and 6/9/12 in `index.html`).
2. **15–20 topics are coming** (David). «Quin tema vols millorar?» is a cloud of post-its since version 70 (CHANGELOG);
   with many more topics, check on a phone that it still reads at a glance (the mock-up's «Com amb 15 temes»).
3. **Later, per the decision records:** suggest «Sumar i restar fraccions» when Equacions stalls (F5); a systems-only
   problems block in repas (S4); word problems with fractions (E6); Sistemes' pair check, graph and special systems
   (A4); Percentatges step 1's «Mira com es resol» once David publishes his board (`op.resolucio.fdp2`).
4. **The January pilot and phase 2:** `docs/FASE2-GENER.md`.
5. **Older open points:** a 4t ladder (2nd-degree equations) once step-quiz.net has them; cb (return protocol) and calc
   (worksheets), `TODO.md` §D; browser suites in automation; ESLint warnings; one clock (this computer's) for the day
   and for the school year, and `HORES_CONTINUA` = 4 h (to confirm); the known limitation of ARCHITECTURE §4.
6. **`simulador.html`** (version 72): its own texts (the page's, not Maryam's: the topic screen, the persona
   labels `nom`/`descripcio` of `js/simulacio/persones.js`, the teacher's lines above each phone, the step-quiz.net
   tab) were never put to David's sentence review. When operacions changes a generator, refresh the copies:
   `node scripts/operacions.mjs ../operacions` (then a guia ZIP; `vendor/operacions/` is never edited by hand).
7. **Texts never put to David:** reviewed 2026-12-21 (CHANGELOG v141). Open: «Això s'ha refredat una mica.» in
   `repasMal` and `mMal` (asked David).

### 1b. Session of 2026-12-16/17 (versions 72–74) — what was done, what is open

- **Done.** `simulador.html` (v72, renamed and slowed to a quarter in v73): the teacher picks a topic and watches the
  five Aran live on Maryam's real engine, five columns, day by day until each finishes the first season; each
  step-quiz.net exercise with its real statement (`vendor/operacions/`). Design: ARCHITECTURE §13; how: CHANGELOG
  v72–v74. David deletes the old `simulació.html` by hand in GitHub. **v74**: Percentatges' level test asks two
  problems at steps 2 and 3 (`provaEscala.perPas` may be a list), with `OPERACIONS-prova-percentatges.zip` first.
- **Lesson:** run the whole `npm run test:full` on the final tree before every ZIP (v74's first ZIP failed the
  upload gate on `tests/canvi-tema.mjs`).
- **Open question (David, 2026-12-17), to think through before phase 2:** «Actualment tenim `analitzador.html`, que
  serà una eina per al professor per analitzar com han après els alumnes reals. Podríem utilitzar la pròpia eina
  `analitzador.html` per comprendre fins a quin punt l'eina ha funcionat correctament? És a dir, `analitzador.html`
  ens pot donar informació sobre la qualitat de l'acompanyament tutorial de la Maryam, si la diagnosi de la Maryam
  s'ha anat confirmant i si tot ha sortit segons estava previst, malgrat que els alumnes de vegades tenen
  comportaments no previsibles?» Starting points for the answer (not decided): the codes already carry every session
  in detail, so the analyser could compare the level test's placement with what the sets showed afterwards
  (`corregit`, «baixa», first-attempt reviews), the final test against the levels mastered by sets, self-reports
  («M'ha anat bé») against scores, detours that ended in mastery or by the 3-day limit, stalls and «Ho deixem per
  avui» runs, and random or self-reported sets; and the simulator's runs (whose hidden real level is known) could
  calibrate those indicators before trusting them on real students: export the simulated students as continuation
  codes and paste them into `analitzador.html` (done in v75: the simulator's end offers the Friday and final codes
  and a Form-like CSV; next step: read those reports against each Aran's known real level, persona by persona).

### 1c. First reading: the analyser against the five Aran's known real level (2026-12-17, v75, seed 3)

Simulator → CSV → `analitzador.html`, Equacions and Percentatges, each Aran to the end of its first season.
| Aran | Equacions: Maryam / real | Percentatges: Maryam / real | What the analyser said |
|---|---|---|---|
| 1 Ho sap tot | 6 / 6 | 7 / 7 | right (95 %, 86 % well done; season in 2–4 sessions) |
| 2 Ho ha oblidat | 5 / 5 | 3 / 4 | pct: «prova 6, corregit 0 → 3», **Guany −300 %** |
| 3 Insegur | 4 / 5 | 5 / 4 | regular (100 %), 80–84 % well done |
| 4 Poca base | 1 / 0 | 1 / 0 | 56–60 %, Guany 14–17 % — **no warning** that it is stuck |
| 5 Inconstant | 0 / 1 | **5 / 2** | pct: «0 → 5», Guany 71 % — **false**: the final test was only self-reported |

Findings (state at v78: 2 done in v76 — the gain from `corregit`; the feedback paragraph per student in v78;
1 and 3 still open, see TASK-audit-maryam.md and PREGUNTES-auditoria.md):
1. **Diagnosis mostly confirmed**: Maryam's final level is the real one ± 1 in 9 of 10 cases. The exception is
   Aran-5: a final test answered only with «Les he fet totes bé» still closes the season, and the analyser shows its
   level as measured. Proposal: a column/flag «autoinformat» (share of results the student only reported), and the
   level marked «sense mesura» when the final test was self-reported.
2. **Bug**: Guany goes negative (−300 %) when the level test is corrected downwards («corregit 0»): the formula
   should start from the corrected level.
3. **«Per a dilluns»** only said «codi de fa N dies» for everyone: «fa N dies» is counted from the newest code of the
   whole paste, and the simulated students end on different dates. With real students (same Friday) this is right;
   but it hid the real signals: Aran-4 stuck (low gain, many sessions) and Aran-5's false progress get no line.
   Proposal: a «stuck» reason (≥ 5 sessions, gain < 25 %) and a «self-reported» reason.
4. Limits of the simulation, not of Maryam: no student ever opens «Mira com es resol» during a set (Amb ajuda 0 %),
   never says «Ara no», and sends almost no error tags, so «Errors de la classe» stays empty. Adding them to the
   personas would let these parts of the analyser be checked too.
Next step: decide 1–3 (analyser, `js/analisi/informe.js`), then rerun this table on several seeds.

## 2. Where things are

| Path | What |
|---|---|
| `index.html`, `css/guia.css`, `js/main.js` → `js/app.js` | The page and its wiring (state, views, actions). `js/vistes.js`: pure views; `js/pestanyes.js`: which tab is Maryam. |
| `js/ui/postit.js` | The topics' choice as a cloud of post-its (§12 of ARCHITECTURE). |
| `js/engine/` | The pure engine (no DOM, tested with node): `conversation.js` (turns), `temporada.js` (the barrel of the season: `base`, `tanca`, `desviacions`, `repas`, `reptes`, `passos`), `model.js`, `mastery.js`, `exits.js`, `dies.js` (dates, only here), `temps.js` (active minutes, only here). |
| `js/io/` | `store.js` (`localStorage` «guia:v1»), `codiric.js` (the continuation code), `launch.js`, `retorn.js` (the return from the siblings), `rellotge.js`. |
| `js/ui/`, `js/voice/` | The screen, menu, progress bar; `templates.ca.js`: the screen's texts; `narrator.js`. |
| `js/analisi/`, `analitzador.html` | The teacher's analyser (reports from continuation codes). |
| `js/webs.js` | The only list of the siblings' addresses. |
| `content/temes.json` | The topics (its `note` is the schema). |
| `content/resources.json` | 130 sibling activities, each URL checked in the sibling's code (`verified`). |
| `content/skills.json`, `content/errors.json`, `content/recu.json` | 137 skills (ids never reused); 48 error codes; the curriculum map. |
| `content/dialogs/` | `primer-dia.json` (chapter 0, 11 turns), `capitol.json` (chapters, 61), `manteniment.json` (after a topic, 14). |
| `content/calendari.json` | School years (holidays do not count as days away). |
| `prototip/` | The clickable mock, built: `python3 prototip/construeix.py` (needs Graphviz `dot`) after any dialog or topic change. |
| `tests/` | `npm test` (fast tier, ~10 s), `npm run test:full` (everything); browser walks in `tests/navegador/`. |
| `scripts/` | `bump.mjs` (versions), `contracte.mjs` (the contract with the siblings), `germans.mjs` + `recu.mjs` (nightly check, workflow `germans.yml`). |
| `tools/aran/` | The five simulated students of the audit «Maryam i els cinc Aran» (its README); the personas live in `js/simulacio/persones.js`. |
| `simulador.html`, `js/simulacio/`, `css/simulacio.css` | The teacher's simulation: the five Aran live on the real engine (ARCHITECTURE §13). |
| `vendor/operacions/`, `scripts/operacions.mjs` | Verbatim copies of step-quiz.net's exercise generators (the simulation's statements) and the script that refreshes them. |
| `docs/` | `temes/` (decision records), `percentatges/`, `FASE2-GENER.md` (the pilot), `arxiu/` (closed; the former handout and architecture). |

Sibling repositories (`step-quiz/<name>` on GitHub; clone them beside this one): `operacions` (step-quiz.net: sets with step-by-step resolution;
level tests `?prova=nivell`), `repas` (worksheets with error feedback), and, read-only, `recu` (the curriculum map),
`cb`. A sibling is changed only behind `?guia=` (CLAUDE.md).

## 3. Reviews with David

- **Many points to decide** → a review artifact: each point with an id, buttons («Sí, fes-ho», «No», «Més endavant»,
  «En parlem»), a comment; db `respostes/<id>` = `{decisio, comentari, quan}` by David, `replica/<id>` = `{text}` by
  Claude, shown under the point.
- **Student texts** → a sentence-by-sentence review: every sentence an editable field; db `textos/<id>` (or `canvis/`
  in older ones) = `{original, nou, quan}`, only for changed sentences (none = approved as it is),
  `comentaris/<group>`, `replica/<id>`.
- **«Revisa artifact»:** read the db (`db_list`), answer every point or changed sentence in `replica`, do what David
  approved (a text: its `nou` verbatim), rebuild the mock, bump, test, ZIP; then update the decision records of the
  topics it touched (`docs/temes/README.md`).
- **The page's code** never names an identifier `claude` (`window["claude"]`); test it with `window.claude` stubbed
  before publishing.
- **Last closed (template for the next text review):** «Maryam · Textos nous de la versió 69», https://claude.ai/artifact/94xrPqEewNPq7oPmqGtcs2, slug
  `4156c2a7-a24e-4cb7-a432-892c778ae329`. Ids → places: `dia-docent` (`primer-dia` `docent`); with `p` = `sis`
  (sistemes), `fs` (fraccions-suma), `fp` (fraccions-producte): `p-titol`, `p-intro` (`paraules.provaIntro`),
  `p-<word>` (`paraules.<word>`), `p-n<n>` (level n's `nom`), `sis-pregunta` (level 3's `pregunta`); `sis-pre1`,
  `fs-pre3`, `eq-pre5` (`prerequisits` of `op.equacions.n3`, `op.mcd-mcm`, `op.fraccions.suma3`);
  `sk-fra-suma-multiple` (`skills.json` title); `r-<resource id, «.» → «-»>` (`resources.json` label);
  `op-sistema`, `op-operacio` (operacions, the level tests' counters: `js/sistemes-equacions/sistemes-equacions.js`,
  `js/fraccions/fraccions.js`; a change there needs an operacions ZIP).
- **Closed:** «Maryam · Valoració, Fraccions i Sistemes» (slug `04e0ece4-5ca7-4617-a6d5-98e75c85a2de`, version 69).
  Text reviews of versions 65, 66, 68 and of Percentatges and «Canviar de tema»: applied (none saved a change for
  version 68). Older artifacts: the former handout, `docs/arxiu/HANDOUT-v68.md`.
- **Last closed (decisions):** «Mates-PRO · Revisió UX/UI (versió 81)», https://claude.ai/artifact/4wekZfGrQGxzkf9LkgSZPC,
  slug `1fecd830-cb20-487b-ae83-d7568e85317f` (ids B1–B4, T1, K1–K4, E1–E7, P1, M1): applied in version 82.
- **Planning:** «TOP-Mates · Things to do», https://claude.ai/artifact/D3E5PMcj582f4DA6ohEMj9, slug
  `617d35a7-c953-45fa-9736-3f9b8aff9964`, db `tasques` {columna: ara|despres|idea|fet, ordre, titol, detall, qui,
  repos, quan}; every `db_write` on an existing doc needs `ifVersion`.

## 4. How to deliver

- **ZIPs only**, one per repository (`GUIA-…zip`, `OPERACIONS-…zip`), paths from the repo root, built against the
  current `origin/main`: `git fetch` first; if `main` moved, rebuild on it. Zip the files of `git status --short`
  (new files too). David uploads them to `_uploads/`; the workflow `unzip-upload.yml` runs `npm run test:full` on
  the result and keeps nothing if it fails, so every ZIP must pass it. It never deletes: a file removed from the code
  is deleted by hand in GitHub's web UI (give David the steps). Say the order when there are several ZIPs (a sibling's
  first when guia needs it).
- **Do not explain** to David how to upload a ZIP or write a commit message (he asked); give numbered copy-paste steps
  for anything else in git.
- **Engine or dialog refactors** (`OPTIMIZATION.md`): also `npm run golden` (~9 s): the golden node-path traces must come
  out byte-identical (`ARCHITECTURE.md` §10). It is not in `run-all.js`.
- **While iterating:** `npm test` (fast tier, ~10 s). **Before a ZIP:** `npm run test:full` (all lines must pass; with
  `CAPITOLS_RAPID=1`, as the upload gate runs it, about 80 s; without it the walk of every path of `tests/capitols.mjs`
  adds minutes and is left to the nightly run), `npm run lint` (0 errors),
  `npm run format` for `js/`; the browser walks (Python Playwright), with the server started in the same shell command:
  `(python3 tests/navegador/servidor.py . 8765 > /tmp/serv.log 2>&1 &); sleep 1.5; python3 tests/navegador/escenaris.py`
  (also `capitols.py`, `paraules.py`, `menu.py`), then `pkill -f "servidor.py . 8765"`. The server applies `_headers`.
- **The contract with operacions and repas** (ARCHITECTURE §7.5): a change to the clock, the return or the level
  test's rule → `node scripts/contracte.mjs`; the new `tests/contracte-guia.json` goes, unchanged, into both siblings'
  ZIPs.
- **Every summer**, before the course starts: the next school year as a new entry of `cursos` in
  `content/calendari.json` (David gives the dates; keep the old entries). From 60 days before the last `fi`,
  the test runner prints a loud warning (never a failure).

## 5. Direction learned the hard way (do not undo)

- **A dialogue, not a quiz.** The student's answers are phrases about themselves («Ho he fet a classe, però no ho
  recordo massa bé»), never answers to maths questions; Maryam never asks where the difficulty is: an activity finds it.
- **No question bank of its own.** One was built (130 multiple-choice probes) and rejected by David as a low copy of
  step-quiz with absurd distractors (git: commit 67061bf). Every measurement happens in a sibling site and comes back.
- **Phase 1 has no AI**; the layers (pure engine → intents → narrator → screen) let phase 2 swap in an AI narrator
  without touching the engine (ARCHITECTURE §9).

## DOS style («MS-DOS 1988»)
Optional look (`guia:estil`, `html[data-estil="dos"]`): `js/ui/estil.js` (persistence), `js/ui/dos.js` (pure renderer: same views and `data-acc` as `screen.js`, drawn on an 8×16 character grid), `js/ui/dosPantalla.js` (shell: menu bar, status bar, block cursor, dialogs, «Obrint l'activitat…»), `css/dos.css` (all rules scoped; the activity layer `.capa` is untouched). Tests: `tests/dos.js`. Decisions: `docs/estil-dos.md`.
