# guia: the topic «Percentatges» — implementation plan

**Audience:** a cold-start Claude in `step-quiz/guia`. Read `HANDOUT.md`, then `ARCHITECTURE.md` (§3–§5, §7), then
this file. Talk to David in Catalan; this file is English. **Status: approved by David (all 18 points of the review
artifact). Block A (content, engine, tests; topic not offered) is built in page version 61** (CHANGELOG); the first-day
turns of the topic, its option in `triaTema` and «Canviar de tema» are block B, **built in page version 64**
(CHANGELOG; ARCHITECTURE §4.1 «Choosing and changing topic»).
Differences from this plan, as built: the calc worksheets come lowest step first; the ÷100 detour's micro-activity has
its own skill `pct.centesimes` (with `pct.concepte` it would end at once for a student who masters step 1); the repeated
step holds for the whole of chapter 1's day. The code is ground truth: where this plan and the code disagree, re-check
the code and tell David.

**The first day since page version 158 (David, 2026-12-25): the flexible first activity, not a level test.** His words:
«Acaba percentatges, perquè m'interessa mirar com funcionen dos temes diferents»; asked how the topic should start (a
dialog), «Amb la sessió flexible». Everything about the activity decided for Equacions holds here
(`docs/temes/TOPIC-EQUACIONS.md`, 2026-12-24; `learner-model-series.md`, «The flexible first activity»): the same rules, at most
8 exercises (version 159), the same two sentences before an exercise, the same answers at the end of an explanation, no result told. What is its own:

| What | Decision | Where |
|---|---|---|
| Steps | The ladder's 1–6, all of them (the level test asks only 1, 3, 4 and 6): 20 % of 80 → 12 of 40 → 45 € up 20 % → 60 € down 20 % → the price before → two changes in a row | operacions `js/percentatges/primera-families.js`: ten problems a step, clean numbers, never the answer of the one before |
| The answer | One number, by any path (David's rule for the sets, 2026-12-18; applied here by Claude and told to him): a first step «Expressa 20 % com un decimal» would give the method away before knowing whether the student has one | `problema(familia, pas)` |
| Half solved | The same problem step by step, as the sets ask it, with the first step done (the decimal, the quotient, the factor; the two factors in step 6). From step 1 on: its problem has two steps, an equation 3x = 12 only one | `problema(…, { aMitges: true })`, `nous`; `mitgesDes` 1 (Equacions, 2) |
| Words | Masculine («un problema»), never what the next one brings; `unaAltra`: «un altre» | operacions `js/percentatges/primera.js` `TEXTOS`; `tema.primera.paraules` |
| Sets and boards | Unchanged: their problems are the activity's with less clean numbers, no longer ones, so no simple openers and no `neta` board (as in Equacions). C3, M1, M2 and P3 hold | — |
| The level test | `op.pct.prova` stays the season's last test; `provaEscala` is for it | `tema.prova` |

It replaces what had been approved on 2026-12-24 and never uploaded («Mesura, però no ensenya»: an explanation and a guided set when a
step of the level test did not come out). Simulated (`js/simulacio/`, invented numbers: good for comparing; 300 first days a
persona, Aran-1 … Aran-6): it takes 3–10 minutes (the level test, 3–6); it starts the student within one step of what they could do
that morning 100, 44, 85, 93, 60 and 97 % of the times (the level test, with one or two problems a step and none of steps 2 and 5:
98, 38, 36, 89, 52 and 89 %; the rest, nearly all, too high: in the activity, partly what they have learnt on the way), and the season ends
at about the same level.

**The ladder since page version 95 (David, review «Coherència de les tres webs germanes», 2026-12-18, artifact
https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip; it overrides §1–§2 below and version 86's order):** 1 calcular el %
(`op.pct.calcul2`), 2 quin % és (`op.pct.part`, prerequisite `op.pct.decimal`), 3 augments (`op.pct.augment`), 4 rebaixes
(`op.pct.rebaixa`, calc «un descompte»), 5 preu d'abans (`op.pct.preu`, calc «IVA inclòs»), 6 encadenats
(`op.pct.encadenats`, calc «dues rebaixes»), 7 problemes (repas Full 6 aplicacions, with the student's yes). The abstract
step «fracció ↔ decimal ↔ %» is out (David: «decimal-percentatge … sempre en el context de calcular un percentatge o una
variació percentual, i no en abstracte»). Level test: steps 1, 3, 4, 6 (2, 2, 1, 1 problems). The review worksheet from
step 5. Words: «factor multiplicador». Block 2 (version 96): one worked example per step
(`op.resolucio.pct2a` increases, `pct2r` decreases, every board with `&maryam=1`), the decimal as the reference method
(post-it; step 1 asks the result first, any way, then the decimal as a free reading, (12 · 30)/100 = ▢ · 30, and its
board ends the proportion with «Expressa 12 % com un decimal: 0,12»: David, 2026-12-18, «Aran may know (12 · 30)/100
without knowing that 12 % = 0,12»), the factor asked in the first
question of every set of steps 3–4, the ÷100 reinforcement in context (`op.pct.decimal.calcul` for steps 1–2,
`op.pct.decimal.variacio` for 3, 4, 6), VAT in the statements (the third question of the increases and of the price
before).

**David's decisions of 2026-12-14, evening (after his own page version 61 landed on `main`: the audit «Maryam i els
cinc Aran», `docs/FASE2-GENER.md`).** They override the rest of this file where they disagree.
- The block A commit on branch `claude/vigilant-maxwell-mwc0e2` (a3c8d52, numbered 61) was built on version 60 and is
  **not** on `main`; its `GUIA-v61.zip` must never be uploaded (it would undo `main`'s version 61).
- Order: the other session delivers version 62 (B1, E2, E4) first; then block A is rebuilt on top of it as
  **version 63** (re-apply this branch's diff by hand, re-run every test, re-bump). Check then: E2 sets
  `PER_NIVELL_PROVA = 3` for the equations (percentatges keeps `provaEscala.perPas = 1`); E2.1 (the test only once per
  topic) and B1 («tema acabat», which offers the second topic) touch the same code as `repeteixDarrer` and the
  `final` step.
- C3's «up to 4 step-by-step questions if the test does not come back» is **dropped**: as for Equacions since P5,
  the level test cannot be skipped and has no student-reported result.
- `OPERACIONS-percentatges.zip` may be uploaded now (independent of guia). The other session's operacions ZIP for E2
  must be built from operacions `main` after it: both touch `README.md`, `PROJECTS-TECHNICAL-REFERENCE.md` and
  `tests/run-all.js`.
- The texts' review artifact «Maryam · Textos de Percentatges», https://claude.ai/artifact/Man7WCvAw2aoAy2YrEFsKU,
  slug `a6ae1e73-5b88-4690-9337-cdbd3e894f17` (93 sentences; db `canvis/<clau>` {clau, grup, original, nou, quan},
  `comentaris/<grup>`, `replica/<clau>`) stays separate from «Totes les frases de la Maryam».

**Texts approved by David on 2026-12-15 for block B** (artifact «Maryam · Textos de Percentatges»): the level-test
turn of the first day: «Et proposo uns quants problemes de percentatges. Si n'hi ha un que no saps fer, prem «Aquest
no el sé». Només vull saber per on començar a ajudar.»; the option of «Quin tema vols millorar?»: «Percentatges».

Sources of the decisions:
- David's artifact «Maryam · Estratègia de Percentatges». He could not export it, so its conclusions are the ids
  A1–E1 below.
- His four answers of 2026-12-14: B1 at most 4; C4 after a passed step; D1 when stalled or on ÷100; operacions by
  a ZIP from this session.

Companion file: `OPERACIONS-percentatges.md`, which lists what `operacions` must provide.

---

## 1. Decisions (as approved)

| Id | Decision |
|---|---|
| A1 | One ladder of **7 steps**. At 15 min/day each step takes ≥ 2 chapters; the season ends wherever the student got to (no promise of the top). |
| A2 | New skills `pct.part`, `pct.invers`, `pct.encadenats` (title, checks, prerequisites; student texts reviewed by David). |
| A3 | The same ladder for 3r and 4t. |
| B1 | Level test: **at most 4 problems** (steps 2, 3, 5, 6) plus «Aquest no el sé». David: «la prova de nivell NO pot tenir 12 problemes, perquè llavors bloquegem i perdem l'alumne que té inseguretat i que està fart de les matemàtiques». **The first chapter repeats the last step passed.** |
| B2 | After the test, straight into the plan of chapters. |
| C1 | Sets of 5 questions, threshold 4 (as now). |
| C2 | David builds the «Mira com es resol» of step 1 himself (see the operacions MD, Part A). |
| C3 | `nivell=2` for `calcul` and `variacio`. With Maryam, every set has at least one one-digit percentage. |
| C4 | `calc` comes in here. **After a step is passed**, Maryam offers that step's calc worksheet, once. calc returns nothing, so she asks «Ho has fet?». |
| D1 | A new micro-activity, Maryam-only: 4 % → 0,04 and «augment del 4 %» → × 1,04. It is the prerequisite of steps 1, 2, 3 and 6, used after 3 weak sets. It also runs when a set shows the ÷100 error twice. Steps 4 and 5 keep their prerequisites (fractions, one-step equations). |
| D2 | Spaced review at 2/7/21/60 days (as now). |
| D3 | Consolidation: repas Full 6, block «El factor multiplicador», from step 5. |
| D4 | The ÷100 error gets its own code. |
| D5 | No advice per error. |
| E1 | «Canvia de tema» in the menu, with confirmation. |

## 2. The ladder (`content/temes.json`, topic `percentatges`)

| n | `nom` (student hears it at season end: «Ara ja …») | skills | `practica` | `resolucio` | `prerequisit` |
|---|---|---|---|---|---|
| 0 | — | `fra.decimal`, `fra.dun-nombre` | — | — | — |
| 1 | passar de fracció a decimal i a percentatge | `pct.concepte` | `op.fdp.b2` (`fraccio-decimal-percentatge.html?modalitat=b&nivell=2`) | `op.resolucio.fdp2` (when David's board is live) | `op.pct.decimal` (D1) |
| 2 | calcular el tant per cent d'una quantitat | `pct.calcul` | `op.pct.calcul2` | `op.resolucio.pct1` | `op.pct.decimal` |
| 3 | augments i rebaixes | `pct.augments` | `op.pct.variacio2` | `op.resolucio.pct2` | `op.pct.decimal` |
| 4 | quin tant per cent és | `pct.part` | `op.pct.part` | `op.resolucio.pct4` | a fractions activity (verify in operacions: `fraccions.html` level) |
| 5 | el preu d'abans | `pct.invers` | `op.pct.preu` | `op.resolucio.pct3` | `op.equacions.un-pas` |
| 6 | percentatges encadenats | `pct.encadenats` | `op.pct.encadenats` | `op.resolucio.pct5` | `op.pct.decimal` |
| 7 | problemes de percentatges | `pct.iva-interes` | `repas.full6.aplicacions` | — | — |

Notes on the ladder:
- The `nom` texts are drafts for the sentence review.
- The resource ids are proposals; every resource needs its `verified` note written from the sibling's code (house
  rule of `resources.json`).
- `consolida`: `repas.full6.factor` from step 5 (D3).
- `repas` (spaced review): a short set of each step (3 questions), like `op.equacions.*.repas`. No operacions
  change: `js/config.js` already takes `totaloperations=3&maxintents=2&totalsessions=1` on every page.
- `paraules`: the full set of words the chapter texts use. `tests/dialogs.js` requires them all:
  `{tema}`, `{elTema}`, `{aElTema}`, `{deTema}`, `{unesQuantes}`, `{unesComPrimerDia}`, `{alguna}`, `{provaTotes}`,
  `prioritatPregunta`, `prioritatTema` and `prioritatAltre`.
- `cursos`: 3r and 4t (A3). `acompanya`: none.
- `calc`: a new per-level field `calc` (C4) — the worksheet of step 4 (quin % de descompte), step 5 (IVA inclòs)
  and step 6 (40 % i 10 %). It is read from `calc/exercicis/eso/percentatges.js`, bloc `eso-percentatges`. Verify
  the ids and the URL form in calc first.

## 3. Engine changes (`js/engine/`, pure, node-tested)

1. **Level test per topic.**
   - `PER_NIVELL_PROVA` is equation-shaped: 2 per level, levels consecutive from 1.
   - Move it into the topic: `prova: { recurs, nivells: [2,3,5,6], perNivell: 1 }`.
   - `nivellDeProva(preguntes, prova)` passes a tested level if all its questions are right. An untested level
     (1, 4) counts as passed when the next tested level passes. The first miss, or «Aquest no el sé» (no question
     returned), stops the test.
   - The equation topic keeps `perNivell: 2` and every level, so its behaviour does not change. Test it with the
     current vectors; `tests/contracte-guia.json` may need new vectors from `scripts/contracte.mjs`.
2. **Start by repeating the last step passed** (B1).
   - Today `nivellActual = known + 1`.
   - A topic flag `repeteixDarrer: true` makes chapter 1 practise the level the test placed. From the second
     chapter on, the normal rule applies. This only changes the first chapter's plan.
     *(Superseded in version 134, S10: after a clean level test with a step above, chapter 1 does not repeat; see
     `docs/architecture/learner-model-series.md` and `docs/REVISIO-PROPOSTES.md`.)*
3. **The ÷100 trigger** (D1).
   - A set that returns the ÷100 code at least twice starts the detour to `op.pct.decimal` at once: the same
     `desviacio` state, `DIES_DESVIACIO` days. Without the trigger, the detour waits for 3 weak sets.
   - It needs the per-set error counts already in the return (`js/io/retorn.js`). Verify that they survive into
     the model.
4. **calc after a step passed** (C4). A plan item of a new kind, `calc`:
   - it is offered once per step, when the step is mastered, in the same session if minutes remain, or else
     next session;
   - it returns nothing: Maryam asks «Ho has fet?» (Sí / Encara no). «Sí» marks it done;
   - it is never counted as a set.
5. **Season length** (A1): `recomana()` gives 6/9/12 chapters by levels left. With 7 steps and ≥ 2 chapters per
   step at 15 min, check what the menu offers and the text of the end of season. No promise of the top step.
6. **Nothing equation-specific left in the engine or the dialogs.** Known places:
   - `primer-dia.json` `actZero`: the text says «unes quantes equacions», the resource is `op.equacions.prova`,
     and `z1` asks equation by equation when nothing comes back.
   - simulation labels of the analyser.
   - Grep for `equaci` in `js/` and `content/dialogs/` before closing.

## 4. Content changes

1. **`skills.json`** (A2):
   - add `pct.part`, `pct.invers` and `pct.encadenats`, each with title, checks, `prereq`, `recu` codes (check
     them against `scripts/recu.mjs`: recu has 78 sabers) and `curs`;
   - re-word the checks of `pct.calcul` and `pct.augments`, which today hold «quin percentatge» and «encadenar».
2. **`errors.json`** (D4, D5): map the codes of `percentatges:*` and `fraccio-decimal-percentatge:*` onto about
   10 guia codes, plus `PCT_CENTESIMES` (the ÷100 code). That code takes `percentatges:DECIMAL_5` (it already
   covers `× 1,4` for +4 %) and `fraccio-decimal-percentatge:PER_100` and `COMA` (David, C2). There is no
   `missatge` per error (D5); `alumne` names are student texts for review.
3. **`resources.json`**: every resource of §2, plus the micro-activity and the level test.
   - The micro-activity is `percentatges.html?tipus=decimal`.
   - The level test is `percentatges.html?prova=nivell`.
   - Both exist only after the operacions ZIP.
4. **`primer-dia.json`**: `triaTema` gets a «Percentatges» option.
   - It is offered only for 3r/4t (A3, `cursos`).
   - The topic's `actZero` branch reads the resource and texts from the topic.
   - «Aquest no el sé» needs no turn of its own: the test just ends.
5. **E1, «Canvia de tema»**:
   - a menu entry with a confirmation screen (one question per screen);
   - the current season is closed with its result kept; the next session starts the topic choice;
   - it goes into `js/ui/menu.js`, `js/voice/templates.ca.js` and `js/app.js` (the action).

## 5. Tests

- `tests/temporada.js`: placement with `[2,3,5,6]` and `perNivell: 1`, including «no el sé» after 0, 1, 2 and 3
  problems; the equations placement unchanged; `repeteixDarrer`; the ÷100 detour; the calc item once per step.
- Topic-generic tests (audit P1, P3–P6): every topic of `temes.json` is checked by the same suites. That means
  ladders with resources that exist, `paraules` complete, every `prerequisit`/`repas`/`calc` id in
  `resources.json`, `cursos` ⊂ courses, and dialog simulation per topic in `tests/navegador/escenaris.py`.
- `tests/contracte.js`, plus the nightly `scripts/germans.mjs` after the operacions ZIP.
- `node tests/run-all.js`, ESLint 0 errors, and the browser suites (escenaris, capitols, menu, paraules).
- Then `node scripts/bump.mjs`.

## 6. Order of work

1. Review artifact for David (this plan, point by point). Wait for his OK.
2. Operacions ZIP (operacions MD, Part B), after the other agent's branch is on `operacions` `main`. Once David
   has uploaded it, verify it live.
3. guia, in two blocks:
   - (a) engine and content behind a topic that is not offered yet: tests green, nothing visible changes;
   - (b) the topic offered in `triaTema`, «Canvia de tema», texts.
4. A sentence-by-sentence review artifact for every new student text, before block (b) ships. The texts are
   `nom`, `paraules`, `alumne`, dialog turns and menu.
5. Step 1's «Mira com es resol»: add `op.resolucio.fdp2` when David's board is live.
6. Docs in the same commit as each block: `ARCHITECTURE.md`, `HANDOUT.md` (§0 and the «Per revisar» list),
   `CHANGELOG.md`, `README.md`.
