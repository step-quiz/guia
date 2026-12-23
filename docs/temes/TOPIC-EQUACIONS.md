# TOPIC-EQUACIONS — decision record

Equacions de 1r grau (`content/temes/equacions.json`). Older decisions: `docs/architecture/learner-model-chapters.md`
(P1–P11, B1–B3, A3, A4, S1, S2, R1, R2) and `docs/architecture/content-model.md`.

## 2026-12-23 — review «Auditoria en quatre passades» (slug `fa6b27a3-ba7d-4176-9ffc-0fe09591aad0`)

Three independent audits by Claude (each without reading the others or any older audit) and one by Gemini, on guia +
Equacions (guia `e0951a4`, version 149); every finding checked by reproducing it. 98 defects (12 serious, 56 medium, 30
minor). David answered the 98 on 2026-12-23: all «Sí, fes-ho»; two with a comment (B10, C23).

| ID | Decision | Where |
|---|---|---|
| A1, A3 | With Maryam, repas counts the exercises done again in that opening; an expired opening goes on | repas `js/guia.js` (`refets`, `renovada`) |
| A2, A4, A6, A8, A9 | No work lost between tabs, screens and codes | `js/app.js`, `conversation.perAlCodi` |
| A7 | A level test with skipped questions is resumed past 16 | operacions `js/guia.js` `llegeixProgres` |
| B1–B5, B16 | The level comes from what was really shown; a weak review opens a gap at that level only | `js/engine/base.js` (`forat`, `nivellSabut`) |
| B7, E4, E19 | The teacher's link starts exactly at its step, also with a season under way | `base.mouAlPas` |
| B8, B14 | The sets grow: step 2 opens with x + a = b, step 4 with one bracket (now and then a lone minus before it) | operacions `math-engine.js` `graduada`; `content/skills.json` |
| B10 | «treu el botó de 45»: 15 or 30 minutes | `content/dialogs/capitol.json` |
| B11 | The consolidation sheet from step 6 on | `consolida.desDe` |
| B12, E10 | «El pas següent» is a taste: neither a gap nor «stuck» | `tast` |
| D3, D10–D12 | The box: the cursor on it, «+6» accepted, words of the board, the solution also at the last equation | operacions `js/equacions/equacions.js`, `js/arrencada.js`, `js/game-core.js` |
| D2, D6, D8, D9 | repas: own fonts, straight to the first pending exercise, no «nivell avançat», no code buttons | repas `css/estil.css`, `js/hub.js` |
| C1, C3–C5, C7, C8, C10, C13–C17, C19, C20, C22 | What Maryam says is true: the wordings of `CHANGELOG.md`, version 154 | `content/dialogs/`, `js/voice/templates.ca.js`, `tanca.ultimaProxima` |
| C2 | After «Ho deixem per avui» the next day opens with the board, as promised | `passos.promesa` |
| C23 | «Dir-ne sempre «equacions amb la incògnita als dos costats»» (step 3) | `equacions.json`, `skills.json` |
| C26 | A finished topic whose review goes badly goes on at that step | `model.torna` |
| C6, C9, C11, C12, C18, C21, C24, C25, C27 | What Maryam counts | `CHANGELOG.md`, version 154 |
| E1–E29 | The analyser and the code | `CHANGELOG.md`, version 154 |

**Approved sentence by sentence on 2026-12-23, with no change (guia version 155 and repas)** (artifact «Textos de l'auditoria», slug `cef0329d-6d9d-44f0-978d-90efe57cacca`): B6 (8–12 exercises for the consolidation sheet), D4
(problems 91, 93, 98 with one unknown), D5 (diagnostics), D7 (worked solutions with x on the left, «costat»), D13 (first-error
messages that give the result away).
