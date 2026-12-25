/**
 * tests/acabat.mjs — page version 62 (audit «Maryam i els cinc Aran», David 2026-12-14):
 *   B1 «tema acabat»: every level mastered → no new season by itself; maintenance visits (content/dialogs/manteniment.json)
 *   E2 the level test: 3 a level; not taken again when the sets have shown the levels; an assumed level is checked;
 *      «Això ja ho saps fer: …» only for levels shown by sets
 *   E4 the code's reminders (7, then 5, then every 3 days) and a student stuck
 * ÚS: node tests/acabat.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";
import * as V from "../js/vistes.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DS = { "primer-dia": llegeix("content/dialogs/primer-dia.json"), capitol: llegeix("content/dialogs/capitol.json"), manteniment: llegeix("content/dialogs/manteniment.json") };
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
// these walks start with the level test, as every topic without `primera` does; the flexible first activity: tests/primera.mjs
delete temes.get("equacions").primera;
const eq = temes.get("equacions");
const cx = (day) => ({ day, ara: Date.parse(day) + 17 * 3600e3, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
const q = (bona, nivell) => ({ encert: bona, intents: 1, ajuda: false, segons: 30, errors: [], codis: [], bona, ...(nivell ? { nivell } : {}) });
const tanda = (n, k) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < k)), durada: 300, visible: 290, pauses: [] });
const prova = (k) => ({ font: "web", preguntes: Array.from({ length: 3 * Math.min(k + 1, 5) }, (_, i) => q(i < 3 * k, Math.floor(i / 3) + 1)), durada: 400, visible: 390, pauses: [] });
let grups = 0;
const check = (nom, f) => {
  try {
    f();
    grups++;
  } catch (e) {
    e.message = `${nom}: ${e.message}`;
    throw e;
  }
};

/** One visit: start as js/app.js does, then answer `tria` (node → option) or the first option, and `respon` activities. */
function visita(m, day, respon, tria = {}, vist = []) {
  m = C.inicia(C.triaDialeg(DS, m, day), m, cx(day));
  for (let k = 0; k < 40; k++) {
    const D = DS[m.convo.dialog];
    const it = C.torn(D, R, m, temes);
    vist.push(it);
    if (it.t === "end") return m;
    if (it.t === "activity") m = C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), respon(it), cx(day));
    else m = C.tria(D, m, tria[it.node] ?? 0, cx(day));
  }
  throw new Error("la visita no s'acaba");
}
const ok2 = (dies) => dies.map((day) => ({ day, r: "ok" }));
/** Every level mastered by sets long ago, and the problems too. */
function totSabut() {
  const m = nouModel();
  m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professora" };
  for (const l of eq.nivells.filter((x) => x.n >= 1)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: ok2(["2027-01-12", "2027-01-13"]), errs: {} };
  return m;
}

/** «Tema acabat» with every level reviewed recently and the problems done the day before. */
function totSabutAcabat() {
  const m = totSabut();
  m.acabat = { tema: "equacions", day: "2027-01-13" };
  m.sessions = [{ day: "2027-01-13", done: [{ resource: "repas.full5.problemes.equacions", ...tanda(5, 5) }] }];
  return m;
}

check("E2: la prova, 3 equacions per pas", () => {
  assert.equal(T.PER_NIVELL_PROVA, 3);
  assert.match(R.get(eq.prova).url, /totaloperations=16/); // 15 and the spare (version 101)
  assert.equal(T.nivellDeProva(prova(4).preguntes), 4);
});

check("E2: una temporada nova no torna a fer la prova si les tandes ja han mostrat els passos", () => {
  let m = nouModel();
  m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professor" };
  for (const l of eq.nivells.filter((x) => x.n >= 1 && x.n <= 3)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: ok2(["2027-01-12", "2027-01-13"]), errs: {} };
  m.historial = [{ n: 1, tema: "equacions", inici: "2027-01-11", fi: "2027-01-20", estat: "no-acabada" }];
  m.nSessions = 3;
  const vist = [];
  m = C.inicia(C.triaDialeg(DS, m, "2027-02-01"), m, cx("2027-02-01"));
  for (let k = 0; k < 6 && C.torn(DS[m.convo.dialog], R, m, temes).t !== "activity" && m.convo.node !== "temps"; k++) {
    vist.push(m.convo.node);
    m = C.tria(DS[m.convo.dialog], m, 0, cx("2027-02-01"));
  }
  assert.equal(m.convo.node, "temps", `sense prova: ${vist.join(" → ")} → ${m.convo.node}`);
  assert.deepEqual([m.temporada.n, m.temporada.nivellInicial, T.nivellActual(m, eq)], [2, 3, 4]);
  // a new student still takes it
  let n = C.inicia(DS["primer-dia"], nouModel(), cx("2027-02-01"));
  for (const i of [0, 0, 0]) n = C.tria(DS["primer-dia"], n, i, cx("2027-02-01")); // inici, the teacher, «Equacions»
  assert.equal(C.torn(DS["primer-dia"], R, n, temes).resource, eq.prova);
});

check("E2: un pas que la prova només suposa es comprova amb un repàs; si va malament, es torna a treballar ell sol, i després es continua on era", () => {
  let m = T.durada(T.fixaInicial(T.comenca(nouModel(), "equacions", "2027-01-11"), 3, eq, "2027-01-11"), 6);
  m.profile.docent = "professora";
  const r = T.repasPendent(m, eq, "2027-01-12");
  assert.deepEqual([r.nivell, r.suposat], [1, true], "el pas 1, el més baix dels suposats");
  const vist = [];
  m = visita(m, "2027-01-12", (it) => (R.get(it.resource).repas ? tanda(3, 0) : it.returns ? tanda(5, 5) : { answer: "fet" }), {}, vist);
  assert.ok(vist.some((it) => it.node === "repas" && it.resource === eq.nivells[1].repas), "el repàs del pas 1 al final");
  assert.deepEqual([m.temporada.nivellInicial, m.temporada.corregit, T.nivellActual(m, eq)], [3, undefined, 1], "avui el pas 1; l'inici es queda");
  m = visita(m, "2027-01-14", (it) => (it.returns ? tanda(R.get(it.resource).repas ? 3 : 5, R.get(it.resource).repas ? 3 : 5) : { answer: "fet" }), {}, []);
  assert.equal(T.nivellActual(m, eq), 4, "una tanda bona del pas 1: torna al 4, sense refer el 2 ni el 3");
});

check("E2: «Això ja ho saps fer: …» només els passos demostrats amb tandes", () => {
  const t = { nivellInicial: 1, nivellFinal: 4 };
  const m = { skills: { "alg.eq1.dos-passos": { st: "mastered", ev: [] }, "alg.eq1.dos-membres": { st: "learning", ev: [] } } };
  assert.deepEqual(T.novetats(t, eq, m), [eq.nivells[2].nom], "el 2 sí (dominat); el 3 i el 4, que només diu la prova final, no");
});

check("B1: tot dominat → «tema acabat», i cap temporada nova pel seu compte", () => {
  let m = T.durada(T.fixaInicial(T.comenca(totSabut(), "equacions", "2027-01-11"), 5, eq, "2027-01-11"), 6);
  m.temporada.fets = [{ day: "2027-01-12", minuts: 20, talls: 0 }];
  const vist = [];
  m = visita(m, "2027-01-14", (it) => (it.resource === eq.prova ? prova(5) : tanda(5, 5)), {}, vist);
  const final = vist.find((it) => it.node === "final");
  assert.ok(final && /Ja domines tots els passos/.test(final.text), final && final.text);
  assert.ok(/Ja domines tot el que tinc d'equacions/.test(vist.find((it) => it.node === "acabada").text));
  assert.deepEqual([m.temporada, m.acabat, m.historial.at(-1).estat], [null, { tema: "equacions", day: "2027-01-14" }, "acabada"]);
  // the next visit: maintenance, no course, no test
  assert.equal(C.triaDialeg(DS, m, "2027-01-15"), DS.manteniment);
  const v2 = [];
  // a second topic exists (version 64): Maryam offers it first; «Avui no: fem un repàs» goes on with the maintenance
  // (nothing due: «Avui no», version 99: «fem un repàs» promised a review that did not come; tests/promeses.mjs)
  const nouTema = { nouTema: 1, nouTemaRes: 1 };
  m = visita(m, "2027-01-15", (it) => (R.get(it.resource).repas ? tanda(3, 3) : tanda(5, 5)), nouTema, v2);
  assert.equal(v2[0].node, "nouTema");
  const nodes = v2.map((it) => it.node);
  assert.ok(!nodes.includes("curs") && !v2.some((it) => it.resource === eq.prova), nodes.join(" → "));
  assert.ok(v2.some((it) => it.resource === "repas.full5.problemes.equacions"), "un full de problemes");
  assert.equal(m.acabat.tema, "equacions");
  // the day after: no problems again within 7 days, and the visit ends after the review, if any
  const v3 = [];
  m = visita(m, "2027-01-16", () => tanda(3, 3), nouTema, v3);
  assert.ok(!v3.some((it) => it.resource === "repas.full5.problemes.equacions") && v3.at(-2).node === "res", v3.map((it) => it.node).join(" → "));
  // nothing due at all: no «fem un repàs» on offer, and «Per avui ja està» at once
  const v0 = [];
  visita(totSabutAcabat(), "2027-01-14", () => tanda(3, 3), nouTema, v0);
  assert.deepEqual(v0.map((it) => it.node), ["nouTemaRes", "res", "fi"]);
  assert.deepEqual(v0[0].options.map((o) => o.text), ["Sí, un tema nou", "Avui no"]);
  // the review due after the interval, done badly: «tema acabat» is over, the next session is a season again
  const v4 = [];
  m = visita(m, "2027-01-25", (it) => (R.get(it.resource).repas ? tanda(3, 0) : tanda(5, 5)), nouTema, v4);
  assert.ok(v4.some((it) => it.node === "mMal"), v4.map((it) => it.node).join(" → "));
  assert.equal(m.acabat, null);
  assert.notEqual(C.triaDialeg(DS, m, "2027-01-26"), DS.manteniment);
});

check("E4: el recordatori del codi, als 7 dies, després 5, després cada 3", () => {
  const D = 864e5;
  const t0 = Date.parse("2027-01-11");
  assert.equal(V.recordaCodi(t0 + 6 * D, null, t0, null), false);
  assert.equal(V.recordaCodi(t0 + 7 * D, null, t0, null), true, "7 dies sense copiar-lo (des de la primera sessió)");
  const r1 = { des: t0, darrer: t0 + 7 * D, k: 1 };
  assert.equal(V.recordaCodi(t0 + 11 * D, null, t0, r1), false);
  assert.equal(V.recordaCodi(t0 + 12 * D, null, t0, r1), true, "5 dies després del primer");
  const r2 = { des: t0, darrer: t0 + 12 * D, k: 2 };
  assert.equal(V.recordaCodi(t0 + 14 * D, null, t0, r2), false);
  assert.equal(V.recordaCodi(t0 + 15 * D, null, t0, r2), true, "després, cada 3 dies");
  const copiat = t0 + 15 * D;
  assert.equal(V.recordaCodi(t0 + 16 * D, copiat, t0, r2), false, "copiat: torna a comptar 7 dies");
  assert.equal(V.recordaCodi(copiat + 7 * D, copiat, t0, r2), true);
});

check("E4: encallat, 4 sessions amb tandes i cap ≥ 80 %", () => {
  const s = (day, k) => ({ day, done: [{ resource: "op.equacions.un-pas", ...tanda(5, k) }] });
  const fluixes = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14"].map((d) => s(d, 2));
  assert.equal(T.encallat(fluixes, R, eq.prova), true);
  assert.equal(T.encallat(fluixes.slice(1), R, eq.prova), false, "tres no n'hi ha prou");
  assert.equal(T.encallat([...fluixes, s("2027-01-15", 4)], R, eq.prova), false, "una tanda bona ho desfà");
});

console.log(`Tema acabat, prova i docent correctes: ${grups} grups (B1 «tema acabat» i manteniment, E2 la prova de 15 i les tandes que compten, E4 el codi i encallat).`);
