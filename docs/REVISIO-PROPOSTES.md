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

## Done in version 93
- **P2** the activity in a layer (iframe) over Maryam's page: ARCHITECTURE §7.1, CHANGELOG v93 (`CAPA` in js/app.js).
- **T3, in part**: operacions' generic level test `js/prova-nivell.js` (the scale in the address), used by the two new
  topics; the four older tests (equacions, percentatges, sistemes, fraccions) keep their own modules for now.

## Approved, still to do (suggested order)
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

## State at the end of the session of 2026-12-18 (version 92) — for a cold start

Every version below was delivered as a ZIP and uploaded by David (remote `main` = version 91 when this was written;
version 92 delivered). repas: `preguntes.html` uploaded. Reviews of the day, all answered and applied:
- «Propostes de canvis» https://claude.ai/artifact/CrgVjvxuC1HXTQGvC7RGAC (slug 60044f5a…): see above; its replies
  (`replica/<id>`) were never written in that artifact.
- «Encaix de repas» https://claude.ai/artifact/4UuDQ7hUNarmvcMvQZpMsU: E1–E11 (E7 no), versions 87, 90.
- «Coherència de la conversa» https://claude.ai/artifact/Cz2yCUg6A6kqc3bmqWHUxB: F1–F2, C1–C8, versions 88–89.
- «Textos nous per revisar» https://claude.ai/artifact/6zPtCvpbt5jmEkDGTdfZ5W: version 92.

### Pending

- **E9** (David): which repas questions go to each level — artifact «Preguntes de repas per nivell»
  https://claude.ai/artifact/ThxE7CWVcpy3dQzPZvw2p5 (slug d84563e2…; answers in `respostes/<level>` with `tria`).
  On «Revisa artifact»: write the chosen ids into `content/resources.json` (`repas.q.<topic>.<n>` and `.escalfa`,
  `ids=` of the url; a level with fewer than 3 has no `opcions` in `content/temes.json`), check them against repas's
  `data/fullN-index.js` (`tests/preguntes.test.js` of repas does it when both checkouts sit side by side).
- Percentatges has no `errorsOpcions` (no repas tag of its questions maps to a Maryam code in `content/errors.json`).
- The first review's postponed points: D1 (teacher's instruction codes, human
  in the loop), D2 (heat map), D3 (exam goal), D4 («Envia-ho a {docent}», measure it), A1, A4, T3, T4 (a common
  per-activity interface in operacions), T5, F2, X5, X6; the comparison doc's edits R1–R3 (Claude Doc 5b19475c…).
- Offered, not asked: a 0.2 s fade-in on the sibling pages (operacions, repas) behind `?guia=`.
- Texts never put to David: see HANDOUT §1 item 7.
- After the pilot: `PILOT_SIMPLE = false` and uncomment «Sèries» and 6/9/12 in `index.html` (and the checks commented
  in `tests/navegador/menu.py`, in git history up to version 89).

## Version 93 (2026-12-18) — the layer (P2) and two new topics

David asked (chat): «Proposa'm tres temes nous…» → Potències, Teorema de Pitàgores, Equacions de 2n grau proposed →
«Implementa "Potències" i "Teorema de Pitàgores"». His poll answers (ladder 1-2-4-3-5; Pitàgores multiple choice with
one attempt; level 4 repas's problems; the generic level test T3) are in `docs/temes/TOPIC-POTENCIES.md` and
`TOPIC-PITAGORES.md`. Delivered: `OPERACIONS-potencies-pitagores.zip` (first), `GUIA-v93.zip`.

Done the same day: David's sentence review of the new texts (one change: Pitàgores' post-it «a² = b² + c²»), artifact «Mates-PRO · Textos de Potències i Pitàgores»
https://claude.ai/artifact/165a136VbJQLiFsvjPNfGU (slug `00b588da-57fa-43d5-b2eb-bdec8ad04c01`; db `frases/<id>` =
{clau, original, nou, quan} only for changed sentences, `comentaris/<group>`, `replica/<group>`). Ids → places:
`capaTanca`, `capaNom` (`js/voice/templates.ca.js`); with `p` = `pot` (potencies) or `pit` (pitagores) in
`content/temes.json`: `p-titol`, `p-exemple`, `p-<word>` (`paraules.<word>`), `p-intro.<k>` (the k-th sentence of
`paraules.provaIntro`), `p-n<n>` (level n's `nom`), `pit-pregunta4.<k>` (level 4's `pregunta`), `pot-pre-fraccions-producte`
(`prerequisits["op.fraccions.producte"]`); `r-<resource id, «.» → «-»>` (`content/resources.json` `label`);
`sk-geo-pitagores-catet`, `sk-geo-pitagores-arrels` (`content/skills.json` `title`). A live check of the layer on a
phone is pending.

## Review «Coherència de les tres webs germanes» (2026-12-18, version 95)

Artifact https://claude.ai/artifact/K6WWRSTrNnASeMgkJJRZip (slug `92896633-cc7f-4335-9a11-8137b49b67a9`; db
`respostes/<id>` = {decisio, comentari, quan} by David, `replica/<id>` = {text} by Claude). The question: do operacions,
its «Mira com es resol» and repas teach in the same order and the same way? Finding: mostly the way Maryam chains them
(100 simulated Percentatges seasons: 79 % of the new steps practised without their worked example, 38 % of the next
steps skipping a level, 36 % of the sessions on 3 steps or more), plus the sites' own differences (methods, words,
repas questions of other steps).

David's answers: yes to O2, R1, R2, M1, M2, M3 («Factor multiplicador»), M4, P1, P2, P3, S1, S2, T1, T2; O1 «En parlem»:
«No entenc per què fracció-percentatge és necessari per a calcular percentatges. En quant a decimal-percentatge,
m'agradaria que fos sempre en el context de calcular un percentatge o una variació percentual, i no en abstracte».
Then, in the chat: the abstract step out of the ladder; the ÷100 reinforcement in context; delivery in two blocks.

**Block 1, done in version 95** (CHANGELOG v95): S1, R1, S2, O1 + O2, P1, P2, M3 (Maryam's texts), T1, T2; OPERACIONS ZIP
for the level test's steps (`PASSOS` 1, 3, 4, 6).

**Block 2, pending** (OPERACIONS then GUIA): R2, M1, M2, M4 (in context), P3, M3 in operacions' own texts. HANDOUT §1
item 00 has the details.

**Block 2, built in version 96** (CHANGELOG v96; OPERACIONS ZIP first): R2, M1, M2, M3 in operacions, M4 in context, P3.
Its new student texts go to David's sentence review before the ZIPs.

**A1 of «L'Aran i la coherència tutorial», amended (2026-12-21, v134, David):** no repetition after a clean level test (see `ARCHITECTURE.md`, `repeteixDarrer`).
