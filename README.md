# guia

A guide for students to all the Step Quiz resources for practising Mathematics (step-quiz.net and its sibling sites).

**Status:** design phase. Nothing is served yet. The design is in [`ARCHITECTURE.md`](ARCHITECTURE.md), and the
prototype skill graph is in [`content/skills.json`](content/skills.json).

**What it will be:** a static site at `guia.step-quiz.net` with a tutor, Maryam (named after Maryam Mirzakhani).
Every day the student opens it and picks 20, 40 or 60 minutes. Maryam remembers what the student has done, what is
missing and what they want to improve, and proposes the day's path one step at a time, using activities from
step-quiz.net, repas, llibre, calc and cb.

## Tests

```
node tests/run-all.js
```

Checks the skill graph (unique ids, at least two checks per skill, existing prerequisites, no cycles), the probes (two per check, four options, known error codes) and the error catalog. The answers themselves are verified with sympy by `python3 tools/preguntes.py`, which regenerates `content/probes/prototip.json`.
