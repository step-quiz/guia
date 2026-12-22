# Topic «Equacions de 2n grau» (`equacions-2`) — decision record

Audience: a cold-start Claude. Method: `docs/temes/README.md`. Page version 150 (2026-12-22). Proposed first on
2026-12-18, with Potències and Pitàgores (`TOPIC-POTENCIES.md`).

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
- **The captions of the Δ board** are David's (operacions `formulaDelta`). Two are in the first person plural («calculem», «fem»),
  the only ones of all the boards: his words, allowed one by one in operacions `tests/equacions-segon-grau-pissarra.test.js`. Told to David.

## Texts

Reviewed by David (2, above): `titol`, `exemple`, `paraules`, the levels' `nom`, `prerequisits`, the resources' `label`, the
skills' `title`, the error codes' `alumne` and `missatge`. Not changed again without his OK.
