/**
 * tests/exits.mjs — «La meva evolució» (js/engine/exits.js): the five kinds, with the real school calendar.
 * ÚS: node tests/exits.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { exits, ratxes, lectiu } from "../js/engine/exits.js";
import { nouModel } from "../js/engine/model.js";

const cal = JSON.parse(fs.readFileSync(new URL("../content/calendari.json", import.meta.url)));
const R = new Map(JSON.parse(fs.readFileSync(new URL("../content/resources.json", import.meta.url))).resources.map((r) => [r.id, r]));
const errors = JSON.parse(fs.readFileSync(new URL("../content/errors.json", import.meta.url))).errors;
let n = 0;
const amb = (dies, done = () => []) => {
  const m = nouModel();
  m.sessions = dies.map((day) => ({ day, done: done(day), rellotge: { visible: 300, pauses: [] } }));
  return m;
};

// The calendar
assert.equal(lectiu(cal, "2026-09-07"), false, "abans del curs");
assert.equal(lectiu(cal, "2026-09-08"), true, "primer dia");
assert.equal(lectiu(cal, "2026-09-11"), false, "la Diada");
assert.equal(lectiu(cal, "2026-12-12"), false, "dissabte");
assert.equal(lectiu(cal, "2026-12-23"), false, "Nadal");
assert.equal(lectiu(cal, "2027-05-14"), true, "el 14 de maig és lectiu al seu institut");
n++;

// Força: weekends and holidays neither break nor add; today does not break before the student comes
assert.deepEqual(ratxes(amb(["2026-12-10", "2026-12-11", "2026-12-14"]), cal, "2026-12-14"), { ara: 3, record: 3 }, "dj, dv, dl");
assert.deepEqual(ratxes(amb(["2026-12-10", "2026-12-11"]), cal, "2026-12-14"), { ara: 2, record: 2 }, "avui (dl) encara no ha vingut");
assert.deepEqual(ratxes(amb(["2026-12-10", "2026-12-11"]), cal, "2026-12-15"), { ara: 0, record: 2 }, "dilluns no va venir");
assert.deepEqual(ratxes(amb(["2026-12-21", "2027-01-08"]), cal, "2027-01-08"), { ara: 2, record: 2 }, "Nadal no trenca");
assert.deepEqual(ratxes(amb(["2026-12-12", "2026-12-13"]), cal, "2026-12-14"), { ara: 0, record: 0 }, "el cap de setmana no suma");
assert.deepEqual(ratxes(amb(["2026-09-10", "2026-09-14"]), cal, "2026-09-14"), { ara: 2, record: 2 }, "la Diada (dv) no trenca");
n++;

// The kinds, and what is never shown
{
  const e = exits(nouModel(), { cal, R, errors, avui: "2026-12-14" });
  assert.deepEqual(e, { aconseguits: [], objectiu: { tipus: "objectiu", fet: 0, total: 3 } }, "el primer dia: només l'objectiu");
  n++;
}
{
  const q = (codis, bona) => ({ encert: true, intents: 1, ajuda: false, errors: [], codis, bona });
  const done = (day) => [{
    resource: "op.equacions.n1", app: "operacions", act: "equacions", visible: 600, pauses: [400],
    preguntes: day === "2026-12-10"
      ? [q(["EQ_TRANSPOSICIO_SIGNE"], false), q(["EQ_TRANSPOSICIO_SIGNE"], false), q([], true)]
      : [q([], true), q([], true), q([], true), q([], false), q([], true)],
  }];
  const e = exits(amb(["2026-12-10", "2026-12-11", "2026-12-14"], done), { cal, R, errors, avui: "2026-12-14" });
  const per = Object.fromEntries(e.aconseguits.map((a) => [a.tipus, a]));
  assert.equal(per.forca.n, 3);
  assert.equal(per.victoria.n, 1 + 4 + 4);
  assert.equal(per.superacio.codi, "EQ_TRANSPOSICIO_SIGNE", "dues vegades, i després 10 preguntes sense");
  // esforç: Maryam 300 s + activity 600 s with a 400 s pause and a 4-minute scale (160 s beyond it) = 740 s a day
  assert.equal(per.esforc.min, Math.round((3 * 740) / 60));
  assert.equal(per.esforc.max, Math.round(740 / 60));
  assert.deepEqual(e.objectiu, { tipus: "objectiu", fet: 3, total: 5 });
  n++;
}
{
  // an error seen only once, or come back recently, is not «overcome»
  const q = (codis) => ({ encert: true, intents: 1, ajuda: false, errors: [], codis, bona: false });
  const un = [{ resource: "x", app: "operacions", act: "enters", preguntes: [q(["ENT_RESTA_NEGATIU"]), ...Array(9).fill(q([]))] }];
  const recent = [{ resource: "x", app: "operacions", act: "enters", preguntes: [q(["ENT_RESTA_NEGATIU"]), q(["ENT_RESTA_NEGATIU"]), q([]), q([])] }];
  for (const done of [un, recent]) {
    const e = exits(amb(["2026-12-10"], () => done), { cal, R, errors, avui: "2026-12-10" });
    assert.ok(!e.aconseguits.some((a) => a.tipus === "superacio"));
  }
  n++;
}
{
  // an error that came every 6 questions (10 times) needs twice that gap without it: 8 clean questions after its
  // last time are not enough, 15 are
  const q = (codis) => ({ encert: true, intents: 1, ajuda: false, errors: [], codis, bona: false });
  const molts = Array.from({ length: 60 }, (_, i) => q(i % 6 ? [] : ["ENT_RESTA_NEGATIU"]));
  const amb_ = (net) => [{ resource: "x", app: "operacions", act: "enters", preguntes: [...molts, ...Array(net).fill(q([]))] }];
  const sup = (net) => exits(amb(["2026-12-10"], () => amb_(net)), { cal, R, errors, avui: "2026-12-10" }).aconseguits.some((a) => a.tipus === "superacio");
  assert.equal(sup(3), false);
  assert.equal(sup(10), true);
  n++;
}
console.log(`Èxits correctes: ${n} grups de comprovacions (calendari, dies seguits, els cinc tipus, el que no surt).`);
