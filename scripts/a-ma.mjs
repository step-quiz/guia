#!/usr/bin/env node
/**
 * scripts/a-ma.mjs — every check that is not in the upload gate, in one command (review «Auditoria v101–v136», T6).
 * The pinning tests in node, then the browser suites (Playwright for Python and Chromium), against the local server
 * on port 8765, started here if nothing answers there and stopped at the end (only the one started here).
 * Prints one line per check and a table; exit 1 if any check failed or could not run.
 *
 * ÚS: npm run a-ma                       everything (the browser suites take several minutes)
 *     npm run a-ma -- --node             only the node checks
 *     npm run a-ma -- --navegador        only the browser suites
 *     npm run a-ma -- escenaris menu     only these (names as in the table)
 *
 * CLAUDE.md: run it before delivering a ZIP that touches js/, css/, content/ or index.html. A sandbox that kills long
 * commands can run the suites a few at a time, by name.
 */
import { spawn, spawnSync } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8765;
const NODE = [
  ["aran-fixat", ["node", "tests/aran-fixat.mjs"]],
  ["pantalles-fixat", ["node", "tests/pantalles-fixat.mjs"]],
  ["dos-fixat", ["node", "tests/dos-fixat.mjs"]],
];
const NAVEGADOR = [
  "pinta-fixat",
  "escenaris",
  "capitols",
  "menu",
  "eines",
  "paper",
  "indicacio",
  "taula",
  "vel",
  "estil-dos",
  "franja",
  "final-viewport",
  "paraules",
  "frases",
].map((n) => [n, ["python3", `tests/navegador/${n}.py`]]);

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(
    "ÚS: npm run a-ma [-- --node | --navegador | nom…]   noms: " + [...NODE, ...NAVEGADOR].map(([n]) => n).join(", ")
  );
  process.exit(0);
}
const noms = args.filter((a) => !a.startsWith("--"));
const desconeguts = noms.filter((n) => ![...NODE, ...NAVEGADOR].some(([m]) => m === n));
if (desconeguts.length || args.some((a) => a.startsWith("--") && !["--node", "--navegador"].includes(a))) {
  console.error(
    `✗ a-ma: no conec ${[...desconeguts, ...args.filter((a) => a.startsWith("--") && !["--node", "--navegador"].includes(a))].join(", ")} (npm run a-ma -- --help)`
  );
  process.exit(2);
}
let tria = [...(args.includes("--navegador") ? [] : NODE), ...(args.includes("--node") ? [] : NAVEGADOR)];
if (noms.length) tria = [...NODE, ...NAVEGADOR].filter(([n]) => noms.includes(n));

const respon = () =>
  new Promise((res) => {
    const r = http.get({ host: "127.0.0.1", port: PORT, path: "/", timeout: 1500 }, (s) => {
      s.resume();
      res(true);
    });
    r.on("error", () => res(false));
    r.on("timeout", () => {
      r.destroy();
      res(false);
    });
  });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function corre(nom, ordre) {
  return new Promise((res) => {
    const t0 = Date.now();
    const fill = spawn(ordre[0], ordre.slice(1), { cwd: ROOT, env: process.env });
    let darrera = "";
    const linia = (buf, err) => {
      for (const l of buf.toString().split("\n")) {
        if (!l.trim()) continue;
        darrera = l.trim();
        (err ? process.stderr : process.stdout).write(`  [${nom}] ${l}\n`);
      }
    };
    fill.stdout.on("data", (b) => linia(b));
    fill.stderr.on("data", (b) => linia(b, true));
    fill.on("error", (e) => res({ nom, codi: 127, s: 0, darrera: `no s'ha pogut executar: ${e.message}` }));
    fill.on("close", (codi) => res({ nom, codi, s: (Date.now() - t0) / 1000, darrera }));
  });
}

const resultats = [];
let servidor = null;
for (const [nom, ordre] of tria) {
  if (ordre[0] === "python3" && !servidor && !(await respon())) {
    const py = spawnSync("python3", ["-c", "import playwright"], { cwd: ROOT });
    if (py.status !== 0) {
      resultats.push({
        nom,
        codi: 127,
        s: 0,
        darrera: "falta Playwright per a Python (pip install playwright; python3 -m playwright install chromium)",
      });
      continue;
    }
    servidor = spawn("python3", ["tests/navegador/servidor.py", ".", String(PORT)], { cwd: ROOT, stdio: "ignore" });
    for (let i = 0; i < 20 && !(await respon()); i++) await espera(250);
  }
  console.log(`▶ ${nom}`);
  resultats.push(await corre(nom, ordre));
}
if (servidor) servidor.kill();

const ample = Math.max(...resultats.map((r) => r.nom.length), 6);
console.log("\n" + "Prova".padEnd(ample) + "  Estat  Segons  Darrera línia");
for (const r of resultats)
  console.log(
    `${r.nom.padEnd(ample)}  ${r.codi === 0 ? "OK   " : "FALLA"}  ${r.s.toFixed(0).padStart(6)}  ${r.darrera.slice(0, 110)}`
  );
const dolents = resultats.filter((r) => r.codi !== 0);
console.log(
  dolents.length
    ? `\n✗ ${dolents.length} de ${resultats.length} proves a mà han fallat`
    : `\n✓ Les ${resultats.length} proves a mà són correctes`
);
process.exit(dolents.length ? 1 : 0);
