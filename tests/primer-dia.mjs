/**
 * tests/primer-dia.mjs — the first day: only chapter 0. Who teaches the student (the course is not asked: David's
 * decision), the topic (from content/temes.json), the topic's own level test (a plan step, pas "prova"; no label, no «Ara
 * no») or its flexible first activity (`primera`; tests/primera.mjs), and then, at once, chapter 1's plan in the same
 * session (the chapters' dialog) or the end. Every path is walked; none reaches the old diagnosis (gone), and the season is
 * always of 6 sessions (S1: the length is in the menu).
 * ÚS: node tests/primer-dia.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import { nouModel } from "../js/engine/model.js";
import { adreca } from "../js/io/launch.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const D = llegeix("content/dialogs/primer-dia.json");
const DC = llegeix("content/dialogs/capitol.json");
const DS = { "primer-dia": D, capitol: DC };
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const eq = temes.get("equacions");
const DIA = "2027-02-15";
const ctx = { day: DIA, ara: 1, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS };
const q = (bona, nivell) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis: [], bona, ...(nivell ? { nivell } : {}) });
// the level test: 2 equations a level (page version 52), up to level k passed
const prova = (k) => ({ font: "web", preguntes: Array.from({ length: Math.min(3 * k + 1, 15) }, (_, i) => q(i < 3 * k, Math.floor(i / 3) + 1)), durada: 300, visible: 290, pauses: [] });

// 1. The test: no label (version 54), David's words, no «Ara no», two attempts
const r = R.get(eq.prova);
assert.ok(/[?&]maxintents=2(&|$)/.test(r.url) && /[?&]totaloperations=16(&|$)/.test(r.url), r.url);
let m = C.inicia(D, nouModel(), ctx);
// no «Quin curs fas?»: from the greeting to who teaches the student
assert.equal(C.torn(D, R, C.tria(D, m, 0, ctx), temes).node, "docent");
assert.ok(!D.nodes.curs, "la pregunta del curs ja no hi és");
// «Quin tema vols millorar?» (with one topic it would be skipped, `saltaSiUna`): the topics of content/temes.json, in
// their order, those open to a new student (Sistemes waits for the equations with parentheses: `requereix`)
for (const i of [0, 0]) m = C.tria(D, m, i, ctx); // inici, un professor
const oberts = [...temes.values()].filter((t) => !t.requereix).map((t) => t.titol);
assert.deepEqual(C.torn(D, R, m, temes).options.map((o) => o.text), oberts, "els temes oberts");
assert.ok(oberts.includes("Equacions") && !oberts.includes("Sistemes d'equacions"));
m = C.tria(D, m, 0, ctx); // Equacions
assert.deepEqual([m.convo.path.includes("triaTema"), m.temporada && m.temporada.tema], [true, "equacions"]);
const it = C.torn(D, R, m, temes);
assert.deepEqual([it.node, it.resource, it.label, it.sensAraNo, it.text], ["provaNivell", eq.primera.recurs, null, true, eq.primera.paraules.provaIntro]);
assert.equal(eq.paraules.provaIntro, "Et proposo 16 equacions, com a màxim. Si no et surten, no et preocupis. Només vull saber per on començar a ajudar.");
// every topic: its first activity or its own test, with its own words (temes.json `primera`; `prova`, `paraules.provaIntro`)
for (const t of temes.values()) {
  const x = C.tria(D, C.tria(D, C.inicia(D, nouModel(), ctx), 0, ctx), 0, ctx);
  const k = [...temes.values()].filter((y) => !y.requereix).indexOf(t);
  if (k < 0) continue; // a topic that waits for another: tests/canvi-tema.mjs
  const p = C.torn(D, R, C.tria(D, x, k, ctx), temes);
  const { recurs, paraules } = t.primera || { recurs: t.prova, paraules: t.paraules };
  assert.deepEqual([p.node, p.resource, p.text], ["provaNivell", recurs, paraules.provaIntro], t.id);
}
// (from here on, the level test's results: what a page of step-quiz.net without the first activity would send)
// 2. After it, straight on to the chapters' dialog, the same session, 6 sessions: «Quanta estona…» (version 55, David:
// no «Continuem ara?», so no «Ho deixem per avui»; `seguim` has one answer and `saltaSiUna`)
const zero = C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), prova(3), ctx);
let s = zero;
assert.deepEqual([s.convo.dialog, s.convo.node, s.temporada.capitols, s.temporada.nivellInicial, s.avui.usats], ["capitol", "temps", 6, 3, 0]);
assert.deepEqual(D.nodes.seguim.options.map((o) => o.text), ["Sí, continuem"], "cap «Ho deixem per avui»");
// chapter 1 repeats the level the test passed, so the season starts with a success (repeteixDarrer on every topic
// since version 98, review «L'Aran i la coherència tutorial» A1) when the test left a doubt about it: one of level 3's
// questions needed the second attempt
const duptosa = prova(3);
duptosa.preguntes[7].intents = 2;
const amb = C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), duptosa, ctx);
assert.equal(amb.temporada.nivellInicial, 3);
const a1 = C.torn(DC, R, C.tria(DC, amb, 0, ctx), temes);
assert.deepEqual([a1.node, a1.resource], ["practica", eq.nivells.find((l) => l.n === 3).practica], "el capítol 1 repeteix el nivell 3 (A1)");
// every question of level 3 right at the first attempt: chapter 1 starts at level 4, with its «Mira com es resol»
s = C.tria(DC, s, 0, ctx); // 15 minutes
const pla = C.torn(DC, R, s, temes);
assert.deepEqual([pla.node, pla.resource], ["veure", eq.nivells.find((l) => l.n === 4).resolucio], "prova neta: el capítol 1 comença al nivell 4, amb «Mira com es resol»");
assert.equal(C.triaDialeg(DS, s, DIA), DC, "i des d'ara, els capítols");
// «Mira com es resol» comes back with «Torna a la Maryam» since version 53 (`tornada`): no questions; it is «Ja ho
// he vist», with the minutes it really took; its link carries the token; 1 minute at levels 1–2, 2 at 3–5
const rv = R.get(pla.resource);
assert.deepEqual([rv.tornada, rv.returns, /[?&]guia=ABCD2346$/.test(adreca(rv, "ABCD2346"))], [true, false, true]);
assert.deepEqual([R.get("op.resolucio.equacions1a").label, R.get("op.resolucio.equacions2").label], ["Mira com es resol · 1 minut", "Mira com es resol · uns 2 minuts"]);
const web = C.retorn(DC, R, C.obre(DC, R, s, "ABCD2346"), { font: "web", app: "operacions", act: "resolucio", durada: 70, visible: 65, pauses: [], preguntes: [] }, ctx);
assert.deepEqual([web.convo.node, web.avui.usats, web.avui.done.at(-1).answer, "preguntes" in web.avui.done.at(-1)], ["practica", 2, "fet", false]);
// with 15 minutes the level test is not the day's one set: after «Mira com es resol», the set of the level
s = C.retorn(DC, R, C.obre(DC, R, s, "ABCD2346"), { answer: "fet" }, ctx);
assert.deepEqual([C.torn(DC, R, s, temes).node, s.avui.desDe], ["practica", 1], "la prova del capítol 0 no gasta la tanda");
// 4. Every path of the first day: it ends or goes on in the chapters; no old diagnosis node is left
const vells = ["tema", "eq", "z6", "durada", "unpas", "prob", "lletres", "temps", "temporada", "curs", "actZero", "actZeroPct"];
for (const v of vells) assert.ok(!D.nodes[v], `${v} ja no hi és`);
let camins = 0;
function camina(x, pas) {
  if (pas > 40) throw new Error("massa torns");
  const t = C.torn(D, R, x, temes);
  if (t.t === "end") return camins++;
  if (t.t === "activity") {
    const obert = C.obre(D, R, x, "ABCD2345");
    const primera = { lloc: 3, passos: ["surt", "surt", "treball", "nose", "nose", "nose"], mirats: [3], explicacions: [{ pas: 3, diu: "clar" }], paraula: { a: 2, b: 1, dites: 0, certes: 0, mitges: 0 } };
    const rs = R.get(t.resource).returns ? [prova(0), prova(2), prova(5), { ...prova(2), primera }, { score: 1, font: "alumne" }] : [{ answer: "fet" }];
    for (const res of rs) {
      const y = C.retorn(D, R, obert, res, ctx);
      if (y.convo.dialog !== D.id) {
        assert.deepEqual([y.convo.dialog, y.convo.node, y.temporada.capitols], ["capitol", "temps", 6]);
        camins++;
      } else camina(y, pas + 1);
    }
    return;
  }
  t.options.forEach((o, i) => {
    const y = C.tria(D, x, i, ctx);
    if (y.convo.dialog !== D.id) {
      assert.deepEqual([y.convo.dialog, y.temporada.capitols], ["capitol", 6]);
      return camins++;
    }
    camina(y, pas + 1);
  });
}
camina(C.inicia(D, nouModel(), ctx), 0);
assert.ok(camins > 0);
console.log(`Primer dia correcte: ${camins} camins; la prova sense «Ara no», i després el capítol 1 de seguida.`);
