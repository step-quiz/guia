/**
 * tests/encarrec.mjs — D3, the teacher's link (David's decisions of 2026-12-22; js/engine/encarrec.js):
 *   · the link's parameter: made and read back, cleaned (message trimmed and capped), a wrong level dropped, anything
 *     else refused; two spellings of the same link are the same link;
 *   · a new student: the topic choice is skipped (only the link's topic is offered), and with a level the level test is
 *     skipped too (the season starts from the level below it, marked `perEncarrec`); without a level, the test comes;
 *   · another topic under way: it closes («canvi-tema») and the link's season starts at once; no other topic is offered
 *     and the menu has no «Canvia de tema»; the same link again changes nothing, a new one is applied;
 *   · the same topic past its test: the season stays as it is (the level is not used);
 *   · the season of the link's topic ending («acabada») releases it; a topic of another course holds nothing;
 *   · D8 (version 151): the link opens a topic that asks for a level of another one (`requereix`) while it holds, and
 *     only then; a link opened before, when it opened nothing, works when it is opened again;
 *   · the continuation code carries it (and refuses a wrong one); the analyser shows it.
 * ÚS: node tests/encarrec.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";
import { codificaEncarrec, llegeixEncarrec, MAX_MISSATGE } from "../js/engine/encarrec.js";
import { codificaRic, descodificaRic } from "../js/io/codiric.js";
import { informe } from "../js/analisi/informe.js";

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
const cx = (day, t = temes) => ({ day, ara: Date.parse(day) + 17 * 3600e3, temes: t, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
const enllac = (o) => llegeixEncarrec(codificaEncarrec(o), temes);

let ok = 0;
const errors = [];
const check = async (nom, fn) => {
  try {
    await fn();
    ok++;
  } catch (e) {
    errors.push(`${nom}: ${e.message}`);
  }
};

/** The first day up to past «tens un professor o una professora?», on model m0. */
function primerDia(m0, c = cx("2027-02-15")) {
  let m = C.inicia(D, m0, c);
  for (const i of [0, 0]) m = C.tria(D, m, i, c);
  return m;
}
/** A student in the level test of `tema` (chosen by hand, no link). */
function aLaProva(tema, c = cx("2027-02-15")) {
  let m = C.inicia(D, nouModel(), c);
  for (const i of [0, 0]) m = C.tria(D, m, i, c);
  const k = C.torn(D, R, m, temes).options.findIndex((o) => o.text === temes.get(tema).titol);
  return C.tria(D, m, k, c);
}

await check("el paràmetre de l'enllaç", () => {
  const e = enllac({ tema: "percentatges", nivell: 3, missatge: "  Hola,\n  classe!  " });
  assert.deepEqual(
    { tema: e.tema, nivell: e.nivell, missatge: e.missatge },
    { tema: "percentatges", nivell: 3, missatge: "Hola, classe!" }
  );
  assert.equal(enllac({ tema: "percentatges", nivell: 3, missatge: "Hola, classe!" }).clau, e.clau, "el mateix enllaç");
  assert.equal(enllac({ tema: "equacions" }).nivell, null);
  assert.equal(enllac({ tema: "equacions", missatge: "x".repeat(500) }).missatge.length, MAX_MISSATGE);
  assert.equal(enllac({ tema: "equacions", nivell: 99 }).nivell, null, "un nivell fora de l'escala: amb la prova");
  assert.equal(enllac({ tema: "equacions", nivell: 0 }).nivell, null);
  assert.equal(enllac({ tema: "no-existeix" }), null);
  for (const dolent of ["", "no és base64!", "eyJ2IjoyLCJ0IjoiZXF1YWNpb25zIn0", null, 7, "a".repeat(2000)])
    assert.equal(llegeixEncarrec(dolent, temes), null, String(dolent).slice(0, 30));
});

await check("alumne nou amb nivell: ni tria de tema ni prova", () => {
  const r = C.aplicaEncarrec(nouModel(), enllac({ tema: "percentatges", nivell: 3, missatge: "Som-hi" }), cx("2027-02-15"));
  assert.equal(r.canvi, "nou");
  assert.equal(r.model.encarrec.dia, "2027-02-15");
  const m = primerDia(r.model);
  const t = m.temporada;
  assert.equal(t.tema, "percentatges");
  assert.equal(t.nivellInicial, 2, "comença al pas 3: la prova hauria dit 2");
  assert.ok(t.zero && t.perEncarrec && m.encarrec.nivellFet);
  assert.notEqual(m.convo.node, "provaNivell");
});

await check("alumne nou sense nivell: la prova del tema de l'enllaç", () => {
  const r = C.aplicaEncarrec(nouModel(), enllac({ tema: "potencies" }), cx("2027-02-15"));
  const m = primerDia(r.model);
  assert.equal(m.temporada.tema, "potencies");
  assert.equal(m.convo.node, "provaNivell");
  assert.ok(!m.temporada.zero && !m.temporada.perEncarrec);
});

await check("un altre tema en marxa: es tanca i comença el de l'enllaç", () => {
  const abans = aLaProva("equacions");
  assert.equal(abans.temporada.tema, "equacions");
  const e = enllac({ tema: "percentatges", nivell: 2 });
  const r = C.aplicaEncarrec(abans, e, cx("2027-02-16"));
  assert.equal(r.canvi, "tema");
  const h = r.model.historial.at(-1);
  assert.deepEqual([h.tema, h.estat], ["equacions", "canvi-tema"]);
  assert.equal(r.model.temporada.tema, "percentatges");
  assert.equal(r.model.temporada.nivellInicial, 1);
  assert.equal(C.temaOfert(r.model, "equacions", temes), false, "cap altre tema");
  assert.equal(C.temaOfert(r.model, "percentatges", temes), true);
  assert.equal(C.altreTema(r.model, temes), false, "el menú no ofereix «Canvia de tema»");
  assert.equal(C.aplicaEncarrec(r.model, e, cx("2027-02-17")).canvi, null, "el mateix enllaç: res");
  const nou = C.aplicaEncarrec(r.model, enllac({ tema: "percentatges", nivell: 2, missatge: "Ànims" }), cx("2027-02-17"));
  assert.equal(nou.canvi, "nou", "un enllaç nou del mateix tema s'apunta");
  assert.equal(nou.model.temporada.n, r.model.temporada.n, "i la temporada no canvia");
});

await check("el mateix tema després de la prova: la temporada es queda", () => {
  let m = aLaProva("equacions");
  m = T.fixaInicial(m, 2, temes.get("equacions"), "2027-02-15");
  const r = C.aplicaEncarrec(m, enllac({ tema: "equacions", nivell: 5 }), cx("2027-02-16"));
  assert.equal(r.canvi, "nou");
  assert.equal(r.model.temporada.nivellInicial, 2);
  assert.equal(r.model.encarrec.nivellFet, true, "el nivell de l'enllaç ja no es fa servir");
});

await check("acabar la temporada del tema allibera l'enllaç", () => {
  const r = C.aplicaEncarrec(aLaProva("equacions"), enllac({ tema: "percentatges", nivell: 2 }), cx("2027-02-16"));
  const tancat = T.tanca(r.model, "acabada", "2027-03-20");
  assert.equal(tancat.encarrec.lliure, true);
  assert.equal(tancat.historial.at(-1).encarrec, true, "la temporada diu que el nivell era de l'enllaç");
  assert.equal(C.temaOfert(tancat, "equacions", temes), true);
  const noAcabada = T.tanca(r.model, "no-acabada", "2027-03-20");
  assert.ok(!noAcabada.encarrec.lliure, "«Prefereixo tornar a començar» no l'allibera");
});

await check("D8: un tema que en demana un altre (2n grau, Equacions 4), obert per l'enllaç", () => {
  const e = enllac({ tema: "equacions-2" });
  assert.equal(temes.get("equacions-2").requereix.nivell, 4);
  assert.equal(C.temaOfert(aLaProva("equacions"), "equacions-2", temes), false, "sense enllaç, com sempre");
  // un alumne nou: cap tria, la prova del tema
  const nou = primerDia(C.aplicaEncarrec(nouModel(), e, cx("2027-02-15")).model);
  assert.deepEqual([nou.temporada.tema, nou.convo.node], ["equacions-2", "provaNivell"]);
  // un altre tema en marxa: canvia ara
  const r = C.aplicaEncarrec(aLaProva("equacions"), e, cx("2027-02-16"));
  assert.deepEqual([r.canvi, r.model.temporada.tema], ["tema", "equacions-2"]);
  assert.equal(C.temaOfert(r.model, "equacions", temes), false, "i cap altre tema mentre val");
  assert.equal(C.temaOfert(r.model, "sistemes", temes), false, "ni l'altre que demana Equacions 4");
  // amb nivell, sense prova
  const n = C.aplicaEncarrec(aLaProva("potencies"), enllac({ tema: "sistemes", nivell: 2 }), cx("2027-02-16")).model;
  assert.deepEqual([n.temporada.tema, n.temporada.nivellInicial], ["sistemes", 1]);
  // acabada la temporada, el tema torna a demanar el que demanava
  const tancat = T.tanca(r.model, "acabada", "2027-03-20");
  assert.equal(C.temaOfert(tancat, "equacions-2", temes), false);
  assert.equal(C.temaOfert(tancat, "equacions", temes), true);
});

await check("D8: un enllaç obert quan el tema no es podia triar, obert una altra vegada", () => {
  const e = enllac({ tema: "equacions-2", missatge: "Som-hi" });
  const abans = { ...aLaProva("equacions"), encarrec: { clau: e.clau, tema: e.tema, missatge: e.missatge, dia: "2027-02-10" } };
  const r = C.aplicaEncarrec(abans, e, cx("2027-02-16"));
  assert.deepEqual([r.canvi, r.model.temporada.tema, r.model.encarrec.dia], ["tema", "equacions-2", "2027-02-16"]);
  assert.equal(C.aplicaEncarrec(r.model, e, cx("2027-02-17")).canvi, null, "i ja no fa res més");
  const lliure = { ...abans, encarrec: { ...abans.encarrec, lliure: true } };
  assert.equal(C.aplicaEncarrec(lliure, e, cx("2027-02-16")).canvi, null, "acabat el tema, el mateix enllaç no el reobre");
});

await check("un tema d'un altre curs no lliga res, ni amb l'enllaç", () => {
  const altres = new Map([...temes].map(([k, t]) => [k, k === "percentatges" ? { ...t, cursos: ["4eso"] } : t]));
  const m0 = nouModel();
  m0.profile.curs = "3eso";
  const e = llegeixEncarrec(codificaEncarrec({ tema: "percentatges" }), altres);
  const r = C.aplicaEncarrec(m0, e, cx("2027-02-15", altres));
  assert.equal(C.temaOfert(r.model, "equacions", altres), true);
});

await check("el codi per continuar el porta", async () => {
  const r = C.aplicaEncarrec(aLaProva("equacions"), enllac({ tema: "percentatges", nivell: 2, missatge: "Hola" }), cx("2027-02-16"));
  const d = await descodificaRic(await codificaRic(r.model), nouModel);
  assert.deepEqual(d.model.encarrec, r.model.encarrec);
  assert.equal(d.model.temporada.perEncarrec, true);
  const dolent = { ...r.model, encarrec: { ...r.model.encarrec, missatge: "x".repeat(300) } };
  assert.equal((await descodificaRic(await codificaRic(dolent), nouModel)).error, "illegible");
  assert.equal((await descodificaRic(await codificaRic(aLaProva("equacions")), nouModel)).model.encarrec, undefined);
});

await check("l'analitzador el mostra", () => {
  const r = C.aplicaEncarrec(aLaProva("equacions"), enllac({ tema: "percentatges", nivell: 2, missatge: "Hola" }), cx("2027-02-16"));
  const i = informe(r.model, { temes, R, avui: "2027-02-16" });
  assert.deepEqual(i.encarrec, { tema: "Percentatges", nivell: 2, primera: true, missatge: "Hola", dia: "2027-02-16", lliure: false });
  assert.equal(i.temporada.encarrec, true);
  assert.ok(!("encarrec" in informe(aLaProva("equacions"), { temes, R, avui: "2027-02-16" })), "sense enllaç, cap camp");
});

if (errors.length) {
  console.error(`✗ Enllaç del professor: ${errors.length} errors\n  ` + errors.join("\n  "));
  process.exit(1);
}
console.log(`Enllaç del professor correcte: ${ok} grups de comprovacions (el paràmetre, l'alumne nou, el canvi de tema, el tancament, el codi i l'analitzador).`);
