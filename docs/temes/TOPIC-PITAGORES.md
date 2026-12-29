# Topic «Teorema de Pitàgores» (`pitagores`) — decision record

Audience: a cold-start Claude. Method: `docs/temes/README.md`. Built in page version 93 (2026-12-18).

## 2026-12-29 — it starts with the flexible first activity (version 162)

David, offered the six topics that were missing with the sentences he had just reviewed: «continua». Everything decided for Equacions
(`TOPIC-EQUACIONS.md`, 2026-12-24; `learner-model-series.md`, «The flexible first activity») holds here. Claude's choices, told to David:

| What | Choice | Where |
|---|---|---|
| Steps | The ladder's three: the hypotenuse, a leg, a result with a root (which cannot be simplified) | operacions `js/triangle-rectangle/primera-families.js`, ten families |
| How it is done | Four options and one attempt, as T1. One that does not come out at once is «no surt»: there is no second attempt to recover | `triangle-rectangle.js` `posaProblema` |
| How many | 7 at most | `op.pitagores.primera` |
| Half solved | The theorem written, with the numbers, and with the sums done: only the root is left to choose | `fets` of `primera-families.js` |
| Not asked | Level 4 (problems, repas), as the level test |  |

## Source

David, 2026-12-18, in the chat («Implementa "Potències" i "Teorema de Pitàgores"») and his answers to the poll of the
same session (no review artifact).

## Decisions

| Id | Decision | Where |
|---|---|---|
| T1 | operacions' `triangle-rectangle.html` stays **multiple choice, ONE attempt** with Maryam (David: «Opcions, 1 intent»), as repas' questions: four options in view, a second try would be a guess among three. Unlike repas' questions, its sets count as any set (they can master a level). | operacions `APP_CONFIG.opcions` → `INTENTS_GUIA_OPCIONS`; guia resources `tria: true`, `maxintents=1` (`tests/resources.js`) |
| T2 | Levels 1–3 by `?nivell=` (new in operacions): 1 the hypotenuse, 2 a leg (whole numbers, Pythagorean triples), 3 with roots (simplified: √13, 2√3); new numbers each time (`js/triangle-rectangle/problemes.js`). | `op.pitagores.n1–n3` |
| T3 | **Level 4: repas's problems** (David: «Problemes de repas (Recomanat)»): full 7 «Problemes d'aplicació», started only after the student's yes (`pregunta`), as Sistemes' level 3. | `repas.full7.problemes` |
| T4 | The level test is the **generic module** (David: «Mòdul genèric T3»): `?prova=nivell&escala=1,2,3&per=3`, 9 triangles, one attempt each, no «Mira com es resol» nor «Ajuda». Level 4 is not tested. | `op.pitagores.prova`; `provaEscala { passos: [1, 2, 3], perPas: 3 }` |

## The data, and why

- Skills: 1 `geo.pitagores`, 2 `geo.pitagores-catet` (new), 3 `geo.pitagores-arrels` (new), 4
  `geo.pitagores-problemes`; level 0 `arr.quadrada`, `geo.triangles`.
- «Mira com es resol»: `resolucio.html?activitat=triangle-rectangle&nivell=1–4`.
- Review worksheet (`consolida`): repas full 7 «Triangles i teorema de Pitàgores» from level 3.
- The letters: a the hypotenuse (operacions' default; `?hipotenusa=c` exists, not used).
- No prerequisite detours yet (the root's simplification would need a radicals resource and skill).
- The simulator answers these sets with one attempt and a 1-in-4 guess (`js/simulacio/aran.js`, `tria`).
- Courses: 3r and 4t ESO.

## Texts (David's sentence review, 2026-12-18)

Artifact «Mates-PRO · Textos de Potències i Pitàgores», https://claude.ai/artifact/165a136VbJQLiFsvjPNfGU (slug
`00b588da-57fa-43d5-b2eb-bdec8ad04c01`). Every text approved as Claude wrote it (`titol`, `paraules`, the four level
`nom`s, level 4's `pregunta`, the two new skills' titles, the resources' `label`s) but one: the post-it's `exemple`,
«a² = 3² + 4²» → **«a² = b² + c²»** (David).

**2026-12-21, v134 (David, every topic):** after a clean level test (≥ 2 questions of the passed step, all right at the first attempt) chapter 1 starts at the step above; with no step above, one set of the passed step.
