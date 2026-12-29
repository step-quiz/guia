/**
 * scripts/operacions.mjs — refreshes vendor/operacions/: verbatim copies of step-quiz.net's pure exercise generators
 * (repository step-quiz/operacions), which simulador.html uses to show each exercise the simulated students do
 * (David's decision: «amb un enunciat real»). Nothing of Maryam's own page uses them.
 *
 *   node scripts/operacions.mjs <operacions checkout>      copies ENTRADES and every module they import, unchanged
 *
 * The copies keep operacions' own paths (vendor/operacions/js/…), so their imports between each other work as they
 * are. Never edit a copy: change operacions, then run this again. vendor/operacions/ORIGEN.txt says which commit of
 * operacions the copies come from (shown by the simulation page).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DESTI = path.join(ROOT, "vendor", "operacions");

/** The modules js/simulacio/enunciats.js imports (each brings what it imports). */
export const ENTRADES = [
  "js/equacions/math-engine.js",
  "js/equacions/renderer.js",
  "js/equacions/resolucio.js",
  "js/equacions/prova-nivell.js",
  "js/primera/regles.js",
  "js/primera/torns.js",
  "js/equacions/primera-families.js",
  "js/enters/math-engine.js",
  "js/enters/primera-families.js",
  "js/expressions-algebraiques/math-engine.js",
  "js/llenguatge-algebraic/question-bank.js",
  "js/mcd-mcm/math-engine.js",
  "js/fraccions/resolucio.js",
  "js/fraccions/prova-nivell.js",
  "js/fraccio-decimal-percentatge/math-engine.js",
  "js/percentatges/math-engine.js",
  "js/percentatges/resolucio.js",
  "js/percentatges/prova-nivell.js",
  "js/percentatges/primera-families.js",
  "js/sistemes-equacions/math-engine.js",
  "js/sistemes-equacions/resolucio.js",
  "js/sistemes-equacions/prova-nivell.js",
  "js/prova-nivell.js",
  "js/potencies/math-engine.js",
  "js/potencies/reptes-nous.js",
  "js/triangle-rectangle/problemes.js",
  "js/recta/math-engine.js",
  "js/equacions-segon-grau/math-engine.js",
  "js/equacions-segon-grau/primera-families.js",
  "js/sistemes-equacions/primera-families.js",
  "js/fraccions/primera-families.js",
  "js/fraccions/primera-families-producte.js",
  "js/potencies/primera-families.js",
  "js/triangle-rectangle/primera-families.js",
  "js/recta/primera-families.js",
];

/** Every module the entries need: themselves and, transitively, what they import (static imports only). */
export function tancament(arrel) {
  const vist = new Set();
  const visita = (f) => {
    if (vist.has(f)) return;
    vist.add(f);
    const src = fs.readFileSync(path.join(arrel, f), "utf8");
    for (const m of src.matchAll(/^\s*import\s[^;]*?from\s+["']([^"']+)["']/gms))
      visita(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
  };
  ENTRADES.forEach(visita);
  return [...vist].sort();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const font = process.argv[2];
  if (!font || !fs.existsSync(path.join(font, "js", "equacions", "math-engine.js"))) {
    console.error("ús: node scripts/operacions.mjs <directori del repositori operacions>");
    process.exit(2);
  }
  const fitxers = tancament(font);
  // ORIGEN.txt names a commit, so the copies must be that commit: a checkout with changes not committed under js/ (an
  // operacions ZIP extracted but not yet pushed, say) is refused (review «Auditoria v101–v136», R2: version 133 copied
  // such a tree and recorded the commit before it)
  let brut = "";
  try {
    brut = execFileSync("git", ["-C", font, "status", "--porcelain", "--", "js"], { encoding: "utf8" }).trim();
  } catch {
    /* not a git checkout: nothing to compare with */
  }
  if (brut) {
    console.error(`✗ operacions té canvis sense desar a js/ (desa'ls o descarta'ls abans de copiar):\n${brut}`);
    process.exit(1);
  }
  fs.rmSync(path.join(DESTI, "js"), { recursive: true, force: true });
  for (const f of fitxers) {
    fs.mkdirSync(path.dirname(path.join(DESTI, f)), { recursive: true });
    fs.copyFileSync(path.join(font, f), path.join(DESTI, f));
  }
  let origen = "operacions (commit desconegut)";
  try {
    origen = execFileSync("git", ["-C", font, "log", "-1", "--format=%h %cs"], { encoding: "utf8" }).trim();
  } catch {
    /* not a git checkout: the date of the copy only */
  }
  fs.writeFileSync(path.join(DESTI, "ORIGEN.txt"), `step-quiz/operacions ${origen}\n`);
  console.log(`${fitxers.length} fitxers copiats d'operacions (${origen}) a vendor/operacions/.`);
}
