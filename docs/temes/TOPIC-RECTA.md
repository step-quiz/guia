# Topic «La recta» (`recta`) — decision record

Audience: a cold-start Claude. Method: `docs/temes/README.md`. Page version 150 (2026-12-22).

## 2026-12-29 — it starts with the flexible first activity (version 162)

David, offered the six topics that were missing with the sentences he had just reviewed: «continua». Everything decided for Equacions
(`TOPIC-EQUACIONS.md`, 2026-12-24; `learner-model-series.md`, «The flexible first activity») holds here. Claude's choices, told to David:

| What | Choice | Where |
|---|---|---|
| Steps | The ladder's four: read a line → draw it → the equation through two points, whole slope → with a fraction. Everything fits in the grid | operacions `js/recta/primera-families.js`, ten families |
| How it is done | With the step player, two attempts a question, as always | `js/recta/recta.js` `config.primera` |
| How many | 7 at most | `op.recta.primera` |
| Half solved | The intercept read, the two points calculated or the slope found, written; the student does the rest | `js/passos/joc-passos.js` |
| On a phone | The line to read is as big as fits over the keyboard; to draw it there is no keyboard, and the OK button stays | `css/primera.css` |

## Source

Two review artifacts of David's:

1. «Maryam · Temes nous», https://claude.ai/artifact/4K17YMHFagwzae2zKF8bht (slug
   `1acedf92-e816-4110-be57-d00a3a128d03`), 2026-12-22: T2 «Sí, fes-ho», with P1 (one level test for the whole step player)
   and P2 (two attempts a step in long questions). O2: the topics' cloud stays as it is up to 12 topics.
2. «Maryam · Textos dels temes nous», https://claude.ai/artifact/CPMsoqx9fYA8AnuTkJiY9k (slug
   `5c33c0e4-9c55-4992-a10a-b5896590592f`), 2026-12-22: the sentence review of every student text of the three topics (24 of 90
   changed, applied verbatim) and D1–D7, all «Sí, fes-ho». Its db: `canvis/<id>` {original, nou}, `respostes/D1–D7`,
   `replica/<id>` by Claude.

## Decisions

| Id | Decision | Where |
|---|---|---|
| T2 | Four steps: 1 read a line drawn on the grid, 2 draw y = mx + n, 3 through two points with a whole slope, 4 with a fraction. Without «classificar» (no board, and its messages give the answer away). | `content/temes/recta.json` |
| P1 | The level test is the step player's (operacions `js/passos/prova-passos.js`), 2 questions of each of the 4 steps and the spare. | `op.recta.prova`; `provaEscala { passos: [1–4], perPas: 2 }` |
| D4 | With Maryam the activity says «l'eix d'ordenades» and «l'eix d'abscisses», as its board, never «l'eix Y». Under the first slope question of a set, one sentence joins the two ways of saying it («quant puja per cada unitat que avances» and «el quocient entre l'increment de y i l'increment de x»). That sentence, the prompt of n and two hints are David's (second round, 2026-12-22). | operacions `js/paraules-maryam.js`, `js/recta/maryam.js` |

## The data, and why

- Skills: 1 `fun.llegir-recta` (new), 2 `fun.afi`, 3 `fun.equacio-recta`, 4 `fun.equacio-recta-fraccio` (new); level 0
  `fun.pla-cartesia`, `alg.valor`, `ent.mult-div`. The check «read m and n» moved from `fun.afi` to the new skill.
- Sets: `recta.html?tipus=llegir|dibuixar|dos-punts&nivell=1|2`, 5 lines, 2 steps each. With `?guia=` (operacions): reading
  and drawing never go past slopes of denominator 2, and two points of level 2 never have a whole slope.
- Boards: `resolucio.html?activitat=recta&nivell=` 3, 4, 1, 2 for steps 1–4; with `?guia=`, 3 and 4 have the set's slopes
  (operacions `maryamSempre`, `js/resolucio/activitats.js`).
- Prerequisites: steps 2 and 3 `op.enters.n3` (m·x + n is a product and a sum), step 4 `op.fraccions.producte`.
- repas: questions for steps 1 (full 10: 207a, c, d, 297a) and 3 (209a, b, d, 296a, b); step 2 has none (nothing like
  drawing), step 4 none (the last step has no spaced review). Worksheet from step 3 with those items and 336a, b.
- Left out: 208 (increasing or decreasing, not taught), 295 (slope and a point), 298 (parallel, perpendicular), 299.

## Coherence with the siblings

- **n through two points:** the activity asks n = y_A − m·x_A at once; the board substitutes A in y = mx + n and solves for n.
- **One name** (D9, version 151): «ordenada a l'origen» everywhere Maryam or her activities say it. repas' exercise 337 says «en
  l'origen»; Maryam does not open it.

## Texts

Reviewed by David (2, above): `titol`, `exemple`, `paraules`, the levels' `nom`, `prerequisits`, the resources' `label`, the
skills' `title`, the error codes' `alumne` and `missatge`. Not changed again without his OK.
