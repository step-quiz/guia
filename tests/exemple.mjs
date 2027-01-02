/**
 * tests/exemple.mjs — the example of a slip that comes twice, by Maryam herself (js/engine/exemple.js), and the slips that
 * only the value written tells (js/engine/equacio.js, against operacions' own engine). Node, no dependencies.
 *   node tests/exemple.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import { DIES_EXEMPLE, exempleQueToca, llegit } from "../js/engine/exemple.js";
import { equacioDe, esResta, passaX } from "../js/engine/equacio.js";
import { MAX_INDICACIONS, pendent, rep } from "../js/engine/indicacio.js";
import { nouModel } from "../js/engine/model.js";
import { refes, textDe } from "../js/analisi/equacions.js";
import { codificaRic, descodificaRic } from "../js/io/codiric.js";
import { escriu, index, llegeix, tradueix } from "../js/io/retorn.js";
import { creaAran, diesDelCurs } from "../js/simulacio/aran.js";
import { MathEngine } from "../vendor/operacions/js/equacions/math-engine.js";

const json = (f) => JSON.parse(fs.readFileSync(new URL(`../content/${f}`, import.meta.url), "utf8"));
const RJ = json("resources.json");
const DS = Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`dialogs/${d}.json`)]));
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(json("temes.json").temes.map((t) => [t.id, t]));
const eq = temes.get("equacions");
const K = { DS, R, temes, idx: index(json("errors.json").errors), pausaConversa: RJ.pausaConversa };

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

await grup("les dues errades que només diu el que s'ha escrit, com el motor d'operacions", () => {
  const de = (s, q) => q.rightD - q.leftB - (q.leftA - q.rightC);
  const vist = { resta: 0, x: 0 };
  for (const l of eq.nivells.filter((x) => x.practica))
    for (let k = 0; k < 40; k++)
      for (const q of refes((k * 7919 + 1234567).toString(36).toUpperCase().padStart(8, "A"), R.get(l.practica).url) || []) {
        const text = textDe(q);
        const e = equacioDe(text);
        if (!e) continue;
        for (const s of MathEngine.determineSteps(q)) {
          const ultim = s.type === "solve";
          const escrit = de(s, e);
          const mostra = { eq: text, etiqueta: ultim ? "PAS_AILLAR" : "AILLAR_SIGNE", escrit, bo: s.answer };
          if (ultim) {
            const [b, a] = [s.dispRightBefore, s.dispLeftBefore].map((ts) => ts.reduce((t, y) => t + (y.v ?? y.c), 0));
            assert.equal(esResta(mostra), escrit === b - a, text);
            vist.resta++;
          } else if (["group_x", "group_n", "transpose"].includes(s.type) || /AILLAR/.test(JSON.stringify(s.errors))) {
            assert.equal(passaX(mostra), MathEngine.determineSteps(e).some((y) => y.type === "group_x" && y.answer === s.answer), text);
            vist.x++;
          }
        }
      }
  assert.ok(vist.resta > 300 && vist.x > 100, JSON.stringify(vist));
  for (const mal of ["", "x", "5x = ", "<b> = 3", "x² = 4", "5x = 20 = 3"]) assert.equal(equacioDe(mal), null, mal);
});

// ------------------------------------------------------------------------------------------------- when it comes
const DOS = "op.equacions.dos-passos";
const BE = { encert: true, intents: 1, bona: true, errors: [], codis: [] };
const mal = (...errors) => ({ encert: false, intents: 2, bona: false, errors, codis: [] });
/** A set: its wrong questions; the others, right. */
const tanda = (ps = [], extra = {}) => ({ resource: DOS, preguntes: [...ps, BE, BE, BE].slice(0, 5), ...extra });
const DIA = "2027-02-03";
const memoria = (avui, abans = [], indicacions) => ({
  temporada: { tema: "equacions" },
  sessions: abans.map((done, k) => ({ day: `2027-02-0${k + 1}`, done: [done].flat() })),
  avui: { day: DIA, done: [avui].flat() },
  ...(indicacions ? { indicacions } : {}),
});
const S = mal("PAS_TRANSPOSAR", "AILLAR_SIGNE");
await grup("quan surt: la segona vegada, en acabar la tanda", () => {
  const toca = (...a) => exempleQueToca(memoria(...a), eq);
  for (const [que, surt, ...a] of [
    ["dues vegades a la mateixa tanda", "AILLAR_SIGNE", tanda([S, S])],
    ["un cop avui i un cop l'altre dia", "AILLAR_SIGNE", tanda([S]), [tanda([S])]],
    ["un cop sol", null, tanda([S])],
    ["dos cops, però avui ja no", null, tanda(), [tanda([S, S])]],
    ["fa tres tandes", "AILLAR_SIGNE", tanda([S]), [[tanda([S]), tanda()]]],
    ["fa quatre tandes", null, tanda([S]), [[tanda([S]), tanda(), tanda()]]],
    ["a l'atzar", null, tanda([S, S], { atzar: true })],
    ["a mitges", null, tanda([S, S], { parcial: true })],
    ["una tanda a l'atzar no compta", null, tanda([S]), [tanda([S, S], { atzar: true })]],
    ["la prova de nivell no és una tanda", null, tanda([S, S], { resource: eq.prova })],
    ["el repàs d'un pas, sí", "AILLAR_SIGNE", tanda([S], { resource: DOS + ".repas" }), [tanda([S])]],
    ["una tanda d'un altre tema, no", null, tanda([S, S], { resource: "op.llenguatge-algebraic" })],
    ["una errada sense nom", null, tanda([mal("PAS_TRANSPOSAR"), mal("PAS_TRANSPOSAR")])],
    ["res fet avui", null, []],
  ])
    assert.equal(toca(...a), surt, que);
  // two slips at once: the more basic one (David's decision), in the order of the topic's file
  const D = mal("PAS_DENOMINADOR", "DEN_SUMA");
  assert.equal(toca(tanda([D, D, D, S, S])), "AILLAR_SIGNE");
  assert.equal(toca(tanda([D, D, S])), "DEN_SUMA");
  const claus = Object.keys(eq.exemples).filter((k) => !k.includes(":"));
  const passos = json("errors.json").passos.pagines.equacions.map((p) => Object.keys(p.errades)).reverse();
  assert.deepEqual(claus.map((k) => passos.findIndex((p) => p.includes(k))), claus.map((k) => passos.findIndex((p) => p.includes(k))).sort((a, b) => a - b));
  // the two that come in the samples: «5x = 20 → 15», and the term with x
  const mostra = (m, ...errors) => ({ ...mal(...errors), mostres: [m] });
  const resta = mostra({ eq: "5x = 20", etiqueta: "PAS_AILLAR", escrit: 15, bo: 4 }, "PAS_AILLAR");
  assert.equal(toca(tanda([resta, resta])), "DIVIDIR_RESTA");
  const x = mostra({ eq: "6x + 4 = 2x + 28", etiqueta: "AILLAR_SIGNE", escrit: 8, bo: 4 }, "PAS_TRANSPOSAR", "AILLAR_SIGNE");
  const nombre = mostra({ eq: "4x + 7 = 31", etiqueta: "AILLAR_SIGNE", escrit: 38, bo: 24 }, "PAS_TRANSPOSAR", "AILLAR_SIGNE");
  assert.deepEqual([toca(tanda([nombre, x])), toca(tanda([x, nombre]))], ["AILLAR_SIGNE:x", "AILLAR_SIGNE"]);
  // a topic with no examples, or no season
  assert.equal(exempleQueToca(memoria(tanda([S, S])), temes.get("percentatges")), null);
  assert.equal(exempleQueToca(memoria(tanda([S, S])), undefined), null);
});
await grup("un per dia, i no el mateix fins al cap de sis setmanes", () => {
  const fa = (dies) => new Date(Date.parse(DIA) - dies * 864e5).toISOString().slice(0, 10);
  const D = mal("PAS_DENOMINADOR", "DEN_SUMA");
  const toca = (ps, ...xs) => exempleQueToca(memoria(tanda(ps), [], xs.map(([que, dies, mes]) => ({ id: "a", que, dia: fa(dies), feta: fa(dies), ...mes }))), eq);
  assert.equal(toca([S, S], ["exemple:AILLAR_SIGNE", DIES_EXEMPLE - 1]), null);
  assert.equal(toca([S, S], ["exemple:AILLAR_SIGNE:x", 10]), null, "el de les x és de la mateixa errada");
  assert.equal(toca([S, S], ["exemple:AILLAR_SIGNE", DIES_EXEMPLE]), "AILLAR_SIGNE");
  assert.equal(toca([S, S], ["exemple:AILLAR_SIGNE", 3, { feta: undefined }]), "AILLAR_SIGNE", "pendent: encara no l'ha llegit");
  assert.equal(toca([S, S, D, D], ["exemple:AILLAR_SIGNE", 3]), "DEN_SUMA", "la segona errada");
  assert.equal(toca([S, S], ["exemple:DEN_SUMA", 0]), null, "avui ja n'ha llegit un");
  assert.equal(toca([S, S], ["base:op.enters.n1", 0], ["parla", 0]), "AILLAR_SIGNE");
});

// ------------------------------------------------------------------------------------------------- the conversation
const D = DS.capitol;
const diu = (m) => C.torn(D, R, m, temes);
/** A student in the middle of a season of equations, at the turn of today's set. */
function aLaTanda(cx) {
  for (let k = 11; k < 90; k++) {
    const c = creaAran("Aran-3", "equacions", k, K);
    for (const d of diesDelCurs(json("calendari.json")).slice(0, 5)) for (const _ of c.acabat ? [] : c.dia(d)) void _;
    if (c.acabat || !c.m.temporada || !c.m.temporada.capitols || (c.m.indicacions || []).length) continue;
    let m = C.inicia(D, c.m, cx);
    for (let j = 0; j < 8 && !["practica", "fi"].includes(m.convo.node); j++)
      m = diu(m).t === "activity" ? C.retorn(D, R, C.obre(D, R, m, "ZZZZ2345"), { font: "alumne", answer: "fet" }, cx) : C.tria(D, m, +(m.convo.node === "temps"), cx); // (30 minutes)
    if (m.convo.node === "practica" && /equacions/.test(diu(m).resource)) return m;
  }
  throw new Error("cap alumne simulat no arriba a la tanda del dia");
}
/** The set comes back with the slip in `malament` of its five equations. */
function torna(m, malament, cx, errors = ["PAS_TRANSPOSAR", "AILLAR_SIGNE"]) {
  const ps = Array.from({ length: 5 }, (_, k) => ({ encert: k >= malament, intents: k < malament ? 2 : 1, ajuda: false, segons: 40, errors: k < malament ? errors : [] }));
  const ret = llegeix(escriu("operacions", { tk: "ABCD2345", act: "equacions", durada: 300, visible: 280, pauses: [], preguntes: ps }));
  return C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), tradueix(ret, K.idx), cx);
}
await grup("la conversa: l'exemple, i endavant cap on anava", async () => {
  const day = diesDelCurs(json("calendari.json"))[9];
  const cx = { day, ara: Date.parse(day + "T17:30:00Z"), R, temes, pausaConversa: RJ.pausaConversa };
  const m = aLaTanda(cx);
  // a set that did not go well: the example instead of the board, and the set again
  const ex = torna(m, 2, cx);
  assert.equal(ex.convo.node, "exempleErrada");
  const text = diu(ex).text;
  assert.match(text, /Hi ha una errada que has fet més d'un cop\. Llegeix aquest exemple amb calma\.\n/);
  assert.ok(text.replace(/\\m/g, "").includes(eq.exemples.AILLAR_SIGNE[0]) && !/\{/.test(text), text);
  assert.deepEqual(diu(ex).options.map((o) => o.text), ["Ja l'he llegit"]);
  const un = C.tria(D, ex, 0, cx);
  assert.deepEqual([un.convo.node, un.convo.exemple, un.convo.segueix], ["repeteix", undefined, undefined]);
  assert.deepEqual(un.indicacions, [{ id: "sola", que: "exemple:AILLAR_SIGNE", dia: day, feta: day, sola: true }]);
  // the same day, no other: the second set ends as always
  assert.equal(torna(un, 2, cx).convo.node, "deixem");
  assert.equal(torna(un, 0, cx).convo.node, "be");
  // it comes twice only in the second set: the board after the first one, and the example before «Ho deixem per avui»
  const primera = torna(m, 2, cx, ["PAS_TRANSPOSAR"]);
  assert.equal(primera.convo.node, "reveure");
  const mirada = C.retorn(D, R, C.obre(D, R, primera, "ZZZZ2345"), { font: "alumne", answer: "fet" }, cx);
  const segona = torna(mirada, 2, cx);
  assert.deepEqual([mirada, segona, C.tria(D, segona, 0, cx)].map((x) => x.convo.node), ["repeteix", "exempleErrada", "deixem"]);
  // a topic with no examples
  const board = torna(m, 2, { ...cx, temes: new Map([...temes, ["equacions", { ...eq, exemples: {} }]]) });
  assert.ok(["reveure", "malament"].includes(board.convo.node), "sense exemples, com sempre");
  // a good set where the slip comes for the second time: «Molt bé», the example, and the step after
  const avui = { ...m, avui: { ...m.avui, done: [...m.avui.done, { resource: diu(m).resource, preguntes: [S, BE, BE, BE, BE] }] } };
  const be = torna(avui, 1, cx);
  assert.equal(be.convo.node, "be");
  const ara = C.tria(D, be, 0, cx);
  assert.equal(ara.convo.node, "exempleErrada");
  assert.ok(!/Has millorat/.test(diu(ara).text));
  const sense = C.tria(D, { ...be, indicacions: [{ id: "sola", que: "exemple:DEN_SUMA", dia: day, feta: day, sola: true }] }, 0, cx);
  assert.equal(C.tria(D, ara, 0, cx).convo.node, sense.convo.node, "després, on aniria sense l'exemple");
  // from every turn that may come after a set: a review at the start or at the end, a set of another step, no time for more
  for (const [de, a] of [["be", "seguent"], ["provat", "consolida"], ["embranzidaMal", "veure"], ["repasAraMig", "veure"], ["baixaBeDema", "repas"], ["repasMal", "exit"], ["repasMig", "tancament"]]) {
    const x = C.tria(D, { ...m, convo: { ...m.convo, node: de }, avui: { ...m.avui, done: [tanda([S, S])] } }, 0, cx);
    assert.deepEqual([x.convo.node, x.convo.segueix], ["exempleErrada", a], de);
  }
  // the teacher's instruction is another thing: still to be done, and the last one of the two
  const amb = llegit(rep(m, { id: "b", que: "parla" }, day).model, "AILLAR_SIGNE", day);
  assert.deepEqual(pendent(amb), { mena: "parla", valor: "" });
  assert.equal(Array(MAX_INDICACIONS + 3).fill(0).reduce((x) => llegit(x, "AILLAR_SIGNE", day), m).indicacions.length, MAX_INDICACIONS);
  const tornada = (await descodificaRic(await codificaRic({ ...amb, convo: null, pending: null, avui: null }), nouModel)).model;
  assert.deepEqual(tornada.indicacions, amb.indicacions);
  const fals = { ...amb, convo: null, avui: null, indicacions: [{ ...amb.indicacions.at(-1), sola: 1 }] };
  assert.ok((await descodificaRic(await codificaRic(fals), nouModel)).error);
});

await grup("si toca, surt abans de cap altra activitat i d'acabar, també sense temps", () => {
  const TAGS = ["AILLAR_SIGNE", "PARENTESI_SIGNE", "DEN_SUMA"];
  // every wrong answer of a set of equations is the student's own slip
  const seva = (c, r, tk, ps) => {
    if (r.act === "equacions") for (const p of ps) if (!(p.encert && p.intents === 1)) p.errors = ["PAS_TRANSPOSAR", c.errada];
  };
  const dies = diesDelCurs(json("calendari.json")).slice(0, 14);
  const abans = {};
  let vistos = 0;
  for (const tipus of ["Aran-3", "Aran-4", "Aran-5", "Aran-6"])
    for (let k = 0; k < 9; k++) {
      const c = creaAran(tipus, "equacions", 101 + 7 * k, { ...K, tanda: seva });
      c.errada = TAGS[k % TAGS.length];
      let darrer = null;
      for (const d of dies)
        for (const _ of c.acabat ? [] : c.dia(d)) {
          void _;
          const { m } = c;
          if (!m.avui || !m.convo || m.convo.node === darrer) continue;
          const nd = DS.capitol.nodes[m.convo.node];
          if (m.convo.node === "exempleErrada") {
            vistos++;
            abans[darrer] = (abans[darrer] || 0) + 1;
          } else if (m.convo.dialog === "capitol" && nd && (nd.type === "pla" || ["tancament", "deixem"].includes(m.convo.node)))
            assert.equal(exempleQueToca(m, eq), null, `${tipus} ${k} ${d}: ${darrer} → ${m.convo.node}`);
          darrer = m.convo.node;
        }
    }
  assert.ok(vistos >= 30, `${vistos} ${JSON.stringify(abans)}`);
  if (process.argv.includes("--mira")) console.log(vistos, abans);
});

console.log(`L'exemple d'una errada que es repeteix, correcte: ${n} grups (com es reconeix, quan surt, un per dia, i la conversa, també en alumnes simulats).`);
