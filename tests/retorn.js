// Tests of what comes back from the sibling sites (js/io/retorn.js), of the page's clock (js/io/rellotge.js) and of
// the mapping in content/errors.json (ARCHITECTURE.md §7). Run by tests/run-all.js.
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const load = (f) => import(pathToFileURL(path.join(ROOT, "js", f)).href);

module.exports = (async () => {
  const T = await load("io/retorn.js");
  const { creaRellotge, suma, PAUSA_MIN } = await load("io/rellotge.js");
  const C = await load("engine/conversation.js");
  const { nouModel } = await load("engine/model.js");
  const rd = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
  const E = rd("content", "errors.json").errors;
  const CAT = rd("content", "resources.json");
  const R = new Map(CAT.resources.map((r) => [r.id, r]));
  const D = rd("content", "dialogs", "primer-dia.json");
  const idx = T.index(E);
  const errors = [];
  const check = (name, fn) => { try { fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } };

  const bo = {
    tk: "ABCD2345",
    act: "equacions",
    durada: 431,
    visible: 402,
    pauses: [75],
    preguntes: [
      { encert: true, intents: 1, segons: 40, errors: [] },
      { encert: true, intents: 2, ajuda: false, segons: 95, errors: ["AILLAR_SIGNE"] },
      { encert: false, intents: 3, ajuda: true, segons: 140, errors: ["AILLAR_SIGNE", "DIVIDIR_SIGNE"], id: "q-3.b" },
    ],
  };

  check("anada i tornada", () => {
    const h = T.escriu("operacions", bo);
    assert.ok(/^#r1\.operacions\.[A-Za-z0-9_-]+$/.test(h), "base64url sense farciment");
    const r = T.llegeix(h);
    assert.strictEqual(r.error, undefined, r.error);
    assert.deepStrictEqual(r, {
      app: "operacions", tk: "ABCD2345", act: "equacions", durada: 431, visible: 402, pauses: [75],
      preguntes: [
        { encert: true, intents: 1, ajuda: false, segons: 40, errors: [] },
        { encert: true, intents: 2, ajuda: false, segons: 95, errors: ["AILLAR_SIGNE"] },
        { encert: false, intents: 3, ajuda: true, segons: 140, errors: ["AILLAR_SIGNE", "DIVIDIR_SIGNE"], id: "q-3.b" },
      ],
    });
    const m = T.llegeix(T.escriu("repas", { ...bo, act: "full5.primer_grau", preguntes: [{ encert: true, intents: 1 }] }));
    assert.deepStrictEqual(m.preguntes, [{ encert: true, intents: 1, ajuda: false, segons: null, errors: [] }], "el que falta pren el valor per defecte");
    const pn = T.llegeix(T.escriu("operacions", { ...bo, preguntes: [{ encert: true, intents: 1, nivell: 3 }] }));
    assert.strictEqual(pn.preguntes[0].nivell, 3, "la prova de nivell: cada pregunta porta el seu nivell");
    const pr = T.llegeix(T.escriu("repas", { ...bo, preguntes: [{ encert: true, intents: 1, pistes: 2, opcions: true }, { encert: false, intents: 3, pistes: 0, opcions: false, resolucio: true }] }));
    assert.deepStrictEqual(pr.preguntes.map((p) => [p.pistes, p.opcions, p.resolucio]), [[2, true, undefined], [undefined, undefined, true]], "repas: només es guarda el que hi és");
    const mo = { eq: "3(x − 2) = x + 4", etiqueta: "PARENTESI_SUMA", escrit: 1, bo: -6 };
    const pm = T.llegeix(T.escriu("operacions", { ...bo, preguntes: [{ encert: false, intents: 3, mostres: [mo] }, { encert: true, intents: 1, mostres: [] }] }));
    assert.deepStrictEqual(pm.preguntes.map((p) => p.mostres), [[mo], undefined], "els exemples d'errades: només si n'hi ha");
  });

  check("no és un retorn", () => {
    for (const h of ["", "#", "#prova", "#r2.repas.e30", "r1.repas.e30", null, undefined]) assert.strictEqual(T.llegeix(h), null, String(h));
  });

  check("retorns que s'han de rebutjar", () => {
    const amb = (canvi) => T.escriu("operacions", { ...bo, ...canvi });
    const p0 = bo.preguntes[0];
    const casos = [
      ["#r1.operacions", "forma"],
      ["#r1.calc.e30", "app"],
      ["#r1.repas.%%%", "illegible"],
      ["#r1.repas." + Buffer.from("no és JSON").toString("base64url"), "illegible"],
      ["#r1.repas." + Buffer.from([0xff, 0xfe, 0x41]).toString("base64url"), "illegible"],
      ["#r1.repas." + Buffer.from("[1,2]").toString("base64url"), "forma"],
      [amb({ tk: "abcd2345" }), "token"],
      [amb({ tk: "ABC" }), "token"],
      [amb({ act: "" }), "act"],
      [amb({ act: "a b" }), "act"],
      [amb({ durada: -1 }), "temps"],
      [amb({ visible: 1.5 }), "temps"],
      [amb({ pauses: "75" }), "temps"],
      [amb({ pauses: [75, -2] }), "temps"],
      [amb({ preguntes: {} }), "preguntes"],
      [amb({ preguntes: Array(101).fill(p0) }), "preguntes"],
      [amb({ preguntes: [{ intents: 1 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, intents: 0 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, ajuda: "sí" }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, segons: -5 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, errors: ["aillar_signe"] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, errors: Array(21).fill("A") }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, id: "<b>" }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, nivell: 0 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, nivell: "2" }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, pistes: 21 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, pistes: 1.5 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, opcions: 1 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: Array(3).fill({ eq: "x = 2", etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }) }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "x = 2", etiqueta: "PAS_AILLAR", escrit: 1.5, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "", etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "x".repeat(81), etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "x = 2", etiqueta: "pas", escrit: 1, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, resolucio: "sí" }] }), "preguntes"],
    ];
    for (const [h, e] of casos) assert.deepStrictEqual(T.llegeix(h), { error: e }, h.slice(0, 40));
  });

  check("quan una pregunta és «ben feta» (a la primera o a la segona, sense ajuda)", () => {
    assert.strictEqual(T.INTENTS_BONA, 2);
    assert.ok(T.bona({ encert: true, intents: 1, ajuda: false }));
    assert.ok(T.bona({ encert: true, intents: 2, ajuda: false }), "a la segona");
    assert.ok(!T.bona({ encert: true, intents: 3, ajuda: false }), "a la tercera");
    assert.ok(!T.bona({ encert: true, intents: 1, ajuda: true }), "amb «Mira com es resol» o una pista (B5)");
    assert.ok(!T.bona({ encert: false, intents: 1, ajuda: false }));
  });

  check("correspondència d'errors (content/errors.json)", () => {
    // operacions: "<pàgina>:<ETIQUETA>", and the page is one that a resource opens
    const pagines = new Set(CAT.resources.filter((r) => r.app === "operacions").map((r) => new URL(r.url).pathname.replace(/^\/|\.html$/g, "")));
    for (const [codi, e] of Object.entries(E)) {
      for (const app of T.APPS) assert.ok(Array.isArray(e[app]), `${codi}: falta la llista «${app}»`);
      for (const k of e.operacions) {
        const m = /^([a-z0-9-]+):([A-Z][A-Z0-9_]*)$/.exec(k);
        assert.ok(m, `${codi}: «${k}» ha de ser pàgina:ETIQUETA`);
        assert.ok(pagines.has(m[1]), `${codi}: cap recurs obre la pàgina ${m[1]}`);
      }
      for (const t of e.repas) assert.ok(/^[A-Z][A-Z0-9_]*$/.test(t), `${codi}: etiqueta de repas «${t}»`);
    }
    assert.deepStrictEqual(idx.repas.SIGNE_TERME_INDEPENDENT, ["EQ_TRANSPOSICIO_SIGNE"]);
    assert.deepStrictEqual(idx.repas.PARENTESI_NO_DISTRIBUIT, ["ENT_MENYS_PARENTESI", "ALG_DISTRIB_INCOMPLETA"]);
    assert.deepStrictEqual(idx.operacions["equacions:AILLAR_SIGNE"], ["EQ_TRANSPOSICIO_SIGNE"]);
    assert.deepStrictEqual(idx.operacions["expressions-algebraiques:DIST_MENYS"], ["ENT_MENYS_PARENTESI"]);
    // every code a dialog branches on can come back from the site its activity opens (else that branch is dead)
    for (const [id, n] of Object.entries(D.nodes)) {
      if (n.type !== "activity") continue;
      const r = R.get(n.activity.resource);
      for (const x of n.results.filter((x) => "code" in x.when)) {
        const pag = r.app === "operacions" ? new URL(r.url).pathname.replace(/^\/|\.html$/g, "") + ":" : "";
        const pot = Object.entries(idx[r.app] || {}).some(([k, codis]) => k.startsWith(pag) && codis.includes(x.when.code));
        assert.ok(pot, `${id}: la branca ${x.when.code} no pot arribar mai de ${r.id}`);
      }
    }
  });

  check("traducció", () => {
    const r = T.tradueix(T.llegeix(T.escriu("operacions", { ...bo, preguntes: [...bo.preguntes, { encert: false, intents: 3, errors: ["DESCONEGUT"] }] })), idx);
    assert.strictEqual(r.font, "web");
    assert.deepStrictEqual(r.preguntes.map((p) => p.bona), [true, true, false, false]);
    assert.deepStrictEqual(r.preguntes.map((p) => p.codis), [[], ["EQ_TRANSPOSICIO_SIGNE"], ["EQ_TRANSPOSICIO_SIGNE", "EQ_SIGNE_COEFICIENT"], []]);
    assert.deepStrictEqual(r.preguntes[3].errors, ["DESCONEGUT"], "una etiqueta sense codi es guarda igualment");
    const q = T.tradueix(T.llegeix(T.escriu("repas", { ...bo, act: "full5.primer_grau", preguntes: [{ encert: false, intents: 2, errors: ["AILLAR_SIGNE", "SIGNE_TERME_INDEPENDENT"] }] })), idx);
    assert.deepStrictEqual(q.preguntes[0].codis, ["EQ_TRANSPOSICIO_SIGNE"], "les etiquetes d'un web no valen per a l'altre");
  });

  check("de punta a punta: el botó, la lectura, la traducció i el motor", () => {
    const temes = new Map(rd("content", "temes.json").temes.map((t) => [t.id, t]));
    const dialegs = { [D.id]: D, capitol: rd("content", "dialogs", "capitol.json") };
    const ctx = { day: "2026-12-11", ara: 0, temes, R, dialegs };
    let m = C.inicia(D, nouModel(), ctx);
    for (const i of [0, 0, 0]) m = C.tria(D, m, i, ctx); // inici, the teacher, then «Equacions»
    assert.strictEqual(m.convo.node, "provaNivell");
    // the level test of chapter 0 (since version 52 the first day's only activity): 2 equations a level, levels 1–2
    // passed, the second of level 3 wrong after two attempts → «Gràcies! Ja sé per on començar.»
    m = C.obre(D, R, m, "ABCD2345");
    const ps = [1, 1, 1, 2, 2, 2, 3].map((n) => ({ encert: true, intents: 1, errors: [], nivell: n })).concat([{ encert: false, intents: 2, errors: ["AILLAR_SIGNE"], nivell: 3 }]);
    const ret = T.llegeix(T.escriu("operacions", { tk: "ABCD2345", act: "equacions", prova: "nivell", durada: 300, visible: 290, pauses: [], preguntes: ps }));
    assert.strictEqual(ret.tk, m.pending.token);
    m = C.retorn(D, R, m, T.tradueix(ret, idx), ctx);
    // (since version 55 straight on to chapter 1: «Quanta estona…»)
    assert.deepStrictEqual([m.convo.dialog, m.convo.node, m.temporada && m.temporada.nivellInicial], ["capitol", "temps", 2]);
    assert.strictEqual(m.pending, null);
  });

  check("rellotge", () => {
    const s = (x) => x * 1000;
    const r = creaRellotge(0, true);
    r.toca(s(30));
    r.toca(s(130)); // 100 s without touching anything: a pause
    r.visible(s(200), false); // 70 s more, then hidden
    assert.deepStrictEqual(r.foto(s(500)), { visible: 200, pauses: [100, 70] }, "amagada, no compta");
    r.visible(s(800), true);
    assert.deepStrictEqual(r.foto(s(900)), { visible: 300, pauses: [100, 70, 100] }, "la pausa que dura ja compta");
    r.toca(s(910));
    r.toca(s(950)); // 40 s: not a pause
    assert.deepStrictEqual(r.foto(s(960)), { visible: 360, pauses: [100, 70, 110] });
    r.visible(s(960), true); // no change: nothing happens
    const h = creaRellotge(0, false);
    assert.deepStrictEqual(h.foto(s(100)), { visible: 0, pauses: [] }, "una pàgina que s'obre amagada");
    h.visible(s(100), true);
    assert.deepStrictEqual(h.foto(s(130)), { visible: 30, pauses: [] });
    assert.strictEqual(PAUSA_MIN, 60);
    assert.deepStrictEqual(suma(null, { visible: 5, pauses: [60] }), { visible: 5, pauses: [60] });
    assert.deepStrictEqual(suma({ visible: 10, pauses: [70] }, { visible: 5, pauses: [60] }), { visible: 15, pauses: [70, 60] });
  });

  // Which results count (audit v39 B5 + D3): T.accepta(model, actual, R, ret)
  check("quins resultats compten", () => {
    const res = "op.equacions.n2";
    const actual = { node: "n", resource: res };
    const ret = { tk: "TOKEN234", app: "operacions", act: "equacions" };
    const amb = (extra) => ({ ...nouModel(), convo: { dialog: "d", node: "n", path: ["n"] }, ...extra });
    const fa = (m, x = {}, a = actual) => T.accepta(m, a, R, { ...ret, ...x });
    // «Som-hi» noted the token: as before
    assert.deepStrictEqual(fa(amb({ pending: { token: "TOKEN234", resource: res, node: "n" } })), { ok: true, obre: false });
    // opened without «Som-hi» (long press, a new tab) or after «← Enrere»: the link drawn for this activity counts
    const ofert = amb({ ofertes: [{ token: "ALTRE234", resource: res, node: "n" }, { token: "TOKEN234", resource: res, node: "n" }] });
    assert.deepStrictEqual(fa(ofert), { ok: true, obre: true });
    // not a token drawn here, or drawn for another activity or another turn
    assert.strictEqual(fa(amb({ ofertes: [{ token: "ALTRE234", resource: res, node: "n" }] })).motiu, "token");
    assert.strictEqual(fa(amb({ ofertes: [{ token: "TOKEN234", resource: "op.enters", node: "n" }] })).motiu, "token");
    assert.strictEqual(fa(amb({ ofertes: [{ token: "TOKEN234", resource: res, node: "altre" }] })).motiu, "token");
    // «Som-hi» with another token: the other links no longer count
    assert.strictEqual(fa(amb({ pending: { token: "ALTRE234", resource: res, node: "n" }, ofertes: ofert.ofertes })).motiu, "token");
    // the right site and the right page (D3)
    assert.strictEqual(fa(ofert, { app: "repas" }).motiu, "app");
    assert.strictEqual(fa(ofert, { act: "enters" }).motiu, "act");
    // no activity on now
    assert.strictEqual(fa(ofert, {}, null).motiu, "cap");
  });

  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exitCode = 1;
  } else console.log("Retorns correctes: lectura, rebuig de 23 retorns mal fets, traducció dels errors, «ben feta» i rellotge.");
})();
