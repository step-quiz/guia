// The simulation's walks, frozen (js/simulacio/aran.js, simulador.html's engine): every topic × the five Aran × six seeds, to
// the end of the season or of the term, and for each walk a hash of EVERY frame it yields and of Maryam's model at the end of every day (the activity opened, each exercise
// with its statement and answer, the return, the screens). It says «the same as before», not «right»: the refactors of
// js/simulacio/ (task L2: `fesla`) must leave every hash as it is. Like tests/golden.mjs it is NOT in tests/run-all.js (a
// change of the simulation that is meant would be rejected by the upload gate until the fixture is rewritten); run it by
// hand after every change to js/simulacio/ or to what it reads.
//   node tests/aran-fixat.mjs            compare with tests/fixtures/aran.json (version: tests/fixtures/registre.json) (exit 1 and the walks that differ)
//   node tests/aran-fixat.mjs --escriu   rewrite the fixture
// `ARAN_MODUL` names another copy of aran.js (the equivalence and mutation runs of the version 127 ZIP).
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href + `?v=${VERSIO}`);
const A = await mod("js/simulacio/" + (process.env.ARAN_MODUL || "aran.js"));
const { PERSONES } = await mod("js/simulacio/persones.js");
const { index } = await mod("js/io/retorn.js");
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const FIXTURE = path.join(ROOT, "tests", "fixtures", "aran.json");
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "registre.json"), "utf8")).fixtures["aran.json"];

const RJ = json("content/resources.json");
const K = {
  DS: Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`content/dialogs/${d}.json`)])),
  R: new Map(RJ.resources.map((r) => [r.id, r])),
  temes: new Map(json("content/temes.json").temes.map((t) => [t.id, t])),
  idx: index(json("content/errors.json").errors),
  pausaConversa: RJ.pausaConversa,
};
const DIES = A.diesDelCurs(json("content/calendari.json"));
const LLAVORS = [11, 222, 3333, 44, 555, 6666];

const empremtes = {};
for (const tema of K.temes.keys())
  for (const nom of Object.keys(PERSONES))
    for (const llavor of LLAVORS) {
      const c = A.creaAran(nom, tema, llavor, K);
      const h = crypto.createHash("sha1");
      let n = 0;
      for (const d of DIES) {
        if (c.acabat) break;
        for (const f of c.dia(d)) {
          h.update(JSON.stringify(f));
          n++;
        }
        h.update(JSON.stringify(c.m)); // and Maryam's memory at the end of every day: what came back, how long it took
      }
      empremtes[`${tema}/${nom}/${llavor}`] = `${n}:${h.digest("hex").slice(0, 16)}`;
    }

if (process.argv.includes("--escriu")) {
  fs.writeFileSync(FIXTURE, JSON.stringify(empremtes, null, 1) + "\n");
  console.log(`Fixture escrit: ${Object.keys(empremtes).length} caminades.`);
  process.exit(0);
}
const fix = json("tests/fixtures/aran.json");
const diferents = Object.keys({ ...fix, ...empremtes }).filter((k) => fix[k] !== empremtes[k]);
if (diferents.length) {
  console.log(`✗ aran-fixat: ${diferents.length} caminada(es) diferent(s) de la fixture (versió ${REG.versio})\n  ` + diferents.slice(0, 8).map((k) => `${k}: ${fix[k]} → ${empremtes[k]}`).join("\n  "));
  process.exit(1);
}
console.log(`Simulació fixada correcta: ${Object.keys(fix).length} caminades idèntiques a la fixture (versió ${REG.versio}).`);
