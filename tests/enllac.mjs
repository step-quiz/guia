/**
 * tests/enllac.mjs — the teacher's instructions on the student's side: the class's link, that each browser opens only for
 * its own part (js/io/enllac.js), and what Maryam does with each instruction (js/engine/indicacio.js, the turns `ind…` of
 * content/dialogs/capitol.json), with simulated students. Node, no dependencies.
 *   node tests/enllac.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as I from "../js/engine/indicacio.js";
import { nivellActual } from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";
import { MAX_ENLLAC, esEnllac, fesEnllac, obreEnllac } from "../js/io/enllac.js";
import { codificaRic, descodificaRic } from "../js/io/codiric.js";
import { index } from "../js/io/retorn.js";
import { creaAran, diesDelCurs } from "../js/simulacio/aran.js";
import { PERSONES } from "../js/simulacio/persones.js";

const json = (f) => JSON.parse(fs.readFileSync(new URL(`../content/${f}`, import.meta.url), "utf8"));
const RJ = json("resources.json");
const er = json("errors.json");
const DS = Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`dialogs/${d}.json`)]));
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(json("temes.json").temes.map((t) => [t.id, t]));
const eq = temes.get("equacions");
const K = { DS, R, temes, idx: index(er.errors), pausaConversa: RJ.pausaConversa };
const DIES = diesDelCurs(json("calendari.json"));

let n = 0;
const grup = async (nom, f) => {
  try {
    await f();
    n++;
  } catch (e) {
    console.error(`✗ ${nom}`);
    throw e;
  }
};

/** Simulated students after some days, each with work and the season still under way. */
function classe(quants, dies = 7) {
  const tots = [];
  for (let k = 0; tots.length < quants && k < 200; k++) {
    const noms = Object.keys(PERSONES);
    const c = creaAran(noms[k % noms.length], "equacions", 11 + k, K);
    for (const d of DIES.slice(0, dies)) for (const _ of c.acabat ? [] : c.dia(d)) void _;
    if (c.acabat || !c.m.temporada || !c.m.temporada.capitols || !(c.m.sessions || []).length) continue;
    const m = JSON.parse(JSON.stringify(c.m));
    for (const s of m.sessions) s.inici += tots.length * 1713; // (the simulator starts two of them at the same millisecond)
    tots.push(m);
  }
  return tots;
}
const ALUMNES = classe(22);
const MENES = ["cap", "parla", "reptes", "pas:3", "exemple:PARENTESI_UN_TERME", "base:op.expressions.distributiva"];

await grup("un sol enllaç: cadascú n'obre només la seva part", async () => {
  const parts = ALUMNES.slice(0, 20).map((model, k) => ({ model, que: MENES[k % MENES.length] }));
  const frag = await fesEnllac(parts);
  assert.ok(esEnllac(frag) && esEnllac(`#${frag}`) && `https://guia.step-quiz.net/#${frag}`.length < MAX_ENLLAC, String(frag.length));
  for (const { model, que } of parts) {
    // their browser has gone on since the code: a new session, and the code's own trip
    const mes = { ...model, sessions: [...model.sessions, { day: "2027-02-01", inici: Date.now(), done: [] }] };
    assert.equal((await obreEnllac(`#${frag}`, mes)).que, que);
  }
  for (const model of ALUMNES.slice(20)) assert.equal((await obreEnllac(frag, model)).que, null, "no ha enviat el codi");
  assert.equal((await obreEnllac(frag, nouModel())).que, null);
  const ids = [await obreEnllac(frag, ALUMNES[0]), await obreEnllac(frag, ALUMNES[1]), await obreEnllac(await fesEnllac(parts), ALUMNES[0])].map((x) => x.id);
  assert.ok(ids[0] === ids[1] && ids[0] !== ids[2], "cada enllaç, el seu nom");
  // nothing in it says who it is for, nor what it says to whoever does not have the start of their first session
  const dins = Buffer.from(frag.slice(2), "base64url").toString("latin1");
  for (const { model, que } of parts) assert.ok(!dins.includes(que) || que === "cap", que), assert.ok(!dins.includes(String(model.sessions[0].inici)));
  for (const mal of ["", "#", "i.", "#i.AAAA", "#i.!!!!!!!!!!!!", "#TM2.abc", `${frag.slice(0, 9)}`]) assert.ok(!esEnllac(mal), mal);
  assert.equal(await obreEnllac(`i.${"A".repeat(40)}`, ALUMNES[0]), null, "una altra versió");
  assert.equal((await obreEnllac(frag.slice(0, 60), ALUMNES[19])).que, null, "tallat");
});

await grup("les que la Maryam sap fer, i un exemple per a cada errada amb nom", () => {
  for (const que of [...MENES, "exemple:AILLAR_SIGNE:x", "pas:1", "pas:7"]) assert.ok(I.esPotFer(que, eq, R), que);
  for (const que of ["", "codi", "pas:0", "pas:8", "pas:x", "parla:ara", "base:op.equacions.n2", "exemple:PAS_AILLAR", "exemple:", "exemple:toString"]) assert.ok(!I.esPotFer(que, eq, R), que);
  assert.ok(I.esPotFer("parla", null, R) && !I.esPotFer("exemple:DEN_SUMA", null, R) && !I.esPotFer("exemple:DEN_SUMA", temes.get("percentatges"), R));
  const ambNom = er.passos.pagines.equacions.flatMap((p) => Object.keys(p.errades));
  assert.deepEqual(Object.keys(eq.exemples).sort(), [...ambNom, "AILLAR_SIGNE:x"].sort());
  for (const [tag, frases] of Object.entries(eq.exemples)) {
    assert.ok(frases.length >= 3 && frases.length <= 5 && frases.every((f) => /[.!]$/.test(f)), tag);
    // every expression goes as a formula, whole: what is left has no sign of an operation
    for (const f of frases) assert.ok(!/[=+·]|\d \d| [−:/] /.test(I.ambFormules(f).replace(/\\m.*?\\m/g, "F")), I.ambFormules(f));
  }
  assert.equal(I.ambFormules("Per tant, 2(x + 4) són «dues caixes i vuit pomes», o sigui: 2x + 8."), "Per tant, \\m2(x + 4)\\m són «dues caixes i vuit pomes», o sigui: \\m2x + 8\\m.");
  assert.equal(I.ambFormules("Fixa't en l'equació x/2 − 3 = 4: imagina que a cada caixa hi ha x pomes."), "Fixa't en l'equació \\mx/2 − 3 = 4\\m: imagina que a cada caixa hi ha x pomes.");
});

// ---------------------------------------------------------------------------------------------- a day with Maryam
const D = DS.capitol;
const DIA = "2027-02-01";
const cx = (day = DIA) => ({ day, ara: Date.parse(day) + 17 * 3600e3, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
/** The start of the day, up to the first thing after the minutes. */
function comenca(m, minuts = 0, c = cx()) {
  m = C.inicia(D, m, c);
  for (let k = 0; k < 6 && ["docentAra", "hola", "aturada"].includes(m.convo.node); k++) m = C.tria(D, m, 0, c);
  assert.equal(m.convo.node, "temps");
  return C.tria(D, m, minuts, c);
}
const diu = (m) => C.torn(D, R, m, temes);
const torna = (m, bones, c = cx()) => {
  const preguntes = Array.from({ length: 5 }, (_, i) => ({ encert: i < bones, intents: 1, ajuda: false, errors: [], codis: [], bona: i < bones }));
  return C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), { font: "web", preguntes, durada: 300, visible: 290, pauses: [] }, c);
};
const amb = (m, que, extra = {}) => I.rep(m, { id: "a", que, ...extra }, "2027-01-31").model;
const darrera = (m) => m.indicacions.at(-1);
const A = ALUMNES.find((m) => nivellActual(m, eq) === 3) || ALUMNES[0];

await grup("sense indicació, o amb «cap», el dia és el de sempre", () => {
  const abans = comenca(A).convo;
  for (const m of [amb(A, "cap"), amb(A, "exemple:DEN_SUMA", { sabuda: true })]) assert.deepEqual(comenca(m).convo, abans);
});

await grup("l'exemple: el llegeix, practica on li ha sortit l'errada, i continua amb el pla", () => {
  // the slip came in the equations of two steps; the last one, in the second set
  const m0 = JSON.parse(JSON.stringify(A));
  const p = (tags) => ({ encert: true, intents: 2, ajuda: false, errors: tags, codis: [], bona: true });
  m0.sessions.push({ day: "2027-01-27", inici: 1, temporada: m0.temporada.n, done: [{ resource: "op.equacions.n2", preguntes: [p(["PAS_TRANSPOSAR", "AILLAR_SIGNE"])] }, { resource: "op.equacions.dos-passos", preguntes: [p(["PAS_TRANSPOSAR", "AILLAR_SIGNE"])] }, { resource: "op.equacions.n2", preguntes: [p(["PAS_AILLAR"])] }] });
  let m = comenca(amb(m0, "exemple:AILLAR_SIGNE"));
  const t = diu(m);
  assert.equal(m.convo.node, "indExemple");
  assert.deepEqual(t.text.split("\n").slice(1), eq.exemples.AILLAR_SIGNE.map(I.ambFormules));
  assert.match(t.text, /^(El teu professor|La teva professora) vol /);
  assert.equal(darrera(m).feta, undefined);
  m = C.tria(D, m, 0, cx());
  assert.deepEqual([m.convo.node, diu(m).resource, darrera(m).feta], ["indPractica", "op.equacions.dos-passos", DIA]);
  assert.equal(diu(comenca(amb(m0, "exemple:AILLAR_SIGNE:x"))).text.split("\n")[1], I.ambFormules(eq.exemples["AILLAR_SIGNE:x"][0]));
  // a slip that left no trace: the activity of today's step
  const altre = C.tria(D, comenca(amb(m0, "exemple:DEN_SIGNE")), 0, cx());
  assert.equal(diu(altre).resource, eq.nivells.find((l) => l.n === nivellActual(m0, eq)).practica);
  for (const [bones, node] of [[5, "indBe"], [4, "indBe"], [2, "indMal"]]) {
    const x = torna(m, bones);
    assert.equal(x.convo.node, node);
    assert.ok(!C.tria(D, x, 0, cx()).convo.node.startsWith("ind"), "i continua");
  }
  // the next day there is nothing left of it
  const fi = { ...m, avui: null, convo: null, pending: null };
  assert.ok(!comenca(fi, 0, cx("2027-02-02")).convo.node.startsWith("ind"));
});

await grup("la base, el pas, els reptes i el missatge", () => {
  let m = comenca(amb(A, "base:op.expressions.distributiva"));
  assert.deepEqual([m.convo.node, diu(m).resource], ["indBase", "op.expressions.distributiva"]);
  assert.ok(diu(m).text.includes(eq.prerequisits["op.expressions.distributiva"]));
  assert.equal(C.rebutja(D, m, cx()).indicacions.at(-1).feta, undefined, "«Ara no»: queda per a l'altra sessió");
  m = torna(m, 3);
  assert.deepEqual([m.convo.node, darrera(m).feta], ["indMal", DIA]);
  const ara = nivellActual(A, eq);
  for (const [que, node, nivell] of [["pas:5", "indPas", 5], ["pas:1", "indPas", 1], [`pas:${ara}`, "indPas", ara], ["reptes", "indReptes", ara + 1]]) {
    m = comenca(amb(A, que));
    assert.equal(m.convo.node, node, que);
    assert.ok(diu(m).text.includes(eq.nivells.find((l) => l.n === nivell).nom), diu(m).text);
    assert.equal(nivellActual(m, eq), ara, "encara no");
    m = C.tria(D, m, 0, cx());
    assert.deepEqual([nivellActual(m, eq), darrera(m).feta], [nivell, DIA], que);
  }
  m = comenca(amb(A, "parla"));
  assert.match(diu(m).text, /^Has de parlar amb (el teu professor|la teva professora) tan aviat com puguis\.$/);
  m = C.tria(D, m, 0, cx());
  assert.ok(!m.convo.node.startsWith("ind") && darrera(m).feta === DIA);
});

await grup("un enllaç, una vegada; el nou pren el lloc del d'abans; i tot viatja amb el codi", async () => {
  const un = I.rep(A, { id: "a", que: "parla" }, DIA);
  assert.ok(un.nova && !I.rep(un.model, { id: "a", que: "parla" }, "2027-02-05").nova && !A.indicacions);
  const dos = I.rep(un.model, { id: "b", que: "reptes" }, "2027-02-08").model;
  assert.deepEqual(I.pendent(dos), { mena: "reptes", valor: "" });
  let molts = A;
  for (let k = 0; k < 20; k++) molts = I.rep(molts, { id: `e${k}`, que: "cap" }, DIA).model;
  assert.equal(molts.indicacions.length, I.MAX_INDICACIONS);
  const m = C.tria(D, comenca(amb(A, "pas:2")), 0, cx());
  const r = await descodificaRic(await codificaRic({ ...m, convo: null, pending: null }), nouModel);
  assert.deepEqual(r.model.indicacions, [{ id: "a", que: "pas:2", dia: "2027-01-31", feta: DIA }]);
});

console.log(`Indicacions de la classe correctes: ${n} grups (l'enllaç, els exemples, el dia amb cada indicació, i el codi).`);
