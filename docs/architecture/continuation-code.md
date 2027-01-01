# Architecture annex — Continuation code

Sections: §8. Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

## 8. Continuation code [A4]

**One code format, the rich code (§8.2).** A pasted text that is not `TM2.…` gives `T.codi_illegible`. The code
names skills, errors and plans by their ids, never by their positions, so the content files have no append-only rule
(but an id, once used, stays: saved models and codes name it).

### 8.2 The rich code (`js/io/codiric.js`; David's decision A1)

- **What:** the whole model except a conversation halfway (`convo`) and an opened activity (`pending`). A session
  halfway goes as one that ends now (`conversation.perAlCodi` closes a *copy*; the conversation goes on; version 154), so
  what was done that day is in the code: profile, goal, every skill with all its evidence, calibration, `dema`, and **every session**
  with what each activity returned (questions, the sibling's active time and pauses, Maryam's own clock) and the ones left
  (`rebutjades`, `explica`).
- **Form:** `TM2.` + base64url(deflate(JSON `{v: 2, m}`)). zlib's Adler-32 catches damage; any change of one
  character is refused (`tests/codiric.mjs`). **A code can be written by hand** (it is only deflate + base64 of JSON):
  `descodificaRic` inflates with a size cap (8 MB, checked while streaming) and refuses as `illegible`
  any model whose fields have the wrong type (`modelValid`: numbers where numbers go, `YYYY-MM-DD` days, short
  strings; not the vocabulary). Only the fields of a blank model are taken, `encarrec` (the teacher's link,
  `encarrecBo`: message ≤ 200 characters) and `paraula` (`retorn.paraulaBona`). The analyser escapes every value it prints, numbers included, and its CSV prefixes
  `'` to cells a spreadsheet would read as a formula. Questions travel as arrays `[encert, intents, ajuda, segons, errors,
  id, codis, nivell]` (nivell: the ladder's level, 0 = none; older codes have 7 elements), `[…, pistes, flags]`
  (flags: 1 opcions + 2 resolucio + 4 norecorda + 8 `diu: "facil"` + 16 `diu: "costava"`) only when a question has any of them, and `[…, pistes, flags, mostres]` (each sample `[eq, etiqueta, escrit, bo]`) when a question has
  samples, but only those of the last `MOSTRES_DIES` = 14 days before the student's latest session and at most
  `MOSTRES_CODI` = 20, the newest (`limitaMostres`, David's decision: a whole season's would add about 5 000
  characters; the cap, about 300). The browser's own model keeps them all until the season closes.
  A closed season's sessions are summed up, but those of its last `DIES_SENCERS` = 14 days stay whole (version 154: the
  analyser had nothing on the last day of a season); `bona` is worked out again on reading (`retorn.bona`), so a change of `INTENTS_BONA` re-reads all history.
- **Size:** a whole course (179 school days × 3 activities × 10 questions, random data) ≈ 37–43 KB.
- **On screen:** never shown (A1). «El meu codi» shows «Copia el codi», and so does every end screen (since version 114; with the
  reminder to send it to the teacher when it is due, version 89), enabled once the code is
  made (async `CompressionStream`); the code is shown, selected, only if the browser refuses to copy.
- **Pasting:** `envia` sends `TM2.…` to `descodificaRic` (spaces, line breaks and a lower-case prefix forgiven), any
  any other text is `illegible`. A code from a newer Maryam → `T.codi_versio`. **Before replacing this
  browser's work** (`model.queFerAmbCodi`; tests in `tests/codiric.mjs`): compared by
  session start times (`inici`), not by counts. Everything done here is in the code (or nothing to lose) → it simply
  replaces it; the code lacks work done here → it asks first: `T.codiAntic` (the code is older: its sessions are part
  of these) or `T.codiDiferent` (both have work the other lacks: another computer, or another student). Work here =
  finished sessions, and today's if an activity is done in it. Without start times: last day, then `nSessions`.
- **Readers:** this page, the teacher's analyser and «Èxits» (next steps). The school calendar for the regularity
  measures is `content/calendari.json` (2026-2027, confirmed by David: 179 school days). It is a list, `{ cursos: [{ curs, inici, fi, vacances, festius, lliureEleccio }] }`, one entry per
  school year (`exits.cursos` also reads the older single-course form). `exits.lectiu`: a school day is Monday to
  Friday inside a course and not on its holidays; summers between known courses are not; **after the last known
  course, Monday to Friday** from the day of the year its course began, so a calendar not yet renewed degrades to
  Mon–Fri instead of «no school days». Walks over days are bounded by `DIES_MAX` (12 years), not 800 days.
- **«Vull fer una mica més»** (final view, David's decision): `C.inicia` again the same day; each session is kept in
  `sessions`. Regularity counts days, not sessions; active time adds up.


**The short form of closed seasons (C3; David's decision).** The sessions of a closed season (by the season number
each session carries, `sessio.temporada`, 0 = none; older sessions by their day within an `historial` entry's
`inici`–`fi`) travel in short (`codiric.resumSessio`): `{ day, resum: true, activitats, preguntes,
bones, encerts, ajudes, minutes, feeling, challenge, capitol, minutsActius, dialog, inici, fi }`, without `done` (no
question detail, no clock). The season under way travels whole. The teacher's detailed CSV keeps the whole
detail of the closed ones. Who reads sessions accepts the short form: the analyser (totals, seasons, detail),
«Èxits» (minutes per day, «Victòria»), `temporada.minutsSessio`. A whole course with a closed season is less than half
the size.
