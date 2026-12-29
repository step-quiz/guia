# Topic «Sistemes d'equacions» (`sistemes`) — decision record

Audience: a cold-start Claude. David talks Catalan; all student-facing text is Catalan. Method: [`README.md`](README.md).

**State:** built in page version 69 (guia) with operacions' ZIP of 2026-12-16 (CHANGELOG v69). Offered from page version 69 on, so operacions' ZIP must be live first (D1: every
level has a verified activity). Student texts reviewed by David, sentence by sentence (closed; §1 «Texts»), in
«Maryam · Textos nous de la versió 69», https://claude.ai/artifact/94xrPqEewNPq7oPmqGtcs2, slug `4156c2a7-a24e-4cb7-a432-892c778ae329`
(db `textos/<id>` = `{original, nou, quan}` written by David, only the changed ones; `comentaris/<group>`;
`replica/<id>` = Claude's answer). The code is ground truth.

**Sources.** Review «Maryam · Tema Sistemes d'equacions» (https://claude.ai/artifact/WtDsnsKyLbcJVUsjKjMtVA, slug
`f1ffe36a-84dd-4752-bb35-4aa990529c0d`) and review «Maryam · Valoració, Fraccions i Sistemes»
(https://claude.ai/artifact/1bwajuNcdJSGAz34egaM3b, slug `04e0ece4-5ca7-4617-a6d5-98e75c85a2de`). In both, db
`respostes/<id>` = David's `{decisio, comentari, quan}`, `replica/<id>` = Claude's `{text}`.

## 2026-12-29 — it starts with the flexible first activity (version 162)

David, offered the six topics that were missing with the sentences he had just reviewed: «continua». Everything decided for Equacions
(`TOPIC-EQUACIONS.md`, 2026-12-24; `learner-model-series.md`, «The flexible first activity») holds here. Claude's choices, told to David:

| What | Choice | Where |
|---|---|---|
| Steps | The ladder's two: substitution, a letter with coefficient 1 or −1 (2x − 3y = 7; 4x + y = 7), then reduction, one equation times a factor (2x + 4y = 10; 3x − 2y = −9). Whole solutions. The next one is «diferent», not «més complex»: it is solved in another way | operacions `js/sistemes-equacions/primera-families.js`, ten families |
| How it is done | As always, step by step, two attempts at each step. In this activity the warnings that say what to look at («Amb aquests factors cap variable s'elimina») count as an attempt too: outside it they are free, and a student who cannot choose the factors would never get out | `sistemes-equacions.js` `checkStep`, `posaSistema` |
| How many | 5 at most: a system takes three minutes or more, and with 7 the simulated students are no better placed | `op.sistemes.primera` |
| Half solved | The first steps written, with what was done («Multiplica la 2a equació per 2: en sumar-les, desapareix la y.», «Suma-les: 8x = −8. Per tant:») | `fes` of each step |
| On a phone | No «Si us plau, gira el teu mòbil»: it fits upright (each row of the substitution in one line) | `css/primera.css` |
| Not asked | Level 3 (word problems, repas), as the level test |  |

## 1. Decisions

| Id | Decision |
|---|---|
| E1 | Level 0 = `alg.eq1.dos-membres`, `alg.eq1.parentesis`, `alg.reduir`. |
| E2 | Level 1 = substitution. |
| E3 | One reduction level only, **always multiplying an equation first** («sempre reducció multiplicant»); no level with opposite coefficients. |
| E4 | Equalisation (`igualacio`) is out of the ladder. |
| E5 | `repas.full5.sistemes` is **only the `consolida`** (systems with parentheses and denominators are no level). |
| E6 | Last level = word problems, `repas.full5.problemes`, after the student's yes (`pregunta`), prerequisite `op.llenguatge-algebraic`. |
| T1 | `cursos: ["3eso","4eso"]`; offered only once Equacions level 4 is reached. |
| T2 | No `acompanya`. |
| T3 | The `paraules` of the handoff, verbatim (`prioritat*` copy Percentatges: never said, since there is no `acompanya`). |
| A1 | `sistemes-equacions.html?metode=reduccio&tipus=multiplica`, guia mode only. |
| A2 | `sistemes-equacions.html?prova=nivell`. |
| A3 | Verify the return protocol; add the resources. |
| A4 | `alg.sis.solucio` / `alg.sis.grafic` activities: later. |
| S1 | The gate of T1 as data: `requereix: { tema: "equacions", nivell: 4 }`, read by `conversation.temaOfert` through `temporada.nivellAssolit` («reached» = known by sets, placed there by a level test, or reached in a closed season). |
| S2 | Level test: **2 systems a level, 4 in all** (a system is 5–6 steps); `provaEscala: { passos: [1, 2], perPas: 2 }`. |
| S3 | `repas.full5.sistemes` whole: none of its 27 items asks for a given method. |
| S4 | `repas.full5.problemes` is shared with Equacions level 6: accepted for now; later, ask `repas` for a systems-only block. |
| M1 | Every activity Maryam opens hides «Codi», «Mira com es resol» and «Sessió 1 de 1» (operacions, all pages; David: «Ho voldré SEMPRE»). |

| Texts | Reviewed sentence by sentence (2026-12-16, «Maryam · Textos nous de la versió 69»): every sentence approved as it was but three, applied verbatim: `provaIntro` «Et proposo uns quants sistemes d'equacions. …»; level 3's `nom` «resolució de problemes on planteges un sistema d'equacions»; level 3's `pregunta` «Ja domines el mètode de reducció. Vols practicar la resolució de problemes amb sistemes d'equacions?». |

## 2. What was built

- **guia** `content/temes.json` entry `sistemes`: levels 1 substitution (`op.sistemes.substitucio`, «Mira com es
  resol» `op.resolucio.sistemes1`, prerequisite `op.equacions.n3`), 2 reduction multiplying (`op.sistemes.reduccio`,
  `op.resolucio.sistemes3`, prerequisite `op.enters.n3`: a product and a sum; version 150, David's D2 in `TOPIC-ENTERS.md`; before, the mixed `op.enters`), 3 problems (`repas.full5.problemes`, `pregunta`); `consolida`
  `repas.full5.sistemes` from level 2 in sessions of 30 minutes; `prova` `op.sistemes.prova`. Resources in
  `content/resources.json` (each with `verified`).
- **Sets of 3 systems, about 10 minutes** (not 5 as the handoff suggested): a set of 5 (about 15 minutes) would never
  fit in a 15-minute session (`conversation.noHiCap`). Reviews are 3 systems too (3 of 3 / 2 of 3 / ≤ 1: §5.2).
- **operacions** `js/sistemes-equacions/prova-nivell.js` (pure), `sistemes-equacions.js` (`PROVA`, `NOMES_MULTIPLICA`),
  `math-engine.js` (`genRepte2(opIdx, { tipus })`); tests `tests/sistemes-guia.test.js`. In this activity a mistake
  costs no attempt: «well done» = one mistake at most (`recordResult` code 1 or 2).

## 3. Later

- A4 (check a pair; the graph and the special systems) when operacions has activities that return.
- A systems-only problems block in `repas` (S4).
- Equalisation stays out (E4).

## Review «Coherència de les tres webs germanes» (2026-12-18, artifact https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip, version 95)

- P2 (E9 again): level 1's multiple-choice questions are those repas solves by substitution (`85e, 85h, 86b, 86e`),
  level 2's those it solves by reduction, multiplying an equation (`85c, 85g, 86d`): before they were swapped, and the
  diagnoses of a substitution review spoke of adding the equations.
- R1, S1, S2 (engine, every topic): the worked example the first day a level is the level of the day; the next step is
  the level right after the set done; the quiet day after «Ho he trobat massa difícil».

**2026-12-21, v134 (David, every topic):** after a clean level test (≥ 2 questions of the passed step, all right at the first attempt) chapter 1 starts at the step above; with no step above, one set of the passed step.
