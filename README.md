# guia

A guide for students to all the Step Quiz resources for practising Mathematics (step-quiz.net and its sibling sites).

**Status:** the first day works end to end on [`index.html`](index.html), published at
[guia.step-quiz.net](https://guia.step-quiz.net) (not yet announced to students).
The sibling sites (step-quiz.net, repas) send their results back with «Torna a la Maryam»; for the others (the
book, the calculator) the student says how each activity went. Maryam offers ten topics, each only data in
[`content/temes/`](content/temes/): Equacions, Percentatges, Sistemes d'equacions, Sumar i restar fraccions,
Multiplicar i dividir fraccions, Potències, Teorema de Pitàgores, Nombres enters, La recta and Equacions de 2n grau.
The design is in [`ARCHITECTURE.md`](ARCHITECTURE.md) and its annexes in [`docs/architecture/`](docs/architecture/); the skill graph in
[`content/skills.json`](content/skills.json); the conversations in [`content/dialogs/`](content/dialogs/) (the first
day, the chapters, the visits after a topic); a clickable mock for reviewing them in
[`prototip/maqueta.html`](prototip/maqueta.html) (rebuild it with `python3 prototip/construeix.py`, which needs
Graphviz). AI briefing: [`HANDOUT.md`](HANDOUT.md).

## See it on your computer

The page uses JavaScript modules, which browsers only load from a web server. From the repository root:

```
python3 -m http.server
```

and open http://localhost:8000. Add `#prova` at the end of the address to choose, in a violet box, what each activity
returned (to walk every branch of the conversation).

**For the teacher: [`simulador.html`](simulador.html)** (http://localhost:8000/simulador.html, published at
guia.step-quiz.net/simulador.html). Pick a topic and watch five simulated students (the five Aran of `tools/aran/`)
with the real Maryam, day after day until each one finishes the first season: the screens they see, what they press,
and each exercise of step-quiz.net with its real statement. `?tema=equacions&llavor=7` repeats a simulation.

**What it will be:** a static site at `guia.step-quiz.net` with a tutor, Maryam (named after Maryam Mirzakhani).
Every day the student opens it and picks 15, 30 or 45 minutes. Maryam remembers what the student has done, what is
missing and what they want to improve, and proposes the day's path one step at a time, using activities from
step-quiz.net, repas, llibre, calc and cb.

## Tests

```
npm test              # fast tier (~10 s)
npm run test:full     # every test; run it before delivering a ZIP
```

Checks the skill graph (unique ids, at least two checks per skill, existing prerequisites, no cycles), the error
catalog, the screen (texts, views, versions), the resource catalog `content/resources.json` (one host per site, existing skills), the topics'
data (`tests/temes.js`), that they fit together (`tests/coherencia.mjs`: the ladder against the skill graph, the worked examples, the review worksheets, the next step) and a whole season of every topic (`tests/temes-temporada.mjs`), every conversation in
`content/dialogs/` (schema, every turn reachable, every path ends, skills and error
codes exist, the conversation never leaves the prerequisites of its top skills) and the mock (its embedded copy of
the conversation and its map are up to date) and the engine in `js/engine/` (pure; every path of the conversation
walked to the end), `js/io/` (the continuation code survives a round trip for 400 simulated students; the browser
memory never loses what it cannot read; which returns count), the analyser, the achievements, the seasons and
chapters, the days, the simulation of `simulador.html` (`tests/simulacio.mjs`), and that no served file changed
without a new version (`tests/versions.js`). The browser suites
(Playwright, by hand: `tests/navegador/`) walk the page itself; see `HANDOUT.md`. Lint and format: `npm run lint`,
`npm run format` (dev-only, through npx). A new version: `node scripts/bump.mjs`.

## DOS style («MS-DOS 1988»)
Optional look (`guia:estil`, `html[data-estil="dos"]`): `js/ui/estil.js` (persistence), `js/ui/dos.js` (pure renderer: same views and `data-acc` as `screen.js`, drawn on an 8×16 character grid), `js/ui/dosPantalla.js` (shell: menu bar, status bar, block cursor, dialogs, «Obrint l'activitat…»), `css/dos.css` (all rules scoped; the activity layer `.capa` is untouched). Tests: `tests/dos.js`. Decisions: `docs/estil-dos.md`.
