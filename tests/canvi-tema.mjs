/**
 * tests/canvi-tema.mjs — page version 64, Percentatges block B (docs/percentatges/GUIA-percentatges-plan.md), and 69
 * (topics as data, David's decision):
 *   · «Quin tema vols millorar?» offers the topics of content/temes.json, each only to its courses (when the course is
 *     known), only once what it requires of another topic is reached (`requereix`), never a topic mastered, and not
 *     the one just left; with one topic left the answer is taken by itself (saltaSiUna);
 *   · each topic's option opens its own level test (the plan step "prova": temes.json `prova`), also when chapter 0 was
 *     left halfway and after «Prefereixo tornar a començar»;
 *   · «Canviar de tema» (the menu, E1): the season closes as it is («canvi-tema») and the topic choice follows at once,
 *     in the session under way or in a new one; altreTema says when the menu offers it;
 *   · B1: the maintenance visits of a finished topic offer the other one first.
 * ÚS: node tests/canvi-tema.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DS = {
  "primer-dia": llegeix("content/dialogs/primer-dia.json"),
  capitol: llegeix("content/dialogs/capitol.json"),
  manteniment: llegeix("content/dialogs/manteniment.json"),
};
const D = DS["primer-dia"];
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const eq = temes.get("equacions");
const pct = temes.get("percentatges");
const sis = temes.get("sistemes");
// most checks are about two topics (page version 64): Equacions and Percentatges only, as then
const dos = new Map([["equacions", eq], ["percentatges", pct]]);
const cx = (day, t = dos) => ({ day, ara: Date.parse(day) + 17 * 3600e3, temes: t, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
const q = (bona, nivell) => ({ encert: bona, intents: 1, ajuda: false, segons: 30, errors: [], codis: [], bona, ...(nivell ? { nivell } : {}) });

let ok = 0;
const errors = [];
const check = (nom, fn) => {
  try {
    fn();
    ok++;
  } catch (e) {
    errors.push(`${nom}: ${e.message}`);
  }
};

/** The first day up to «Quin tema vols millorar?»: inici, un professor (the course is not asked: a
 * course given here is the one an older first day asked, profile.curs). */
function finsAlTema(curs, c = cx("2027-02-15")) {
  const m0 = nouModel();
  if (curs !== undefined) m0.profile.curs = ["3eso", "4eso"][curs];
  let m = C.inicia(D, m0, c);
  for (const i of [0, 0]) m = C.tria(D, m, i, c);
  return m;
}
const opcions = (m, Dg = D, t = dos) => C.torn(Dg, R, m, t).options.map((o) => o.text);
/** The level test on screen: the plan step of primer-dia (pas "prova") and the resource it opens. */
const provaDe = (m, t = dos) => {
  const it = C.torn(D, R, m, t);
  return [it.node, it.resource];
};
/** A season of `tema` under way, its chapter 0 done at `nivell`, `fets` chapters done. */
function temporada(tema, nivell = 2, fets = 1) {
  let m = nouModel();
  m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professora" };
  m = T.durada(T.fixaInicial(T.comenca(m, tema, "2027-01-11"), nivell, temes.get(tema), "2027-01-11"), 6);
  m.temporada.fets = Array.from({ length: fets }, (_, i) => ({ day: `2027-01-1${2 + i}`, minuts: 20, talls: 0 }));
  return m;
}

check("els dos temes a 3r i a 4t; un tema d'un altre curs no s'ofereix, i l'únic que queda es pren sol", () => {
  for (const curs of [0, 1, undefined]) {
    const m = finsAlTema(curs);
    assert.deepEqual([m.convo.node, opcions(m)], ["triaTema", ["Equacions", "Percentatges"]]);
  }
  // Percentatges only for 4t (a made-up course list): at 3r «Equacions» is taken by itself, at 4t both are asked, and
  // with the course unknown (the first day does not ask it) every course is
  const nomes4 = new Map([...dos].map(([k, t]) => [k, k === "percentatges" ? { ...t, cursos: ["4eso"] } : t]));
  const a3 = finsAlTema(0, cx("2027-02-15", nomes4));
  assert.deepEqual([a3.convo.node, a3.temporada && a3.temporada.tema, provaDe(a3, nomes4)[1]], ["provaNivell", "equacions", eq.prova]);
  const a4 = finsAlTema(1, cx("2027-02-15", nomes4));
  assert.deepEqual(opcions(a4, D, nomes4), ["Equacions", "Percentatges"]);
  assert.deepEqual(opcions(finsAlTema(undefined, cx("2027-02-15", nomes4)), D, nomes4), ["Equacions", "Percentatges"]);
});

check("els temes de content/temes.json, en el seu ordre; Sistemes i 2n grau només quan s'arriba al nivell 4 d'Equacions", () => {
  const c = cx("2027-02-15", temes);
  const m = finsAlTema(undefined, c);
  assert.deepEqual(opcions(m, D, temes), ["Equacions", "Percentatges", "Sumar i restar fraccions", "Multiplicar i dividir fraccions", "Potències", "Teorema de Pitàgores", "Nombres enters", "La recta"]);
  assert.deepEqual([temes.get("equacions-2").requereix.tema, temes.get("equacions-2").requereix.nivell], ["equacions", 4]);
  assert.deepEqual([sis.requereix.tema, sis.requereix.nivell], ["equacions", 4]);
  // an Equacions season whose level test placed the student at 4: Sistemes is open (offered after «Canviar de tema»)
  let e4 = temporada("equacions", 4, 1);
  assert.equal(T.nivellAssolit(e4, eq), 4);
  assert.ok(C.temaOfert(e4, "sistemes", temes));
  assert.ok(C.temaOfert(e4, "equacions-2", temes));
  assert.ok(!C.temaOfert(temporada("equacions", 3, 1), "sistemes", temes), "al nivell 3, encara no");
  assert.ok(!C.temaOfert(temporada("equacions", 3, 1), "equacions-2", temes), "al nivell 3, encara no");
  // reached by sets: levels 1–4 mastered from a start at 2
  e4 = temporada("equacions", 2, 3);
  for (const l of eq.nivells.filter((x) => x.n >= 1 && x.n <= 4))
    for (const s of l.skills) e4.skills[s] = { st: "mastered", hyp: null, self: null, ev: [{ day: "2027-01-12", r: "ok" }, { day: "2027-01-13", r: "ok" }], errs: {} };
  assert.equal(T.nivellAssolit(e4, eq), 4);
  // and remembered once that season is closed, whatever way it closed
  const tancada = T.tanca(temporada("equacions", 5, 2), "canvi-tema", "2027-01-20");
  assert.ok(C.temaOfert(tancada, "sistemes", temes));
  const ofertes = C.inicia(D, tancada, c);
  assert.ok(opcions(ofertes, D, temes).includes("Sistemes d'equacions"));
  // its option opens its own level test
  const k = opcions(ofertes, D, temes).indexOf("Sistemes d'equacions");
  const s = C.tria(D, ofertes, k, c);
  assert.deepEqual([s.temporada.tema, ...provaDe(s, temes), C.torn(D, R, s, temes).text], ["sistemes", "provaNivell", sis.prova, sis.paraules.provaIntro]);
});

check("«Percentatges»: la seva prova de nivell, sense «Ara no», amb el text aprovat; després, el capítol 1", () => {
  const c = cx("2027-02-15");
  let m = C.tria(D, finsAlTema(0), 1, c);
  const it = C.torn(D, R, m, dos);
  assert.deepEqual(
    [m.temporada.tema, it.node, it.resource, it.sensAraNo, it.label],
    ["percentatges", "provaNivell", pct.prova, true, null]
  );
  assert.equal(it.text, "Et proposo uns quants problemes de percentatges. Si n'hi ha un que no saps fer, prem «Aquest no el sé». Només vull saber per on començar a ajudar.");
  // steps 1 and 3 (two problems each) and 4 right, 6 wrong: placed at 4 (the 7-step ladder, review «Coherència»)
  const prova = { font: "web", preguntes: [q(true, 1), q(true, 1), q(true, 3), q(true, 3), q(true, 4), q(false, 6)], durada: 300, visible: 290, pauses: [] };
  m = C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), prova, c);
  assert.deepEqual([m.convo.dialog, m.convo.node, m.temporada.nivellInicial, m.temporada.capitols], ["capitol", "temps", 4, 6]);
});

check("la prova de Percentatges deixada a mitges, i «Prefereixo tornar a començar», tornen a la seva prova", () => {
  let m = C.tria(D, finsAlTema(0), 1, cx("2027-02-15"));
  m = { ...m, convo: null, avui: null };
  const n = C.inicia(C.triaDialeg(DS, m, "2027-02-16"), m, cx("2027-02-16"));
  assert.deepEqual([n.convo.dialog, ...provaDe(n)], ["primer-dia", "provaNivell", pct.prova]);
  // the equations' still go to theirs
  const e = C.tria(D, finsAlTema(0), 0, cx("2027-02-15"));
  const ne = C.inicia(D, { ...e, convo: null, avui: null }, cx("2027-02-16"));
  assert.deepEqual(provaDe(ne), ["provaNivell", eq.prova]);
  // a season stopped 14 days: «Prefereixo tornar a començar» → the topic's own test
  let s = temporada("percentatges");
  const dia = cx("2027-03-01");
  s = C.inicia(C.triaDialeg(DS, s, dia.day), s, dia);
  assert.equal(s.convo.node, "aturada");
  s = C.tria(DS.capitol, s, 1, dia); // Prefereixo tornar a començar
  s = C.tria(DS.capitol, s, 0, dia); // Som-hi
  assert.deepEqual([s.convo.dialog, ...provaDe(s), s.temporada.tema, s.temporada.n, s.historial.at(-1).estat], ["primer-dia", "provaNivell", pct.prova, "percentatges", 2, "no-acabada"]);
});

check("«Canviar de tema» enmig d'una sessió: la temporada es tanca tal com està i l'altre tema comença de seguida", () => {
  const dia = cx("2027-01-15");
  let m = temporada("equacions", 2, 2);
  assert.equal(C.altreTema(m, dos), true, "el menú l'ofereix");
  m = C.inicia(C.triaDialeg(DS, m, dia.day), m, dia);
  m.avui.usats = 12;
  m = C.canviaTema(m, dia);
  const h = m.historial.at(-1);
  assert.deepEqual([h.tema, h.estat, h.fets, h.nivellInicial], ["equacions", "canvi-tema", 2, 2]);
  // the topic just left is not offered: the other one is taken by itself, and its level test opens now, the same session
  assert.deepEqual([m.convo.dialog, ...provaDe(m), m.temporada.tema, m.temporada.n, m.avui.day, m.avui.usats], ["primer-dia", "provaNivell", pct.prova, "percentatges", 2, "2027-01-15", 0]);
  assert.ok(m.convo.path.includes("triaTema"));
  // during the new season, the menu offers the first topic again
  assert.equal(C.altreTema(m, dos), true);
  const enrere = C.canviaTema(m, dia);
  assert.deepEqual([enrere.temporada.tema, enrere.historial.at(-1).tema, ...provaDe(enrere)], ["equacions", "percentatges", "provaNivell", eq.prova]);
});

check("«Canviar de tema» amb la sessió acabada: una sessió nova, el mateix dia, a la tria del tema", () => {
  const dia = cx("2027-01-15");
  let m = temporada("percentatges", 3, 1);
  m.avui = { day: "2027-01-15", inici: 1, fi: 2, minutes: 15, done: [], usats: 15, repetides: [] };
  m.convo = { dialog: "capitol", node: "fi", path: ["fi"] };
  m.pending = { token: "X", resource: "op.pct.calcul", node: "practica" };
  m = C.canviaTema(m, dia);
  assert.deepEqual([m.pending, m.avui.fi, m.avui.usats, m.convo.node, m.temporada.tema], [null, undefined, 0, "provaNivell", "equacions"]);
  assert.equal(m.historial.at(-1).estat, "canvi-tema");
});

check("sense tema, o amb un sol tema possible, el menú no ofereix el canvi", () => {
  assert.equal(C.altreTema(nouModel(), dos), false, "el primer dia, abans de triar");
  assert.equal(C.altreTema(finsAlTema(0), dos), false);
  const sol = new Map([["equacions", eq]]);
  assert.equal(C.altreTema(temporada("equacions"), sol), false);
  assert.throws(() => C.canviaTema(nouModel(), cx("2027-01-15")), /cap tema/);
  // the other topic of another course only
  const nomes4 = new Map([...dos].map(([k, t]) => [k, k === "percentatges" ? { ...t, cursos: ["4eso"] } : t]));
  assert.equal(C.altreTema(temporada("equacions"), nomes4), false);
});

check("B1: el manteniment d'un tema acabat ofereix l'altre; «Sí, un tema nou» en comença la prova", () => {
  const m = nouModel();
  m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professora" };
  for (const l of eq.nivells.filter((x) => x.n >= 1))
    for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [{ day: "2027-01-12", r: "ok" }, { day: "2027-01-13", r: "ok" }], errs: {} };
  m.historial = [{ n: 1, tema: "equacions", inici: "2027-01-11", fi: "2027-01-14", estat: "acabada", capitols: 6, fets: 6 }];
  m.acabat = { tema: "equacions", day: "2027-01-14" };
  assert.equal(C.altreTema(m, dos), true);
  const dia = cx("2027-01-15");
  let v = C.inicia(C.triaDialeg(DS, m, dia.day), m, dia);
  const it = C.torn(DS.manteniment, R, v, dos);
  assert.deepEqual([it.node, it.text, it.options.map((o) => o.text)], ["nouTema", "Ja domines tot el que tinc d'equacions. Vols començar un tema nou?", ["Sí, un tema nou", "Avui no: fem un repàs"]]);
  v = C.tria(DS.manteniment, v, 0, dia);
  // equations mastered: not offered again, so Percentatges is taken by itself
  assert.deepEqual([v.convo.dialog, ...provaDe(v), v.temporada.tema, v.acabat], ["primer-dia", "provaNivell", pct.prova, "percentatges", null]);
  // with no second topic, the visit says «Ja domines…» and goes on with the maintenance, as before
  const sol = new Map([["equacions", eq]]);
  const w = C.inicia(C.triaDialeg(DS, m, "2027-01-15"), m, cx("2027-01-15", sol));
  assert.equal(C.torn(DS.manteniment, R, w, sol).node, "hola");
  // «Canviar de tema» from the maintenance: the finished topic's visits stop
  const c = C.canviaTema(C.inicia(DS.manteniment, m, dia), dia);
  assert.deepEqual([c.acabat, c.temporada.tema, ...provaDe(c)], [null, "percentatges", "provaNivell", pct.prova]);
});

check("un tema dominat no s'ofereix; si no en queda cap, es mostren els del curs", () => {
  const m = nouModel();
  m.profile = { curs: "3eso" };
  for (const l of eq.nivells.filter((x) => x.n >= 1)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [], errs: {} };
  assert.equal(C.temaOfert(m, "equacions", dos), false);
  assert.equal(C.temaOfert(m, "percentatges", dos), true);
  assert.equal(C.temaOfert(m, "cap", dos), false);
  const sol = new Map([["equacions", eq]]);
  const mm = { ...m, convo: { dialog: "primer-dia", node: "docent", path: ["docent"] }, avui: { day: "2027-01-15", done: [], usats: 0, repetides: [] } };
  const t = C.tria(D, mm, 0, cx("2027-01-15", sol));
  assert.deepEqual([t.convo.node, t.temporada.tema], ["provaNivell", "equacions"], "l'únic tema, encara que dominat");
});

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`Canvi de tema correcte: ${ok} comprovacions (els temes de temes.json, per cursos i pel que demanen d'un altre tema, la prova de cada tema, «Canviar de tema», l'oferta del manteniment).`);
