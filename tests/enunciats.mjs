// The statements of js/simulacio/enunciats.js, pinned: for every activity of content/resources.json (as a set and as a
// level test) and for a few more addresses, every question of the walk (`enunciat`) and the example of every «Mira com
// es resol» (`exemple`), with a seeded chance, against tests/fixtures/enunciats-v119.json recorded from the code
// before it was split. A change of behaviour fails here; one that was meant rewrites the fixture:
//   node tests/enunciats.mjs --escriu
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE = path.join(ROOT, "tests", "fixtures", "enunciats-v119.json");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const E = await import(pathToFileURL(path.join(ROOT, "js", "simulacio", "enunciats.js")).href + `?v=${VERSIO}`);
const RJ = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8"));

/** A seeded chance (mulberry32) and the seed of a case: the same address, the same walk. */
const llavor = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

const REPLACER = (k, v) => (v instanceof Set ? { set: [...v].sort() } : v);
const param = (url, k) => new URL(url).searchParams.get(k);

// Addresses beyond content/resources.json: the page's other parameters and the level tests of the generic scale.
const BASE = "https://step-quiz.net";
const EXTRES = [
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => ["equacions", `equacions.html?nivell=${n}&totaloperations=5`]),
  ["equacions", "equacions.html?prova=nivell&totaloperations=8"],
  ["equacions", "equacions.html?nivell=3&formes=inversa&totaloperations=5"],
  ["enters", "enters.html?totaloperations=6"],
  ["expressions-algebraiques", "expressions-algebraiques.html?nivell=2&lletres=2&totaloperations=5"],
  ["expressions-algebraiques", "expressions-algebraiques.html?tipus=reduir&nivell=1&totaloperations=5"],
  ["fraccio-decimal-percentatge", "fraccio-decimal-percentatge.html?nivell=1&totaloperations=5"],
  ["fraccio-decimal-percentatge", "fraccio-decimal-percentatge.html?nivell=3&modalitat=b&totaloperations=5"],
  ["mcd-mcm", "mcd-mcm.html?totaloperations=5"],
  ["llenguatge-algebraic", "llenguatge-algebraic.html?totaloperations=8"],
  ["fraccions", "fraccions.html?tipus=resta&nivell=2&totaloperations=5"],
  ["fraccions", "fraccions.html?totaloperations=5"],
  ["percentatges", "percentatges.html?tipus=variacio&signe=1&nivell=3&totaloperations=5"],
  ["percentatges", "percentatges.html?tipus=inversPreu&nivell=2&totaloperations=5"],
  ["percentatges", "percentatges.html?tipus=variacio&signe=-1&nivell=1&totaloperations=5"],
  ["sistemes-equacions", "sistemes-equacions.html?totaloperations=5"],
  ["potencies", "potencies.html?totaloperations=5"],
  // long walks: the generators repeat, so the page's «never the same twice» retries run
  ["sistemes-equacions", "sistemes-equacions.html?metode=substitucio&totaloperations=40"],
  ["sistemes-equacions", "sistemes-equacions.html?metode=reduccio&totaloperations=40"],
  ["potencies", "potencies.html?repte=1&totaloperations=40"],
  ["triangle-rectangle", "triangle-rectangle.html?nivell=1&totaloperations=40"],
  ["potencies", "potencies.html?prova=nivell&escala=1,2&per=2&totaloperations=5"],
  ["triangle-rectangle", "triangle-rectangle.html?totaloperations=5"],
  ["triangle-rectangle", "triangle-rectangle.html?prova=nivell&escala=1,2&per=2&totaloperations=5"],
  ["repas", "repas.html?totaloperations=3"],
  ["calc", "calc.html?totaloperations=3"],
  ["resolucio", "resolucio.html?activitat=equacions&nivell=3"],
  ["resolucio", "resolucio.html?activitat=sistemes-equacions&nivell=2"],
].map(([act, url]) => ({ id: `extra.${url}`, act, url: `${BASE}/${url}` }));

const RECURSOS = [...RJ.resources.filter((r) => r.act), ...EXTRES];

/** Every question of one visit, as the page asks them (the same state through the walk). */
function visita(r, n) {
  const U = llavor(hash(r.url));
  const estat = E.nouEstat();
  const sortida = [];
  for (let i = 0; i < n; i++) {
    try {
      sortida.push(E.enunciat(r, i, n, estat, U));
    } catch (e) {
      sortida.push(`ERROR: ${e.message}`);
    }
  }
  return { preguntes: sortida, estat };
}

function enregistra() {
  const reg = {};
  for (const r of RECURSOS) {
    if (r.act === "resolucio") {
      const U = llavor(hash(r.url));
      reg[`exemple ${r.url}`] = E.exemple(r, U);
      continue;
    }
    const n = Number(param(r.url, "totaloperations")) || 5;
    reg[`enunciat ${r.url} n=${n}`] = visita(r, n);
  }
  return JSON.parse(JSON.stringify(reg, REPLACER));
}

const ara = enregistra();
if (process.argv.includes("--escriu")) {
  fs.writeFileSync(FIXTURE, JSON.stringify(ara, null, 1) + "\n");
  console.log(`Fixture escrit: ${Object.keys(ara).length} casos`);
} else {
  const abans = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
  assert.deepStrictEqual(Object.keys(ara).sort(), Object.keys(abans).sort(), "enunciats: els casos han canviat");
  for (const k of Object.keys(abans)) assert.deepStrictEqual(ara[k], abans[k], `enunciats: ${k}`);
  // a pinned walk is not an empty one: most cases made statements, and the only `null`s are repas/calc
  const textos = Object.entries(ara).flatMap(([k, v]) => (k.startsWith("enunciat") ? v.preguntes : [v]));
  assert.ok(textos.filter((x) => x && x.text).length > 250, "enunciats: massa pocs enunciats");
  assert.ok(!textos.some((x) => typeof x === "string"), "enunciats: un cas falla amb una excepció");
  console.log(`Enunciats correctes (${Object.keys(abans).length} casos)`);
}
