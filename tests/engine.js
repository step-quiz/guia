// Tests of the pure engine (js/engine/). Run by tests/run-all.js (the engine is made of ES modules, so this file
// loads them with import() and reports when they finish).
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const DIR = path.join(ROOT, "js", "engine");
const load = (f) => import(pathToFileURL(path.join(DIR, f)).href);

module.exports = (async () => {
  const { nouModel, aplica } = await load("model.js");
  const { estat, fiable } = await load("mastery.js");
  const C = await load("conversation.js");
  const D = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "dialogs", "primer-dia.json"), "utf8"));
  const R = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8")).resources.map((r) => [r.id, r]));
  const ctx = { day: "2026-12-10" };
  const errors = [];
  const check = (name, fn) => { try { fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } };

  // 1. Purity: the engine reads no screen, storage, network, clock or chance, and imports nothing outside js/engine.
  for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith(".js"))) {
    const src = fs.readFileSync(path.join(DIR, f), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    for (const bad of ["document", "window", "localStorage", "fetch(", "Date", "Math.random", "XMLHttpRequest"])
      if (src.includes(bad)) errors.push(`${f}: an engine module may not use ${bad}`);
    for (const m of src.matchAll(/from\s+["']([^"']+)["']/g)) if (!/^\.\/[a-z-]+\.js$/.test(m[1])) errors.push(`${f}: imports ${m[1]}`);
  }

  // 2. Every path of the dialog, walked by the engine: it must reach the end, choose the intended result, leave no
  //    {…} in the final text, record the session, and never change the model it receives.
  const answerFor = (w) => ("answer" in w ? { answer: w.answer } : "score" in w ? { score: w.score.min } : { codes: { [w.code]: 3 } });
  let paths = 0;
  function walk(model, steps) {
    if (steps > 60) throw new Error("massa passos: hi ha un cicle?");
    const it = C.torn(D, R, model);
    if (it.t === "end") {
      paths++;
      if (/[{}]/.test(it.text)) throw new Error(`text final amb una variable sense substituir: ${it.text}`);
      if (model.sessions.length !== 1) throw new Error("la sessió no s'ha desat");
      return;
    }
    const before = JSON.stringify(model);
    if (it.t === "activity") {
      const opened = C.obre(D, R, model, "TOKEN123");
      D.nodes[it.node].results.forEach((r, i) => {
        const res = answerFor(r.when);
        const hit = D.nodes[it.node].results.findIndex((x) => C.coincideix(x.when, res));
        if (hit !== i) throw new Error(`${it.node}: el resultat ${i + 1} no es pot assolir (abans hi coincideix el ${hit + 1})`);
        walk(C.retorn(D, R, opened, res, ctx), steps + 1);
      });
      walk(C.rebutja(D, model, ctx), steps + 1);
    } else {
      it.options.forEach((o, i) => walk(C.tria(D, model, i, ctx), steps + 1));
    }
    if (JSON.stringify(model) !== before) throw new Error(`${it.node}: el motor ha modificat el model que rebia`);
  }
  check("recorregut", () => walk(C.inicia(D, nouModel(), ctx), 0));

  // 3. Rules, one by one.
  check("coincideix", () => {
    assert.ok(C.coincideix({ score: { min: 0.6 } }, { score: 0.8 }));
    assert.ok(!C.coincideix({ score: { min: 1 } }, { score: 0.8 }));
    assert.ok(C.coincideix({ code: "EQ_PLANTEIG" }, { codes: { EQ_PLANTEIG: 2, GEN_CALCUL: 1 } }));
    assert.ok(!C.coincideix({ code: "EQ_PLANTEIG" }, { codes: { EQ_PLANTEIG: 1, GEN_CALCUL: 2 } }));
    assert.ok(C.coincideix({ answer: "no" }, { answer: "no" }));
    assert.strictEqual(C.dominant({}), null);
  });
  const at = (m, id) => ({ ...m, convo: { dialog: D.id, node: id, path: [id] } });
  check("retorn sense cap coincidència", () => {
    const m = C.retorn(D, R, at(C.inicia(D, nouModel(), ctx), "actEq"), { score: 0.4, codes: { GEN_CALCUL: 3 } }, ctx);
    assert.strictEqual(m.convo.node, D.defaults.noMatch.to);
    assert.strictEqual(m.dema, D.defaults.noMatch.tomorrow);
    assert.deepStrictEqual(m.avui.done, [{ resource: "op.equacions.n2", score: 0.4, codes: { GEN_CALCUL: 3 } }]);
  });
  check("«Ara no»", () => {
    const m = C.rebutja(D, at(C.inicia(D, nouModel(), ctx), "actPar"), ctx);
    assert.strictEqual(m.convo.node, D.defaults.decline.to);
    assert.strictEqual(m.dema, D.defaults.decline.tomorrow);
  });
  check("perfil, temps i calibratge", () => {
    let m = C.inicia(D, nouModel(), ctx);
    m = C.tria(D, m, 0, ctx); // inici → curs
    assert.strictEqual(m.convo.node, "curs");
    m = C.tria(D, m, 1, ctx); // 4t d'ESO
    m = C.tria(D, m, 1, ctx); // no tinc calculadora
    m = C.tria(D, m, 2, ctx); // 45 minuts
    assert.deepStrictEqual(m.profile, { curs: "4eso", calc: "cap" });
    assert.strictEqual(m.avui.minutes, 45);
    m = at(m, "eq");
    m = C.tria(D, m, 0, ctx); // «Jo sé resoldre aquesta equació» → actEq, a claim on dos-membres
    assert.strictEqual(m.convo.node, "actEq");
    assert.strictEqual(m.skills["alg.eq1.dos-membres"].hyp, "claims");
    const ok = C.retorn(D, R, m, { score: 1 }, ctx);
    assert.deepStrictEqual(ok.calib, { agree: 1, total: 1 });
    assert.strictEqual(ok.skills["alg.eq1.dos-membres"].hyp, null, "la pretensió ja s'ha comprovat");
    assert.strictEqual(ok.skills["alg.eq1.dos-membres"].st, "learning");
    const ko = C.retorn(D, R, m, { codes: { EQ_TRANSPOSICIO_SIGNE: 3 } }, ctx);
    assert.deepStrictEqual(ko.calib, { agree: 0, total: 1 });
    assert.strictEqual(ko.skills["alg.eq1.dos-membres"].st, "gap");
    assert.deepStrictEqual(ko.skills["alg.eq1.dos-membres"].errs, { EQ_TRANSPOSICIO_SIGNE: 1 });
  });
  check("calibratge només quan l'alumne ho deia", () => {
    const m = C.retorn(D, R, at(C.inicia(D, nouModel(), ctx), "actEq"), { score: 1 }, ctx);
    assert.deepStrictEqual(m.calib, { agree: 0, total: 0 });
  });
  check("resultat dit per l'alumne (sense mesura)", () => {
    let m = at(C.inicia(D, nouModel(), ctx), "actEq");
    m = C.retorn(D, R, m, { score: 1, font: "alumne" }, ctx);
    assert.strictEqual(m.convo.node, "eqBe", "la conversa segueix el resultat que coincideix");
    assert.deepStrictEqual(m.skills["alg.eq1.dos-membres"].ev, [], "cap prova: només una hipòtesi");
    assert.strictEqual(m.skills["alg.eq1.dos-membres"].hyp, "claims");
    assert.strictEqual(m.avui.done[0].font, "alumne");
    const k = C.retorn(D, R, at(C.inicia(D, nouModel(), ctx), "actTransp"), { score: 0.8, font: "alumne" }, ctx);
    assert.strictEqual(k.convo.node, "pracBe");
    assert.deepStrictEqual(C.comHipotesi({ ev: { a: "gap:X", b: "learn" }, tomorrow: "t" }), { hyp: { a: "suspect", b: "claims" }, tomorrow: "t" });
  });
  check("autoavaluació", () => {
    const m = C.tria(D, at(C.inicia(D, nouModel(), ctx), "unpas"), 0, ctx);
    assert.strictEqual(m.skills["alg.eq1.un-pas"].self, "domino");
    assert.strictEqual(m.skills["alg.eq1.un-pas"].hyp, "claims");
  });
  check("repte més difícil al final", () => {
    let m = at(C.inicia(D, nouModel(), ctx), "tancament");
    m = { ...m, dema: "les equacions amb parèntesis" };
    m = C.tria(D, m, 3, ctx);
    const it = C.torn(D, R, m);
    assert.strictEqual(it.t, "end");
    assert.ok(it.text.includes("les equacions amb parèntesis" + D.defaults.challengeUp), it.text);
    assert.strictEqual(m.sessions[0].feeling, "facil");
  });
  check("domini (§5.1)", () => {
    const cal0 = { agree: 0, total: 0 }, cal5 = { agree: 5, total: 5 };
    const s = (ev, self = null) => ({ ev, self });
    assert.strictEqual(estat(s([]), cal0), "unknown");
    assert.strictEqual(estat(s([{ day: "d1", r: "ok" }]), cal0), "learning");
    assert.strictEqual(estat(s([{ day: "d1", r: "ok" }, { day: "d1", r: "ok" }]), cal0), "learning");
    assert.strictEqual(estat(s([{ day: "d1", r: "ok" }, { day: "d2", r: "ok" }]), cal0), "mastered");
    assert.strictEqual(estat(s([{ day: "d1", r: "ok" }, { day: "d2", r: "gap" }]), cal0), "gap");
    assert.strictEqual(estat(s([{ day: "d1", r: "ok" }], "domino"), cal5), "mastered");
    assert.ok(!fiable({ agree: 4, total: 4 }) && fiable({ agree: 4, total: 5 }));
  });
  check("aplica no modifica l'original", () => {
    const m0 = nouModel();
    const m1 = aplica(m0, { hyp: { "alg.traduir": "suspect" }, tomorrow: "x" }, ctx);
    assert.deepStrictEqual(m0, nouModel());
    assert.strictEqual(m1.skills["alg.traduir"].hyp, "suspect");
  });

  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exitCode = 1;
  } else console.log(`Motor correcte: ${paths} camins complets recorreguts sense errors; el motor és pur.`);
})();
