/**
 * tests/canvi-tema.mjs — page version 64, Percentatges block B (docs/percentatges/GUIA-percentatges-plan.md):
 *   · «Quin tema vols millorar?» offers each topic only to its courses, never a topic mastered, and not the one just
 *     left; with one topic left the answer is taken by itself (saltaSiUna);
 *   · the Percentatges option opens its own level test (op.pct.prova), also when chapter 0 was left halfway and after
 *     «Prefereixo tornar a començar» (perTema);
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
const cx = (day, t = temes) => ({ day, ara: Date.parse(day) + 17 * 3600e3, temes: t, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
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

/** The first day up to «Quin tema vols millorar?»: inici, the course (0: 3r, 1: 4t), un professor. */
function finsAlTema(curs, c = cx("2027-02-15")) {
  let m = C.inicia(D, nouModel(), c);
  for (const i of [0, curs, 0]) m = C.tria(D, m, i, c);
  return m;
}
const opcions = (m, Dg = D, t = temes) => C.torn(Dg, R, m, t).options.map((o) => o.text);
/** A season of `tema` under way, its chapter 0 done at `nivell`, `fets` chapters done. */
function temporada(tema, nivell = 2, fets = 1) {
  let m = nouModel();
  m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professora" };
  m = T.durada(T.fixaInicial(T.comenca(m, tema, "2027-01-11"), nivell, temes.get(tema), "2027-01-11"), 6);
  m.temporada.fets = Array.from({ length: fets }, (_, i) => ({ day: `2027-01-1${2 + i}`, minuts: 20, talls: 0 }));
  return m;
}

check("els dos temes a 3r i a 4t; un tema d'un altre curs no s'ofereix, i l'únic que queda es pren sol", () => {
  for (const curs of [0, 1]) {
    const m = finsAlTema(curs);
    assert.deepEqual([m.convo.node, opcions(m)], ["triaTema", ["Equacions", "Percentatges"]]);
  }
  // Percentatges only for 4t (a made-up course list): at 3r «Equacions» is taken by itself, at 4t both are asked
  const nomes4 = new Map([...temes].map(([k, t]) => [k, k === "percentatges" ? { ...t, cursos: ["4eso"] } : t]));
  const a3 = finsAlTema(0, cx("2027-02-15", nomes4));
  assert.deepEqual([a3.convo.node, a3.temporada && a3.temporada.tema], ["actZero", "equacions"]);
  const a4 = finsAlTema(1, cx("2027-02-15", nomes4));
  assert.deepEqual(opcions(a4, D, nomes4), ["Equacions", "Percentatges"]);
});

check("«Percentatges»: la seva prova de nivell, sense «Ara no», amb el text aprovat; després, el capítol 1", () => {
  const c = cx("2027-02-15");
  let m = C.tria(D, finsAlTema(0), 1, c);
  const it = C.torn(D, R, m, temes);
  assert.deepEqual(
    [m.temporada.tema, it.node, it.resource, it.sensAraNo, it.label],
    ["percentatges", "actZeroPct", pct.prova, true, undefined]
  );
  assert.equal(it.text, "Et proposo uns quants problemes de percentatges. Si n'hi ha un que no saps fer, prem «Aquest no el sé». Només vull saber per on començar a ajudar.");
  // steps 2, 3 and 5 right, 6 wrong: placed at 5 (4 counts as passed)
  const prova = { font: "web", preguntes: [q(true, 2), q(true, 3), q(true, 5), q(false, 6)], durada: 300, visible: 290, pauses: [] };
  m = C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), prova, c);
  assert.deepEqual([m.convo.dialog, m.convo.node, m.temporada.nivellInicial, m.temporada.capitols], ["capitol", "temps", 5, 6]);
});

check("la prova de Percentatges deixada a mitges, i «Prefereixo tornar a començar», tornen a la seva prova", () => {
  let m = C.tria(D, finsAlTema(0), 1, cx("2027-02-15"));
  m = { ...m, convo: null, avui: null };
  const n = C.inicia(C.triaDialeg(DS, m, "2027-02-16"), m, cx("2027-02-16"));
  assert.deepEqual([n.convo.dialog, n.convo.node], ["primer-dia", "actZeroPct"]);
  // the equations' still go to theirs
  const e = C.tria(D, finsAlTema(0), 0, cx("2027-02-15"));
  const ne = C.inicia(D, { ...e, convo: null, avui: null }, cx("2027-02-16"));
  assert.equal(ne.convo.node, "actZero");
  // a season stopped 14 days: «Prefereixo tornar a començar» → the topic's own test
  let s = temporada("percentatges");
  const dia = cx("2027-03-01");
  s = C.inicia(C.triaDialeg(DS, s, dia.day), s, dia);
  assert.equal(s.convo.node, "aturada");
  s = C.tria(DS.capitol, s, 1, dia); // Prefereixo tornar a començar
  s = C.tria(DS.capitol, s, 0, dia); // Som-hi
  assert.deepEqual([s.convo.dialog, s.convo.node, s.temporada.tema, s.temporada.n, s.historial.at(-1).estat], ["primer-dia", "actZeroPct", "percentatges", 2, "no-acabada"]);
});

check("«Canviar de tema» enmig d'una sessió: la temporada es tanca tal com està i l'altre tema comença de seguida", () => {
  const dia = cx("2027-01-15");
  let m = temporada("equacions", 2, 2);
  assert.equal(C.altreTema(m, temes), true, "el menú l'ofereix");
  m = C.inicia(C.triaDialeg(DS, m, dia.day), m, dia);
  m.avui.usats = 12;
  m = C.canviaTema(m, dia);
  const h = m.historial.at(-1);
  assert.deepEqual([h.tema, h.estat, h.fets, h.nivellInicial], ["equacions", "canvi-tema", 2, 2]);
  // the topic just left is not offered: the other one is taken by itself, and its level test opens now, the same session
  assert.deepEqual([m.convo.dialog, m.convo.node, m.temporada.tema, m.temporada.n, m.avui.day, m.avui.usats], ["primer-dia", "actZeroPct", "percentatges", 2, "2027-01-15", 0]);
  assert.ok(m.convo.path.includes("triaTema"));
  // during the new season, the menu offers the first topic again
  assert.equal(C.altreTema(m, temes), true);
  const enrere = C.canviaTema(m, dia);
  assert.deepEqual([enrere.temporada.tema, enrere.historial.at(-1).tema, enrere.convo.node], ["equacions", "percentatges", "actZero"]);
});

check("«Canviar de tema» amb la sessió acabada: una sessió nova, el mateix dia, a la tria del tema", () => {
  const dia = cx("2027-01-15");
  let m = temporada("percentatges", 3, 1);
  m.avui = { day: "2027-01-15", inici: 1, fi: 2, minutes: 15, done: [], usats: 15, repetides: [] };
  m.convo = { dialog: "capitol", node: "fi", path: ["fi"] };
  m.pending = { token: "X", resource: "op.pct.calcul", node: "practica" };
  m = C.canviaTema(m, dia);
  assert.deepEqual([m.pending, m.avui.fi, m.avui.usats, m.convo.node, m.temporada.tema], [null, undefined, 0, "actZero", "equacions"]);
  assert.equal(m.historial.at(-1).estat, "canvi-tema");
});

check("sense tema, o amb un sol tema possible, el menú no ofereix el canvi", () => {
  assert.equal(C.altreTema(nouModel(), temes), false, "el primer dia, abans de triar");
  assert.equal(C.altreTema(finsAlTema(0), temes), false);
  const sol = new Map([["equacions", eq]]);
  assert.equal(C.altreTema(temporada("equacions"), sol), false);
  assert.throws(() => C.canviaTema(nouModel(), cx("2027-01-15")), /cap tema/);
  // the other topic of another course only
  const nomes4 = new Map([...temes].map(([k, t]) => [k, k === "percentatges" ? { ...t, cursos: ["4eso"] } : t]));
  assert.equal(C.altreTema(temporada("equacions"), nomes4), false);
});

check("B1: el manteniment d'un tema acabat ofereix l'altre; «Sí, un tema nou» en comença la prova", () => {
  const m = nouModel();
  m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professora" };
  for (const l of eq.nivells.filter((x) => x.n >= 1))
    for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [{ day: "2027-01-12", r: "ok" }, { day: "2027-01-13", r: "ok" }], errs: {} };
  m.historial = [{ n: 1, tema: "equacions", inici: "2027-01-11", fi: "2027-01-14", estat: "acabada", capitols: 6, fets: 6 }];
  m.acabat = { tema: "equacions", day: "2027-01-14" };
  assert.equal(C.altreTema(m, temes), true);
  const dia = cx("2027-01-15");
  let v = C.inicia(C.triaDialeg(DS, m, dia.day), m, dia);
  const it = C.torn(DS.manteniment, R, v, temes);
  assert.deepEqual([it.node, it.text, it.options.map((o) => o.text)], ["nouTema", "Ja domines tot el que tinc d'equacions. Vols començar un tema nou?", ["Sí, un tema nou", "Avui no: fem un repàs"]]);
  v = C.tria(DS.manteniment, v, 0, dia);
  // equations mastered: not offered again, so Percentatges is taken by itself
  assert.deepEqual([v.convo.dialog, v.convo.node, v.temporada.tema, v.acabat], ["primer-dia", "actZeroPct", "percentatges", null]);
  // with no second topic, the visit says «Ja domines…» and goes on with the maintenance, as before
  const sol = new Map([["equacions", eq]]);
  const w = C.inicia(C.triaDialeg(DS, m, "2027-01-15"), m, cx("2027-01-15", sol));
  assert.equal(C.torn(DS.manteniment, R, w, sol).node, "hola");
  // «Canviar de tema» from the maintenance: the finished topic's visits stop
  const c = C.canviaTema(C.inicia(DS.manteniment, m, dia), dia);
  assert.deepEqual([c.acabat, c.temporada.tema, c.convo.node], [null, "percentatges", "actZeroPct"]);
});

check("un tema dominat no s'ofereix; si no en queda cap, es mostren els del curs", () => {
  const m = nouModel();
  m.profile = { curs: "3eso" };
  for (const l of eq.nivells.filter((x) => x.n >= 1)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [], errs: {} };
  assert.equal(C.temaOfert(m, "equacions", temes), false);
  assert.equal(C.temaOfert(m, "percentatges", temes), true);
  assert.equal(C.temaOfert(m, "cap", temes), false);
  const sol = new Map([["equacions", eq]]);
  const mm = { ...m, convo: { dialog: "primer-dia", node: "docent", path: ["docent"] }, avui: { day: "2027-01-15", done: [], usats: 0, repetides: [] } };
  const t = C.tria(D, mm, 0, cx("2027-01-15", sol));
  assert.deepEqual([t.convo.node, t.temporada.tema], ["actZero", "equacions"], "l'únic tema, encara que dominat");
});

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`Canvi de tema correcte: ${ok} comprovacions (la tria del tema per cursos, la prova de Percentatges, «Canviar de tema», l'oferta del manteniment).`);
