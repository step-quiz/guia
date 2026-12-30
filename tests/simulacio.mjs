// simulador.html's walk (js/simulacio/: the five Aran on Maryam's real engine, step-quiz.net's statements from
// vendor/operacions/): every student on every topic of content/temes.json, to the end of the first season or of the
// term, without the engine refusing a step or Maryam refusing a result; the same seed gives the same walk; every
// exercise of step-quiz.net has its real statement; the copies of vendor/operacions/ are what scripts/operacions.mjs
// would copy. Run by tests/run-all.js.
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href + `?v=${VERSIO}`);
const A = await mod("js/simulacio/aran.js");
const { posicio, perfil, atzar } = await mod("js/simulacio/alumne.js");
const { PERSONES } = await mod("js/simulacio/persones.js");
const { index } = await mod("js/io/retorn.js");
const { ENTRADES, tancament } = await import(pathToFileURL(path.join(ROOT, "scripts", "operacions.mjs")).href);
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));

const RJ = json("content/resources.json");
const K = {
  DS: Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`content/dialogs/${d}.json`)])),
  R: new Map(RJ.resources.map((r) => [r.id, r])),
  temes: new Map(json("content/temes.json").temes.map((t) => [t.id, t])),
  idx: index(json("content/errors.json").errors),
  pausaConversa: RJ.pausaConversa,
};
const DIES = A.diesDelCurs(json("content/calendari.json"));
const NOMS = Object.keys(PERSONES);
let ok = 0;

// the personas: one file for the audit's tool and for the page
{
  const eina = await import(pathToFileURL(path.join(ROOT, "tools", "aran", "persones.mjs")).href);
  const sense = await import(pathToFileURL(path.join(ROOT, "js", "simulacio", "persones.js")).href); // its address there
  assert.strictEqual(eina.PERSONES, sense.PERSONES, "tools/aran/persones.mjs ha de tornar a exportar js/simulacio/persones.js");
  assert.deepStrictEqual(NOMS, ["Aran-1", "Aran-2", "Aran-3", "Aran-4", "Aran-5", "Aran-6"]);
  // simulador.html shows five: Aran-6 is for the tools and the tests
  assert.deepStrictEqual(NOMS.filter((n) => !PERSONES[n].eines), ["Aran-1", "Aran-2", "Aran-3", "Aran-4", "Aran-5"]);
  for (const n of NOMS) assert.ok(PERSONES[n].nom && PERSONES[n].descripcio, `${n}: nom i descripcio`);
  ok++;
}

// the curve L1..L6 on every topic: the equations' levels are their own, problems are L6, a longer ladder is spread
{
  const eq = K.temes.get("equacions");
  // seven steps since version 97 (E3): spread like the other longer ladders
  assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 7].map((n) => Math.round(posicio(eq, n) * 10) / 10), [1, 1.8, 2.6, 3.4, 4.2, 5, 6]);
  const pct = K.temes.get("percentatges");
  assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 7].map((n) => Math.round(posicio(pct, n) * 10) / 10), [1, 1.8, 2.6, 3.4, 4.2, 5, 6]);
  assert.strictEqual(posicio(K.temes.get("sistemes"), 3), 6, "els problemes de sistemes, L6");
  const P = PERSONES["Aran-2"];
  assert.strictEqual(perfil(P, "equacions:7", K.temes).p0, P.p0.L6);
  assert.strictEqual(perfil(P, "ENT", K.temes).p0, P.p0.ENT);
  assert.strictEqual(perfil(P, "BASE:op.mcd-mcm", K.temes).p0, P.p0.ENT, "una altra base: la corba dels enters");
  ok++;
}

/** One student's whole walk: its frames, in order. */
function camina(nom, tema, llavor) {
  const c = A.creaAran(nom, tema, llavor, K);
  const frames = [];
  for (const d of DIES) {
    if (c.acabat) break;
    for (const f of c.dia(d)) frames.push(f);
  }
  return { c, frames };
}
const empremta = (frames) =>
  JSON.stringify(
    frames.map((f) => [
      f.t,
      f.v && f.v.tipus,
      f.v && f.v.text,
      f.prem,
      f.enunciat && f.enunciat.text,
      f.res,
      f.estat.dia,
    ])
  );

// every student on every topic: to the end of the first season, or of the term; the statements are there
const sense = new Set(["repas", "calc"]);
for (const tema of K.temes.keys())
  for (const nom of NOMS)
    for (const llavor of [1, 2]) {
      const qui = `${tema} · ${nom} · llavor ${llavor}`;
      const { c, frames } = camina(nom, tema, llavor);
      assert.ok(c.acabat || frames.at(-1).estat.dia === DIES.at(-1), `${qui}: s'atura abans d'hora`);
      if (c.acabat) assert.ok(c.m.historial.some((h) => h.tema === tema && h.estat === "acabada"), `${qui}: acabada?`);
      // the topic is chosen on the first day, among those Maryam offers (Sistemes too: Equacions up to level 4)
      const tria = frames.find((f) => f.t === "pantalla" && f.v.nuvol !== undefined);
      assert.ok(tria, `${qui}: no tria el tema`);
      assert.strictEqual(tria.v.opcions[tria.prem[0].i].text, K.temes.get(tema).titol, `${qui}: un altre tema`);
      for (const f of frames.filter((x) => x.t === "exercici")) {
        if (sense.has(f.act.app)) assert.strictEqual(f.enunciat, null, `${qui}: ${f.act.resource} no té enunciats aquí`);
        else assert.ok(f.enunciat && f.enunciat.text, `${qui}: ${f.act.resource}, exercici ${f.k} sense enunciat`);
        if (f.n === undefined) assert.ok(/\.primera$/.test(f.act.resource) && f.k <= 25, `${qui}: ${f.act.resource}, equació ${f.k}`);
        else assert.ok(f.k <= f.n, `${qui}: ${f.act.resource} ${f.k} de ${f.n}`);
        // what the teacher sees of it is what Maryam receives; on a page of options (Pitàgores, repas) there is one attempt
        const vist = `${qui}: ${f.act.resource} ${f.k}, ${JSON.stringify(f.res)}`;
        assert.strictEqual(f.bona, f.res.encert && f.res.intents <= 2, vist);
        const r = K.R.get(f.act.resource);
        if (r.tria || r.opcions) assert.ok(f.act.unIntent && f.res.intents === 1, vist);
      }
      // the flexible first activity: Maryam starts at the step it says, and it always ends on something done
      if (K.temes.get(tema).primera) {
        const t0 = [...(c.m.historial || []), c.m.temporada].find((t) => t && t.tema === tema);
        const fets = frames.filter((x) => x.act && x.act.resource === K.temes.get(tema).primera.recurs);
        assert.ok(fets.length && Number.isInteger(t0.partida) && t0.nivellInicial <= t0.partida, `${qui}: la primera activitat`);
        assert.ok(c.m.paraula.certes + c.m.paraula.mitges <= c.m.paraula.dites, `${qui}: la paraula`);
      }
      // a level test stops at the second question not well done, not at the first (the second chance: a spare of the
      // same level, version 101; the page's own rule)
      let errades = 0;
      for (const f of frames.filter((x) => x.t === "exercici" && x.act.prova)) {
        if (f.k === 1) errades = 0;
        if (!f.bona) errades++;
        if (!f.bona) assert.strictEqual(!!f.atura, errades >= 2, `${qui}: la prova ${errades >= 2 ? "no s'atura" : "s'atura a la primera"}`);
      }
      // the same seed, the same walk
      if (llavor === 1) assert.strictEqual(empremta(camina(nom, tema, llavor).frames), empremta(frames), `${qui}: no es repeteix`);
    }
ok++;

// another seed, another walk (and the statements' chance is not the student's)
{
  const a = empremta(camina("Aran-3", "equacions", 1).frames);
  const b = empremta(camina("Aran-3", "equacions", 3).frames);
  assert.notStrictEqual(a, b);
  const U = atzar(7);
  const xs = Array.from({ length: 5 }, U);
  assert.ok(xs.every((x) => x >= 0 && x < 1) && new Set(xs).size === 5);
  ok++;
}

// vendor/operacions/: exactly the modules scripts/operacions.mjs copies, and where they come from
{
  const desti = path.join(ROOT, "vendor", "operacions");
  const llista = [];
  const recorre = (d) => {
    for (const e of fs.readdirSync(path.join(desti, d), { withFileTypes: true }))
      if (e.isDirectory()) recorre(`${d}/${e.name}`);
      else llista.push(`${d}/${e.name}`);
  };
  recorre("js");
  assert.deepStrictEqual(llista.sort(), tancament(desti), "vendor/operacions/ no és el que copia scripts/operacions.mjs");
  for (const e of ENTRADES) assert.ok(llista.includes(e), `falta ${e}`);
  assert.match(fs.readFileSync(path.join(desti, "ORIGEN.txt"), "utf8"), /^step-quiz\/operacions \S+ \d{4}-\d\d-\d\d\n$/);
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(desti, "package.json"), "utf8")).type, "module");
  ok++;
}

console.log(`Simulació correcta: ${ok} grups (${K.temes.size} temes × ${NOMS.length} Aran × 2 llavors, fins al final de la temporada).`);
