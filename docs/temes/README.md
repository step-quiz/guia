# docs/temes — one decision record per topic

Audience: a cold-start Claude. David talks Catalan; these files are English.

**Why this folder (David, 2026-12-16, review «Maryam · Valoració, Fraccions i Sistemes», point V4: «I sempre ho farem
així, a partir d'ara»).** David decides in review artifacts on claude.ai. Their databases are private to his account
and an artifact can disappear, so a decision that lives only there can be lost, or be out of reach for a session on
another account. Every topic therefore has a record here, in the repository, with every decision David took about it
and where each one lives in the code.

## The method (always)

1. A topic (or a change to one) starts with a review artifact: points with ids (E1, T1, A1…), David's buttons and
   comments, Claude's answers in `replica`.
2. **When a review closes** (David's «Revisa artifact» and the work it approves), the topic's record here is updated
   in the same ZIP: the decision table (id, decision, David's own words when he gave a comment), what was built and
   where, what is left for later. A decision that changes another topic goes into that topic's record too.
3. The record names the artifact (title, link, slug) as its source, but never depends on it: everything a future
   session needs is in the record.
4. A topic is only data (`content/temes/<id>.json`, built into `content/temes.json` by `node scripts/temes.mjs`;
   ARCHITECTURE.md §4.1): the record says which data, and why. A new topic starts with
   `node scripts/nou-tema.mjs <id> "<Títol>"`.

## Coherence with the siblings (always, before a topic enters)

David, 2026-12-18 (reviews «Coherència de les tres webs germanes» and «Coherència de tots els temes»): a student meets
one topic through several sites in the same week, and each one must explain it the same way. Before a new topic is
added to `content/temes.json` (and whenever a step, an activity or a board changes), compare, **step by step**:

| Source | Where | What to read |
|---|---|---|
| Maryam's ladder | `content/temes.json` | the steps' order, `exemple` (the post-it), `prerequisit` and its words in `prerequisits`, `pregunta`, `resolucio`, `repas`, `opcions` |
| The activity | operacions, the page and generator of each `practica` URL | what each step asks first, what it accepts (any common multiple? simplified or not? exact root or decimal?), its error messages |
| The board | operacions `js/<activity>/resolucio.js` | every caption, with «Vull més detall» opened: generate them with the module itself (`exercici(nivell, opcions)`, `passos(ex, { oberts })`), never from memory |
| repas | `repas/data/full*.js` | the items each resource opens: statement, options, `clau` (`res`, `diag`, `err` tags) and `pistes` |
| Maryam's words | `content/errors.json`, `content/skills.json` | the `missatge` of each error the topic can raise; the skill graph against the ladder |

The questions (each «no» is a point for David's review artifact, never a silent fix):

1. **Order.** Does every step come after everything it uses? The ladder, the activity's levels, the boards' levels and
   repas must agree; the skill graph (`skills.json`) must not contradict the ladder (`tests/coherencia.mjs`).
2. **Method.** Does the board solve the way the activity asks (first what, then what)? Does the activity accept what
   the board teaches, and does the board teach everything the activity asks (e.g. Pythagoras' step 3 asks 2√2 and no
   board shows √8 = 2√2)?
3. **Words and notation.** One word for one thing in every site Maryam opens: «membre» or «costat», «passa a l'altre
   membre» or «resta als dos membres» (and if both, the board says once that they are the same), «mcm» or «m.c.m.»,
   «factor multiplicador» or «índex de variació», the letters of a formula (a the hypotenuse).
4. **Prerequisites.** Does each prerequisite teach what the step needs, with the step's method? (Sums of fractions are
   not needed to clear one denominator; prime factorisation is not the board's way to find the l.c.m.)
5. **Repas.** Do the worksheets and questions of a step ask only what the ladder has practised so far? A worksheet that
   also needs another topic (areas in Pythagoras' problems, Pythagoras in the equations' problems) is flagged.
6. **Maryam's messages.** Does each `errors.json` message use the method and words of the board?

Only sibling changes behind `?guia=` are made without asking (CLAUDE.md); a change that would alter a sibling for
everyone, or a repas item, is a question to David. The outcome is recorded in the topic's `TOPIC-*.md` like any other
decision.

**The weak student's path** (review «L'Aran i la coherència tutorial», version 98): every topic has
`repeteixDarrer: true` (the season starts by repeating the step the test passed: `tests/temes.js` checks it) and a
`repas` on every level but the last (the step back «per agafar embranzida» and the day's exit use them). A new topic
keeps both.

## The topics

| Topic (`id`) | Record |
|---|---|
| Equacions (`equacions`) | [`TOPIC-EQUACIONS.md`](TOPIC-EQUACIONS.md); the original ladder: ARCHITECTURE.md §4.1, CHANGELOG (versions 25–62). |
| Percentatges (`percentatges`) | [`docs/percentatges/GUIA-percentatges-plan.md`](../percentatges/GUIA-percentatges-plan.md) (plan and decisions), [`docs/percentatges/OPERACIONS-percentatges.md`](../percentatges/OPERACIONS-percentatges.md). |
| Sistemes d'equacions (`sistemes`) | [`TOPIC-SISTEMES.md`](TOPIC-SISTEMES.md) |
| Sumar i restar fraccions (`fraccions-suma`), Multiplicar i dividir fraccions (`fraccions-producte`) | [`TOPIC-FRACCIONS.md`](TOPIC-FRACCIONS.md) |
| Potències (`potencies`) | [`TOPIC-POTENCIES.md`](TOPIC-POTENCIES.md) |
| Teorema de Pitàgores (`pitagores`) | [`TOPIC-PITAGORES.md`](TOPIC-PITAGORES.md) |
| Nombres enters (`enters`) | [`TOPIC-ENTERS.md`](TOPIC-ENTERS.md) |
| La recta (`recta`) | [`TOPIC-RECTA.md`](TOPIC-RECTA.md) |
| Equacions de 2n grau (`equacions-2`) | [`TOPIC-EQUACIONS-2.md`](TOPIC-EQUACIONS-2.md) |
