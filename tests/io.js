// Tests of js/io/: the continuation code (round trip over many simulated students) and the store.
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
  const { codificaRic, descodificaRic, modelValid } = await load("io/codiric.js");
  const { creaStore, CLAU, COPIA } = await load("io/store.js");
  const rd = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
  const D = rd("content", "dialogs", "primer-dia.json");
  // since version 52 the first day goes on in the chapters' dialog in the same session (D1)
  const DS = { [D.id]: D, capitol: rd("content", "dialogs", "capitol.json") };
  const R = new Map(rd("content", "resources.json").resources.map((r) => [r.id, r]));
  const temes = new Map(rd("content", "temes.json").temes.map((t) => [t.id, t]));
  const errors = [];
  const check = async (name, fn) => { try { await fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } };

  // A student walks the dialog choosing at random (fixed seed, so the test always does the same).
  let seed = 12345;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  // the level test (chapter 0): two questions per level, all well done up to the level, then a level not passed
  // (each question as js/io/retorn.js leaves it: what the sibling sent, plus bona and codis)
  const prova = (k) => Array.from({ length: 3 * Math.min(k + 1, 5) }, (_, i) => ({ encert: i < 3 * k, intents: 1, ajuda: false, errors: [], bona: i < 3 * k, codis: [], nivell: Math.floor(i / 3) + 1 }));
  const answerFor = (w) => ("answer" in w ? { answer: w.answer } : "font" in w ? { score: 0.5, font: w.font } : "nivell" in w ? { preguntes: prova(w.nivell.min), nivell: w.nivell.min } : "score" in w ? { score: w.score.min } : { codes: { [w.code]: 2 } });
  function sessio(model, day) {
    const ctx = { day, temes, R, dialegs: DS };
    let m = C.inicia(D, model, ctx);
    for (let k = 0; k < 80; k++) {
      const D = (m.convo && DS[m.convo.dialog]) || DS[Object.keys(DS)[0]];
      // every state the engine makes passes the rich code's strict check (so a code can be made at any moment)
      if (!modelValid({ ...nouModel(), ...m })) throw new Error(`un model de l'engine no passa modelValid (${day}, pas ${k})`);
      const it = C.torn(D, R, m, temes);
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

  // 400 students walk the dialog at random; after each session the work travels by code to «another computer» and
  // the next session continues from there. (Until page version 43 this was the short code of version 1, removed in
  // version 44: audit v39 B10.)
  let maxLen = 0, n = 0;
  await check("anada i tornada", async () => {
    for (let student = 0; student < 400; student++) {
      let m = nouModel();
      const sessions = 1 + rnd(DIES.length);
      for (let k = 0; k < sessions; k++) {
        m = sessio(m, DIES[k]);
        const code = await codificaRic(m);
        maxLen = Math.max(maxLen, code.length); n++;
        const back = await descodificaRic(code, nouModel);
        if (back.error) throw new Error(`alumne ${student}, sessió ${k}: ${back.error}`);
        assert.strictEqual(back.model.nSessions, m.nSessions);
        for (const [id, s] of Object.entries(m.skills)) assert.strictEqual(estat(back.model.skills[id], back.model.calib), estat(s, m.calib), id);
        assert.strictEqual(await codificaRic(back.model), code, "tornar a codificar dona el mateix codi");
        m = back.model; // the next session continues from the code, as on another computer
      }
    }
  });

  await check("memòria del navegador", () => {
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
    // audit v39 B6: what cannot be read is kept aside (once), and a newer schema is never written over
    const s2 = fals(), st2 = creaStore(s2);
    s2.setItem(CLAU, "{trencat");
    assert.deepStrictEqual([st2.carrega(), st2.problema, s2.getItem(COPIA)], [null, "trencat", "{trencat"], "JSON trencat: còpia");
    s2.setItem(CLAU, JSON.stringify({ ...m, skills: null }));
    assert.deepStrictEqual([st2.carrega(), st2.problema, s2.getItem(COPIA)], [null, "trencat", "{trencat"], "forma equivocada; la primera còpia es manté");
    assert.ok(st2.desa(m), "després d'una còpia, es pot desar");
    assert.deepStrictEqual(st2.carrega(), m, "un model bo passa la comprovació");
    assert.strictEqual(st2.problema, null);
    const nou = JSON.stringify({ ...m, schema: 99 });
    s2.setItem(CLAU, nou);
    assert.deepStrictEqual([st2.carrega(), st2.problema], [null, "nou"], "esquema més nou");
    assert.strictEqual(st2.desa(nouModel()), false, "no s'hi escriu al damunt");
    assert.strictEqual(s2.getItem(CLAU), nou, "la feina de la versió nova es manté");
    st2.esborra();
    assert.ok(st2.desa(m), "«Començar de nou»: torna a desar");
    // lenient: work saved by older versions (a question with only {bona, codis}) is not broken
    const vell2 = { ...m, avui: { day: "2026-12-10", done: [{ resource: "x", preguntes: [{ bona: true, codis: [] }] }] } };
    s2.setItem(CLAU, JSON.stringify(vell2));
    assert.deepStrictEqual([st2.carrega(), st2.problema], [vell2, null], "una pregunta d'una versió antiga es llegeix");
    // a field no older version saved comes with its blank value: the model returned is the one checked
    const { dema, ...senseDema } = m;
    s2.setItem(CLAU, JSON.stringify({ ...senseDema, historial: undefined }));
    const llegit = st2.carrega();
    assert.deepStrictEqual([llegit.dema, llegit.historial, st2.problema], [null, [], null], "els camps que falten, buits");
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
    // the sessions of a closed season are kept in short, as the code carries them; the season under way, whole
    const s4 = fals(), st4 = creaStore(s4);
    const dues = sessio(sessio(nouModel(), DIES[0]), DIES[1]);
    const [a, b] = dues.sessions;
    a.temporada = 1;
    b.temporada = 2;
    b.day = "2027-01-20"; // 14 days or more after it: the last 14 days stay whole
    const tancat = { ...dues, historial: [{ n: 1, tema: "equacions", inici: a.day, fi: a.day, estat: "acabada" }] };
    assert.ok(st4.desa(tancat));
    const desat = st4.carrega();
    assert.deepStrictEqual([desat.sessions[0].resum, desat.sessions[0].done, desat.sessions[0].day], [true, undefined, a.day], "la temporada tancada, en curt");
    assert.deepStrictEqual(desat.sessions[1], b, "la temporada en marxa, sencera");
    assert.ok(Array.isArray(tancat.sessions[0].done), "el model de la pàgina no es toca");
    assert.ok(st4.desa(desat));
    assert.deepStrictEqual(st4.carrega(), desat, "desar-ho una altra vegada no hi canvia res");
  });

  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exitCode = 1;
  } else console.log(`Memòria i codi correctes: ${n} codis d'anada i tornada (400 alumnes, fins a ${DIES.length} sessions), el més llarg de ${maxLen} caràcters.`);
})();
