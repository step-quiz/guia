/**
 * scripts/bump.mjs — a new version of the site in one command (audit v39 P3).
 *
 *   node scripts/bump.mjs              VERSIO N → N+1: every ?v=N in index.html, analitzador.html, simulador.html and js/ (imports
 *                                      included), the footer «Versió N», js/versio.js and tests/navegador/escenaris.py;
 *                                      then the fingerprints of tests/versions.json.
 *   node scripts/bump.mjs --empremtes  only the fingerprints, for the version under way (files changed after the bump,
 *                                      before this version is uploaded: never for a version already published).
 *
 * Why: _headers serves /js/* and /css/* as immutable for a year, keyed by ?v=. A served file changed without a new
 * VERSIO reaches no student until they clear their cache. tests/versions.js compares the fingerprints of every
 * served .js and .css with those of tests/versions.json, and fails if a file changed while VERSIO did not.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { empremtes } from "../tests/empremtes.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const llegeix = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const escriu = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const versio = +llegeix("js/versio.js").match(/export const VERSIO = (\d+);/)[1];

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== "--empremtes")) {
  // anything else (--help, a typo) must not make a new version (review «Auditoria v101–v136», C2)
  const ajuda = args.includes("--help") || args.includes("-h");
  (ajuda ? console.log : console.error)(
    "ÚS: node scripts/bump.mjs              una versió nova (VERSIO N → N+1)\n    node scripts/bump.mjs --empremtes  només les empremtes de tests/versions.json"
  );
  process.exit(ajuda ? 0 : 2);
}
let n = versio;
if (!args.includes("--empremtes")) {
  n = versio + 1;
  const tots = ["index.html", "analitzador.html", "simulador.html"];
  const recorre = (d) => {
    for (const f of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const r = `${d}/${f.name}`;
      if (f.isDirectory()) recorre(r);
      else if (f.name.endsWith(".js")) tots.push(r);
    }
  };
  recorre("js");
  let canviats = 0;
  for (const f of tots) {
    const abans = llegeix(f);
    const ara = abans
      .replaceAll(`?v=${versio}"`, `?v=${n}"`)
      .replaceAll(`?v=${versio}'`, `?v=${n}'`)
      .replaceAll(`Versió ${versio}<`, `Versió ${n}<`);
    if (ara !== abans) {
      escriu(f, ara);
      canviats++;
    }
  }
  escriu(
    "js/versio.js",
    llegeix("js/versio.js").replace(`export const VERSIO = ${versio};`, `export const VERSIO = ${n};`)
  );
  const esc = "tests/navegador/escenaris.py";
  escriu(esc, llegeix(esc).replaceAll(`Versió ${versio}"`, `Versió ${n}"`));
  console.log(`Versió ${versio} → ${n}: ${canviats} fitxers amb ?v=, js/versio.js i ${esc}.`);
}
fs.writeFileSync(
  path.join(ROOT, "tests", "versions.json"),
  JSON.stringify({ versio: n, fitxers: empremtes(ROOT) }, null, 1) + "\n"
);
console.log(`tests/versions.json: les empremtes de la versió ${n}.`);
