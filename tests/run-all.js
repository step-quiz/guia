// Runs the tests of the repository: integrity of the skill graph and of the error catalog, then the TESTS list.
// Two tiers (from the repository root):
//   node tests/run-all.js          (npm test)            fast tier: skips the `slow` entries, walks of capitols.mjs
//                                                        shortened (CAPITOLS_RAPID=1). To iterate.
//   node tests/run-all.js --full   (npm run test:full)   every entry; what is run before delivering a ZIP and at night.
//                                                        It leaves CAPITOLS_RAPID as the environment has it.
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

// The test files, in run order. A `.js` file is a CommonJS test: it runs synchronously when `require`d, and an
// exception stops the process. A `.mjs` file is an ES module (async work, e.g. compression): it is `import`ed
// without waiting, so the modules overlap, and a failed import prints `✗ <label>` and exits 1. Every `.mjs` entry
// needs a `label` (what David reads on a failure); a `.js` entry has none. `slow: true` = only in the full tier
// (measured in a sequential run: engine.js ~55 s, promeses.mjs ~16 s, golden.mjs ~6 s; everything else together ~8 s). To add a test,
// add one line here.
const TESTS = [
  { file: "resources.js" },
  { file: "temes.js" },
  { file: "dialogs.js" },
  { file: "maqueta.js" },
  { file: "engine.js", slow: true },
  { file: "io.js" },
  { file: "versions.js" },
  { file: "estat.js" },
  { file: "retorn.js" },
  { file: "contracte.js" },
  { file: "ui.js" },
  { file: "dos.js" },
  { file: "informe.mjs", label: "analitzador" },
  { file: "informe-fixat.mjs", label: "informe fixat" },
  { file: "paper.mjs", label: "paper per a classe" },
  { file: "taula.mjs", label: "taula de la setmana" },
  { file: "indicacions.mjs", label: "indicacions de cada alumne" },
  { file: "enllac.mjs", label: "l'enllaç de la classe i el dia amb cada indicació" },
  { file: "exemple.mjs", label: "l'exemple d'una errada que surt dues vegades" },
  { file: "dies.mjs", label: "dies" },
  { file: "conversa-ahir.mjs", label: "conversa d'un altre dia" },
  { file: "exits.mjs", label: "èxits" },
  { file: "codiric.mjs", label: "codi ric" },
  { file: "temporada.mjs", label: "temporades" },
  { file: "primer-dia.mjs", label: "primer dia" },
  { file: "primera.mjs", label: "la primera activitat flexible" },
  { file: "capitols.mjs", label: "capítols" },
  { file: "opcions.mjs", label: "preguntes d'opcions" },
  { file: "acabat.mjs", label: "tema acabat" },
  { file: "camins-llargs.mjs", label: "camins llargs" },
  { file: "percentatges.mjs", label: "percentatges" },
  { file: "canvi-tema.mjs", label: "canvi de tema" },
  { file: "encarrec.mjs", label: "enllaç del professor" },
  { file: "temes-temporada.mjs", label: "temporades de cada tema" },
  { file: "temes-fonts.mjs", label: "un fitxer per tema" },
  { file: "acusament.mjs", label: "acusament" },
  { file: "vistes.mjs", label: "vistes" },
  { file: "postit.mjs", label: "núvol de temes" },
  { file: "germans.mjs", label: "germans" },
  { file: "coherencia.mjs", label: "coherència" },
  { file: "enunciats.mjs", label: "enunciats" },
  { file: "efectes.mjs", label: "efectes dels resultats" },
  { file: "retorn-motor.mjs", label: "retorn al motor" },
  { file: "diu.mjs", label: "text de diu" },
  { file: "simulacio.mjs", label: "simulació" },
  { file: "promeses.mjs", label: "promeses", slow: true },
  // the golden traces (~6 s): in the gate since the review «Auditoria v101–v136» (T4); an intended change of behaviour
  // rewrites tests/fixtures/golden.json in the same ZIP (tests/golden.mjs, header)
  { file: "golden.mjs", label: "golden", slow: true },
];

const COMPLET = process.argv.includes("--full");
// The fast tier shortens capitols.mjs's walk of every path; read when that module is imported, so set before the loop.
if (!COMPLET) process.env.CAPITOLS_RAPID = "1";
const saltats = TESTS.filter((t) => t.slow && !COMPLET).map((t) => t.file);
const executats = TESTS.length - saltats.length;
const abreujat = process.env.CAPITOLS_RAPID ? " (recorregut de capitols.mjs abreujat: CAPITOLS_RAPID)" : "";
console.log(
  COMPLET
    ? `▶ Nivell COMPLET: ${TESTS.length} tests${abreujat}.`
    : `▶ Nivell RÀPID: ${executats} de ${TESTS.length} tests; no hi són ${saltats.join(", ")}. Això NO és el nivell complet.`
);
// Printed on exit, when the asynchronous tests are over too, and only if everything passed.
process.on("exit", (code) => {
  if (code === 0)
    console.log(
      COMPLET
        ? `✓ Nivell COMPLET acabat: ${TESTS.length} tests${abreujat}.`
        : `✓ Nivell RÀPID acabat: ${executats} de ${TESTS.length} tests. Abans de lliurar un ZIP: npm run test:full.`
    );
});

for (const { file, label, slow } of TESTS) {
  if (slow && !COMPLET) continue;
  if (file.endsWith(".mjs")) {
    import("./" + file).catch((e) => {
      console.error("✗ " + label + ": " + (e && e.message));
      process.exit(1);
    });
  } else {
    // a CommonJS test may export a promise (tests/dos.js): false or a rejection is a failure, not a message only
    const r = require("./" + file);
    if (r && typeof r.then === "function")
      r.then(
        (ok) => {
          if (ok === false) {
            console.error("✗ " + (label || file));
            process.exitCode = 1;
          }
        },
        (e) => {
          console.error("✗ " + (label || file) + ": " + (e && e.message));
          process.exitCode = 1;
        }
      );
  }
}
