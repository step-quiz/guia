// Tests of the nightly check of the siblings (scripts/germans.mjs, scripts/recu.mjs, ARCHITECTURE.md §7.5), on fake
// checkouts made here: no network. Run by tests/run-all.js.
import assert from "node:assert";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { compara, llegeixMapa } from "../scripts/recu.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const sabers = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "recu.json"), "utf8")).sabers;
const contracte = fs.readFileSync(path.join(ROOT, "tests", "contracte-guia.json"));
// recu's map as recu builds it (assets/js/mapa.js), from the snapshot: the same sabers, by course
const mapaDe = (ss) => {
  const cursos = [...new Set(ss.map((s) => s.curs))].map((id) => ({
    id,
    sabers: ss.filter((s) => s.curs === id).map(({ id: i, titol, sentit }) => ({ id: i, titol, sentit, hores: 9 })),
  }));
  return `/* Generat per tools/compila.py */\nwindow.MAPA = ${JSON.stringify({ cursos })};\n`;
};
let ok = 0;

// recu: the same map gives no difference; a title changed, a saber gone and a new one give one each
assert.deepStrictEqual(compara(llegeixMapa(mapaDe(sabers)), sabers), []);
const canviat = sabers.slice(1).map((s, i) => (i === 0 ? { ...s, titol: "Un altre títol" } : s));
canviat.push({ id: "4eso-num-nou", curs: "4eso", sentit: "numeric", titol: "Nou" });
const dif = compara(llegeixMapa(mapaDe(canviat)), sabers);
assert.strictEqual(dif.length, 3, dif.join("; "));
assert.ok(dif.some((d) => d.startsWith(sabers[0].id) && d.includes("no longer")));
assert.ok(dif.some((d) => d.startsWith(sabers[1].id) && d.includes("titol")));
assert.ok(dif.some((d) => d.startsWith("4eso-num-nou") && d.includes("new")));
assert.throws(() => llegeixMapa("var x = 1;"), /window\.MAPA/);
ok++;

// the whole check on fake checkouts: each sibling's copy of the contract and its own test, and recu's map
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "germans-"));
const posa = (f, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
  fs.writeFileSync(path.join(dir, f), text);
};
const corre = () => spawnSync(process.execPath, [path.join(ROOT, "scripts", "germans.mjs"), dir], { encoding: "utf8" });
try {
  for (const g of ["operacions", "repas"]) {
    posa(`${g}/tests/contracte-guia.json`, contracte);
    posa(`${g}/tests/contracte-guia.test.js`, "process.exit(0);\n");
  }
  posa("recu/assets/js/mapa.js", mapaDe(sabers));
  let r = corre();
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  posa("repas/tests/contracte-guia.json", Buffer.concat([contracte, Buffer.from(" ")]));
  posa("operacions/tests/contracte-guia.test.js", "console.log('una fallada'); process.exit(1);\n");
  posa("recu/assets/js/mapa.js", mapaDe(sabers.slice(1)));
  r = corre();
  assert.strictEqual(r.status, 1);
  for (const s of ["repas: el seu tests/contracte-guia.json", "operacions: tests/contracte-guia.test.js falla", "una fallada", "recu:"])
    assert.ok(r.stderr.includes(s), `falta «${s}»: ${r.stderr}`);
  fs.rmSync(path.join(dir, "operacions", "tests", "contracte-guia.json"));
  assert.ok(corre().stderr.includes("operacions: no té tests/contracte-guia.json"));
  ok++;
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(`Comprovació nocturna dels germans correcta: ${ok} grups (el contracte, les seves proves, el mapa de recu).`);
