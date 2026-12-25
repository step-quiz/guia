/**
 * tests/temes-temporada.mjs — every topic of content/temes.json, a whole season, only from its data (page version 69,
 * David's V2: «a new topic is only data», 15–20 to come). For each topic, with the real dialogs and resources:
 *   · a student who gets everything right after a level test that went badly: the first day (who teaches them, the
 *     topic, its own level test), then visits day after day until the topic is finished («tema acabat»), every level
 *     practised on the way, and the end of the season says what the student can do now;
 *   · a student who gets nothing right: 30 visits without an error, and a level with a prerequisite goes there.
 * A topic that cannot be lived to its end, or that breaks the engine, fails here before it reaches a student.
 * ÚS: node tests/temes-temporada.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";
import { entre } from "../js/engine/dies.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DS = {
  "primer-dia": llegeix("content/dialogs/primer-dia.json"),
  capitol: llegeix("content/dialogs/capitol.json"),
  manteniment: llegeix("content/dialogs/manteniment.json"),
};
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const cx = (day) => ({ day, ara: Date.parse(day) + 17 * 3600e3, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
const q = (bona, nivell) => ({ encert: bona, intents: bona ? 1 : 2, ajuda: false, segons: 40, errors: [], codis: [], bona, ...(nivell ? { nivell } : {}) });
const torna = (preguntes) => ({ font: "web", preguntes, durada: 420, visible: 400, pauses: [] });
/** The day k after the first (one visit a day). */
const dia = (k) => new Date(Date.UTC(2027, 0, 11 + k)).toISOString().slice(0, 10);

/** What a student answers: `be` gets every question right, else none; a level test to its top, or not past level 0. */
function respon(t, be) {
  return (it) => {
    const r = R.get(it.resource);
    if (!r.returns) return { answer: "fet" }; // «Mira com es resol»: seen
    if (t.primera && it.resource === t.primera.recurs) {
      // the flexible first activity, as badly as a level test: the first step, after its worked example
      const passos = r.skills.map((_, i) => (i ? "nose" : "treball"));
      return { ...torna([q(false, 1)]), primera: { lloc: 1, passos, mirats: [1], explicacions: [], paraula: { a: 2, b: 1, dites: 0, certes: 0, mitges: 0 } } };
    }
    if (it.resource === t.prova) {
      const { passos, perPas } = t.provaEscala;
      // chapter 0 always badly (the whole ladder is walked); the final test as the student is
      const fins = be && it.node !== "provaNivell" ? passos : [];
      return torna([...fins.flatMap((n) => Array.from({ length: Array.isArray(perPas) ? perPas[passos.indexOf(n)] : perPas }, () => q(true, n))), ...(fins.length < passos.length ? [q(false, passos[fins.length])] : [])]);
    }
    return torna(Array.from({ length: r.repas ? 3 : 5 }, () => q(be)));
  };
}

/** One visit as js/app.js runs it: the first answer of every turn, the topic's own at «Quin tema vols millorar?». */
function visita(m, day, t, be, vist) {
  m = C.inicia(C.triaDialeg(DS, m, day), m, cx(day));
  for (let k = 0; k < 60; k++) {
    const D = DS[m.convo.dialog];
    const it = C.torn(D, R, m, temes);
    vist.push({ day, it });
    if (it.t === "end") return m;
    if (it.t === "activity") m = C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), respon(t, be)(it), cx(day));
    else {
      const i = it.node === "triaTema" ? it.options.findIndex((o) => o.text === t.titol) : 0;
      assert.ok(i >= 0, `${t.id}: «${t.titol}» no s'ofereix (${it.options.map((o) => o.text).join(", ")})`);
      m = C.tria(D, m, i, cx(day));
    }
  }
  throw new Error(`${t.id}: la visita del ${day} no s'acaba`);
}

/** A new student, ready for the topic: what it requires of another one, already reached (a closed season of it). */
function alumne(t) {
  const m = nouModel();
  const r = t.requereix;
  if (r) m.historial = [{ n: 1, tema: r.tema, inici: "2027-01-01", fi: "2027-01-08", estat: "acabada", capitols: 6, fets: 6, nivellInicial: r.nivell, nivellFinal: r.nivell, maxim: T.maxim(temes.get(r.tema)) }];
  return m;
}

let temporades = 0;
for (const t of temes.values()) {
  // 1. Everything right: the whole topic, day after day, to «tema acabat»
  {
    let m = alumne(t);
    const vist = [];
    let k = 0;
    for (; k < 80 && !(m.acabat && m.acabat.tema === t.id); k++) m = visita(m, dia(k), t, true, vist);
    const fets = vist.filter((v) => v.it.t === "activity").map((v) => v.it.resource);
    assert.ok(m.acabat && m.acabat.tema === t.id, `${t.id}: el tema no s'acaba en ${k} visites (${fets.slice(-6).join(" → ")})`);
    assert.ok(T.totDominat(m, t), `${t.id}: «tema acabat» amb tots els nivells dominats`);
    assert.equal(fets[0], t.primera ? t.primera.recurs : t.prova, `${t.id}: el primer dia, la seva primera activitat o prova de nivell`);
    for (const l of t.nivells.filter((x) => x.n >= 1)) assert.ok(fets.includes(l.practica), `${t.id}: el nivell ${l.n} es practica (${l.practica})`);
    // seasons of 6 chapters (S1) until the topic is done: the first from the level test's 0, the last finished at the
    // top of the ladder; each end said what the student can do now
    const hs = m.historial.filter((x) => x.tema === t.id);
    assert.deepEqual([hs[0].nivellInicial, hs.at(-1).estat, hs.at(-1).nivellFinal], [0, "acabada", T.maxim(t)], t.id);
    // the season's end in the topic's words: «Això ja ho saps fer: …» (its levels' names) or, with every level mastered,
    // «Ja domines tot el que tinc {deTema}!»
    const finals = vist.filter((v) => v.it.node === "acabada").map((v) => v.it.text);
    assert.ok(finals.length >= hs.length, `${t.id}: cada temporada acaba amb «acabada»`);
    assert.ok(finals.at(-1).includes(t.paraules.deTema), `${t.id}: «${finals.at(-1)}»`);
    for (const x of finals.slice(0, -1)) assert.ok(t.nivells.some((l) => l.nom && x.includes(l.nom)), `${t.id}: «${x}»`);
    // the words of the topic in every text the student saw, never a placeholder left
    for (const v of vist) {
      const textos = [v.it.text, ...(v.it.options || []).map((o) => o.text)];
      for (const x of textos) assert.ok(!/\{\w+\}/.test(x), `${t.id} ${v.it.node}: «${x}»`);
    }
    assert.ok(entre(dia(0), dia(k)) <= 79);
    temporades++;
  }
  // 2. Nothing right: the engine never stops, and a stalled level with a prerequisite goes there
  {
    let m = alumne(t);
    const vist = [];
    for (let k = 0; k < 30; k++) m = visita(m, dia(k), t, false, vist);
    // seasons of 6 chapters, one after another, all of the topic (the student takes it again), none gained
    const hs = m.historial.filter((h) => !t.requereix || h.tema !== t.requereix.tema);
    assert.ok(hs.length >= 2 && hs.every((h) => h.tema === t.id && h.nivellFinal === 0), t.id);
    const l1 = t.nivells.find((l) => l.n === 1);
    if (l1.prerequisit) assert.ok(vist.some((v) => v.it.resource === l1.prerequisit), `${t.id}: el prerequisit del nivell 1 (${l1.prerequisit})`);
    temporades++;
  }
}
console.log(`Temporades de cada tema correctes: ${temes.size} temes, ${temporades} temporades senceres només amb les dades (tot bé fins a «tema acabat»; tot malament, 30 visites).`);
