# Review «Mates-PRO · Propostes de canvis» — decisions and pending work

Cold-start note for a Claude session. Review artifact: https://claude.ai/artifact/CrgVjvxuC1HXTQGvC7RGAC
(slug `60044f5a-2275-4e3b-bafe-3ba416b972f1`; db `respostes/<id>` = {decisio, comentari}, `replica/<id>` = {text}).
Answered by David on 2026-12-18. Point texts live in the artifact.

## Done in version 85
- **T2** step and slip names of operacions' pages moved to `content/errors.json` `passos`; `js/analisi/informe.js`
  `vocabulari(passos)`; `perComentar(files, passos)`, `encallatNivell(sessions, passos)`, `informe(..., { passos })`.
- **X2** every done activity keeps the sibling's token `tk` (`js/io/retorn.js` `tradueix`; validated in `codiric.js`).
- **P1** an activity that returns opens in the SAME tab (`js/ui/screen.js` `obre`; `js/app.js` `ACCIONS.obre` saves
  the pending opening synchronously, then `location.assign`). New tab kept for: activities that return nothing,
  Ctrl/⌘/Shift/middle click, and `#prova`. Siblings untouched (their plan B returns by `#r1`).
  Browser scenario 7b added.

## Approved, still to do (suggested order)
1. **P2** activity inside an iframe overlay, before the pilot (David: «provem-ho ara»). Inner Maryam at `#r1` inside
   the frame forwards to the parent with postMessage and writes nothing; add `frame-src` to the CSP in `_headers`;
   stop the conversation clock while the overlay is open.
2. **D2** class heat map in the analyser (`mapaClasse`, pure, from `model.skills`; «Sense noms» button).
3. **D4** «Envia-ho a {docent}» (Web Share API, else copy + open the class form). David: measure whether it really
   helps or only adds noise. New texts → David's sentence review.
4. **A4** compare test placement with later sets in the pilot data; thresholds are single constants in `temporada.js`.
5. **D1** teacher instruction codes `TE1.` / link `#e1.` (topic, exam, task, message, validity; per-student by a
   fingerprint of the first session; never writes evidence; noted in TM2 as received/done; `scripts/encarrec.mjs`).
   David: ALWAYS human in the loop — an AI may propose encàrrecs, David approves.
6. **D3** (a) `goal: examen` planner (focus, early reviews, a mixed rehearsal the last session); (b) «Prova escrita» in
   the analyser with repas's rules, statements rebuilt with `vendor/operacions/` generators (uses `tk`, X2).
7. **T4** common per-activity interface in operacions (statement, worked example, `continua`) — David: do it NOW,
   with the five current topics. **T3** one generic level-test module in operacions, scale passed in the URL.
8. **T5** one file per topic + JSON Schema + `scripts/nou-tema.mjs`. **F2** «Vull practicar una cosa que ja sé fer»
   in the menu (level names, no numbers). **X6** student map of mastered levels (mock-up first). **X5** browser
   tests in the upload workflow (David edits `.github/` on the web). **A1** adaptive set (operacions behind `?guia=`).
9. Document edits (Claude Docs «Comparativa de plataformes…»): R1 reword the Features cell (the animated step-by-step
   solution is a strength nobody else has), R3 add the adaptation explanation, R2 raise Gestió to 4 when D1, D2, D4 are done.

## Postponed until after the January pilot (David)
- **A2** fading worked examples for equations: noted, NOT in the pilot (another didactic approach; David wants to
  measure Maryam without it).
- **A3** worked example of the failing step: reconsider decision P9 with pilot data.
- Everything not listed as «before the pilot» above.

## Rejected
F1 («a classe, ara»), T6 (version in the path), X1 (.ics reminder), X3 (installable app), X4 (comparison group).

## Done in version 86 (outside the review, David's requests of 2026-12-18)
Percentages in David's order and both methods for increases/decreases; fractions never simplified with Maryam
(operacions); «D'acord» on the right; the menu (rectangle «Començar de nou» first, sun/moon icons, golden 力 and
«Maryam» buttons, «Sèries» off for new students); the clock saved on `pagehide`. See CHANGELOG version 86.
Still asked by David, not done: an artifact on how repas questions (4 options, one attempt) could fit Maryam.

## Review «Encaix de repas» (2026-12-18, https://claude.ai/artifact/4UuDQ7hUNarmvcMvQZpMsU)

David's answers: yes to E1–E6 and E8–E11, no to E7 (no question of another topic at the end of a session).
E3, his reason: one attempt because with four options a guess is right 25 % of the time (50 % with a second try
among three is statistical noise). Done in version 87 (CHANGELOG). Design choices made while building it, for David:
- the warm-up gives no evidence at all (E4 said «confirma … en un escalfament»): a weekly warm-up that renewed the
  review's clock would keep putting off the operacions review, where the steps are seen;
- no warm-up on a day with a review due or with the day's choice (one moment of questions, E10);
- MCQ review: all well done = "hold" (the same interval again), anything else = "learn" (the level stays due, and the
  alternation makes the next review operacions).
Pending: E9, David's review of the draft list of questions per level; Percentatges has no `errorsOpcions` yet (no
repas tag of its questions maps to a Maryam code); levels with fewer than 3 fitting questions have none (Equacions 3,
Percentatges 6, Fraccions-suma 1, Fraccions-producte).

## Handoff (2026-12-18, session paused for tokens) — state for a cold start

- Remote `main` = version 88 (David uploaded). Version 89 ZIP delivered (review «Coherència de la conversa»,
  https://claude.ai/artifact/Cz2yCUg6A6kqc3bmqWHUxB, replies written). Version 90 is in the working tree, NOT yet
  delivered: pilot (no Sèries, plan of 6), golden window, E11 in closed seasons, simulator MCQ, tests/navegador/eines.py.
- To finish v90: run `node tests/run-all.js` and `python3 tests/navegador/{escenaris,capitols,menu,eines}.py` (server:
  `python3 tests/navegador/servidor.py . 8765`), then ZIP the changed files (root = repo root) as GUIA-v90.zip.
- Answer David: analitzador.html and simulador.html work after v90 (checked by eines.py: 5 topics simulated, codes
  read, «Preguntes d'opcions» shown); the simulator did not know the multiple-choice questions until v90.
- Pending: E9 review artifact (https://claude.ai/artifact/ThxE7CWVcpy3dQzPZvw2p5); texts to David's sentence review:
  triaUna, noTanca, the warm-up line, premiKanjiText, premiMaryamText, the percentages level-8 question, ackXifra;
  first review's pending items (P2, D1–D4, T3–T5, F2, X5, X6, A1, A4, doc edits R1–R3).
- repas: `preguntes.html` delivered (REPAS-preguntes.zip).
