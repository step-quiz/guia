// A served file changed without a new VERSIO would reach no student for a year (_headers: immutable, keyed by ?v=).
// tests/versions.json holds the fingerprints of the version's files; scripts/bump.mjs writes it (audit v39 P3).
"use strict";
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
module.exports = (async () => {
  const { empremtes } = await import(pathToFileURL(path.join(__dirname, "empremtes.mjs")).href);
  const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
  const desat = JSON.parse(fs.readFileSync(path.join(__dirname, "versions.json"), "utf8"));
  const ara = empremtes(ROOT);
  const errors = [];
  if (desat.versio !== VERSIO) errors.push(`tests/versions.json és de la versió ${desat.versio} i VERSIO és ${VERSIO}: executa «node scripts/bump.mjs --empremtes»`);
  else {
    const canviats = [...new Set([...Object.keys(ara), ...Object.keys(desat.fitxers)])].filter((f) => ara[f] !== desat.fitxers[f]);
    if (canviats.length)
      errors.push(
        `${canviats.join(", ")}: ha canviat i VERSIO (${VERSIO}) no; els alumnes no el rebrien fins d'aquí a un any. ` +
          `Executa «node scripts/bump.mjs» (versió nova) o, si aquesta versió encara no s'ha publicat, «node scripts/bump.mjs --empremtes»`
      );
  }
  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exitCode = 1;
  } else console.log(`Versions correctes: ${Object.keys(ara).length} fitxers servits, tots amb l'empremta de la versió ${VERSIO}.`);
})();
