# PLAN — `guia` (tutor «Maryam»): master plan of the pending work

Audience: a cold-start Claude. Talk to David in Catalan; every `.md` is English. This file is the **index and the
order**: it owns *what comes next and in which ZIP*. It owns no detail. Each stream keeps its own tracker, which owns
the *how* and the per-step status:

| Stream | File | Owns |
| ------ | ---- | ---- |
| M — MS-DOS look | `MS-DOS.md` | closing version 113 (unverified when released) |
| O — David's five observations | `OBSERVACIONS.md` | steps S1…S11 (guia + operacions) |
| R — code/doc optimization | `OPTIMIZATION.md` | tasks Q/A/L/D, progress log §1b |
| B — stable beta | this file §7 | review «Auditoria v101–v136» (points B, T, V, R, C, E, U), Beta 1 |
| (backlog) | `TODO.md` §D, `HANDOUT.md` §1 | recu / cb / calc, review blocks, pilot |

Read order for a cold start: `HANDOUT.md` → `CLAUDE.md` → **this file** → the tracker of the step you are on.
The code is ground truth; where a document disagrees with it, fix the document. Plan revision: **P15 (2026-12-21)** (review «Auditoria v101–v136»: the road to a stable beta, §7; ZIP 1 done).

## 0. Immediate work

**2027-01-01: the new course: MaryamD and the teacher** (David). MaryamH is paused (`docs/MARYAMH.md`). His words: «mantenim la web "guia" com a web estàtica sense identificador, sense usuari, sense IA. Seguirem amb el mètode del codi que obté
l'alumne i que m'envia a mi a través d'un google form amb el seu usuari de correu de l'Institut»; «proposar millores i noves funcionalitats per tal que l'acompanyament de MaryamD sigui més ric, i m'has de millorar molt el "analitzador" […] per
tal que jo pugui donar "indicacions" a MaryamD a través d'un codi que els alumnes han de carregar al web. Aquest codi porta indicacions meves personalitzades per aquell alumne, a partir del que jo he observat en el full de càlcul que em dóna
"analitzador"». The seed is the teacher's link (`js/engine/encarrec.js`: topic, step, message). **Twelve proposals with him:** artifact «Maryam sense IA: les teves indicacions i un analitzador nou», https://claude.ai/artifact/7LTzCUyEjBzjrYnTRp8GAB, slug
`334e982b-3496-448d-9310-1d4a63af0f38` (private to his account; db `respostes/<id>` his, `repliques/<id>` Claude's; its `NOTES.md` has what was tried). A: a button that opens his Google Form with the code written, one link for the whole class
(each Maryam opens only her own part), what an instruction may ask, «una equació teva». B: a table that fits in a decision (what fails, with a real answer; what Maryam would open by herself), a proposal for each pupil by fixed rules. C: the
examples of each slip at once, «aixecar la mà», what he had said yes to for the AI. D: the calendar. **Nothing is built before his answers.** The experiments behind it: `node tools/indicacions/prova.mjs enllac | equacio | classe | refes | regla`.
**Accepted by David the same day** (from a brief of another AI that he shared, not a plan to follow; already in the points): one instruction a week for each pupil, plus his phrase; the right answers count too (propose the example of a slip when it
came on two different days and the last two were not both right at the first attempt); its effect counts from the next day on; an oral question for each pupil in the solutions of the class paper; the button copies the code and opens the form, so
that the code is never in an address. And the box of the examples (`docs/MARYAMH.md` §3): every box has x apples. Nobody pastes a real code into an AI.

**His answers to the twelve proposals (2027-01-01), and the four steps.** «Penso que estem en el moment MÉS IMPORTANT del projecte. Per tant: step by step, being smart, always with the big picture in mind, always human in the loop»: **one step at a
time; the next one starts only when he has tried the one before.**

| Point | Decision |
|---|---|
| A1 | **No button and no link to his Google Form**, on the site or in the repository (both public): «aquesta web és oberta a tot el món». The pupil copies the code as today; the form's link is in his Classroom |
| A2, A3 | One link for the whole class. The session starts with his instruction; the only exception, what already came out right twice in a row |
| A4 | Four instructions: the example of their slip (`exemple`), a base (`base`: signs, brackets, algebraic language), the step (`pas`: stay, skip, go back), harder exercises (`reptes`). And **one fixed message**, never free text: «Has de parlar amb el professor tan aviat com puguis». Not wanted: an equation of his, a free phrase, the board, short sets, a test's date, days and minutes |
| B1, B3, B4 | The table of the mock-up, by latest session. He chooses on the page; the table can be copied to his Google Sheet. Also who has not sent the code, and each slip week by week. Not: groups, a paragraph for the family |
| B2 | A proposal for everybody by fixed rules, with its reason: «una mena de "proto-IA", però no és una IA». If the example did not help: the base, and then «que parli amb tu» |
| C1, C2, C3 | The example by itself when a slip comes twice. «Vull que m'ho expliquis a classe». The eight points of the survey, one by one: «No sé com començar», every topic sends its wrong answers, 3 + 2, «On t'encalles?», the board after many days away, the more basic slip first, the scheme 3x = 12…, a fact at the start |
| D1 | The calendar below |

| Step | What | When | State |
|---|---|---|---|
| 1 | The new table: read the Form's sheet as it is, one row per pupil, what Maryam would open next, who has not sent the code; an invented class to try it | before Friday 15 January | **done, version 168**. He tried it on his phone: «En general és un funcionament bo, però jo he de llegir massa encara», and asked for five soft colours and everything in a table: **version 169**, accepted: «Endavant amb el pas 2» |
| 2 | Proposals with their reason, each slip week by week, copy the table to Google Sheets, an oral question for each pupil in the solutions of the class paper | before Friday 15 January | **done and accepted, versions 170 and 171**: «Les propostes de la taula ja em van bé» |
| 3 | Maryam understands the class link (four instructions and the message); «Vull que m'ho expliquis a classe». He tries it first, as if he were a pupil | Monday 25 January | **first half done and accepted, version 172** («Tot ok. Endavant»). **Second half done, version 173**, and online. What it was: below |
| 4 | The examples by themselves, the eight points of C3, ½x = 8 | February | **started** («Comença pas 4», 2027-01-02), in six ZIPs: below |

**Step 4, in small ZIPs** (Claude's order, told to David; each one when he has tried the one before, and none that changes the pupils' screen from 11 to 25 January):

| ZIP | What | Where | State |
|---|---|---|---|
| 4a | The example by itself when a slip comes twice (C1), the more basic slip first (C3.6) | guia | **version 174**: he has to try it and read one sentence |
| 4b | «No sé com començar», a button that shows the first step (C3.1); «On t'encalles?», asked with buttons and answered with an example (C3.4); and the examples with the numbers of the pupil's own equation when they fit | operacions, guia | |
| 4c | Sets of 3 exercises of what fails and 2 of what comes right (C3.3); after many days away, first the board (C3.5) | operacions, guia | |
| 4d | ½x = 8 and −⅓x = 12 at step 1 (`docs/temes/TOPIC-EQUACIONS.md`; measure first that step 1 is no harder for beginners), with the scheme 3x = 12, −3x = 12, ⅓x = 12, −⅓x = 12 (C3.7) | operacions, guia | |
| 4e | Every topic sends its wrong answers, not only the equations (C3.2) | operacions, guia | |
| 4f | The session starts with a fact, if there is one worth it (C3.8) | guia | |

**Step 3, second half** (version 173; details: `docs/architecture/learner-model-analyser.md`, «What came of an instruction»): (1) what came of last week's instruction, behind the row and in the proposals: the code already brings `indicacions` (`que`, `dia`, `feta`, `sabuda`); only what the pupil does from the next day on counts; if the slip came
back after its example, the base; if after the base too, «Que parli amb tu» (B2); (2) «Vull que m'ho expliquis a classe», beside «No l'he pogut fer» (C2): no text, it travels in the code, and the table marks the pupil with the equation where they got stuck. **Later, if he wants it:** the
examples with the pupil's own numbers when they fit (positive coefficients; a number taken away, «ens mengem tres pomes»), as he was told in the artifact.

Until 25 January nothing changes on the pupils' screen, but for that answer (version 173), there from the first day of the pilot if he uploads it before the 11th. Still to be tried by him: the link in a Classroom of his, a Chromebook, the table in a real Google Sheet. Legal note given to him: fixed rules written by people are not an AI system (recital 12 of Regulation (EU) 2024/1689), but a code beside an e-mail is still a minor's personal data: the form and the sheet
stay in the school's Google, and are deleted at the end of the year.

**2027-01-01, v167: the class exercise on paper** (David, P5 of the survey). One ZIP: guia, before Friday 22 January. Also open: he corrects the ten examples, now for MaryamD; **in February, not before: ½x = 8 and −⅓x = 12 at step 1**
(`docs/temes/TOPIC-EQUACIONS.md`), an operacions ZIP and then a guia one.

**2027-01-01, v166: all well done at the second attempt is never a step back** (David, from the survey for MaryamH, `docs/MARYAMH.md`). Two ZIPs, independent of each other:
operacions (numbers only in every box), guia. Next: he reads the new sentence with `?frases=1`; from 11 to 25 January, the pilot, with no change for pupils; then `docs/MARYAMH.md` §9.

**2026-12-31, v165: the five changes of the pedagogical audit before the pilot** (David; CHANGELOG 165). Two ZIPs: operacions, guia. Next: he reads the new
sentences with `?frases=1`: the hints of the equations, the boards with the reason open and «ja has vist com es fa, pas a pas».

**2026-12-30, v164: the question of the sign, one attempt** (David). Two ZIPs: operacions, guia. Next: he reads the new sentences with `?frases=1`.

**2026-12-30, v163: the simulator checked against the real pages; `/?simulador=1`.** One ZIP: guia. Known limit: its times are the personas' (12–40 s a question,
by level), not each topic's: a system takes it a quarter of the 10 minutes planned.

**2026-12-29, v162: the flexible first activity of the six topics that were missing** (David: «continua»). Two ZIPs, in this order: operacions, guia.
Next: he tries them and reads the few new sentences with `?frases=1`; January's pilot topics.

**2026-12-29, v161: David's sentences of Nombres enters and 2n grau** (`?frases=1`). Two ZIPs, in this order: operacions, guia. Next: he tries the four topics;
then the other six get the flexible first activity, with these sentences (v162).

**2026-12-26, v160: the flexible first activity of Nombres enters and Equacions de 2n grau** (David: «Ja pots modificar…»). Two ZIPs, in this order:
operacions, guia (repas has no change). Uploaded the same day (operacions `32944ed`, guia `365736a`). The other six topics start with their level test.

**2026-12-25, v159: how many exercises there will be** (David, after uploading v158: Maryam and the first activity of every topic say it; a ceiling of 8 for
the flexible one). Uploaded the same day (operacions `5b4ded2`, guia `bdb3045`).

**2026-12-25, v158: the flexible first activity of Percentatges** (David: «m'interessa mirar com funcionen dos temes diferents») and **the sentence
review on the page, `?frases=1`** (David: no artifact). Uploaded the same day (operacions `f91f63d`, repas `3b762fc`, guia `569f196`). Next: David tries
both topics and reads their sentences there (new: Percentatges' masculine ones, and Equacions' 12 + 9 equivalent ones), and pastes the JSON;
then, if both work, which topics get it (`learner-model-series.md`, «A new topic»).

**2026-12-24, v157: the flexible first activity of Equacions** (features lane, approved by David for before the pilot). The class test before and
after the pilot (S3) is David's.

**2026-12-22, v153:** a topic left with «Canviar de tema» goes on where it was (CHANGELOG). Open for David: «Prefereixo tornar a començar» loses the test's level.

**2026-12-22, v152:** David's three remarks trying it: the strip is empty until an activity is done; in operacions (`1-OPERACIONS-no-recordo-res.zip`), «No recordo res» goes away while only «Següent» is left, and two Δ captions in the singular.

**2026-12-22, v151:** the second round of that review: D8 (the teacher's link opens a locked topic), D9 (two wordings), and 9 sentences in operacions (`1-OPERACIONS-frases-recta-delta.zip`). Nothing of it open.

**2026-12-22, v150: three topics** (features lane; reviews «Maryam · Temes nous» and «Maryam · Textos dels temes nous»): Nombres enters, La recta, Equacions de 2n grau, with `1-OPERACIONS-tres-temes-maryam-v150.zip`. Next, his «Més endavant»: Expressions algebraiques, Identitats notables, Inequacions, Radicals, Proporcionalitat (waits for N1). Not wanted: Probabilitat.

**2026-12-22: «Beta 1»** (version 149 + ZIP 15: the operacions copies; CHANGELOG «Beta 1»). From here, §7's rule: in the beta lane only fixes, each with its test. Open for David: the pilot (`docs/FASE2-GENER.md`), new topics (`node scripts/nou-tema.mjs`), after the pilot P2, I3, I2.

**2026-12-22, v149: ZIP 14 done** (the nightly's red: the end screen at 1280×600 with a wider font). Next: «Beta 1» (§7 step 7) after one green nightly run.

**2026-12-22, ZIP 13 done** (no version: E2, one file per topic; D3's texts approved as they are). Next: «Beta 1» (§7 step 7).

**2026-12-22, v148: ZIP 12 done** (D3, the teacher's link). Next: the sentence review of its new texts, then E2 (ZIP 13), then «Beta 1».

**2026-12-22, v147: ZIP 11 done** (David's review of the new texts). Next: D3 (designed below, §7), then E2, then «Beta 1».

**2026-12-22, v146: ZIP 10 done** (§7 step 6b: D2, D1, C3, C5). Next: the operacions ZIP (A1, A2, C4), then one sentence review of every new text (I4, A1, A2, D1, «No recordo res», the analyser's label, the strip's name), then E2, D3.

**2026-12-21, v139: ZIP 3 done** (§7: U1, U2). Next: §7 step 4 (T5, David on the GitHub web), step 5 (checks), step 6 (texts).

**2026-12-21, v138: ZIP 2b done** (§7: comments only).

**2026-12-21, v137: review «Auditoria v101–v136», ZIP 2 done** (§7 step 2).

**2026-12-21, review «Auditoria v101–v136», ZIP 1 done** (no bump: tests, tooling, docs; T1–T4, T6, R1–R3, C1, C2 of §7). Next: ZIP 2 (version 137) of §7.

**2026-12-21, D1 done** (`ARCHITECTURE.md` split: core + `docs/architecture/`, docs only, no bump). Next: ask G1-a (wire `golden` into the gate?) and check the definition of done of `OPTIMIZATION.md` §9; then the pending browser checks (S8–S11). Before: **v136, L4 and D2 done** (proposed to David, not done: a test of the §2 import table).

**2026-12-21, v135: S11 done** (effort strip). Pending: David checks it in a browser (six avatars, light/dark, phone), confirms the goal of 90 min and the label «Esforç acumulat»; `tools/aran` table of S10. Next: P6.

**2026-12-21, v134: S10 done** (D6 = (a); clean test with nothing above = one set; minutes stay after the test). Pending: `tools/aran` before/after table (weak path Aran-4/5 first; compare `main` before v134 with v134), David to try it in a browser, and the S9 board / S8 point 4. Next: S11 (needs D7–D10).

**2026-12-21, v133: S8 done** (not yet checked in a browser; reports of S8 point 4 pending). **S9 done in `operacions` only** (`OPERACIONS-S9-exemple-primer.zip`; D5 = (a); guia stays at 133, no vendor refresh: Potències' board and controller are not vendored: only `math-engine.js` and `reptes-nous.js` are, and they did not change). Also done in `operacions`: Potències repte 3 now costs an attempt on «Mantissa/Exponent incorrecte» (`OPERACIONS-repte3-intents.zip`, upload it after S9). Next: S10 (needs D6); David still has to try the S9 board and S8's point 4 in a browser. Open audit items of the hint-first rule (`percentatges`, `sistemes-equacions`, others unverified) are in `operacions` `PENDING.md` §2c.

## 1. Rules that bind every step (from CLAUDE.md / the trackers; restated only where the plan depends on them)

1. **One step = one ZIP**, shown to David before the next one. ZIP root = repo root, no wrapping folder, no `.github/`.
   Order when two repos change: **operacions first, then guia**.
2. **Propose before implementing; wait for David's OK** wherever a step lists a *Decision* (§3). Questions go through the
   multiple-choice dialog (AskUserQuestion), grouped (≤ 4), recommended option first with «(Recomanat)». **5 or more points
   to decide at once → a review artifact**, not chat. Student-visible text → sentence-by-sentence review artifact first.
3. **Behaviour-preserving refactors (stream R) and behaviour changes (streams M, O) never share a ZIP.** A bug found
   inside a refactor is reported, not fixed there.
4. **Golden is the contract of stream R**: `npm run golden` must say «Golden correcte» after every engine/dialog ZIP, and `node tests/aran-fixat.mjs` («Simulació fixada correcta») after every ZIP that touches `js/simulacio/`, and `node tests/pantalles-fixat.mjs` («Pantalles fixades correctes») after every ZIP that touches `js/ui/screen.js`, `js/ui/postit.js` or the templates, and `python3 tests/navegador/pinta-fixat.py` («Pinta fixada correcta», server started in the same shell command) after every ZIP that touches `pinta` of `js/app.js` or what it calls (by hand, like the golden), and `node tests/dos-fixat.mjs` («DOS fixat correcte») after every ZIP that touches `js/ui/dos.js` or the templates.
   Only S10 may rewrite the fixture (`node tests/golden.mjs --escriu`), and only deliberately.
5. Gate before delivering: `node scripts/bump.mjs` if a served `.js`/`.css` changed (`--empremtes` if files changed after
   the bump), `npm run test:full`, `npm run lint` (0 errors), `npm run format` only on code you add (§6 F1 of
   `OPTIMIZATION.md`), browser walks in `tests/navegador/` (they stop at `[data-acc=anat]` in Claude's sandbox even on an
   untouched tree: David runs them; say so in the delivery message).
6. Commit messages never contain `[skip ci]`, `[ci skip]` or `[cf-pages-skip]`.
7. **Parallel work:** David edits the repo while Claude builds (versions 109–113 interleaved three streams). Before
   building any ZIP: `git fetch` + compare `js/versio.js` (`VERSIO`) with the plan's last-known version; a ZIP overwrites
   every file it contains (the bump alone touches ~32). A ZIP that would take a version already on `main` is rebuilt
   cumulatively (as `GUIA-A2-jasap-v112.zip` did) and says so.

## 2. Bookkeeping every ZIP must do (the «done» definition)

A step is not finished until, **in the same ZIP**:

- its own tracker is updated (`OBSERVACIONS.md` status table, `OPTIMIZATION.md` §1b row + revision log + header
  revision, `MS-DOS.md` task list) **and the status table of §4 below**;
- `CHANGELOG.md` has an entry, newest first, same style as the existing ones:
  - a ZIP that changes a served file: `## Version N (YYYY-MM-DD) — title`;
  - **a ZIP that changes no served file (tests, docs, tooling): `## Sense versió (YYYY-MM-DD) — title`**, no bump.
    (David's decision, 2026-12-20: it overrides the older «no CHANGELOG entry for tests/docs-only ZIPs» sentences in
    `OPTIMIZATION.md` §1b and its history rows.);
- `HANDOUT.md` §0 gets its one line when the page version moved (it had stopped at version 110 while the code was 113);
- README/ARCHITECTURE/`docs/temes/TOPIC-*.md` follow any behaviour or structure change (CLAUDE.md «Documentació»).

## 3–4. Phases P0–P6 and their status: done

All seven phases of 2026-12-20 (P0–P6: version 113 closed, the end screen, the refactor, operacions content, S10, S11,
comments and documents) are done; their plan and status table are in `docs/arxiu/PLAN-fases-v145.md`. The road to the
beta is §7.

## 5. Backlog (not scheduled; do not start without David)

- `MS-DOS.md` §2.5: device-only checks (VoiceOver/NVDA, real phone with virtual keyboard, return from the activity layer,
  keyboard-only flow, `prefers-reduced-motion`, the day line with a progress bar).
- `TODO.md` §D: recu (David's review of the 108 new skill titles), then cb (return protocol, error codes, `ORIGENS`), then
  calc. cb and calc are sibling-repo work: ZIP order sibling first, guia after.
- `HANDOUT.md` §1: review blocks 3–5 of «L'Aran i la coherència tutorial», E9, the postponed points of the first review,
  texts never put to David (item 7), the January pilot (`docs/FASE2-GENER.md`), undoing the pilot simplifications
  (`PILOT_SIMPLE = false`, «Sèries», 6/9/12).

## 6. Decisions recorded (David, 2026-12-20)

- General order: P0 → P1 → P2 → P3 → P4/P5 → P6 (this file).
- The master plan lives here, `PLAN.md` at the repo root.
- `CHANGELOG.md`: an entry for every ZIP; ZIPs that change no served file use the heading `## Sense versió (date) — …`.

## 7. The road to a stable beta (review «Auditoria v101–v136», David, 2026-12-21)

Two independent audits of `8354378..0cc6a0d` (v101→v136) were compared and checked against the code; David answered the
26 points of the review artifact (claude.ai artifact 41d34db1-791c-41f2-838d-e18f7456daed; answers in its db `respostes/*`,
Claude's replies in `replica/*`): all **yes**. Findings in short: the refactors hold (golden with S10 off = v101 byte for
byte); the by-hand checks had drifted (three browser suites red, none in the gate); one real defect family: «of the season»
decided by date (`franja`, `fet`, `encaraNo`, `fetAbans`, `segurALaProva`, `errorOpcions`), while `codiric.js` and
`informe.js` already use the season number.

**Goal (David):** a stable beta before the January pilot = every check green (gate, nightly, `npm run a-ma`), no known
defect open, documents true, student texts reviewed by David, a version labelled «Beta 1»; after it, only fixes, each
with its test.

**Two lanes (David: no feature freeze).** The beta lane has priority. Rules: never two ZIPs at once (each built on the
`main` the previous one left; beta first); until ZIP 2 has landed, a feature touches neither `js/engine/` nor
`content/dialogs/` (data-only features, such as new topics or E9, may go on); every feature ZIP passes the gate (golden
included) and `npm run a-ma`; new student texts of features wait for the one sentence review before the beta.

**Comments (David, R4):** minimal comments; code that keeps growing must not be over-commented. ZIP 2 cleans the
comments of `js/` and `css/` with that measure (what a reader needs to use or change the code; no history, no restating).

| Step | ZIP | Points | Status |
| ---- | --- | ------ | ------ |
| 1 | ZIP 1, no bump | T1 `pinta-fixat` without `#franja`; T2 `escenaris.py` live output, S2 with motion, scenario 3 as today, minutes 7→6 (130/130); T3 `tests/navegador/comu.py`, `paraules.py` paused while `PILOT_SIMPLE`; T4 golden in the gate; T6 `npm run a-ma` + `tests/estat.js`; R1 fixtures without version + `tests/fixtures/registre.json`; R2 `scripts/operacions.mjs` refuses a dirty tree, ORIGEN `9cc23fd`; R3 stale docs; C1 CSP set equality; C2 strict `bump.mjs` | **done** |
| 2 | ZIP 2, version 137 | B1 strip by season number; B2 one helper `deLaTemporada` for every «of the season» (engine, `codiric`, `informe`); B3 `#prova` questions carry `intents`; V1 the S10 cases without a test; T2 scenario 3 again after B3; R4 comment cleanup (rule above); C3 dead code, `repetit` shadowing; E1 strip hidden in the DOS look; E2 keep 90 min, label to `templates.ca.js`; E4 a visible font credit line in the DOS footer; E3 `/prototip/*` CSP block so the mock works on the web | **done** (without R4, moved to 2b) |
| 2b | ZIP 2b, version 138 | R4: the comment cleanup of `js/` and `css/` alone (comments only: AST-identical, golden unchanged), so that it can be reviewed apart | **done** |
| 3 | ZIP 3, version 139 | U1 no typing dots: the next bubble appears empty at its final size, then fills (same timings; none under reduced motion); U2 one Apple-style switch «Estil MS-DOS 1988» (off = modern, default; track in the student's colour, `--v`; in the DOS look `[X] MS-DOS 1988`, and getting back to modern must be easy and obvious, David) | **done** |
| 4 | David, GitHub web | T5 nightly: `aran-fixat`, `pantalles-fixat`, `dos-fixat` + a Playwright job for the browser suites (YAML given by Claude) || **done** |
| 5 | ZIP 4, version 140 + David | V3 `tests/navegador/franja.py` (3 widths × 6 avatars × 3 states); V4 «Obrint» one at a time; V2 `tools/aran` fixed + the S10 table (no change on the weak path); real phone, screen reader, keyboard, web: David, artifact «Guia: comprovacions per a la beta» (`54c13faa-ba2c-4f5b-8be5-f922a7f21963`, 17 checks + D1 S10, D2 the strip's spoken %) | **done** (David's checks: CHANGELOG v141; phones are not a target) |
| 6 | ZIP 5, version 141 | every student text never reviewed: artifact «Guia: textos per revisar abans de la beta» (`be8d50e0-3a32-4002-98f0-7ffd550c0da0`), 6 of 41 changed; D2 spoken %, strip 17 px, the switch's knob | **done** |
| 6b | ZIPs 7–12 | David's audit decisions (CHANGELOG v142; details in `docs/AUDIT-v140.md`), one ZIP each: **7** P1 + E1 + C2 (**done**, version 143); **8** P3 (**done**, version 144); **9** «No recordo res» (**done**, version 145); **10** D2 + D1 (analyser), C3 renames, C5 docs, flaky `eines.py` (**done**, version 146); **operacions** A1, A2, C4 (A3 done with «No recordo res») (texts to sentence review first, with I4); **E2** one file per topic (**done**, ZIP 13, no version: `content/temes/`, `scripts/temes.mjs`, `scripts/nou-tema.mjs`); **D3** (**done**, version 148; design below); **«No recordo res»** (David, 2026-12-22): **done** (version 145 + operacions; the button's text and the analyser's label still to the sentence review) | **done** |
| 7 | after 6b | «Beta 1»: CHANGELOG, HANDOUT, a git tag | **done** (2026-12-22; tag `beta-1`) |

### D3 — the teacher's link (David's decisions, 2026-12-22; built in version 148)

- **What it fixes:** the topic, optionally the level, and an optional short message from the teacher. Nothing else
  (minutes and an exam date were offered and not chosen).
- **How it reaches the student:** a link `guia.step-quiz.net/?…` with the configuration inside; the student only
  clicks it. Made in `analitzador.html`, in a new section (topic, level, message → «Copia l'enllaç»).
- **The student cannot change it:** while the link's configuration holds, the topic choice and the topic change are
  closed; only a new link from the teacher replaces it.
- **Another topic in progress when the link is opened:** it changes now (the current season closes as `canvi-tema`,
  as a topic change does today, and stays in the analyser), and the link's season starts.
- **A level in the link:** no level test; the season starts at that level (as a corrected placement).
- **The message:** Maryam says it once, the first time the link is opened; after that, the usual Maryam.
- **To settle while building:** the continuation code (`codiric.js`) must carry the configuration, so that another
  computer keeps it; the analyser shows it in the student's report; opening the same link again changes nothing.
  Any new student-facing text (the message's frame, a closed topic choice) goes to David's sentence review.

