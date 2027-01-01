# Architecture annex — Return protocol with sibling sites

Sections: §7. Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

## 7. Return protocol with sibling sites [R1]

David's decisions A1–C3 (review «Guia: el pas 4, com ho farem»). Maryam's side is `js/io/` and `js/pestanyes.js`;
`operacions` and `repas` implement theirs behind `?guia=` (§7.4). Change this section first, then the three repos.

### 7.1 Opening

- Maryam opens `<resource url>&guia=<token>` (`js/io/launch.js`); the token, 8 characters of `0-9A-Z`, is kept in
  `model.pending` with the activity's node. **Where** (page version 93, review «Propostes de canvis» P2, David: «provem-ho
  ara, abans del pilot»): an activity that returns opens in a **layer over Maryam's page** (`js/app.js` `obreCapa`): a
  full-screen `<iframe>` with one slim bar above it, «Tanca ✕»; Maryam's page never leaves. While the layer is open the
  conversation's clock counts no time (the activity keeps its own), the page behind is `inert` (no click, no key: the
  keys 1–9 do nothing), and one history entry is pushed, so the browser's «Enrere», once the activity has no page of its
  own to go back to, closes the layer. The entry is one for the whole visit (version 156: a layer closed by a result or by
  «Tanca ✕» leaves it on top, and the next opening uses it again), so at most one «Enrere» does nothing. «Tanca ✕» closes it without a result: the screen of now («Com t'ha anat?» after
  `vistes.ESPERA_ANAT`). «Obre-la de nou» opens the layer again with the same token. `CAPA = false` in `js/app.js` brings
  back version 85's way (the activity takes the whole tab, version 91's veil). A new tab still for Ctrl/⌘/Shift/middle
  click, activities that return nothing, and `#prova`. The CSP's `frame-src` (`_headers`) lists `'self'` and every
  sibling that returns, by origin and GitHub copy (`tests/ui.js`).
- **The return inside the layer** (`js/io/marc.js`): the sibling does not know it is framed; its «Torna a la Maryam»
  finds no `window.opener` and goes to Maryam's `#r1` address (plan B below) inside the frame. That inner Maryam does
  not start (`js/main.js`: it would share the page's storage): it posts `{tipus: "guia-retorn", r1}` (or
  `{tipus: "guia-tanca"}` without a result) to the page around, at its origin, and stops. The page around takes it only
  from its own origin and from its layer's window (`js/pestanyes.js` `retornDeMarc`), closes the layer and applies the
  result as one sent by the address (`rep`; not awaited → `T.retornIgnorat`). A page framed by another site with no
  result starts as usual.
- **The sentence review** (`?frases=1`, §12; `js/frases.js`, the same code in every site): the layer opens the address with `&frases=1`
  (`launch.ambFrases`), the sibling puts its own boxes and posts `{ tipus: "frases", web, nou, canvis }` to Maryam's origin (at the start, `nou`, and
  at every change); Maryam takes it only from the origins of `js/webs.js`, keeps one list for all the sites and answers the first one with `{ tipus:
  "frases-ok", canvis }`, what she already had of that site: from then on the list is hers and the sibling hides its own button. A
  sibling opened on its own (`?frases=1`, with or without `guia`) keeps its own list.
- «Mode guia» in a sibling = `guia` present in its address, whatever its value. In that mode the sibling may show
  its extra help (operacions: the new messages of equacions and enters, B2–B3, only in this mode). «Torna a la Maryam»
  shows only when the value is a token Maryam could have made (`/^[0-9A-Z]{8}$/`): `?guia=1` gives the help
  without a button, for a teacher's own link. Without `guia`, nothing changes in the sibling, nor in its
  verification code.

### 7.2 The result

- `operacions`: the button is on the final screen, after the last question, next to «Copiar codi» (B1). `repas`: a
  fixed button «Torna a la Maryam · N fets» on every page of that visit (C1); the token and the opening time live in
  `localStorage` (repas's own origin), so they survive moving between the block's page and its exercises.
- **By message first** (`TODO.md` C). Maryam opens the activity with `rel="opener"`. On the button, if
  `window.opener` is there, the sibling posts `{tipus: "guia-retorn", r1: "<app>.<payload>"}` (the very text that follows
  `#r1.` below) to `https://guia.step-quiz.net` only. Maryam (`missatge` in `js/app.js`, through `js/pestanyes.js` `retornDeMissatge`) hears only
  `https://step-quiz.net` (app `operacions`) and `https://repas.step-quiz.net` (app `repas`), reads `r1` with the same
  strict `llegeix`, applies it only if her tab is the active one and the result is awaited (`rep`), redraws, answers
  `{tipus: "guia-ack", tk}` to that origin and calls `window.focus()`. On the answer the sibling closes its tab (if the
  browser refuses, it says «La Maryam ja ho té. Pots tancar aquesta pestanya.»). No answer in 1.5 s, no opener, or a
  passive Maryam tab → plan B, the address below, unchanged.
- The button takes the same tab to `https://guia.step-quiz.net/#r1.<app>.<payload>` (host written in the sibling,
  never taken from the address); `app` is `operacions` or `repas`; payload = base64url, without padding, of this
  UTF-8 JSON:

```js
{ tk: "ABCD2345",               // the token it was opened with
  act: "equacions",             // operacions: the page (equacions, enters, llenguatge-algebraic,
                                //   expressions-algebraiques…): Maryam reads its tags as "<page>:<TAG>"
                                // repas: "full<N>.<bloc>" (only kept)
  durada: 431,                  // s from the opening to the button (clock time)
  visible: 402,                 // s the page (or pages) were visible
  pauses: [75, 312],            // s of each pause ≥ 60 s while visible (§7.3)
  preguntes: [                  // operacions: every question of the session, in order; repas: each exercise of the
                                // block finished since the opening, as repas records it (its first result counts)
    { encert: true,             // solved in the end
      intents: 1,               // attempts used: 1 = right at once (operacions: its code 1/2/3/4 → 1, 2, 3, encert
                                //   false; repas: net/pista → 1, segon → 2, fallat → encert false)
      ajuda: false,             // «Mira com es resol» opened for it (operacions) / a hint asked (repas, «pista»)
      segons: 47,               // s on it (optional)
      errors: ["AILLAR_SIGNE"], // the sibling's own tags of the wrong attempts, in order (optional)
      id: "76a",                // repas: the exercise (optional)
      nivell: 2,                // operacions: the level of Maryam's ladder, 1–9 (optional, §4.1): in the level test
                                //   (?prova=nivell) and on every equation of a set opened by
                                //   Maryam (its form: 5 denominators, 4 brackets, 3 x on both sides / several x,
                                //   2 two steps, 1 one step; a set mixes earlier levels)
      pistes: 2,                // repas: hints opened, 0–20 (optional; since 65)
      opcions: true,            // repas: «Mostra'm les opcions» asked (optional; since 65)
      resolucio: true,          // repas: the worked solution opened (optional; since 65)
      diu: "facil",             // operacions' flexible first activity: what the student had said of it (optional; since
                                //   157): "facil" «Això em surt fàcilment», "costava" «Això recordo que em costava»
      mostres: [ { eq: "3(x − 2) = x + 4", etiqueta: "PARENTESI_SUMA", escrit: 1, bo: -6 } ] } ],
                                // operacions' equations in guia mode: up to 2 samples of a wrong answer, the first
                                //   ones (optional; since 66): the equation as shown, in plain text; the slip's most
                                //   specific tag (the A4 or sign tag, else the DEN_ one, else the step's PAS_); the
                                //   value written; the expected one
  primera: {                    // operacions' flexible first activity only (?primera=1; optional; since 157)
    lloc: 4,                    // the step to work on, 1 … passos.length + 1 (all of them came out)
    passos: ["surt", "surt", "recuperat", "treball", "nose", "nose"],
                                // what it saw of each step, from the ladder's level 1: surt (it came out), recuperat
                                //   (after a worked example), diu (the student said so, not done), treball (= lloc),
                                //   nose (not reached)
    mirats: [3],                // the steps already explained, with no need to explain them again: not the ones where the
                                //   student's last word was «Encara no ho veig clar», or a slip that was none
    explicacions: [{ pas: 3, diu: "clar" }, { pas: 4, diu: "altra" }, { pas: 4, diu: "encaraNo" }],
                                // what the student said at the end of each worked example, in order, 18 at most: clar,
                                //   recordo, encaraNo, despistat, altra («Res a dir» is not sent)
    paraula: { a: 3.9, b: 1, dites: 2, certes: 2, mitges: 0 } } }
                                // the trust in the student's word after it (§4): the beta model, and the claims
                                //   checked, those that came out at the first attempt and at the second
```

- **How many questions are done, while the activity is open** (version 173, operacions only): inside the layer, `js/guia.js` `diuPerOnVa` posts `{tipus: "guia-pas", tk, n}` to Maryam's origin when it starts and after every question. Maryam takes it only from a sibling's origin, from the window of her layer and with the token
  awaited (`js/pestanyes.js` `pasDeMarc`), and keeps it in `pending.n`: if the student closes the activity halfway («Tanca ✕») and wants it explained in class, the teacher reads the very equation. It is no result: nothing else is decided with it. Without it (repas, a tab of its own), everything goes as before.
- **The flexible first activity is opened with what Maryam already knows of the student's word**:
  `&paraula=<a>_<b>_<dites>_<certes>_<mitges>` after `guia=` (`launch.adreca`), only when there is something to say.
  operacions reads it with `js/confianca.js` `llegeix` (anything else → a new student's). The half-solved equations are no
  questions: they are not sent. `&neta=1`, before `guia=`, on a board whose resource says `neta` and the student has not
  seen yet this season (`resolucio.html?activitat=equacions` and `equacions-segon-grau`): a simple equation (operacions, `exercici` of each
  board). `&curtes=1`, in the same place, on a set whose resource says `curtes` (the equations with parentheses) while none went well since
  the step's last gap (`mastery.beDesDelForat`): only equations of 3 and 4 steps.

- **For the analyser only** (David's decisions A1, A2, A5 of the pedagogy review). In guia mode
  operacions' equations add to `errors`, for each wrong step, the step's type — `PAS_DENOMINADOR`, `PAS_PARENTESI`,
  `PAS_REDUIR`, `PAS_TRANSPOSAR`, `PAS_AILLAR` — and, clearing denominators, the known slip: `DEN_UN_TERME` (a term
  not multiplied), `DEN_SUMA` (the denominator added), `DEN_DIVIDEIX` (divided), `DEN_SIGNE` (the term's sign lost);
  and, with their own message shown only in guia mode (A4), `PARENTESI_UN_TERME`, `PARENTESI_SUMA`, `PARENTESI_SIGNE`,
  `PARENTESI_MENYS` (brackets) and `REDUIR_SIGNES` (like terms added without their signs).
  These tags map to no code of `content/errors.json`: Maryam keeps them as they come and decides nothing with them
  (no «Superació», no detour). The same for `nivell` outside the level test (the engine reads a level only where a
  dialog result asks for it: the level tests' nodes; `tests/engine.js` checks that a marked set leads to the same
  place) and for `pistes`, `opcions`, `resolucio`, `mostres` (A3). The analyser reads them: «On s'equivoca» and «Per a dilluns»
  (§10, js/analisi/informe.js). In guia mode and outside the level test, operacions also makes the 1st, 3rd and 5th
  equation of each set of the set's own level (B1: a level-4 set of 5 has at least 3 with brackets).

- `llegeix` (`js/io/retorn.js`) rejects the whole result on any field that is wrong (keys it does not know, in the payload or in a question, are ignored and not passed on; the order of the codes is form, token, act, time, questions, first activity): token `[0-9A-Z]{8}`, `act`
  `[\w.-]{1,40}`, `durada`, `visible`, `segons` integers 0–86 400, at most 1000 pauses, at most 100 questions,
  `intents` 1–20, at most 20 tags of `[A-Z][A-Z0-9_]{0,39}`, `id` `[\w.-]{1,40}`, `nivell` an integer 1–9, `pistes`
an integer 0–20, `opcions`, `resolucio` and `norecorda` booleans (only `true` and non-zero `pistes` are kept; `norecorda`:
  «No recordo res» at a level test, a skipped question, no mistake: `nivellDeProva` passes over it, and the level reached
  is the one its well-done questions fill), `diu` one of its two words, `primera` whole and of the right types (`passos`
  1–9 of its five words, `lloc` ≤ `passos.length` + 1, `a` and `b` 1–100, `certes` + `mitges` ≤ `dites`), `mostres` at most 2
  objects with exactly `eq` (1–80 characters, no control characters, no `<` `>`), `etiqueta` (a tag), `escrit` and `bo`
  (integers, |v| ≤ 10⁶); an empty list is dropped. `escriu(app, dades)` is the
  reference encoder; in a sibling: `btoa` over the UTF-8 bytes of `JSON.stringify(dades)`, then `+` → `-`, `/` → `_`,
  no `=`.
- Maryam (`js/app.js`): a `#r1.` address is read once and removed at once (`history.replaceState`: a reload or the
  back button must not bring it again). Which results count: `retorn.accepta`:
  for the activity the conversation is on, once, from its app and its page (`act` of `content/resources.json`:
  operacions' page, repas' «full<N>.<bloc>»), with the token of «Som-hi» (`model.pending`) **or** one of the tokens
  of the links drawn for that activity (`model.ofertes`, the last 5, saved when the link is drawn; `ofereix` in
  js/app.js): so a link opened without «Som-hi» (long press, «obre en una pestanya nova») or after «← Enrere» still
  brings its result (the opening is noted first, as the click would have). After a result counts, `ofertes` is
  emptied. A result that does not count shows `T.retornIgnorat`. `ofertes` never
  travels in a code. **Known limit (D3):** operacions sends only the page as `act` («equacions»), not its level, so
  a student who edits `nivell=` in the activity's address while keeping `guia=` is still credited; closing that
  needs the siblings to send the level (a change in their repositories). Results are evidence, never marks.
- Translation (`tradueix`): each question gets `bona` and `codis` (Maryam's codes for its tags, errors.json §3.4).
  **Well done (`bona`) = solved at the first or second attempt and without help** (David's decision: `INTENTS_BONA
  = 2` in `js/io/retorn.js`). `bona` is not
  stored in the rich code: it is worked out again on reading, so the rule applies to the whole history. The engine (`resum`) turns the questions into a score (share of bones) and codes (how
  often each appears), and the dialog's results decide as always (§3.5). The time guard uses `durada`.
- Tabs: the activity's tab becomes Maryam. The tab that opened it sees that (the `storage` event on
  `guia:pestanya`, `js/pestanyes.js` `altra`) and says «Ja pots continuar a l'altra pestanya que t'he obert.» with «Continua aquí» (A1); a tab
  that has stepped aside never writes the model. Every action that writes the model first claims the tab; a result
  by message claims it only once it counts (a late message of an activity already closed changes nothing). A result
  handed over by the layer to a tab that had stepped aside reads the model the other tab left first
  (`app.recuperaPestanya`) and then counts as any other (version 154: it was lost). A
  student who comes back without the button can still answer «Com t'ha anat?» in the old tab (A2): a hypothesis,
  not evidence.

### 7.3 Active time

- Each page keeps `{ visible, pauses }` (`js/io/rellotge.js`): visible time only (hidden or closed counts nothing);
  a pause is a visible stretch of 60 s or more with no `pointerdown`, `keydown`, `touchstart` or `wheel`, ending at
  the next of them or when the page is hidden. The rounded seconds are compared (59.5 s is a pause of 60), and a
  record keeps at most `PAUSES_MAX` = 1000 pauses (the reader's limit, §7.2). The siblings keep the same record by
  the same rules, checked by the vectors of §7.5.
- Active time = `visible` − Σ max(0, pause − scale) (`js/engine/temps.js`). The scale is the resource's `pausa`
  (`pausaConversa` for Maryam's page), in minutes: how long a pause may last and still count as thinking or work on
  paper («són alumnes amb dificultats»). David: «depèn de la feina» — a scale by assumed difficulty. Draft values,
  pending his review: llenguatge algebraic 3, enters 3, equacions n1 4, n2 5, expressions 4, repas primer grau 6,
  repas problemes 8, the conversation 3. The raw pauses are kept, so a new scale applies to old sessions too.
- Maryam's own record is `model.avui.rellotge`, refreshed at every step and copied into the session when it ends;
  each activity's is in `avui.done`.

### 7.4 What each sibling does

- `operacions` (B1–B5): read `guia` from the address (`js/config.js`); a module that keeps the record of §7.3 and,
  per question, `intents`, `ajuda` («Mira com es resol» opened), `segons` and the tags of the wrong attempts; the
  button on the final screen (only with a token); new tags, each shown as a message only in mode guia:
  `equacions` `AILLAR_SIGNE` (a term passed to the other side without changing its sign: the typed value is the one
  that error gives) and `DIVIDIR_SIGNE` (the last step, dividing without the coefficient's sign), `enters`
  `RESTA_NEGATIU` (a − (−b) done as a − b); `llenguatge-algebraic` marks its distractors `TRADUCCIO_ORDRE` and
  `TRADUCCIO_OPERACIO` (nothing visible). Its tests, and no change at all without `guia`.
- `repas` (C1): the same record across its pages; the fixed button with the count; the exercises of the opened block
  finished since the opening, with repas's own tags; since version 154 also the ones already done on another day
  (`refets`: fresh attempts and hints in that opening; repas's own record does not change), and an expired opening that
  Maryam opens again goes on with what was done in it. `minim` and «fes-ne 5» are Maryam's (C2).
- `llibre` and `calc` do not return (R3): when the student comes back, Maryam asks «Ho has fet?».

### 7.5 The contract as test vectors (`tests/contracte-guia.json`)

operacions (`js/guia-pur.js`, `js/equacions/prova-nivell.js`, `js/confianca.js`) and repas (`js/guia.js`) keep their own
copies of the clock, the token check, the return address, the level test's rule and the text of the trust in the address;
each site tests its copy, so nothing said they agree. `scripts/contracte.mjs` writes `tests/contracte-guia.json`: inputs written in the script, every expected value
computed with guia's own code (`js/io/rellotge.js`, `js/io/retorn.js`, `js/engine/temporada.js`,
`content/resources.json`):

- `constants`: `PAUSA_MIN`, `PAUSES_MAX`, `INTENTS_BONA`, and the level test's `PROVA_PREGUNTES` (the
  `totaloperations` of `op.equacions.prova`), `PROVA_PER_NIVELL` (`PER_NIVELL_PROVA`), `PROVA_NIVELLS`;
  `PRIMERA_PASSOS`, the steps of Equacions' flexible first activity (the skills of `op.equacions.primera`), which its rules take when a topic does
  not say its own (each one's, `PASSOS` of operacions' `primera-families.js`: `tests/temes.js` reads it from the vendored copy);
- `paraules`: the trust in the student's word and its text in the address;
- `testimonis` valid and invalid; `mirall`: from each host, which Maryam a result goes to (`desti`) and the origin of
  its message (`origen`);
- `rellotges`: step lists (`["toca", t]`, `["visible", t, bool]`, `["toques", t, pas, n]`, `["foto", t, expected]`)
  with every snapshot as guia's clock gives it (the 59.5 s rounding and the 1000-pause cap included);
- `retorns`: payloads with their exact base64url and Maryam's reading (`llegeix`); `rebutjats`: payloads Maryam
  rejects, with the reason (for the siblings' authors; only guia checks them);
- `bona` and `proves`: «well done» and the level reached for level-test answers in operacions' order.

`tests/contracte.js` fails when the file is not what guia's code gives now (run `node scripts/contracte.mjs`). The
siblings keep a verbatim copy, `tests/contracte-guia.json`, run by their `tests/contracte-guia.test.js` against their
own code; it is never edited there. **To change the contract:** change guia, regenerate, then copy the file into both
siblings' ZIPs. The `mirall` vectors come from `js/webs.js` (`GUIA`, `MIRALL`, the sites that return), and
`tests/contracte.js` also checks that the Maryam each sibling sends to hears it (`pestanyes.ORIGENS`).

**The nightly check** (`.github/workflows/germans.yml`, added by David in GitHub's web UI: the upload workflow ignores
`.github/`): every night it checks out operacions, repas and recu (all public: no token) and runs
`node scripts/germans.mjs germans`: each sibling's `tests/contracte-guia.json` must be guia's byte for byte and pass
its own `tests/contracte-guia.test.js`, and `content/recu.json` must still match recu's `assets/js/mapa.js`
(`scripts/recu.mjs`: every saber with the same course, sense and title, none gone, none new). A red run is GitHub's
e-mail to David; nothing is changed anywhere. `tests/germans.mjs` tests it on fake checkouts, without network.
