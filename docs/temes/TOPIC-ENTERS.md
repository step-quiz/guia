# Topic «Nombres enters» (`enters`) — decision record

Audience: a cold-start Claude. Method: `docs/temes/README.md`. Page version 160 (2026-12-26); the topic, since 150 (2026-12-22).

## 2026-12-30 — the question of the sign has one attempt (version 164)

David: «gairebé mai és zero i per tant, si un alumne a l'atzar no encerta el signe, al segon intent pot posar el signe oposat». Where: every operation, also in long expressions, the level test and the first activity. Zero is the answer in 3–6 % of them.
Missed («Li diem el signe i continua», his choice): «No és positiu.», the sign and why; then the value, with its two attempts; the exercise ends, but
comes back as not well done, and the bar says «El resultat és correcte, però el signe no t'ha sortit.» (a draft until he reads it). It replaces, for the
sign, the two attempts of an operation (D1) and the hint that did not say it. Only with `guia`. Code: operacions README, «Nombres enters amb la Maryam».

## 2026-12-29 — David's sentence review (version 161)

His wording, verbatim, is in operacions (`js/primera/textos.js` and the topic's own files); do not change it without telling him. «Els signes són diferents, i guanya el −9: sabem que el resultat és negatiu.»; with a positive winner, «guanya el +9».

## 2026-12-26 — it starts with the flexible first activity (version 160)

David: «Ja pots modificar "Nombres enters i Equacions de 2n grau" amb la prova primera flexible». Everything decided for Equacions
(`TOPIC-EQUACIONS.md`, 2026-12-24; `learner-model-series.md`, «The flexible first activity») holds here. Claude's choices, told to David:

| What | Choice | Where |
|---|---|---|
| Steps | The ladder's five: −7 + 3 → 3 · (−4) → 5 + 3 · (−4) → 5 · 2 + 3 · (−4) → 5 · 2 + 3 · (−4) − 6. From the second on, each is the one before plus one thing. At step 3 the sum comes before the product: worked out from left to right it gives another result, so the answer tells whether the student knows which goes first | operacions `js/enters/primera-families.js`, ten families |
| How it is done | As always: which operation goes now, the sign, the value; two attempts at each operation (D1) | `js/enters/enters.js` `posaExpressio` |
| How many | 8 at most (half the simulated students, 6 minutes) | `op.enters.primera` |
| Half solved | One operation: the sign is said, with its rule, and the student does the value. Several: the first ones are done, with the board's words | `posaExpressio`, `js/enters/explicacions.js` |
| The board | With Maryam it explains: the sign and why, the value and, for a sum, the number line (levels 1 and 2); which operation goes first (3 to 5: «Primer, la multiplicació: …»). Before, it said only the result: the rule was in «Vull més detall», which her boards do not have (2026-12-14). David's B1 and B4 of the board (2026-11-28: the caption does not say why) stay for the site without Maryam. Also in «Mira com es resol» | `js/enters/resolucio.js` `maryam` |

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
