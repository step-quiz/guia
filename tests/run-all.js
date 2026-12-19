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

// recu: every skill's sabers are in the snapshot of recu's map, and every saber from 1r to 4t except reading
// comprehension has at least one skill (content/recu.json).
const recu = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "recu.json"), "utf8")).sabers;
const sabers = new Set(recu.map((b) => b.id));
const cobert = new Set(skills.flatMap((s) => s.recu || []));
for (const s of skills) {
  if (!(s.recu || []).length) fail(`${s.id}: needs at least one recu saber`);
  for (const r of s.recu || []) if (!sabers.has(r)) fail(`${s.id}: recu saber ${r} is not in content/recu.json`);
}
for (const b of recu) if (b.sentit !== "lectora" && !cobert.has(b.id)) fail(`recu saber ${b.id} has no skill`);
// The old code (version 1) reads the first 20 skills: they never change place.
const PRIMERES = ["ent.recta", "ent.suma-resta", "ent.mult-div", "ent.prioritat", "ent.distributiva", "alg.traduir",
  "alg.valor", "alg.reduir", "alg.parentesis", "alg.eq.solucio", "alg.eq1.un-pas", "alg.eq1.dos-passos",
  "alg.eq1.dos-membres", "alg.eq1.parentesis", "alg.eq1.problemes", "alg.sis.solucio", "alg.sis.substitucio",
  "alg.sis.reduccio", "alg.sis.grafic", "alg.sis.problemes"];
PRIMERES.forEach((id, i) => { if (!skills[i] || skills[i].id !== id) fail(`skill ${i} must be ${id} (append-only)`); });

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
console.log(`Tot correcte: ${skills.length} destreses, graf sense cicles, els ${recu.filter((b) => b.sentit !== "lectora").length} sabers de recu coberts; ${Object.keys(errs).length} codis d'error.`);
// The school calendar (content/calendari.json) must be renewed every summer: past its last «fi», no day counts as a
// school day (audit v39 B3). A loud warning from 60 days before; never a failure: the upload workflow discards a ZIP
// whose tests fail, so a failure here would block every upload until the calendar is renewed (David, 2026-12-13).
{
  const cal = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "calendari.json"), "utf8"));
  const fins = (Array.isArray(cal) ? cal : cal.cursos || [cal]).map((c) => c.fi).filter(Boolean).sort();
  const fi = fins[fins.length - 1];
  const dies = fi ? Math.floor((Date.parse(fi + "T23:59:59Z") - Date.now()) / 86400000) : -1;
  if (dies < 60)
    console.warn(
      "\n⚠⚠⚠ AVÍS: el calendari escolar (content/calendari.json) " +
        (dies < 0 ? `es va acabar el ${fi}` : `s'acaba el ${fi} (d'aquí a ${dies} dies)`) +
        ": cal afegir-hi el curs següent (HANDOUT.md, llista de cada estiu). ⚠⚠⚠\n"
    );
}
require("./resources.js");
require("./temes.js");
require("./dialogs.js");
require("./maqueta.js");
require("./engine.js");
require("./io.js");
require("./versions.js");
require("./retorn.js");
require("./contracte.js");
require("./ui.js");
// the rich code (version 2) is an ES module with async compression: imported, and a failure stops the run
import("./informe.mjs").catch((e) => {
  console.error("✗ analitzador: " + (e && e.message));
  process.exit(1);
});
import("./dies.mjs").catch((e) => {
  console.error("✗ dies: " + (e && e.message));
  process.exit(1);
});
import("./conversa-ahir.mjs").catch((e) => {
  console.error("✗ conversa d'un altre dia: " + (e && e.message));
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
import("./temporada.mjs").catch((e) => {
  console.error("✗ temporades: " + (e && e.message));
  process.exit(1);
});
import("./primer-dia.mjs").catch((e) => {
  console.error("✗ primer dia: " + (e && e.message));
  process.exit(1);
});
import("./capitols.mjs").catch((e) => {
  console.error("✗ capítols: " + (e && e.message));
  process.exit(1);
});
import("./opcions.mjs").catch((e) => {
  console.error("✗ preguntes d'opcions: " + (e && e.message));
  process.exit(1);
});
import("./acabat.mjs").catch((e) => {
  console.error("✗ tema acabat: " + (e && e.message));
  process.exit(1);
});
import("./percentatges.mjs").catch((e) => {
  console.error("✗ percentatges: " + (e && e.message));
  process.exit(1);
});
import("./canvi-tema.mjs").catch((e) => {
  console.error("✗ canvi de tema: " + (e && e.message));
  process.exit(1);
});
import("./temes-temporada.mjs").catch((e) => {
  console.error("✗ temporades de cada tema: " + (e && e.message));
  process.exit(1);
});
import("./acusament.mjs").catch((e) => {
  console.error("✗ acusament: " + (e && e.message));
  process.exit(1);
});
import("./vistes.mjs").catch((e) => {
  console.error("✗ vistes: " + (e && e.message));
  process.exit(1);
});
import("./postit.mjs").catch((e) => {
  console.error("✗ núvol de temes: " + (e && e.message));
  process.exit(1);
});
import("./germans.mjs").catch((e) => {
  console.error("✗ germans: " + (e && e.message));
  process.exit(1);
});
import("./coherencia.mjs").catch((e) => {
  console.error("✗ coherència: " + (e && e.message));
  process.exit(1);
});
import("./simulacio.mjs").catch((e) => {
  console.error("✗ simulació: " + (e && e.message));
  process.exit(1);
});
import("./promeses.mjs").catch((e) => {
  console.error("✗ promeses: " + (e && e.message));
  process.exit(1);
});
