// Checks the resource catalog content/resources.json (ARCHITECTURE.md §3.2). Run by tests/run-all.js.
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const skills = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "skills.json"), "utf8")).skills.map((s) => s.id));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8")).resources;

// Each app lives on its own host; llibre and calc never return a result (§7, R3).
const HOST = { operacions: "step-quiz.net", repas: "repas.step-quiz.net", llibre: "llibre.step-quiz.net", calc: "calc.step-quiz.net", cb: "cb.step-quiz.net" };
const ROLES = new Set(["measure", "practice", "explain", "calc", "apply"]);
const NO_RETURN = new Set(["llibre", "calc"]);

const errors = [];
const seen = new Set();
for (const r of R) {
  const fail = (m) => errors.push(`${r.id || "?"}: ${m}`);
  if (typeof r.id !== "string" || !/^[a-z0-9]+(\.[a-z0-9_-]+)+$/.test(r.id)) fail("bad id");
  if (seen.has(r.id)) fail("duplicated id");
  seen.add(r.id);
  if (!HOST[r.app]) { fail(`unknown app ${r.app}`); continue; }
  let u;
  try { u = new URL(r.url); } catch (e) { fail("url is not a valid address"); continue; }
  if (u.protocol !== "https:" || u.hostname !== HOST[r.app]) fail(`url must be on https://${HOST[r.app]}`);
  if (u.searchParams.has("tutor")) fail("the url must not carry tutor= (launch adds it)");
  if (!Array.isArray(r.skills) || !r.skills.length) fail("needs at least one skill");
  for (const s of r.skills || []) if (!skills.has(s)) fail(`unknown skill ${s}`);
  if (!ROLES.has(r.role)) fail(`unknown role ${r.role}`);
  if (!(Number.isInteger(r.minutes) && r.minutes > 0 && r.minutes <= 20)) fail("minutes must be 1–20");
  if (typeof r.returns !== "boolean") fail("returns must be true or false");
  else if (NO_RETURN.has(r.app) && r.returns) fail(`${r.app} does not return results`);
  if (typeof r.verified !== "string" || !r.verified.trim()) fail("say in «verified» what was checked in the sibling's code");
}

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`Recursos correctes: ${R.length} activitats dels webs germans.`);
