# guia

A guide for students to all the Step Quiz resources for practising Mathematics (step-quiz.net and its sibling sites).

**Status:** design phase. Nothing is served yet. The design is in [`ARCHITECTURE.md`](ARCHITECTURE.md), and the
prototype skill graph is in [`content/skills.json`](content/skills.json), and a clickable mock of the first
conversation is in [`prototip/maqueta.html`](prototip/maqueta.html) (open it in a browser). AI briefing: [`HANDOUT.md`](HANDOUT.md).

**What it will be:** a static site at `guia.step-quiz.net` with a tutor, Maryam (named after Maryam Mirzakhani).
Every day the student opens it and picks 15, 30 or 45 minutes. Maryam remembers what the student has done, what is
missing and what they want to improve, and proposes the day's path one step at a time, using activities from
step-quiz.net, repas, llibre, calc and cb.

## Tests

```
node tests/run-all.js
```

Checks the skill graph (unique ids, at least two checks per skill, existing prerequisites, no cycles) and the error catalog, plus the mock's conversation graph (every turn reachable, every path ends, and the embedded map drawn by `prototip/mapa.py` is up to date).
