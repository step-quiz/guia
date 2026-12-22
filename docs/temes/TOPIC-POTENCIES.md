# Topic «Potències» (`potencies`) — decision record

Audience: a cold-start Claude. Method: `docs/temes/README.md`. Built in page version 93 (2026-12-18).

## Source

David, 2026-12-18, in the chat: «Proposa'm tres temes nous… fàcilment incorporables» → Claude proposed Potències,
Teorema de Pitàgores and Equacions de 2n grau → David: «Implementa "Potències" i "Teorema de Pitàgores"». His answers
to the multiple-choice questions of the same session are the decisions below (no review artifact: the questions were
asked with the poll dialog).

## Decisions

| Id | Decision | Where |
|---|---|---|
| P1 | The ladder in the order **1-2-4-3-5** of operacions' reptes (David: «1-2-4-3-5 (Recomanat)»): 1 properties, 2 negative base, 3 zero and negative exponents, 4 scientific notation, 5 operations in scientific notation. Why: repte 3 (scientific notation) already writes small numbers with negative exponents. | `content/temes.json` `potencies.nivells` |
| P2 | The level test is the **generic module** of operacions (David: «Mòdul genèric T3 (Recomanat)»): `js/prova-nivell.js`, `?prova=nivell&escala=1,2,4,3,5&per=2`, 10 questions, each level starting as a new repte. | `op.potencies.prova`; `provaEscala { passos: [1–5], perPas: 2 }` |

## The data, and why

- Levels and skills (existing skills, none new): 1 `pot.propietats`, 2 `pot.enteres`, 3 `pot.exponent-negatiu`,
  4 `num.cientifica`, 5 `num.cientifica-operar`; level 0 `nat.potencies`, `ent.mult-div`.
- Sets: `potencies.html?repte=N` (new in operacions), 5 questions, 2 attempts; reviews of 3 (`.repas`), every level but
  the last.
- «Mira com es resol»: `resolucio.html?activitat=potencies&nivell=` 1 (product), 4, 6, 5, 7 for levels 1–5.
- Prerequisites when a level stalls: level 2 `op.enters.n2` («les operacions amb nombres negatius»: products and divisions; version 150, David's D2 in `TOPIC-ENTERS.md`; before, the mixed `op.enters`), level 3
  `op.fraccions.producte` («com es multipliquen i es divideixen fraccions»).
- Review worksheet (`consolida`): repas full 2 «Combina potències» from level 3, 30 minutes.
- Courses: 3r and 4t ESO.
- Not yet: repas multiple-choice questions per level (`opcions`; repas full 2 has them, to choose with David as E9);
  `errorsOpcions`.

## Texts (David's sentence review, 2026-12-18)

Artifact «Mates-PRO · Textos de Potències i Pitàgores», https://claude.ai/artifact/165a136VbJQLiFsvjPNfGU: every text
approved as Claude wrote it (`titol`, `exemple` «2³ · 2⁵», every `paraules` entry, the five level `nom`s, the
`prerequisits` words, the resources' `label`s).

## Review «Coherència de les tres webs germanes» (2026-12-18, artifact https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip, version 95)

- T2: the skill graph said `pot.propietats` (level 1) needs `pot.enteres` (level 2); it needs `nat.potencies`
  (repte 1 uses positive bases). `tests/coherencia.mjs` checks every ladder against the graph.
- R2 (version 96): level 1 practises product, quotient and power of a power: its `resolucio` lists the three boards
  (`op.resolucio.potencies1–3`), shown one a day, the first one not seen yet.
- R1, S1, S2 (engine, every topic), as in TOPIC-SISTEMES.md.

**2026-12-21, v134 (David, every topic):** after a clean level test (≥ 2 questions of the passed step, all right at the first attempt) chapter 1 starts at the step above; with no step above, one set of the passed step.
