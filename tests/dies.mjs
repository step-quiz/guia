/**
 * tests/dies.mjs — js/engine/dies.js, the page's only day arithmetic (audit v39 C2).
 * ÚS: node tests/dies.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import * as D from "../js/engine/dies.js";
import { diaDe } from "../js/io/rellotge.js";

let n = 0;
// every day from 1900 to 2100 against Date in UTC (which has no summer time): number, day, weekday, next day
const ini = Date.UTC(1900, 0, 1);
for (let t = ini, k = 0; t <= Date.UTC(2100, 11, 31); t += 86400000, k++) {
  const iso = new Date(t).toISOString().slice(0, 10);
  const z = Math.round(t / 86400000);
  assert.equal(D.numero(iso), z, iso);
  assert.equal(D.dia(z), iso, iso);
  assert.equal(D.diaSetmana(iso), new Date(t).getUTCDay(), iso);
  assert.equal(D.desplaca(iso, 1), new Date(t + 86400000).toISOString().slice(0, 10), iso);
  n++;
}
assert.equal(D.desplaca("2027-03-01", -1), "2027-02-28");
assert.equal(D.desplaca("2028-03-01", -1), "2028-02-29");
assert.equal(D.entre("2026-12-31", "2027-01-14"), 14);
assert.deepEqual(["2026-08-31", "2026-09-01", "2027-06-20", "2099-12-01"].map(D.cursEscolarDe), ["2025-26", "2026-27", "2026-27", "2099-00"]);
// the day of a moment, in this computer's zone
const ara = new Date(2026, 11, 13, 23, 59);
assert.equal(diaDe(ara.getTime()), "2026-12-13");
assert.equal(diaDe(new Date(2027, 0, 1, 0, 1).getTime()), "2027-01-01");
console.log(`Dies correctes: ${n} dies (1900–2100) iguals que Date; desplaçaments, setmana, curs escolar.`);
