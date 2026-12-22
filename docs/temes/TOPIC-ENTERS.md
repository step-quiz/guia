# Topic «Nombres enters» (`enters`) — decision record

Audience: a cold-start Claude. Method: `docs/temes/README.md`. Page version 150 (2026-12-22).

## Source

Two review artifacts of David's:

1. «Maryam · Temes nous», https://claude.ai/artifact/4K17YMHFagwzae2zKF8bht (slug
   `1acedf92-e816-4110-be57-d00a3a128d03`), 2026-12-22: T5 «Sí, fes-ho», with P1 (one level test for the whole step player)
   and P2 (two attempts a step in long questions). O2: the topics' cloud stays as it is up to 12 topics.
2. «Maryam · Textos dels temes nous», https://claude.ai/artifact/CPMsoqx9fYA8AnuTkJiY9k (slug
   `5c33c0e4-9c55-4992-a10a-b5896590592f`), 2026-12-22: the sentence review of every student text of the three topics (24 of 90
   changed, applied verbatim) and D1–D7, all «Sí, fes-ho». Its db: `canvis/<id>` {original, nou}, `respostes/D1–D7`,
   `replica/<id>` by Claude.

## Decisions

| Id | Decision | Where |
|---|---|---|
| T5 | A base topic with five steps, the board's levels 1–5: sums and differences; products and quotients; a product and a sum; two products; three terms. | `content/temes/enters.json` |
| T5 | A hint for every mistake (one was recognised before): «hint first, solution on the last attempt». No hint says the value nor, at the sign's step, the sign; on the last attempt, no hint but the whole resolution. Texts are David's. | operacions `js/enters/pistes.js`, `tests/temes-guia.test.js` |
| D1 | Steps 3, 4 and 5: two attempts at each operation of the expression, as P2 does in the step player; «well done» = one mistake at most in the whole expression. Steps 1 and 2: two in all, as before. Only with `?guia=`. | operacions `js/enters/enters.js` `intentsPerOperacio` |
| D2 | The stalled level of any topic opens the exact kind of integers, not the mixed `op.enters`: Equacions 1 and Potències 2 → `op.enters.n2`; Equacions 2 and 3 → `op.enters.n1`; Sistemes 2 → `op.enters.n3`; La recta 2 and 3 → `op.enters.n3`; Equacions de 2n grau 3 → `op.enters.n4`. Also `errorsOpcions` of Equacions and Sistemes: `ENT_SIGNE_SUMA` → `n1`, `ENT_REGLA_SIGNES` → `n2`. The words («les operacions amb nombres negatius») did not change. | `content/temes/*.json`, `content/temes/recursos.json` |
| D7 | At the end of the cloud: it is the most basic topic, and first it could draw in who does not need it. | `content/temes/index.json` |

## The data, and why

- Skills: 1 `ent.suma-resta`, 2 `ent.mult-div`, 3 `ent.prioritat`, 4 `ent.dos-productes` (new), 5 `ent.tres-termes` (new);
  level 0 `ent.recta`, `ent.oposat`. No prerequisites: nothing below it is a topic.
- Sets: `enters.html?nivell=1…5` (`?guia=` only), 5 operations of one kind. The page is not the step player: its level test
  is wired in `js/enters/enters.js` over the generic module, 2 operations of each step and the spare.
- repas (full 1): questions only for step 4 (1a–c); most of the block has brackets and powers, which no step practises.
  Worksheet from step 4 with 341a, b, 4e, 1a–c, 4d.
- `op.enters` (five operations of mixed kinds) is opened by no topic since D2; it stays in `content/temes/recursos.json`
  because saved models and codes may name it.

## Texts

Reviewed by David (2, above): `titol`, `exemple`, `paraules`, the levels' `nom`, `prerequisits`, the resources' `label`, the
skills' `title`, the error codes' `alumne` and `missatge`, the hints of operacions `js/enters/pistes.js`. Not changed again without his OK.
