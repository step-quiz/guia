// The documents agree with the page version (review «Auditoria v101–v136», T6): the newest numbered heading of
// CHANGELOG.md is `## Version <VERSIO> (…)`, and HANDOUT.md §0 names that version in its title and in its first line.
// Version drift between parallel sessions is silent otherwise (HANDOUT once stopped at version 110 while the code was 113).
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const llegeix = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const versio = Number((llegeix("js/versio.js").match(/export const VERSIO = (\d+);/) || [])[1]);
assert.ok(Number.isInteger(versio), "estat: no trobo VERSIO a js/versio.js");

const numerada = llegeix("CHANGELOG.md").match(/^## Version (\d+) \(/m);
assert.ok(numerada, "estat: CHANGELOG.md no té cap capçalera «## Version N (…)»");
assert.strictEqual(Number(numerada[1]), versio, `estat: la darrera versió del CHANGELOG és ${numerada[1]}, i VERSIO és ${versio}`);

const handout = llegeix("HANDOUT.md");
const s0 = handout.match(/^## 0\. State — page version (\d+)/m);
assert.ok(s0, "estat: HANDOUT.md no té el títol «## 0. State — page version N»");
assert.strictEqual(Number(s0[1]), versio, `estat: el títol de HANDOUT §0 diu la versió ${s0[1]}, i VERSIO és ${versio}`);
const primera = handout.slice(s0.index).match(/^- \*\*Versions? (\d+)/m);
assert.ok(primera && Number(primera[1]) === versio, `estat: la primera línia de HANDOUT §0 no és la de la versió ${versio}`);

// The handout is a cold-start briefing: past 15 KB, move the older state lines to docs/arxiu/ (a warning, never a failure)
const MIDA_HANDOUT = 15 * 1024;
if (Buffer.byteLength(handout) > MIDA_HANDOUT)
  console.warn(`AVÍS: HANDOUT.md fa ${(Buffer.byteLength(handout) / 1024).toFixed(1)} KB (més de 15): passa les línies d'estat antigues a docs/arxiu/.`);
console.log(`Estat correcte: CHANGELOG i HANDOUT diuen la versió ${versio}.`);

// Comments of js/ and css/ carry no history (CLAUDE.md: no page versions, dates or review ids; that is CHANGELOG.md's
// and git's), and stay short (David, 2026-12-21: minimal comments).
const HISTORIA = /\b(?:page )?versions? \d{2,3}\b|\bversió \d{2,3}\b|\bv\d{2,3}\b|\b20\d\d-\d\d-\d\d\b|\breview «|\baudit [A-Z]?\d/;
const fitxers = (dir, ext) =>
  fs
    .readdirSync(path.join(ROOT, dir), { recursive: true })
    .filter((f) => f.endsWith(ext))
    .map((f) => path.join(dir, f));
for (const f of [...fitxers("js", ".js"), ...fitxers("css", ".css")]) {
  const text = llegeix(f);
  for (const c of text.match(/\/\*[\s\S]*?\*\/|(?<![:"'\w])\/\/[^\n]*/g) || [])
    assert.ok(!HISTORIA.test(c), `estat: ${f}: un comentari amb història (${(c.match(HISTORIA) || [])[0]}): va al CHANGELOG`);
}
console.log("Comentaris sense història a js/ i css/.");
