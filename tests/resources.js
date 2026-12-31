// Checks the resource catalog content/resources.json (ARCHITECTURE.md §3.2). Run by tests/run-all.js.
"use strict";
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const skills = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "skills.json"), "utf8")).skills.map((s) => s.id));
const CAT = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8"));
const R = CAT.resources;

// js/webs.js is an ES module: imported (a plain require of it needs a newer node than the upload workflow may have)
(async () => {
const { WEBS } = await import(pathToFileURL(path.join(ROOT, "js", "webs.js")).href);
// Each app lives on its own host (js/webs.js); only those with `retorna` send a result back (§7)
const HOST = Object.fromEntries(WEBS.map((w) => [w.app, new URL(w.origen).hostname]));
const ROLES = new Set(["measure", "practice", "explain", "calc", "apply"]);
const NO_RETURN = new Set(WEBS.filter((w) => !w.retorna).map((w) => w.app));

const errors = [];
const seen = new Set();
for (const r of R) {
  const fail = (m) => errors.push(`${r.id || "?"}: ${m}`);
  if (typeof r.id !== "string" || !/^[a-z0-9]+(\.[a-z0-9_-]+)+$/.test(r.id)) fail("bad id");
  if (seen.has(r.id)) fail("duplicated id");
  seen.add(r.id);
  if (!HOST[r.app]) { fail(`unknown app ${r.app}`); continue; }
  let u;
  try { u = new URL(r.url); } catch { fail("url is not a valid address"); continue; }
  if (u.protocol !== "https:" || u.hostname !== HOST[r.app]) fail(`url must be on https://${HOST[r.app]}`);
  for (const k of ["guia", "tutor"]) if (u.searchParams.has(k)) fail(`the url must not carry ${k}= (launch adds guia=)`);
  // Two attempts a question, always (David's decision, for every activity now or to come): operacions also forces it
  // with ?guia= (its js/config.js), and the address says it too, so the activity never offers more.
  // The one exception in operacions (David, 2026-12-18, «Teorema de Pitàgores»): a page of multiple-choice questions
  // (`tria: true`, its APP_CONFIG.opcions) gives ONE attempt with guia=, as repas' questions (four options in view: a
  // second try would be a guess among three); unlike those, its sets count as any set (they can master a level).
  if ("tria" in r && !(r.tria === true && r.app === "operacions" && r.returns && /\/triangle-rectangle\.html$/.test(u.pathname))) fail("«tria» is only for operacions' multiple-choice pages (triangle-rectangle.html)");
  if (r.app === "operacions" && r.returns && u.searchParams.get("maxintents") !== (r.tria ? "1" : "2")) fail(r.tria ? "a multiple-choice page (tria) needs maxintents=1" : "an operacions activity that returns needs maxintents=2");
  if (!Array.isArray(r.skills) || !r.skills.length) fail("needs at least one skill");
  for (const s of r.skills || []) if (!skills.has(s)) fail(`unknown skill ${s}`);
  if (!ROLES.has(r.role)) fail(`unknown role ${r.role}`);
  if (!(Number.isInteger(r.minutes) && r.minutes > 0 && r.minutes <= 20)) fail("minutes must be 1–20");
  if (typeof r.returns !== "boolean") fail("returns must be true or false");
  else if (NO_RETURN.has(r.app) && r.returns) fail(`${r.app} does not return results`);
  // The scale of active time (§7.3): how long a pause may last and still count as work, in minutes.
  if (r.returns && !(Number.isInteger(r.pausa) && r.pausa >= 1 && r.pausa <= 30)) fail("a resource that returns needs «pausa», 1–30 minutes");
  if (!r.returns && "pausa" in r) fail("«pausa» is only for resources that return (Maryam cannot measure the others)");
  // Fewer questions than «minim» say too little (decision C2); only where the student chooses how many to do.
  if ("minim" in r && !(r.returns && Number.isInteger(r.minim) && r.minim >= 1 && r.minim <= 20)) fail("«minim» must be 1–20, and only on a resource that returns");
  if (typeof r.verified !== "string" || !r.verified.trim()) fail("say in «verified» what was checked in the sibling's code");
  // the label the chapters' plan shows (page version 32): «uns N minuts» = minutes, as in the dialogs
  // (the level test, role measure, says no length since page version 52, and has no label since 54: David)
  if (/\.(prova|primera)$/.test(r.id)) { if ("label" in r) fail("the level test's card has no label (page version 54), nor the flexible first activity's"); }
  else if ("label" in r && !(typeof r.label === "string" && new RegExp(r.minutes === 1 ? "· 1 minut$" : `uns ${r.minutes} minuts`).test(r.label))) fail(`the label must say «uns ${r.minutes} minuts» (or «1 minut»)`);
  // Maryam's equations always with 2 attempts (page version 56, David): «bé» is at the 1st or 2nd attempt
  if (r.app === "operacions" && /\/equacions\.html\?/.test(r.url) && !/[?&]maxintents=2(&|$)/.test(r.url)) fail("equacions.html is opened with maxintents=2");
  // `tornada` (page version 53): no questions come back, only the student with «Torna a la Maryam» (resolucio.html)
  if ("tornada" in r && !(r.tornada === true && !r.returns && r.app === "operacions" && /\/resolucio\.html\?/.test(r.url))) fail("«tornada» is only for operacions' resolucio.html, which returns no questions");
  // `neta`: the board takes &neta=1, a simple equation, for the first time the student sees the step's (js/vistes.js)
  if ("neta" in r && !(r.neta === true && r.tornada === true && /[?&]activitat=equacions(-segon-grau)?(&|$)/.test(r.url))) fail("«neta» is only for the boards that take &neta=1 (operacions js/resolucio/activitats.js, «opcions»)");
  // `curtes`: the set takes &curtes=1, short equations only, until one goes well (js/vistes.js, David 2026-12-31)
  if ("curtes" in r && !(r.curtes === true && r.returns === true && !r.repas && /\/equacions\.html\?nivell=3&/.test(r.url))) fail("«curtes» is only for the sets with parentheses, which take &curtes=1 (operacions js/equacions/equacions.js)");
  // what its result must say it is (`act`, audit v39 D3; js/io/retorn.js, accepta): the page of operacions, the
  // «full<N>.<bloc>» of repas, as each sibling sends it (ARCHITECTURE §7)
  if (r.returns) {
    const u = new URL(r.url);
    // repas/preguntes.html (E2): its questions one by one, act «preguntes»
    const esperat = r.app === "repas" ? (u.pathname === "/preguntes.html" ? "preguntes" : `full${u.searchParams.get("full")}.${u.searchParams.get("bloc")}`) : u.pathname.split("/").pop().replace(/\.html$/, "");
    if (r.act !== esperat) fail(`act must be «${esperat}» (what the sibling sends for this address)`);
    // multiple-choice questions (E2–E4, David 2026-12-18): ONE attempt each, the exception to «two attempts» (four
    // options: a second try would be a guess among three); `opcions` makes the engine count them so (they never make a
    // level mastered); n of the listed ids, all of one full
    if ((u.pathname === "/preguntes.html") !== (r.opcions === true)) fail("«opcions» is repas/preguntes.html, and only it");
    if (r.opcions) {
      const ids = (u.searchParams.get("ids") || "").split(",");
      const n = Number(u.searchParams.get("n"));
      if (!/^([1-9]|1[0-2])$/.test(u.searchParams.get("f") || "")) fail("preguntes.html needs f=1–12 (the full)");
      if (!(Number.isInteger(n) && n >= 1 && n <= 5 && ids.length >= n && ids.every((x) => /^[\w.-]{1,40}$/.test(x)) && new Set(ids).size === ids.length))
        fail("preguntes.html needs n=1–5 and at least n different ids");
      if (r.repas !== true) fail("multiple-choice questions are on top of the day's sets: `repas: true`");
    }
    if ("escalfa" in r && !(r.escalfa === true && r.opcions)) fail("«escalfa» is only for multiple-choice questions");
  } else if (r.tornada) { if (r.act !== "resolucio") fail("a resource that only brings the student back says act «resolucio» (the page it is)"); }
  else if ("act" in r) fail("a resource that does not return has no act");
}

if (!(Number.isInteger(CAT.pausaConversa) && CAT.pausaConversa >= 1 && CAT.pausaConversa <= 30)) errors.push("pausaConversa (the scale of Maryam's own page) must be 1–30 minutes");

// Every activity the chapters' plan can choose (content/temes.json) is shown with its label: without one the student
// would see its id (found on screen by the pedagogy track: «op.enters»). The prerequisites need their words too, and
// a level's spaced review is a short set of that level, marked `repas` so it is not one of the day's sets (page
// version 48).
const perId = new Map(R.map((r) => [r.id, r]));
for (const t of JSON.parse(fs.readFileSync(path.join(ROOT, "content", "temes.json"), "utf8")).temes) {
  const usats = [t.prova, t.consolida && t.consolida.recurs, ...t.nivells.flatMap((l) => [l.practica, ...[].concat(l.resolucio || []), l.prerequisit, l.repas, ...(l.opcions ? [l.opcions.repas, l.opcions.escalfa] : [])])].filter(Boolean);
  for (const l of t.nivells.filter((l) => l.repas)) {
    const r = perId.get(l.repas);
    if (!r || !r.returns || r.repas !== true) errors.push(`temes.json ${t.id} level ${l.n}: «repas» must be an activity that returns, with "repas": true`);
    else if (JSON.stringify(r.skills) !== JSON.stringify(l.skills)) errors.push(`${r.id}: a review must have its level's skills`);
  }
  for (const id of usats) {
    if (!perId.has(id)) errors.push(`temes.json ${t.id}: unknown resource ${id}`);
    // (the level test, the season's final chapter, has no label: its card says only «D'acord»)
    else if (typeof perId.get(id).label !== "string" && !id.endsWith(".prova")) errors.push(`${id}: the chapters' plan can choose it, so it needs a «label»`);
  }
  for (const l of t.nivells.filter((l) => l.prerequisit)) {
    if (!perId.has(l.prerequisit) || !perId.get(l.prerequisit).returns) errors.push(`temes.json ${t.id} level ${l.n}: a prerequisite must be an activity that returns`);
    if (!(t.prerequisits && typeof t.prerequisits[l.prerequisit] === "string" && t.prerequisits[l.prerequisit].trim())) errors.push(`temes.json ${t.id}: «prerequisits» has no words for ${l.prerequisit}`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`Recursos correctes: ${R.length} activitats dels webs germans.`);
})().catch((e) => {
  console.error("✗ recursos: " + (e && e.message));
  process.exit(1);
});
