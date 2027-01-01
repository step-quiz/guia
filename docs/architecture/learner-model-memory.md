# Architecture annex — Learner model: the memory

Sections: §4 (before §4.1). Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

## 4. Learner model (the memory)

One JSON object, key `guia:v1` in `localStorage`, with `schema` for migrations. What cannot be read is never written
over: broken JSON or a wrong frame (`store.usable`, lenient: containers only, so that
work saved by older versions is never taken for broken) is copied once to `guia:v1:bak` and the page starts afresh
with `T.memoriaTrencada`; what loads is the model checked, over a blank one (a field no older version saved comes
with its blank value); a newer `schema` (a deploy rolled back) is not written over at all (`T.memoriaNova`).
A browser without `CompressionStream` (Safari < 16.4, Firefox < 113) cannot make a code: `T.senseCodi` at start-up
(no uncompressed fallback: David's decision). Fields of a code outside a model's own are dropped (`codiric`).
**A conversation left halfway on an earlier day** (`conversation.tancaDiaAnterior`):
with no activity open and its clock stopped at least `HORES_CONTINUA` (4) hours ago, the old session is closed on its
own day (its chapter, minutes and day count) and today starts as usual (school year rollover, 14-day stop); with
nothing done in it, it is dropped. An open activity is waited for `HORES_ESPERA` (12) hours at most, the time its page keeps
the work half done (version 156): after that `pending` is forgotten and the day is closed like any other. A session that crosses midnight while the student works goes on to its end screen.
**Closed seasons in short, in the browser too** (David's decision): `store.desa`
saves the model with the sessions of its closed seasons in short (`codiric.escurca`, the same `resumSessio` as the
code), and the season under way whole; the page's own model is not touched (it is shortened on the next load).
Measured with three activities of ten questions every school day: two years of whole sessions are ~1.25 M
characters of JSON, near the ~5 MB quota; with the closed seasons in short, ~140 K. Their detail is in the
teacher's detailed CSV, from the codes pasted while the season was under way. **Still a known limitation:** one
`copia` of a whole season ~9 ms in Node (more on a phone), 5–8 copies and a `JSON.stringify` per step; `hist` (for
«Enrere», memory only) is uncapped. If `store.desa` ever returns false, only a notice is shown (the code still works).

```js
{ schema: 2,                             // 2: the series, §4.1; js/io/store.js migrates 1 → 2
  profile: { curs: null | "3eso" | "4eso", calc: "si" | "cap" | null, itinerari: null | "A" | "B",   // not asked (below)
             docent: null | "professor" | "professora" },   // who teaches the student
  vocab: "serie" | "simple",              // the words the student sees (§4.1)
  temporada: null | { n, tema, inici, zero, capitols, nivellInicial, partida?, nivellFinal, maxim, fets: [{ day, minuts, talls }] },
                                          // zero: { day } or, after a flexible first activity, { day, passos, mirats,
                                          // explicacions? }; partida: where that activity made it start (§4.1)
  paraula?: { a, b, dites, certes, mitges },  // the trust in what the student says they know (below)
  historial: [{ n, tema, inici, fi, estat, capitols, fets, talls, minuts, nivellInicial, partida?, explicacions?, nivellFinal, maxim, guany }],  // [D3]; unitat (null | "llibre:3eso-ud3" | free text): later
  goal: { kind: "obert" },                // [D2]; { kind: "examen", skills: [...], date } comes with the planner
  skills: { "<skillId>": { st: "unknown"|"gap"|"learning"|"mastered", hyp: "suspect"|"claims"|null,
                           self: lastSelfReport, ev: [{ day, r: "ok"|"learn"|"hold"|"gap", code? }], errs: {code: n} } },
                                          // "hold": a spaced review of 2 of 3, or 3 with a second attempt (§5.2); the review's
                                          // schedule is derived from ev (temporada.repasDe), no due/step fields
  calib: { agree: 0, total: 0 },          // self-report vs. accuracy [S3]
  sessions: [{ day, inici, fi, minutes, feeling, challenge, done: [...], rellotge, dialog, dema, minutsActius?, capitol?, temporada }],
                                          // temporada: the season number it belongs to, 0 = none
                                          // inici/fi: ms; done: what each activity returned (§7.2), raw;
                                          // rellotge: the conversation's own { visible, pauses } (§7.3); (later: compacted)
  nSessions: 0,                           // sessions finished, ever (the code keeps only the last one in detail)
  avui: { day, inici, minutes, feeling, challenge, done: [...], usats, repetides: [...], rellotge, fi? } | null,
                                          // today's session; usats = minutes of returned activities (their real
                                          // durada when they say it), repetides = activities reopened via @activitat
  pending: { token, resource, node } | null,            // activity opened, waiting for return [R1]
  convo: { dialog, node, path, activitat?, parcial? } | null,   // parcial: the questions of a visit that brought
                                          // too few (defaults.pocs), added to the next visit's
  dema: null | "<noun phrase>" }          // the plan set by today's conversation («La propera sessió treballarem …»)
```

- **`paraula`** (David, 2026-12-24: «hem de guardar quina confiança ens dóna l'alumne»): a beta reputation model of the
  student's word, worked out in operacions (`js/confianca.js`: prior Beta(2, 1), evidence 1 / 0.5 / 0 for a claim that came
  out at the first attempt / at the second / not, memory 0.9; believed from a/(a+b) ≥ 0.8). Maryam only keeps it and gives
  it back; `dites`, `certes`, `mitges` count the claims checked, for the analyser.
- Goal kinds: `examen` (topic + date: the planner concentrates on that topic and its prerequisites) and `obert`
  («el que em calgui»: discovered through conversations). No "recover a pending course" goal [D2].
- `unitat` is optional and may be free text because most classes do not use the textbook [D3].
- **Not asked any more: `curs`** (David's decision: «deixa la funcionalitat preparada per si alguna vegada vull
  recuperar-ho»). The answer decided nothing (every topic is of 3r and 4t) and the
  teacher knows the course. Kept ready: `profile.curs` stays in the model (null for a new student; older students keep
  theirs, and the rich code carries it), the topics' `cursos` still filter the offer when it is known
  (`conversation.obert`), and the summary CSV shows «Curs» when a code says it. To bring it back: put the turn `curs`
  of git (page version 68, `content/dialogs/primer-dia.json`: «Una pregunta, per començar: quin curs fas?», «3r
  d'ESO» → `{ profile: { curs: "3eso" } }`, «4t d'ESO» → `"4eso"`, both → `docent`) back, point `inici`, `cursNou`
  and `startNoSeason` to it, restore `docent`'s text («I a classe de Matemàtiques, tens un professor o una
  professora?»), run `python3 prototip/construeix.py`, and walk it in `tests/primer-dia.mjs` and the browser suites.
- **Not asked any more: `calc` and `itinerari`** (David's decision: nothing read them). The first day asked «Tens calculadora per fer els exercicis?» (`calc`: «Sí, en tinc» → `"si"`, «No en tinc» →
  `"cap"`) and, in 4t only, «Fas Matemàtiques A (aplicades) o Matemàtiques B (acadèmiques)?» (`itinerari`: `"A"` |
  `"B"`), in turns `calc`, `itinerari` and `docent4` of `content/dialogs/primer-dia.json` (git history up to page
  version 58). Both fields stay in the model (`null` for a new student; older students keep their answers) and travel
  in the rich code, so they can come back without a migration. **David: it may be useful to ask them at the start
  again some day.** Where they would be used: `calc` to offer or skip the calculator fitxes of `calc.step-quiz.net`
  (§3.2) and the activities that need one; `itinerari` to choose a 4t ladder (Matemàtiques A or B) once a topic has
  one. To bring them back: restore the turns from git (docent / docent4 → itinerari → calc → triaTema), then
  `python3 prototip/construeix.py`, and update the browser walks of `tests/navegador/escenaris.py` (`INICI`, `INICI4`)
  and `paraules.py`.
