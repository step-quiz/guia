# Topics «Sumar i restar fraccions» (`fraccions-suma`) and «Multiplicar i dividir fraccions» (`fraccions-producte`) — decision record

Audience: a cold-start Claude. David talks Catalan; all student-facing text is Catalan. Method: [`README.md`](README.md).

**State:** built in page version 69 (guia) with operacions' ZIP of 2026-12-16 (CHANGELOG v69). Offered from page version 69 on, so operacions' ZIP must be live first (D1: every
level has a verified activity). Student texts reviewed by David, sentence by sentence (closed: every sentence approved as it was), in
«Maryam · Textos nous de la versió 69», https://claude.ai/artifact/94xrPqEewNPq7oPmqGtcs2, slug `4156c2a7-a24e-4cb7-a432-892c778ae329`
(db `textos/<id>` = `{original, nou, quan}` written by David, only the changed ones; `comentaris/<group>`;
`replica/<id>` = Claude's answer). The code is ground truth.

**Sources.** Review «Maryam · Tema Fraccions» (https://claude.ai/artifact/Aet5kqrFRipWfEX5Vj11vF, slug
`4e2c3f71-c70e-46cf-aabb-7dee9eb1a730`) and review «Maryam · Valoració, Fraccions i Sistemes»
(https://claude.ai/artifact/1bwajuNcdJSGAz34egaM3b, slug `04e0ece4-5ca7-4617-a6d5-98e75c85a2de`). In both, db
`respostes/<id>` = David's `{decisio, comentari, quan}`, `replica/<id>` = Claude's `{text}`.

**Purpose.** A base topic (1r–2n ESO content) for 3r/4t students who fail at fractions, and the missing prerequisite
of Equacions level 5 (denominators).

## 2026-12-29 — it starts with the flexible first activity (version 162)

David, offered the six topics that were missing with the sentences he had just reviewed: «continua». Everything decided for Equacions
(`TOPIC-EQUACIONS.md`, 2026-12-24; `learner-model-series.md`, «The flexible first activity») holds here. Claude's choices, told to David:

| What | Choice | Where |
|---|---|---|
| Steps, sums | The ladder's three: same denominator → one denominator a multiple of the other → neither. Positive results | operacions `js/fraccions/primera-families.js`, ten families |
| Steps, products | Two of the only level: a product, then a quotient. `NIVELLS = [1, 1]`: the result comes by levels, the weaker of the two; if only the product was explained and the quotient is what has to be worked on, the board is shown again | `primera-families-producte.js`, `js/primera/regles.js` `agrupa` |
| How it is done | As always, two attempts; any fraction equal to the result is right (F-decisions: never asked to simplify), so the box «Fracció irreductible com a resultat» is hidden | `fraccions.js` `posaOperacio` |
| How many | 7 sums and 5 products at most | `op.fraccions.suma.primera`, `op.fraccions.producte.primera` |
| Half solved | Sums: the common denominator found, or the two fractions already written with it. Quotients: the second fraction already turned over, with the reason. From step 2 on (the first is done at one go) | `posaOperacio` |
| The board | Its explanation is all open (the common denominator; turning over the fraction), without «Vull més detall» | `primera.js` `oberts` |

## 1. Decisions

| Id | Decision |
|---|---|
| E2 / F1 | Adding/subtracting and multiplying/dividing are **two absolutely independent** things (a global activity mixing them is a pedagogical error, David). **Option B: two topics.** As `acompanya` (option A) multiplying/dividing would be in no level test, never in «Això ja ho saps fer: …», and would not count to finish the topic. |
| E3 | Add/subtract: 3 levels (same denominator; one denominator a multiple of the other; any, with the l.c.m.); level 3's prerequisite = `op.mcd-mcm`. |
| E4 | Multiply/divide: one activity, products and divisions together. |
| E5 | No combined operations with fractions; `repas.full1.fraccions` is not used. |
| E6 | Word problems with fractions: later. |
| T1 | `cursos: ["3eso","4eso"]`. |
| T2 | No g.c.d./l.c.m. as `acompanya`: `mcd-mcm.html` is only level 3's prerequisite. |
| T3 | Once verified, add level 3 is the prerequisite of Equacions level 5: done (`op.fraccions.suma3`, «com se sumen fraccions amb denominadors diferents»). |
| T4 | Maryam never proposes «Ara busca l'errada»: `resolucio.html` already hides it with `guia=` (operacions `js/resolucio/resolucio.js`). |
| T5 | The handoff's `paraules` were for one topic; with two topics each has its own (to the text review). |
| F2 | Levels 2 and 3 had the same skill, so mastering level 2 would master level 3 too: new skill **`fra.suma-multiple`** for level 2; `fra.comu-denominador` stays for level 3. `tests/temes.js` now refuses two levels with a skill in common. |
| F3 | Level 0 = `fra.concepte`, `fra.equivalents` (no `nat.prioritat`: combined operations are out). |
| F4 | Level tests: add/subtract 3 a level (9); multiply/divide 3 operations. |
| F5 | Suggesting Fraccions when Equacions stalls on denominators: later (T3's detour covers the case). |
| A1 | `fraccions.html?tipus=suma&nivell=1\|2\|3` and `?tipus=producte` skip the menu (public). |
| A2 | `fraccions.html?prova=nivell&tipus=suma\|producte`. |
| A3 | Verify the return protocol; add the resources. |
| M1 | Every activity Maryam opens hides «Codi», «Mira com es resol» and «Sessió 1 de 1» (operacions; «Ho voldré SEMPRE»). |

## 2. What was built

- **guia** `content/temes.json`: `fraccions-suma` (levels 1–3: `op.fraccions.suma1..3`, «Mira com es resol»
  `op.resolucio.fraccions1..3`, reviews `….repas`, level 3's prerequisite `op.mcd-mcm`; `prova`
  `op.fraccions.suma.prova`, `provaEscala { passos: [1, 2, 3], perPas: 3 }`) and `fraccions-producte` (level 1:
  `op.fraccions.producte`, `op.resolucio.fraccions4`, review; `prova` `op.fraccions.producte.prova`, `provaEscala
  { passos: [1], perPas: 3 }`). `content/skills.json`: `fra.suma-multiple` (and a prerequisite of
  `fra.comu-denominador`). Equacions level 5: `prerequisit: "op.fraccions.suma3"`.
- **operacions** `js/fraccions/prova-nivell.js` (pure), `fraccions.js` (A1 routing, `PROVA`; a failed operation in the
  test does not show the solution: «Ja està, gràcies!» as in the equations' test); tests `tests/fraccions-guia.test.js`.

## 3. Later

- Word problems with fractions (`fra.dun-nombre`, E6), when an activity with return exists.
- Suggesting Fraccions from Equacions (F5): it needs the engine to offer a topic from another one.

## Review «Coherència de les tres webs germanes» (2026-12-18, artifact https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip, version 95)

- P2 (E9 again): Sumar i restar fraccions' levels 2 and 3 have no multiple-choice questions: repas's (`22a–f`,
  `23a–d`) add integers, negatives and brackets, and operacions only adds or subtracts two positive fractions; a
  level needs 3 questions of its set's form.
- R1, S1, S2 (engine, every topic), as in TOPIC-SISTEMES.md.

**2026-12-21, v134 (David, every topic):** after a clean level test (≥ 2 questions of the passed step, all right at the first attempt) chapter 1 starts at the step above; with no step above, one set of the passed step.
