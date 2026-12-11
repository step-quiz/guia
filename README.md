# guia

A guide for students to all the Step Quiz resources for practising Mathematics (step-quiz.net and its sibling sites).

**Status:** the first day works end to end on [`index.html`](index.html), published at
[guia.step-quiz.net](https://guia.step-quiz.net) (not yet announced to students).
The sibling sites will send their results back with «Torna a la Maryam» (Maryam's side is ready; theirs comes
next); until then, the student says how each activity went. The design is in
[`ARCHITECTURE.md`](ARCHITECTURE.md); the skill graph in [`content/skills.json`](content/skills.json); the first-day
conversation in [`content/dialogs/primer-dia.json`](content/dialogs/primer-dia.json); a clickable mock for reviewing
it in [`prototip/maqueta.html`](prototip/maqueta.html) (rebuild it with `python3 prototip/construeix.py`, which needs
Graphviz). AI briefing: [`HANDOUT.md`](HANDOUT.md).

## See it on your computer

The page uses JavaScript modules, which browsers only load from a web server. From the repository root:

```
python3 -m http.server
```

and open http://localhost:8000. Add `#prova` at the end of the address to choose, in a violet box, what each activity
returned (to walk every branch of the conversation).

**What it will be:** a static site at `guia.step-quiz.net` with a tutor, Maryam (named after Maryam Mirzakhani).
Every day the student opens it and picks 15, 30 or 45 minutes. Maryam remembers what the student has done, what is
missing and what they want to improve, and proposes the day's path one step at a time, using activities from
step-quiz.net, repas, llibre, calc and cb.

## Tests

```
node tests/run-all.js
```

Checks the skill graph (unique ids, at least two checks per skill, existing prerequisites, no cycles), the error
catalog, the screen (texts, views, versions), the resource catalog `content/resources.json` (one host per site, existing skills), every conversation in
`content/dialogs/` (schema, every turn reachable, every path ends, skills and error
codes exist, the conversation never leaves the prerequisites of its top skills) and the mock (its embedded copy of
the conversation and its map are up to date) and the engine in `js/engine/` (pure; every path of the conversation
walked to the end) and `js/io/` (the continuation code survives a round trip for 400 simulated students and
catches every one-character typo; the browser memory never fails).
