// Runs every test of the repository: integrity of the skill graph and of the error catalog.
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

// Error catalog: every code has its internal name and description, the message for the student, and the mapping
// lists for repas tags and cb codes.
const errs = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "errors.json"), "utf8")).errors;
for (const [code, e] of Object.entries(errs)) {
  for (const k of ["nom", "desc", "missatge"]) if (typeof e[k] !== "string" || !e[k].trim()) fail(`error ${code}: missing ${k}`);
  if (!Array.isArray(e.repas) || !Array.isArray(e.cb)) fail(`error ${code}: repas and cb must be lists`);
}

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`Tot correcte: ${skills.length} destreses, graf sense cicles; ${Object.keys(errs).length} codis d'error.`);
require("./resources.js");
require("./dialogs.js");
require("./maqueta.js");
require("./engine.js");
require("./io.js");
require("./retorn.js");
require("./ui.js");
// the rich code (version 2) is an ES module with async compression: imported, and a failure stops the run
import("./informe.mjs").catch((e) => {
  console.error("✗ analitzador: " + (e && e.message));
  process.exit(1);
});
import("./exits.mjs").catch((e) => {
  console.error("✗ èxits: " + (e && e.message));
  process.exit(1);
});
import("./codiric.mjs").catch((e) => {
  console.error("✗ codi ric: " + (e && e.message));
  process.exit(1);
});
