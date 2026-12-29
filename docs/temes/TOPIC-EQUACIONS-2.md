# Topic «Equacions de 2n grau» (`equacions-2`) — decision record

Audience: a cold-start Claude. Method: `docs/temes/README.md`. Page version 160 (2026-12-26); the topic, since 150 (2026-12-22). Proposed first on
2026-12-18, with Potències and Pitàgores (`TOPIC-POTENCIES.md`).

## 2026-12-29 — David's sentence review (version 161)

His wording, verbatim, is in operacions (`js/primera/textos.js` and the topic's own files); do not change it without telling him. A step after another is «una equació diferent» or «d'un altre tipus», never «més complexa»: what changes is how it is solved (`DIFERENT`).

## 2026-12-26 — it starts with the flexible first activity (version 160)

David: «Ja pots modificar "Nombres enters i Equacions de 2n grau" amb la prova primera flexible». Everything decided for Equacions
(`TOPIC-EQUACIONS.md`, 2026-12-24; `learner-model-series.md`, «The flexible first activity») holds here. Claude's choices, told to David:

| What | Choice | Where |
|---|---|---|
| Steps | The ladder's four, the last one too (the level test, P1 below, leaves it out): x² − 9 = 0 (or 2x² − 18 = 0) → x² − 5x = 0 → x² − 5x + 6 = 0 → x² = 5x − 4 (or x² + 6x = −5, or x(x + 5) = 14). Two whole solutions, never the ones of the equation before | operacions `js/equacions-segon-grau/primera-families.js`, ten families |
| How it is done | Step by step, as always (David, for Equacions: «Sempre pas a pas»); two attempts a step (P2). Finished with more than one mistake, it came out, at the second attempt: another one like it, not its board | `js/passos/joc-passos.js` `acabaPrimera` |
| How many | 6 at most, one a step and the two at the end: a complete one has five steps. With the sets' minutes, half the simulated students are done in 8 minutes and nine out of ten in 13; with 8 equations, 11 and 19, and no better placed | `op.eq2.primera` |
| Half solved | Everything but the solutions; the common factor; the coefficients, Δ and how many solutions; the equation in order | `nous` |
| The first board of each step | A simple one, as in Equacions: whole solutions, x² with no coefficient from step 2 on (`neta`) | `js/equacions-segon-grau/resolucio.js` `exercici` |

The season's final test is still the level test, up to step 3; step 4 counts as gained when its sets show it mastered, as before.

## Source

Two review artifacts of David's:

1. «Maryam · Temes nous», https://claude.ai/artifact/4K17YMHFagwzae2zKF8bht (slug
   `1acedf92-e816-4110-be57-d00a3a128d03`), 2026-12-22: T3 «Sí, fes-ho», with P1 (one level test for the whole step player)
   and P2 (two attempts a step in long questions). O2: the topics' cloud stays as it is up to 12 topics.
2. «Maryam · Textos dels temes nous», https://claude.ai/artifact/CPMsoqx9fYA8AnuTkJiY9k (slug
   `5c33c0e4-9c55-4992-a10a-b5896590592f`), 2026-12-22: the sentence review of every student text of the three topics (24 of 90
   changed, applied verbatim) and D1–D7, all «Sí, fes-ho». Its db: `canvis/<id>` {original, nou}, `respostes/D1–D7`,
   `replica/<id>` by Claude.

## Decisions

| Id | Decision | Where |
|---|---|---|
| T3 | Four steps: 1 without b, 2 without c, 3 complete with the formula, 4 the ones to put in order first. Biquadratic equations stay out (8 or 9 steps). Offered from step 4 of Equacions, as Sistemes. | `content/temes/equacions-2.json`, `requereix` |
| P2 | Two attempts at each step in the long questions, «well done» = one mistake at most in the whole equation (the rule of Sistemes). operacions applies it to every equation of this page but the ones without c (2 steps), so the rule does not change inside a set. | operacions `js/passos/joc-passos.js` `PASSOS_LLARGA`, `pregunta.llarga` |
| P1 | The level test is the step player's: steps 1–3, 2 equations each and the spare. Step 4 is not tested: up to six steps an equation, and the test already takes some 15 minutes. | `op.eq2.prova`; `provaEscala { passos: [1, 2, 3], perPas: 2 }` |
| D3 | With Maryam, the boards of steps 3 and 4 compute Δ on a line of its own (and say how many solutions there are) before the formula, written with √Δ, as the activity asks. Their example always has two solutions, so that the whole way is seen. | operacions `js/equacions-segon-grau/resolucio.js` `formulaDelta` |
| D5 | With Maryam, the boards of steps 1 and 2 stop after the short way: the formula comes at step 3. | the same file, `senseB`, `senseC` |

## The data, and why

- Skills: 1 `alg.eq2.sense-b` (new), 2 `alg.eq2.incompletes` (now only ax² + bx = 0, and it needs the first), 3
  `alg.eq2.completes`, 4 `alg.eq2.ordenar` (new); level 0 `alg.eq1.parentesis`, `arr.quadrada`, `ent.mult-div`.
- Sets: `equacions-segon-grau.html?tipus=sense-b` (4 equations) `|sense-c` (5) `|completes` (3) `|ordenar` (3); `sense-b` and
  `sense-c` exist only with `?guia=`. Never past level 2 of the page, as its board (no (x + p)² to expand: Identitats is not a topic yet).
- Boards: levels 1–4 of `resolucio.html?activitat=equacions-segon-grau` (operacions `maryamSempre`: the address needs nothing).
- Prerequisites: step 1 `op.equacions.dos-passos`, step 3 `op.enters.n4` (b² − 4ac is two products), step 4
  `op.expressions.distributiva`.
- repas (full 5): questions for steps 2 (82a, b, d, f) and 3 (351a, b, 80a, c, e); nothing without b exists. Worksheet from step 3.

## Second round (2026-12-22, version 151)

- **D8, the teacher's link** opens this topic (and Sistemes) even if the student has not reached Equacions 4, while the link
  holds (`js/engine/conversation.js` `obert`, `tests/encarrec.mjs`). Without a link, `requereix` as always.
- **D9:** «sense el terme en x» everywhere (also the skill's title).
- **The captions of the Δ board** are David's (operacions `formulaDelta`). All in the second person, as every
  board (he put two of them in the singular the same day).

## Texts

Reviewed by David (2, above): `titol`, `exemple`, `paraules`, the levels' `nom`, `prerequisits`, the resources' `label`, the
skills' `title`, the error codes' `alumne` and `missatge`. Not changed again without his OK.
