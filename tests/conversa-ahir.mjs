/**
 * tests/conversa-ahir.mjs — a conversation left halfway on an earlier day (audit v39 D1): closed on its own day.
 * ÚS: node tests/conversa-ahir.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import { nouModel } from "../js/engine/model.js";

const rd = (p) => JSON.parse(fs.readFileSync(new URL("../content/" + p, import.meta.url)));
const D = rd("dialogs/primer-dia.json");
const DS = { [D.id]: D, capitol: rd("dialogs/capitol.json") };
const R = new Map(rd("resources.json").resources.map((r) => [r.id, r]));
const temes = new Map(rd("temes.json").temes.map((t) => [t.id, t]));
const ctx = (day, ara) => ({ day, ara, temes, R, pausaConversa: 3 });
let n = 0;

// the first day up to its first activity, then the activity done: a conversation halfway, with work in it
const AHIR = "2026-12-14", AVUI = "2026-12-15";
const t0 = Date.parse(AHIR + "T17:00:00Z");
let m = C.inicia(D, nouModel(), ctx(AHIR, t0));
for (let k = 0; k < 30 && C.torn(D, R, m).t !== "activity"; k++) m = C.tria(D, m, 0, ctx(AHIR, t0));
assert.equal(C.torn(D, R, m).t, "activity", "s'arriba a una activitat");
const ambRes = C.retorn(D, R, C.obre(D, R, m, "TOKEN234"), { answer: "si" }, ctx(AHIR, t0));
const mig = { ...ambRes, avui: { ...ambRes.avui, rellotge: { visible: 600, pauses: [] } } };
assert.ok(mig.convo && !mig.avui.fi && mig.avui.done.length === 1, "conversa a mitges, una activitat feta");

// the same day: nothing changes
assert.equal(C.tancaDiaAnterior(DS, mig, ctx(AHIR, t0 + 3600e3)), mig, "el mateix dia no es toca");
n++;

// the next day: closed on its own day
const tancat = C.tancaDiaAnterior(DS, mig, ctx(AVUI, t0 + 86400e3));
assert.equal(tancat.convo, null, "la conversa vella ja no continua");
assert.equal(tancat.nSessions, mig.nSessions + 1, "compta com una sessió");
const s = tancat.sessions.at(-1);
assert.equal(s.day, AHIR, "al seu dia, no avui");
assert.equal(s.fi, t0 + 600e3, "acaba quan el seu rellotge deixa de comptar");
assert.equal(s.done.length, 1, "amb el que s'hi va fer");
assert.equal(tancat.avui.fi, t0 + 600e3);
// and the next view starts a new day as usual (here: «Hola de nou!», then a new conversation of today)
const nou = C.inicia(C.triaDialeg(DS, tancat, AVUI), tancat, ctx(AVUI, t0 + 86400e3));
assert.equal(nou.avui.day, AVUI);
assert.equal(nou.avui.done.length, 0, "els minuts de dos dies no se sumen");
n++;

// across midnight while working (the clock stopped 30 minutes ago): it goes on, to its own end screen
const nit = { ...mig, avui: { ...mig.avui, day: AHIR } };
assert.equal(C.tancaDiaAnterior(DS, nit, ctx(AVUI, t0 + 600e3 + 30 * 60e3)), nit, "travessar la mitjanit treballant");
assert.notEqual(C.tancaDiaAnterior(DS, nit, ctx(AVUI, t0 + 600e3 + C.HORES_CONTINUA * 3600e3)), nit, "4 hores aturada: es tanca");
// an activity open: its result may still come, nothing changes
const obert = C.obre(D, R, m, "TOKEN234");
assert.equal(C.tancaDiaAnterior(DS, obert, ctx(AVUI, t0 + 86400e3)), obert, "amb una activitat oberta no es toca");
// opened 12 hours ago or more, its page has forgotten the work half done: it is no longer waited for
const deFaEstona = (hores) => ({ ...obert, pending: { ...obert.pending, obert: t0 + 86400e3 - hores * 3600e3 } });
assert.equal(C.HORES_ESPERA, 12);
const recent = deFaEstona(11.9);
assert.equal(C.tancaDiaAnterior(DS, recent, ctx(AVUI, t0 + 86400e3)), recent, "oberta fa menys de 12 hores: s'espera");
const vella = C.tancaDiaAnterior(DS, deFaEstona(12), ctx(AVUI, t0 + 86400e3));
assert.equal(vella.pending, null, "oberta fa 12 hores: ja no s'espera");
assert.equal(vella.convo, null, "i la conversa d'ahir es tanca");
assert.equal(C.tancaDiaAnterior(DS, deFaEstona(12), ctx(AHIR, t0 + 86400e3)).pending !== null, true, "el mateix dia no es toca");
// nothing done: dropped, not a day of work
const buit = C.tancaDiaAnterior(DS, m, ctx(AVUI, t0 + 86400e3));
assert.deepEqual([buit.convo, buit.avui, buit.nSessions, buit.sessions.length], [null, null, m.nSessions, m.sessions.length], "sense feina: es descarta");
// already ended: nothing to do
const acabat = { ...mig, avui: { ...mig.avui, fi: t0 } };
assert.equal(C.tancaDiaAnterior(DS, acabat, ctx(AVUI, t0 + 86400e3)), acabat);
n++;
console.log(`Conversa d'un altre dia correcta: ${n} grups (es tanca al seu dia; amb una activitat oberta o sense feina, no).`);
