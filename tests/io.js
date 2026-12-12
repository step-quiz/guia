// Tests of js/io/: the continuation code (round trip over many simulated students, typos, length) and the store.
// Run by tests/run-all.js.
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const load = (f) => import(pathToFileURL(path.join(ROOT, "js", f)).href);

module.exports = (async () => {
  const { nouModel } = await load("engine/model.js");
  const { estat } = await load("engine/mastery.js");
  const C = await load("engine/conversation.js");
  const K = await load("io/codec.js");
  const { creaStore, CLAU } = await load("io/store.js");
  const rd = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
  const D = rd("content", "dialogs", "primer-dia.json");
  const R = new Map(rd("content", "resources.json").resources.map((r) => [r.id, r]));
  const temes = new Map(rd("content", "temes.json").temes.map((t) => [t.id, t]));
  const cat = K.catalogue(rd("content", "skills.json").skills.map((s) => s.id), Object.keys(rd("content", "errors.json").errors), [D]);
  const errors = [];
  const check = (name, fn) => { try { fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } };

  // A student walks the dialog choosing at random (fixed seed, so the test always does the same).
  let seed = 12345;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  // the level test (chapter 0): two questions per level, all well done up to the level, then a level not passed
  const prova = (k) => Array.from({ length: 2 * Math.min(k + 1, 5) }, (_, i) => ({ bona: i < 2 * k, codis: [], nivell: Math.floor(i / 2) + 1 }));
  const answerFor = (w) => ("answer" in w ? { answer: w.answer } : "font" in w ? { score: 0.5, font: w.font } : "nivell" in w ? { preguntes: prova(w.nivell.min), nivell: w.nivell.min } : "score" in w ? { score: w.score.min } : { codes: { [w.code]: 2 } });
  function sessio(model, day) {
    const ctx = { day, temes };
    let m = C.inicia(D, model, ctx);
    for (let k = 0; k < 80; k++) {
      const it = C.torn(D, R, m);
      if (it.t === "end") return m;
      if (it.t === "activity") {
        const rs = D.nodes[it.node].results;
        const x = rnd(rs.length + 2); // sometimes «Ara no», sometimes a return that matches nothing
        if (x === rs.length) m = C.rebutja(D, m, ctx);
        else if (x === rs.length + 1) m = C.retorn(D, R, C.obre(D, R, m, "T"), { score: 0.3, codes: { GEN_CALCUL: 1 } }, ctx);
        else m = C.retorn(D, R, C.obre(D, R, m, "T"), answerFor(rs[x].when), ctx);
      } else m = C.tria(D, m, rnd(it.options.length), ctx);
    }
    throw new Error("la sessió no acaba");
  }
  const DIES = ["2026-12-10", "2026-12-11", "2026-12-14", "2027-01-08", "2027-03-02"];

  // What a code must carry (the "portable" part of a model), capped as the code caps it.
  const portable = (m) => ({
    profile: { curs: m.profile.curs, calc: m.profile.calc }, calib: { agree: Math.min(63, m.calib.agree), total: Math.min(63, m.calib.total) },
    nSessions: m.nSessions, dema: m.dema,
    last: m.sessions.length ? (({ day, minutes, feeling, challenge }) => ({ day, minutes, feeling, challenge }))(m.sessions[m.sessions.length - 1]) : null,
    // the old code (version 1, read-only now) knows only the first SKILLS_V1 skills and the profile of that time
    skills: Object.fromEntries(Object.entries(m.skills).filter(([id, s]) => cat.skills.includes(id) && (s.st !== "unknown" || s.hyp || s.self || s.ev.length)).map(([id, s]) => [id, {
      st: s.st, hyp: s.hyp, self: s.self,
      errs: Object.fromEntries(Object.entries(s.errs).slice(0, 7).map(([c, n]) => [c, Math.min(7, n)])),
      okDays: [...new Set(s.ev.filter((e) => e.r === "ok").map((e) => e.day))].sort().slice(-2),
      last: s.ev.length ? (({ day, r, code }) => ({ day, r, code: code || null }))(s.ev[s.ev.length - 1]) : null,
    }])),
  });

  let maxLen = 0, n = 0;
  check("anada i tornada", () => {
    for (let student = 0; student < 400; student++) {
      let m = nouModel();
      const sessions = 1 + rnd(DIES.length);
      for (let k = 0; k < sessions; k++) {
        m = sessio(m, DIES[k]);
        const code = K.codifica(m, cat);
        maxLen = Math.max(maxLen, code.length); n++;
        const back = K.descodifica(code, cat, nouModel);
        if (back.error) throw new Error(`${code}: ${back.error}`);
        assert.deepStrictEqual(portable(back.model), portable(m));
        // the compacted evidence gives every skill the same state as the full evidence (with the same calibration)
        for (const [id, s] of Object.entries(back.model.skills)) assert.strictEqual(estat(s, back.model.calib), estat(m.skills[id], back.model.calib), id);
        assert.strictEqual(K.codifica(back.model, cat), code, "tornar a codificar dona el mateix codi");
        m = back.model; // the next session continues from the code, as on another computer
      }
    }
  });
  check("llargada", () => assert.ok(maxLen <= 200, `el codi més llarg fa ${maxLen} caràcters (màxim 200)`));

  check("errors de còpia", () => {
    const m = sessio(nouModel(), DIES[0]);
    const code = K.codifica(m, cat);
    assert.ok(!K.descodifica(code.toLowerCase().replace(/-/g, " "), cat, nouModel).error, "minúscules i espais");
    assert.ok(!K.descodifica(code.replace(/0/g, "O").replace(/1/g, "l"), cat, nouModel).error, "O per 0, l per 1");
    // every other character in every position (31 × length changes), not one sample per position
    let caught = 0, tried = 0;
    for (let i = 0; i < code.length; i++) {
      if (code[i] === "-") continue;
      for (const alt of "0123456789ABCDEFGHJKMNPQRSTVWXYZ".replace(code[i], "")) {
        tried++;
        if (K.descodifica(code.slice(0, i) + alt + code.slice(i + 1), cat, nouModel).error) caught++;
      }
    }
    assert.strictEqual(caught, tried, `${tried - caught} canvis d'un caràcter no detectats`);
    assert.strictEqual(K.descodifica("ABC", cat, nouModel).error, "curt");
    assert.strictEqual(K.descodifica(code + "U", cat, nouModel).error, "lletres");
    assert.strictEqual(K.descodifica(code.replace(/^0/, "1"), cat, nouModel).error, "equivocat");
  });

  check("memòria del navegador", () => {
    const fals = () => { const d = new Map(); return { getItem: (k) => (d.has(k) ? d.get(k) : null), setItem: (k, v) => d.set(k, String(v)), removeItem: (k) => d.delete(k), d }; };
    const s1 = fals(), st = creaStore(s1);
    assert.strictEqual(st.carrega(), null);
    const m = sessio(nouModel(), DIES[0]);
    assert.ok(st.desa(m));
    assert.deepStrictEqual(st.carrega(), m);
    s1.setItem(CLAU, "{trencat");
    assert.strictEqual(st.carrega(), null, "un JSON trencat no fa caure res");
    s1.setItem(CLAU, JSON.stringify({ ...m, schema: 99 }));
    assert.strictEqual(st.carrega(), null, "un esquema desconegut no es carrega");
    const { vocab, temporada, historial, ...vell } = m;
    s1.setItem(CLAU, JSON.stringify({ ...vell, schema: 1, profile: { curs: "3eso", calc: "si" } }));
    const mig = st.carrega();
    assert.deepStrictEqual([mig.schema, mig.vocab, mig.temporada, mig.historial, mig.profile], [2, "serie", null, [], { itinerari: null, curs: "3eso", calc: "si" }], "esquema 1 → 2: la sèrie");
    st.esborra();
    assert.strictEqual(st.carrega(), null);
    const ple = { getItem: () => null, setItem: (k) => { if (k === CLAU) throw new Error("QuotaExceeded"); }, removeItem: () => {} };
    assert.strictEqual(creaStore(ple).desa(m), false, "la memòria plena no fa caure res");
    const cap = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); }, removeItem() { throw new Error("no"); } };
    const st3 = creaStore(cap);
    assert.strictEqual(st3.disponible, false);
    assert.strictEqual(st3.carrega(), null);
    assert.strictEqual(st3.desa(m), false);
  });

  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exitCode = 1;
  } else console.log(`Memòria i codi correctes: ${n} codis d'anada i tornada (400 alumnes, fins a ${DIES.length} sessions), el més llarg de ${maxLen} caràcters; qualsevol canvi d'un caràcter es detecta.`);
})();
