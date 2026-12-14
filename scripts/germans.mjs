/**
 * scripts/germans.mjs — the nightly check of the contract with the sibling sites (ARCHITECTURE.md §7.5), run by the
 * workflow `.github/workflows/germans.yml` on checkouts of operacions, repas and recu. It fails (and GitHub tells
 * David by e-mail) when a sibling has drifted from Maryam:
 *   · operacions and repas: their copy of tests/contracte-guia.json is not guia's (byte for byte), or their own code
 *     no longer holds it (their tests/contracte-guia.test.js);
 *   · recu: content/recu.json is no longer a faithful snapshot of its curricular map (scripts/recu.mjs).
 *
 *   node scripts/germans.mjs <directory with the checkouts operacions/, repas/ and recu/>
 *
 * Nothing here changes any repository: it only reads and runs the siblings' own tests.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { FITXER } from "./contracte.mjs";
import { compara, llegeixMapa } from "./recu.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTRACTE = "tests/contracte-guia.json";
const PROVA = "tests/contracte-guia.test.js";

const dir = process.argv[2];
if (!dir) {
  console.error("ús: node scripts/germans.mjs <directori amb operacions/, repas/ i recu/>");
  process.exit(2);
}
const fallades = [];
const bé = [];
const nostre = fs.readFileSync(FITXER);

for (const germa of ["operacions", "repas"]) {
  const arrel = path.join(dir, germa);
  const copia = path.join(arrel, CONTRACTE);
  if (!fs.existsSync(copia)) {
    fallades.push(`${germa}: no té ${CONTRACTE} (cal pujar-hi el ZIP del contracte)`);
    continue;
  }
  if (!fs.readFileSync(copia).equals(nostre))
    fallades.push(`${germa}: el seu ${CONTRACTE} no és el de la guia (cal copiar-hi el de la guia, sense canvis)`);
  const r = spawnSync(process.execPath, [PROVA], { cwd: arrel, encoding: "utf8", timeout: 120000 });
  if (r.status !== 0)
    fallades.push(
      `${germa}: ${PROVA} falla:\n` + `${r.stdout || ""}${r.stderr || ""}`.trim().split("\n").slice(-15).join("\n")
    );
  else bé.push(`${germa}: ${PROVA} correcte`);
}

try {
  const mapa = llegeixMapa(fs.readFileSync(path.join(dir, "recu", "assets", "js", "mapa.js"), "utf8"));
  const sabers = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "recu.json"), "utf8")).sabers;
  const dif = compara(mapa, sabers);
  if (dif.length) fallades.push(`recu: content/recu.json no coincideix amb el mapa de recu:\n  ` + dif.join("\n  "));
  else bé.push(`recu: el mapa coincideix (${sabers.length} sabers)`);
} catch (e) {
  fallades.push(`recu: no s'ha pogut llegir el mapa (${e.message})`);
}

for (const b of bé) console.log("✓ " + b);
if (fallades.length) {
  console.error(fallades.map((f) => "✗ " + f).join("\n"));
  process.exit(1);
}
console.log("Els germans compleixen el contracte amb la Maryam.");
