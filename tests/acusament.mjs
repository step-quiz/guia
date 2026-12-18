// What Maryam says first when the student comes back from an activity (js/voice/acusament.js; review «Bombolles i
// acusaments», A1–A4, version 83).
import assert from "node:assert";
import { acusament, variant } from "../js/voice/acusament.js";
import { T } from "../js/voice/templates.ca.js";

const q = (k, n) => Array.from({ length: n }, (_, i) => ({ bona: i < k }));
const dies = ["2026-12-17", "2026-12-18"];
assert.notStrictEqual(variant(dies[0]), variant(dies[1]), "two days in a row: the other variant");
for (const day of dies) {
  const v = variant(day);
  assert.strictEqual(acusament({ entrada: { preguntes: q(8, 10) }, day }), T["ackBe" + v].replace("{k}", 8).replace("{n}", 10));
  assert.strictEqual(acusament({ entrada: { preguntes: q(6, 10) }, day }), T["ackMig" + v].replace("{k}", 6).replace("{n}", 10));
  assert.strictEqual(acusament({ entrada: { preguntes: q(2, 10) }, day }), T["ackMal" + v].replace("{k}", 2).replace("{n}", 10));
  assert.strictEqual(acusament({ entrada: { answer: "fet" }, recurs: { tornada: true }, day }), T["ackRes" + v]);
}
const day = dies[0];
// A3: the next turn judges the result: the figure only, or nothing
assert.strictEqual(acusament({ entrada: { preguntes: q(8, 10) }, valora: true, day }), "8 de 10 bé.");
assert.strictEqual(acusament({ entrada: { font: "alumne", score: 0.8 }, valora: true, day }), "");
assert.strictEqual(acusament({ no: true, valora: true, day }), "");
// the level test: none (its next turn thanks the student)
assert.strictEqual(acusament({ entrada: { preguntes: q(3, 9) }, prova: true, day }), "");
// A4: no figure
assert.strictEqual(acusament({ entrada: { font: "alumne", score: 0.4 }, day }), T.ackAlumne);
assert.strictEqual(acusament({ entrada: { answer: "fet" }, recurs: {}, day }), T.ackFitxa);
assert.strictEqual(acusament({ no: true, day }), T.ackNo);
assert.strictEqual(acusament({ entrada: undefined, day }), "");
console.log("✓ acusament: les frases de tornada (A1–A4)");
