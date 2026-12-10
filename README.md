# guia

A guide for students to all the Step Quiz resources for practising Mathematics (step-quiz.net and its sibling sites).

**Status:** design phase. Nothing is served yet. The design is in [`ARCHITECTURE.md`](ARCHITECTURE.md), and the
prototype skill graph is in [`content/skills.json`](content/skills.json), the first-day conversation is in
[`content/dialogs/primer-dia.json`](content/dialogs/primer-dia.json), and a clickable mock built from it is in
[`prototip/maqueta.html`](prototip/maqueta.html) (open it in a browser; rebuild it with
`python3 prototip/construeix.py`, which needs Graphviz). AI briefing: [`HANDOUT.md`](HANDOUT.md).

**What it will be:** a static site at `guia.step-quiz.net` with a tutor, Maryam (named after Maryam Mirzakhani).
Every day the student opens it and picks 15, 30 or 45 minutes. Maryam remembers what the student has done, what is
missing and what they want to improve, and proposes the day's path one step at a time, using activities from
step-quiz.net, repas, llibre, calc and cb.

## Tests

```
node tests/run-all.js
```

Checks the skill graph (unique ids, at least two checks per skill, existing prerequisites, no cycles), the error
catalog, the resource catalog `content/resources.json` (one host per site, existing skills), every conversation in
`content/dialogs/` (schema, every turn reachable, every path ends, skills and error
codes exist, the conversation never leaves the prerequisites of its top skills) and the mock (its embedded copy of
the conversation and its map are up to date) and the engine in `js/engine/` (pure; every path of the conversation
walked to the end) and `js/io/` (the continuation code survives a round trip for 400 simulated students and
catches every one-character typo; the browser memory never fails).
