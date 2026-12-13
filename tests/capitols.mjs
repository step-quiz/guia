/**
 * tests/capitols.mjs — every path of the chapters' dialog (content/dialogs/capitol.json), audit P2 (page version 38).
 * For 15, 30 and 45 minutes, every starting level, a season's ordinary chapter and its last one, the engine walks every
 * answer and every kind of return (well done, badly, too few questions and then more, the student's own report, «Ara
 * no», «Mira com es resol» seen or not, the level test). On every path:
 *   · it ends (no turn is reached twice without anything happening in between: audit B1 was such a loop);
 *   · «complet» («Ja domines tots els passos…») only when every level of the topic is really mastered;
 *   · «@activitat» («Sí, en faig més», «Practiquem-ho») opens again the very same activity.
 * ÚS: node tests/capitols.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DC = llegeix("content/dialogs/capitol.json");
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const eq = temes.get("equacions");
const DIA = "2027-02-15";
const ctx = { day: DIA, ara: 1, temes, R, pausaConversa: RJ.pausaConversa };

const q = (bona, nivell) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis: [], bona, ...(nivell ? { nivell } : {}) });
const tanda = (n, bones) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < bones)), durada: 300, visible: 290, pauses: [] });
const prova = (k) => ({ font: "web", preguntes: Array.from({ length: 2 * Math.min(k + 1, 5) }, (_, i) => q(i < 2 * k, Math.floor(i / 2) + 1)), durada: 400, visible: 390, pauses: [] });

/** What can come back from the activity on screen. */
function retorns(it, m) {
  const r = R.get(it.resource);
  if (!r.returns) return [{ answer: "fet" }, { answer: "no" }, "araNo"];
  if (it.resource === eq.prova) return [prova(0), prova(3), prova(5), { score: 1, font: "alumne" }, "araNo"];
  const curts = m.convo.parcial ? [] : [tanda(r.minim ? r.minim - 1 : 0, 0)]; // too few (repas), or none at all
  return [tanda(5, 5), tanda(5, 1), { score: 0.4, font: "alumne" }, "araNo", ...curts];
}

let camins = 0;
const MAX = 60;
function camina(m, pas, vist) {
  assert.ok(pas < MAX, `massa passos: ${vist.join(" → ")}`);
  const it = C.torn(DC, R, m);
  const node = m.convo.node;
  if (node === "complet") assert.ok(T.nivellActual(m, eq) > T.maxim(eq), `«complet» sense dominar-ho tot: ${vist.join(" → ")}`);
  if (it.t === "end") return void camins++;
  const cami = [...vist, node];
  if (it.t === "activity") {
    for (const res of retorns(it, m)) {
      const obert = C.obre(DC, R, m, "ABCD2345");
      const nou = res === "araNo" ? C.rebutja(DC, obert, ctx) : C.retorn(DC, R, obert, res, ctx);
      camina(nou, pas + 1, [...cami, `[${res === "araNo" ? "ara no" : res.answer || (res.font === "alumne" ? "diu" : res.preguntes.length + "p")}]`]);
    }
    return;
  }
  it.options.forEach((o, i) => {
    const nou = C.tria(DC, m, i, ctx);
    const opt = DC.nodes[node].options[i];
    if (opt.to === "@activitat") {
      // the same activity again, not another one chosen afresh (audit B1)
      const abans = C.activitat(DC, { ...m, convo: { ...m.convo, node: m.convo.activitat, pla: m.convo.plaActivitat } });
      const ara = C.activitat(DC, nou);
      if (ara) assert.equal(ara.resource, abans.resource, `«${opt.text}» obre una altra activitat: ${cami.join(" → ")}`);
    }
    camina(nou, pas + 1, [...cami, `(${i})`]);
  });
}

function temporada(inicial, { darrer = false, dominats = 0 } = {}) {
  const m = T.durada(T.fixaInicial(T.comenca(nouModel(), "equacions", "2027-01-11"), inicial, eq, "2027-01-11"), 6);
  if (darrer) m.temporada.fets = Array.from({ length: 5 }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
  for (const l of eq.nivells.filter((l) => l.n >= 1 && l.n <= dominats)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [], errs: {} };
  return m;
}

let casos = 0;
for (const minuts of [15, 30, 45])
  for (const inicial of [0, 1, 2, 3, 4, 5, 6])
    for (const darrer of [false, true]) {
      let m = C.inicia(DC, temporada(inicial, { darrer }), ctx);
      m = C.tria(DC, m, 0, ctx); // «Continuem…»
      m = C.tria(DC, m, [15, 30, 45].indexOf(minuts), ctx); // the minutes
      camina(m, 0, [`${minuts}' nivell ${inicial}${darrer ? " darrer" : ""}`]);
      casos++;
    }

// The bug itself (audit B1): 15 minutes, level 6 (repàs, minim 3): two questions, «Sí, en faig més», two more
{
  let m = C.inicia(DC, temporada(5), ctx);
  m = C.tria(DC, C.tria(DC, m, 0, ctx), 0, ctx);
  assert.equal(C.torn(DC, R, m).resource, "repas.full5.problemes");
  m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), tanda(2, 2), ctx);
  assert.equal(m.convo.node, "pocs");
  m = C.tria(DC, m, 0, ctx);
  assert.deepEqual([m.convo.node, C.torn(DC, R, m).resource], ["practica", "repas.full5.problemes"], "«Sí, en faig més» reobre el full");
  m = C.retorn(DC, R, C.obre(DC, R, m, "EFGH2345"), tanda(2, 2), ctx);
  assert.equal(m.convo.node, "be", "les 2 + 2 preguntes compten juntes");
  casos++;
}
// The last chapter (audit v38 B2): the final test alone (~8 minutes) makes the chapter count, with 15, 30 or 45 minutes
for (const minuts of [15, 30, 45]) {
  let m = C.inicia(DC, temporada(2, { darrer: true }), ctx);
  m = C.tria(DC, C.tria(DC, m, 0, ctx), [15, 30, 45].indexOf(minuts), ctx);
  assert.equal(C.torn(DC, R, m).resource, eq.prova, "el darrer capítol comença per la prova");
  m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), { ...prova(3), durada: 480, visible: 470 }, ctx);
  for (let k = 0; k < 8 && C.torn(DC, R, m).t !== "end"; k++) m = C.tria(DC, m, 0, ctx);
  assert.equal(C.torn(DC, R, m).t, "end");
  const h = m.historial.at(-1);
  assert.deepEqual([m.sessions.at(-1).capitol.estat, h.estat, h.fets, h.capitols], ["nou", "acabada", 6, 6], `${minuts}': la temporada acaba amb 6 de 6`);
  casos++;
}
// The level test (audit v38 B3): one question of a level is not enough to pass it
{
  const p = (b, n) => q(b, n);
  assert.equal(T.nivellDeProva([p(true, 1), p(true, 2), p(true, 3)]), 0, "una pregunta per nivell no aprova cap nivell");
  assert.equal(T.nivellDeProva([p(true, 1), p(true, 1), p(true, 2), p(true, 2), p(true, 3)]), 2, "el nivell 3, amb una sola pregunta, no");
  assert.equal(T.nivellDeProva([p(true, 1), p(true, 1), p(true, 2), p(false, 2)]), 1);
  casos++;
}
// «No ho he pogut veure» (audit v38 B12): not an activity done, and the worked example is offered again
{
  const res2 = eq.nivells.find((l) => l.n === 2).resolucio; // today's level for nivellInicial 1
  const sessio = { day: "2027-02-16", done: [{ resource: res2, answer: "no" }] };
  let m = temporada(1);
  m.temporada.fets = [];
  m = T.registra(m, sessio, 20);
  assert.equal(m.temporada.fets.length, 0, "20 minuts però cap activitat feta: no és capítol");
  m.sessions = [sessio];
  m.avui = { day: DIA, minutes: 30, done: [] };
  assert.equal((T.planifica(m, "resolucio", eq, R) || {}).resource, res2, "«Mira com es resol» no vist: el torna a oferir");
  casos++;
}
// Page version 47 (David, 2026-12-13): the four corrections found by simulating students (PEDAGOGY-TRACK, steps 1 and 3)
const dominat = () => ({ st: "mastered", hyp: null, self: null, ev: [{ day: "2027-01-12", r: "ok" }, { day: "2027-01-13", r: "ok" }], errs: {} });
const fins = (m) => {
  for (let k = 0; k < 12 && C.torn(DC, R, m).t !== "end"; k++) m = C.tria(DC, m, 0, ctx);
  return m;
};
// 1. A student who started at level ≥ 1 goes past the level above the start once it is mastered (nivellActual)
{
  const m = temporada(2);
  assert.equal(T.nivellActual(m, eq), 3, "comença al 2: el nivell del dia és el 3");
  for (const s of eq.nivells.find((l) => l.n === 3).skills) m.skills[s] = dominat();
  assert.equal(T.nivellActual(m, eq), 4, "el 3 dominat: el nivell del dia és el 4 (abans quedava al 3 per sempre)");
  assert.equal(T.nivellConegut(m, eq), 0, "sense desDe, els nivells 1 i 2 (suposats) no compten");
  assert.equal(T.nivellConegut(m, eq, 2), 3);
  casos++;
}
// 2. The final test carries no skills: its score does not wipe the levels mastered by sets, nor the final level
{
  let m = temporada(2, { darrer: true });
  for (const l of eq.nivells.filter((l) => l.n === 3 || l.n === 4)) for (const s of l.skills) m.skills[s] = dominat();
  m = C.inicia(DC, m, ctx);
  m = C.tria(DC, C.tria(DC, m, 0, ctx), 0, ctx);
  const it = C.torn(DC, R, m);
  assert.equal(it.resource, eq.prova);
  assert.deepEqual(m.convo.pla.skills, [], "la prova final no és una tanda dels nivells");
  m = fins(C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), prova(1), ctx));
  const h = m.historial.at(-1);
  assert.equal(h.nivellFinal, 4, "una prova final fluixa (nivell 1) no esborra els nivells 3 i 4 dominats");
  for (const s of eq.nivells.find((l) => l.n === 4).skills) assert.equal(m.skills[s].st, "mastered");
  casos++;
}
// 3. The review worksheet (consolida) below 80 % says "learn": the levels mastered stay mastered
{
  let m = temporada(0);
  for (const l of eq.nivells.filter((l) => l.n >= 1 && l.n <= 4)) for (const s of l.skills) m.skills[s] = dominat();
  m = C.inicia(DC, m, ctx);
  m = C.tria(DC, C.tria(DC, m, 0, ctx), 1, ctx); // 30 minutes
  m.convo.node = "consolida";
  m.convo.pla = T.planifica(m, "consolida", eq, R);
  assert.equal(m.convo.pla.resource, eq.consolida.recurs);
  m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), tanda(5, 3), ctx);
  const sk = R.get(eq.consolida.recurs).skills;
  for (const s of sk) assert.equal(m.skills[s].ev.at(-1).r, "learn", `${s}: «learn», no «gap»`);
  assert.equal(T.nivellActual(m, eq), 5, "un full de repàs de 3/5 no fa baixar el nivell del dia");
  casos++;
}
// 4. A chapter: today's plan done (a set finished, not at random, the plan not left) or 15 active minutes
{
  const seg = (n, bones, segons) => ({ resource: "op.equacions.n2", preguntes: Array.from({ length: n }, (_, i) => ({ ...q(i < bones), segons })), durada: n * segons });
  assert.equal(T.planFet({ done: [seg(5, 4, 40)] }, R), true, "una tanda acabada");
  assert.equal(T.planFet({ done: [seg(5, 4, 40)], plantat: true }, R), false, "el pla deixat per l'alumne");
  assert.equal(T.planFet({ done: [seg(5, 1, 5)] }, R), false, "una tanda a l'atzar (5 s i 1 de 5)");
  assert.equal(T.planFet({ done: [seg(5, 5, 5)] }, R), true, "molt de pressa però bé: compta");
  assert.equal(T.planFet({ done: [{ resource: eq.nivells.find((l) => l.n === 3).resolucio, answer: "fet" }] }, R), false, "«Mira com es resol» sol no és una tanda");
  assert.equal(T.aLAtzar([{ bona: false }, { bona: false }], 0), false, "sense temps, la Maryam no jutja");
  const sessio = (plantat) => {
    let m = C.inicia(DC, temporada(2), ctx);
    m = C.tria(DC, C.tria(DC, m, 0, ctx), 0, ctx); // 15 minutes
    assert.equal(C.torn(DC, R, m).node, "veure");
    m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), { answer: "fet" }, ctx);
    if (plantat) m = C.rebutja(DC, C.obre(DC, R, m, "EFGH2345"), ctx);
    else m = C.retorn(DC, R, C.obre(DC, R, m, "EFGH2345"), { ...tanda(5, 5), preguntes: tanda(5, 5).preguntes.map((x) => ({ ...x, segons: 30 })) }, ctx);
    m = fins(m);
    return m.sessions.at(-1);
  };
  const feta = sessio(false);
  assert.ok(feta.minutsActius < 15, "menys de 15 minuts actius");
  assert.equal(feta.capitol.estat, "nou", "el pla del dia fet: compta com a capítol");
  const deixada = sessio(true);
  assert.equal(deixada.plantat, true);
  assert.equal(deixada.capitol.estat, "no", "«Ara no» a la tanda: només compten els minuts");
  casos++;
}
console.log(`Capítols correctes: ${camins} camins del diàleg dels capítols (${casos} casos: 15/30/45 minuts, cada nivell inicial, capítol normal i darrer, i les quatre correccions de la versió 47), sense bucles; «complet» només amb tot dominat; «@activitat» reobre la mateixa activitat.`);
