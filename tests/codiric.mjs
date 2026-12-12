/**
 * tests/codiric.js — the rich code (js/io/codiric.js, version 2): round trip, damage, versions and size.
 * ÚS: node tests/codiric.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import { codificaRic, descodificaRic, esRic, compacta, PREFIX } from "../js/io/codiric.js";
import { nouModel } from "../js/engine/model.js";
import { bona } from "../js/io/retorn.js";

let n = 0;
const r = (k) => Math.floor(Math.random() * k);

function curs(sessions, preguntesPerAct = 10) {
  const m = nouModel();
  m.profile = { curs: "4t", calc: "be", itinerari: "B" };
  m.nSessions = sessions;
  m.dema = "les equacions amb parèntesis";
  for (let s = 0; s < sessions; s++) {
    const day = new Date(Date.UTC(2026, 8, 8) + s * 864e5).toISOString().slice(0, 10);
    const done = [0, 1, 2].map((a) => ({
      resource: ["op-eq1", "repas-primer", "op-enters"][a], font: "web", app: a === 1 ? "repas" : "operacions",
      act: a === 1 ? "full5.primer_grau" : "equacions", durada: 300 + r(600), visible: 250 + r(500), pauses: r(3) ? [] : [60 + r(300)],
      preguntes: Array.from({ length: preguntesPerAct }, () => {
        const p = { encert: r(5) > 0, intents: 1 + r(3), ajuda: r(6) === 0, errors: r(3) ? [] : ["AILLAR_SIGNE"], codis: r(3) ? [] : ["EQ_TRANSPOSICIO_SIGNE"] };
        if (r(4)) p.segons = 5 + r(200);
        if (r(2)) p.id = "76" + "abc"[r(3)];
        p.bona = bona(p);
        return p;
      }),
    }));
    m.sessions.push({ day, inici: 1e12 + s, fi: 1e12 + s + 9e5, minutes: 30, feeling: "be", done, rellotge: { visible: 1500, pauses: [80] }, dialog: "primer-dia", dema: "x" });
  }
  m.skills.eq1 = { st: "ok", hyp: null, self: "domino", ev: [{ day: "2026-10-01", r: "ok" }, { day: "2026-10-02", r: "ko", code: "EQ_TRANSPOSICIO_SIGNE" }], errs: { EQ_TRANSPOSICIO_SIGNE: 1 } };
  m.calib = { agree: 3, total: 4 };
  return m;
}

const sense = (m) => { const c = JSON.parse(JSON.stringify(m)); c.convo = null; c.pending = null; return c; };

// 1. Round trip: everything comes back, «bona» included (worked out again)
for (const s of [0, 1, 5, 40]) {
  const m = curs(s);
  const c = await codificaRic(m);
  assert.ok(c.startsWith(PREFIX) && esRic(c) && /^TM2\.[A-Za-z0-9_-]+$/.test(c));
  const { model, error } = await descodificaRic(c, nouModel);
  assert.equal(error, undefined);
  assert.deepEqual(model, sense(m), `anada i tornada amb ${s} sessions`);
  n++;
}
// 2. What does not travel: a conversation halfway, an opened activity, an unfinished session
{
  const m = curs(2);
  m.convo = { dialog: "primer-dia", node: "x", path: ["x"] };
  m.pending = { token: "ABCD2345", resource: "op-eq1", node: "x" };
  m.avui = { day: "2026-12-11", inici: 1, minutes: 30, done: [], usats: 0 };
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  assert.equal(model.convo, null); assert.equal(model.pending, null); assert.equal(model.avui, null);
  m.avui.fi = 2; // a finished session of today does travel (the other computer shows the end of today)
  assert.equal((await descodificaRic(await codificaRic(m), nouModel)).model.avui.fi, 2);
  n++;
}
// 2b. A code made before the series (schema 1) comes back as schema 2, with the series blank
{
  const m = curs(2);
  const { vocab, temporada, historial, ...vell } = m;
  vell.schema = 1;
  vell.profile = { curs: "3eso", calc: "si" };
  const { model } = await descodificaRic(await codificaRic(vell), nouModel);
  assert.deepEqual([model.schema, model.vocab, model.temporada, model.historial, model.profile], [2, "serie", null, [], { curs: "3eso", calc: "si", itinerari: null }]);
  n++;
}
// 2c. The level test's questions keep their level (chapter 0 of a season, version 27)
{
  const m = curs(1);
  m.sessions[0].done[0].preguntes.forEach((p, i) => { p.nivell = Math.floor(i / 2) + 1; });
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  assert.deepEqual(model.sessions[0].done[0].preguntes.map((p) => p.nivell), m.sessions[0].done[0].preguntes.map((p) => p.nivell));
  n++;
}
// 3. Pasting forgives spaces, line breaks and a lower-case prefix
{
  const c = await codificaRic(curs(3));
  const trossejat = " " + "tm2." + c.slice(4).replace(/(.{60})/g, "$1\n ") + "\n";
  assert.ok((await descodificaRic(trossejat, nouModel)).model);
  n++;
}
// 4. Damage is detected: any one character changed, cut short, or not a code at all
{
  const c = await codificaRic(curs(10));
  for (let k = 0; k < 60; k++) {
    const i = PREFIX.length + r(c.length - PREFIX.length);
    const nou = c[i] === "A" ? "B" : "A";
    const r2 = await descodificaRic(c.slice(0, i) + nou + c.slice(i + 1), nouModel);
    // a change can only be invisible if it touches the last character's unused bits
    if (!r2.error) assert.equal(i, c.length - 1, "un canvi no detectat");
    n++;
  }
  for (const t of [c.slice(0, -10), c.slice(0, 40), "TM2.", "hola", "0640-001G-2NW8", ""])
    assert.equal((await descodificaRic(t, nouModel)).error, "illegible", t.slice(0, 20));
  n++;
}
// 5. A code from a newer Maryam
{
  const json = new TextEncoder().encode(JSON.stringify({ v: 3, m: {} }));
  const z = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  const c = "TM2." + btoa(String.fromCharCode(...z)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.equal((await descodificaRic(c, nouModel)).error, "versio");
  n++;
}
// 6. Size: a whole course (179 school days, 3 activities a day, 10 questions each) stays within 50 KB
const any = await codificaRic(curs(179));
assert.ok(any.length < 50 * 1024, `un curs: ${any.length} caràcters`);
assert.ok(!JSON.stringify(compacta(curs(1))).includes('"bona"'), "«bona» no viatja");
console.log(`Codi ric correcte: ${n} comprovacions; un curs sencer (179 dies) fa ${(any.length / 1024).toFixed(0)} KB; un canvi d'un caràcter es detecta.`);
