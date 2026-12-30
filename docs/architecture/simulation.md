# Architecture annex — The simulation

Sections: §13. Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

## 13. The simulation — `simulador.html` (for the teacher)

David's request and decisions (2026-12-16; CHANGELOG v72): the teacher picks a topic, and the five Aran of the audit
(`tools/aran/`, «Maryam i els cinc Aran») start it the same day with the real Maryam, live, day after day, **until each
one finishes the first season** (or the term's end, 2027-06-18); **five columns** synchronised by school day (one at a
time, with tabs, below 1100 px); with **Sistemes** they already master Equacions up to its `requereix` level; each
exercise of step-quiz.net **with its real statement**.

- **What is simulated: only the student.** `js/simulacio/alumne.js`: the audit's model (`js/simulacio/persones.js`,
  the same numbers): a hidden probability per family of exercises, two attempts (the second at 0.5·p), learning per
  question (`lr`) and per worked example seen (`lrEx`), forgetting per calendar day towards a floor (`ret`, `cons`),
  seconds, the days the student comes. Families: `"<topic>:<level>"`, `ENT`/`DIST`/`LLA`, `BASE:<resource>` (the
  integers' curve). **No number per topic**: level n of a topic sits at `posicio(escala, n)` on the persona's curve
  L1..L6 (a level with `pregunta` is L6; a ladder of ≤ 5 other levels keeps its numbers; a longer one is spread over
  L1..L5). An equation's family is its real level on Maryam's ladder (`nivellEscala` of the generated equation);
  consolidation worksheets mix levels (`BARREJA`); a wrong percentages problem carries a ÷100 tag with probability
  1 − p0(ENT). Invented numbers: valid for paths, not for learning (as the audit).
- **What is real: everything else.** `js/simulacio/aran.js` walks the engine exactly as `js/app.js`: `vistes.prepara`
  and `vistes.vista` give the view (the very object `js/ui/screen.js` draws), and the student acts on it: `C.tria`,
  `C.obre` (the token of the card), `C.retorn`, `C.rebutja` («No l'he pogut fer»), `C.inicia` («D'acord, comencem»,
  «Vull fer una mica més»), `temporada.demanaRepte` («Necessito uns altres reptes»). Each activity comes back through
  the return protocol as the sibling sends it: `escriu` → `llegeix` → `accepta` → `tradueix` (§7), with `nivell` where
  step-quiz.net sends it (level tests, every equation). The flexible first activity (`js/simulacio/primera.js`, shared with
  `tools/aran/aran.mjs`) runs step-quiz.net's own rules, copied in `vendor/operacions/`, with each topic's exercises; what
  the persona says of each one follows what they believe they can do (`biaix`, persones.js). The page shows it exercise by
  exercise («Problema 3 de 8 · a mitges, nivell 2», the number on step-quiz.net's page, a square for each one done), with what the student says before one and at the
  end of an explanation (`js/simulacio/pagina.js` `DIU`). The conversation's clock is kept as `anotaTemps` does
  (`avui.rellotge`), so minutes, chapters and the 4-hour rule are the engine's. The persona's choices are the audit's
  (`opcio`), on today's dialogs; Aran-5 closes the tab, answers sets at random, self-reports («Les he fet totes bé»
  once the answers show, 3 minutes after opening) and restarts after a stop.
- **Statements.** `js/simulacio/enunciats.js` calls step-quiz.net's own generators (`vendor/operacions/`, verbatim
  copies of the pure modules of `step-quiz/operacions` it needs: `scripts/operacions.mjs` `ENTRADES` and what they import;
  `ORIGEN.txt` says the commit) with each activity's own address parameters, in guia mode; their `Math.random` is lent
  a seeded chance of the statements' own. Equations, integers, parentheses, algebraic language, gcd/lcm, fraction ↔
  decimal ↔ percentage, percentages, systems, and the level tests (with each page's own stop rule, `continua`);
  fractions take the generator of their «Mira com es resol» (`resolucio.js` `exercici`, «com l'activitat»: the
  activity's own lives inside its page). repas worksheets and calc have none here.
- **One attempt** on the pages of options (`opcions`, `tria`): the frame carries the answer Maryam receives, guess included (`act.unIntent`),
  in the flexible first activity of Pitàgores too.
- **The sign first** (David, 2026-12-30): Nombres enters and Potències level 2 ask for the sign with one attempt; half of the first errors there are
  of the sign (`alumne.js` `SIGNE`, invented), and the exercise does not count (`res.signe`).
- **Its address:** `/simulador` or, from Maryam's page, `/?simulador=1` (version 163; `&tema=…&llavor=…` go with it).
- **Its times are not each topic's:** seconds a question by persona and level (`seg` × `VEL`), so a system of equations takes 40–60 s and not
  the three minutes of the plan. The paths are valid; the minutes, only compared with each other.
- **The page** (`js/simulacio/pagina.js`, `css/simulacio.css` over `css/guia.css`): each frame of a student's day is
  shown for a reading time (×1 … ×20), then what they press is marked (`.triada`, as the choreography does); an
  activity is step-quiz.net's tab, each exercise its statement and then how it went, the squares of those done below;
  above each phone, the teacher's figures (season and chapter, `nivellActual − 1` against the hidden real level,
  today's active minutes by `minutsSessio`, questions well done). Frames are kept per day, so every day lived can be
  watched again. `?tema=&llavor=` in the address: the same simulation again (each student's seed from it). No storage
  at all; no inline script (`tests/ui.js`).
- **The codes for the analyser** (v75, David): each student's model is kept every simulated Friday and at the end
  (`desaCodis`, only when there is a new session), and the end of the simulation offers them, made by `codificaRic`,
  to copy (names on the line before each code) or as a CSV like a Google Form's export (Marca de temps, Nom, Codi),
  which `analitzador.html` reads as it is (`informe.netejaNom`: a spreadsheet row's last cell is the name). Since each
  Aran's real level is known, this is how the analyser's indicators can be checked before real students (HANDOUT §1b).
