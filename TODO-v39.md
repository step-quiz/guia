# TODO — page version 39 (state 2026-12-12)

Cold-start brief for a Claude session. Talk to David in Catalan. Read `AUDIT-v38.md`, `CLAUDE.md`, `HANDOUT.md`.
**Superseded as the plan of work by `AUDIT-MERGED-v39.md` (2026-12-13); only item 3 is still open.**

Version 39 fixes AUDIT-v38 points B1, B2, B3, B5, B6, B7, B8, B10, B11 and B12, and asks for confirmation before an
older continuation code replaces newer local progress. All node tests pass (`node tests/run-all.js`).

Open:

1. **Done in version 40** (a test defect, not an app bug: audit v39 P1; now 51/51). `tests/navegador/capitols.py`, 50/51: check «codi més antic, «Sí»: el fa servir» fails (after «Sí, fes servir el
   codi», `localStorage` `nSessions` is not 2). Find out whether the bug is in the app (`usaCodi` / `codiPendent` /
   `usa` in `js/app.js`) or in the test, and fix it.
2. **Done** (81/81 on 2026-12-13). Run `tests/navegador/escenaris.py` (not seen since its fixes) with `python3 tests/navegador/servidor.py . 8765 &`
   started in the same shell command.
3. Send David the four new student texts for sentence-by-sentence review: `malament` «Aquesta tanda t'ha costat.»,
   `reveure` «Aquesta tanda t'ha costat. Mira com es resol, amb calma. Fixa't en cada pas.» (content/dialogs/capitol.json),
   `T.codiAntic` and `T.usaCodi` (js/voice/templates.ca.js). Update ARCHITECTURE.md, HANDOUT.md and CHANGELOG.md for version 39.
