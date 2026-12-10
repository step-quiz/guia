// Runs every test of the repository: integrity of the skill graph, the probes and the error catalog.
// The probes' answers themselves are checked by tools/preguntes.py (sympy) when they are generated.
// Usage (from the repository root): node tests/run-all.js
"use strict";
const fs = require("fs");
const path = require("path");

const errors = [];
const fail = (m) => errors.push(m);

const graph = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "skills.json"), "utf8"));
const skills = graph.skills;
const ids = new Map();
const DOMAINS = new Set(["aritmetica", "algebra", "mesura", "geometria", "estadistica"]);
const CURSOS = new Set(["primaria", "1eso", "2eso", "3eso", "4eso"]);

for (const s of skills) {
  if (ids.has(s.id)) fail(`duplicated id: ${s.id}`);
  ids.set(s.id, s);
  for (const k of ["id", "title", "domain", "curs", "sentit"]) {
    if (typeof s[k] !== "string" || !s[k].trim()) fail(`${s.id}: missing field ${k}`);
  }
  if (!Array.isArray(s.checks) || s.checks.length < 2 || s.checks.some((c) => typeof c !== "string" || !c.trim()))
    fail(`${s.id}: needs at least 2 non-empty checks`);
  if (!DOMAINS.has(s.domain)) fail(`${s.id}: unknown domain ${s.domain}`);
  if (!CURSOS.has(s.curs)) fail(`${s.id}: unknown curs ${s.curs}`);
  // recu sabers are ids of recu/assets/js/mapa.js: <curs>-<sentit abbreviation>-<name>.
  for (const r of s.recu || []) if (!/^[0-9]eso(-apl|-aca)?-[a-z]+-[a-z0-9-]+$/.test(r)) fail(`${s.id}: bad recu id ${r}`);
}

// Every prerequisite exists, and the graph has no cycles (depth-first search with colours).
for (const s of skills) for (const p of s.prereq) if (!ids.has(p)) fail(`${s.id}: unknown prerequisite ${p}`);
const colour = new Map();
function visit(id, trail) {
  if (colour.get(id) === "done") return;
  if (colour.get(id) === "open") return fail(`cycle: ${[...trail, id].join(" → ")}`);
  colour.set(id, "open");
  for (const p of (ids.get(id) || { prereq: [] }).prereq) visit(p, [...trail, id]);
  colour.set(id, "done");
}
for (const s of skills) visit(s.id, []);

// Probes and error catalog: every check of every skill has at least two probes, every probe has four distinct
// options with an error code (from content/errors.json) on each wrong one, and options[0] is the correct one.
const errs = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "errors.json"), "utf8")).errors;
for (const [code, e] of Object.entries(errs)) {
  for (const k of ["nom", "desc", "missatge"]) if (typeof e[k] !== "string" || !e[k].trim()) fail(`error ${code}: missing ${k}`);
  if (!Array.isArray(e.repas) || !Array.isArray(e.cb)) fail(`error ${code}: repas and cb must be lists`);
}
const probesDir = path.join(__dirname, "..", "content", "probes");
const probes = fs.readdirSync(probesDir).filter((f) => f.endsWith(".json"))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(probesDir, f), "utf8")).probes);
const pids = new Set();
const perCheck = new Map();
for (const q of probes) {
  if (pids.has(q.id)) fail(`duplicated probe id: ${q.id}`);
  pids.add(q.id);
  const s = ids.get(q.skill);
  if (!s) { fail(`${q.id}: unknown skill ${q.skill}`); continue; }
  if (!(q.check >= 1 && q.check <= s.checks.length)) fail(`${q.id}: check ${q.check} out of range`);
  if (!Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options).size !== 4) fail(`${q.id}: needs 4 distinct options`);
  if (!Array.isArray(q.errors) || q.errors.length !== 4 || q.errors[0] !== null) fail(`${q.id}: errors must be [null, code, code, code]`);
  for (const c of (q.errors || []).slice(1)) if (!errs[c]) fail(`${q.id}: unknown error code ${c}`);
  const k = q.skill + "#" + q.check;
  perCheck.set(k, (perCheck.get(k) || 0) + 1);
}
for (const s of skills) s.checks.forEach((_, i) => {
  if ((perCheck.get(s.id + "#" + (i + 1)) || 0) < 2) fail(`${s.id} check ${i + 1}: fewer than 2 probes`);
});

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`Tot correcte: ${skills.length} destreses, graf sense cicles; ${probes.length} preguntes; ${Object.keys(errs).length} codis d'error.`);
