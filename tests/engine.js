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
  const { tempsActiu } = await load("temps.js");
  const C = await load("conversation.js");
  // The engine's mechanics (matching, «pocs», «Ara no», the series, time…) on the first-day dialog as it was up to page
  // version 51, frozen in tests/fixtures: since version 52 the real first day is only chapter 0 (tests/primer-dia.mjs)
  const D = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "primer-dia.json"), "utf8"));
  const R = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8")).resources.map((r) => [r.id, r]));
  const temes = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "temes.json"), "utf8")).temes.map((t) => [t.id, t]));
  const ctx = { day: "2026-12-10", temes };
  const errors = [];
  const check = (name, fn) => { try { fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } };

  // 1. Purity: the engine reads no screen, storage, network, clock or chance, and imports nothing outside js/engine.
  for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith(".js"))) {
    const src = fs.readFileSync(path.join(DIR, f), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    for (const bad of ["document", "window", "localStorage", "fetch(", "Date", "Math.random", "XMLHttpRequest"])
      if (src.includes(bad)) errors.push(`${f}: an engine module may not use ${bad}`);
    for (const m of src.matchAll(/from\s+["']([^"']+)["']/g)) if (!/^\.\/[a-z-]+\.js(\?v=\d+)?$/.test(m[1])) errors.push(`${f}: imports ${m[1]}`);
  }

  // 2. Every path of the dialog, walked by the engine: it must reach the end, choose the intended result, leave no
  //    {…} in the final text, record the session, and never change the model it receives.
  // the level test (chapter 0): two questions per level, all well done up to the level, then a level not passed
  const prova = (k) => Array.from({ length: 3 * Math.min(k + 1, 5) }, (_, i) => ({ bona: i < 3 * k, codis: [], nivell: Math.floor(i / 3) + 1 }));
  const answerFor = (w) => ("answer" in w ? { answer: w.answer } : "font" in w ? { score: 0.5, font: w.font } : "nivell" in w ? { preguntes: prova(w.nivell.min), nivell: w.nivell.min } : "score" in w ? { score: w.score.min } : { codes: { [w.code]: 3 } });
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
    assert.ok(C.coincideix({ code: "EQ_PLANTEIG" }, { codes: { EQ_PLANTEIG: 2, GEN_CALCUL: 2 } }), "empatats: tots dos hi coincideixen");
    assert.ok(!C.coincideix({ code: "EQ_PLANTEIG" }, { codes: {} }));
    assert.deepStrictEqual(C.maxims({}), []);
    assert.deepStrictEqual(C.maxims({ A: 1, B: 3, C: 3 }), ["B", "C"]);
    assert.deepStrictEqual(C.resum([]), { score: 0, codes: {} });
    assert.deepStrictEqual(C.resum([{ bona: true, codis: [] }, { bona: false, codis: ["X", "Y"] }, { bona: false, codis: ["X"] }, { bona: true }]),
      { score: 0.5, codes: { X: 2, Y: 1 } });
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
    // the activity declined is kept with the session, for the teacher's analyser
    const recurs = D.nodes.actPar.activity.resource;
    assert.deepStrictEqual(m.avui.rebutjades, [recurs]);
    let x = m;
    for (let k = 0; k < 6 && !(x.sessions || []).length; k++) x = C.tria(D, x, 0, ctx);
    assert.deepStrictEqual(x.sessions.at(-1).rebutjades, [recurs], "la sessió desada se'ls queda");
  });
  const DC = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "dialogs", "capitol.json"), "utf8"));
  const DS = { "primer-dia": D, capitol: DC };
  // a season under way: 3r, level test up to level 2, 9 chapters (the first day, primer-dia)
  const ambTemporada = (T) => {
    let m = C.inicia(D, nouModel(), T);
    for (const i of [0, 0, 0, 1, 0]) m = C.tria(D, m, i, T); // inici, 3r, un professor, sense calculadora, Equacions
    assert.match(C.torn(D, R, m).text, /temporada 1/, "{temporada}");
    m = C.tria(D, m, 0, T);
    m = C.retorn(D, R, C.obre(D, R, m, "T"), { preguntes: prova(2) }, T);
    return C.tria(D, m, 1, T); // 9 capítols
  };
  const tandaDe = (n, bones) => ({ preguntes: Array.from({ length: n }, (_, i) => ({ bona: i < bones, codis: [] })), visible: 480, pauses: [] });
  check("la sèrie (pas 4): un capítol en acabar, el director's cut, la temporada aturada i el curs nou", () => {
    const T = { day: "2026-12-10", temes, R, pausaConversa: 3 };
    let m = ambTemporada(T);
    const sessio = (dia, minuts) => {
      const ctx2 = { ...T, day: dia };
      const DD = C.triaDialeg(DS, m, dia);
      let x = C.inicia(DD, m, ctx2);
      x.avui.done.push({ resource: "op.equacions.n1", visible: minuts * 60, pauses: [] });
      x = { ...x, convo: { dialog: DD.id, node: "tancament", path: ["tancament"] } };
      return C.tria(DD, x, 0, ctx2);
    };
    assert.strictEqual(C.triaDialeg(DS, m, "2026-12-11").id, "capitol", "amb la temporada en marxa, el diàleg dels capítols");
    assert.strictEqual(C.inicia(DC, m, { ...T, day: "2026-12-11" }).convo.node, "hola");
    m = sessio("2026-12-11", 20);
    assert.deepStrictEqual([m.convo.node, m.avui.capitol, m.temporada.fets.length], ["fi", { estat: "nou", n: 1, de: 9 }, 1]);
    assert.ok(m.sessions[m.sessions.length - 1].minutsActius >= 20);
    m = sessio("2026-12-11", 5);
    assert.deepStrictEqual(m.avui.capitol, { estat: "tall", n: 1, de: 9 }, "la segona sessió del dia");
    m = sessio("2026-12-14", 5);
    assert.deepStrictEqual(m.avui.capitol, { estat: "no", n: 2, de: 9 }, "massa curta");
    // 14 dies sense capítol: la Maryam pregunta; «Continuem» torna a comptar els dies
    const d29 = { ...T, day: "2026-12-29" };
    const at29 = C.inicia(DC, m, d29);
    assert.strictEqual(at29.convo.node, "aturada");
    const segueix = C.tria(DC, at29, 0, d29);
    assert.deepStrictEqual([segueix.convo.node, segueix.temporada.represa], ["temps", "2026-12-29"]);
    assert.strictEqual(C.inicia(DC, segueix, { ...T, day: "2026-12-30" }).convo.node, "hola");
    const torna = C.tria(DC, at29, 1, d29);
    assert.deepStrictEqual([torna.convo.node, torna.temporada.n, torna.temporada.capitols, torna.historial[0].estat], ["reinici", 2, null, "no-acabada"], "tornar a començar: la temporada 2");
    assert.match(C.torn(DC, R, torna).text, /temporada 2/);
    assert.strictEqual(C.triaDialeg(DS, torna, "2026-12-29").id, "primer-dia", "la temporada 2 comença pel capítol 0");
    assert.strictEqual(C.inicia(D, torna, d29).convo.node, "temporada");
    // un curs nou tanca la temporada
    assert.strictEqual(C.triaDialeg(DS, m, "2027-09-14").id, "primer-dia");
    const nou = C.inicia(D, m, { ...T, day: "2027-09-14" });
    assert.deepStrictEqual([nou.convo.node, nou.temporada, nou.historial[0].estat], ["cursNou", null, "curs-nou"]);
  });
  const copiaDe = (o) => JSON.parse(JSON.stringify(o));
  check("el pla del capítol (pas 4b): el nivell que toca, «Mira com es resol», el pas següent i el temps", () => {
    const T = { day: "2026-12-10", temes, R, pausaConversa: 3 };
    const m0 = ambTemporada(T); // nivell inicial 2: toca el 3 (la x als dos costats)
    // the algebraic language already mastered: since version 52 it would take the day's last set (D2, tests/capitols.mjs)
    m0.skills = { ...m0.skills, "alg.traduir": { st: "mastered", hyp: null, self: null, ev: [], errs: {} } };
    // chapter 2: chapter 1 repeats the level the test passed (repeteixDarrer on every topic since version 98, A1),
    // checked in tests/capitols.mjs
    m0.temporada.fets = [{ day: "2026-12-10", minuts: 20, talls: 0 }];
    const dia = { ...T, day: "2026-12-11" };
    const comenca = (m, minuts) => C.tria(DC, C.tria(DC, C.inicia(DC, m, dia), 0, dia), [15, 30].indexOf(minuts), dia);
    let m = comenca(m0, 30);
    let it = C.torn(DC, R, m);
    assert.deepStrictEqual([m.convo.node, it.resource, it.returns], ["veure", "op.resolucio.equacions2", false], "un nivell nou: primer, com es resol");
    m = C.retorn(DC, R, C.obre(DC, R, m, "T"), { answer: "fet" }, dia);
    it = C.torn(DC, R, m);
    assert.deepStrictEqual([m.convo.node, it.resource, it.label], ["practica", "op.equacions.n2", "Equacions amb la incògnita als dos costats · 5 equacions · uns 8 minuts"]);
    const be = C.retorn(DC, R, C.obre(DC, R, m, "T"), tandaDe(5, 4), dia);
    assert.ok(be.avui.done[1].minut >= 8, "quan s'ha acabat, en minuts actius de la sessió (la barra de progrés)");
    // operacions marks every equation of a set with its level in guia mode, and repas sends hints: for the analyser
    // only, the same set must take Maryam to exactly the same place
    const marcada = tandaDe(5, 4);
    marcada.preguntes.forEach((p, i) => Object.assign(p, { nivell: [3, 1, 3, 2, 3][i], pistes: i, opcions: i > 2, errors: i > 3 ? ["PAS_PARENTESI"] : [] }));
    const beMarcada = C.retorn(DC, R, C.obre(DC, R, m, "T"), marcada, dia);
    assert.deepStrictEqual([beMarcada.convo, beMarcada.skills, beMarcada.temporada], [be.convo, be.skills, be.temporada], "el nivell de cada equació no decideix res");
    assert.deepStrictEqual([be.convo.node, be.skills["alg.eq1.dos-membres"].ev.map((e) => e.r)], ["be", ["ok"]], "4 de 5: evidència ok sobre les destreses del nivell");
    const seg = C.tria(DC, be, 0, dia);
    assert.deepStrictEqual([seg.convo.node, C.torn(DC, R, seg).resource], ["seguent", "op.equacions.n3"], "després, el pas següent");
    const fet2 = C.retorn(DC, R, C.obre(DC, R, seg, "T"), tandaDe(5, 2), dia);
    assert.strictEqual(fet2.convo.node, "provat");
    // since page version 57 by the minutes used (18 of 30): one more set of the level fits (David's bug:
    // a set done in 2 minutes ended a 15-minute session); before, «30 minuts: dues tandes i prou»
    const tercera = C.tria(DC, fet2, 0, dia);
    assert.deepStrictEqual([tercera.convo.node, tercera.avui.usats], ["practica2", 18], "30 minuts, 18 usats: encara una tanda");
    // malament: com es resol una altra vegada (directament, «Aquesta tanda t'ha costat. Mira com es resol…»: version
    // 39, audit v38 B5), i una segona tanda; si tampoc, ho deixem
    const mal = C.retorn(DC, R, C.obre(DC, R, m, "T"), tandaDe(5, 2), dia);
    assert.deepStrictEqual([mal.convo.node, mal.skills["alg.eq1.dos-membres"].ev.map((e) => e.r)], ["reveure", ["gap"]]);
    let x = mal;
    assert.deepStrictEqual([x.convo.node, C.torn(DC, R, x).resource], ["reveure", "op.resolucio.equacions2"]);
    x = C.retorn(DC, R, C.obre(DC, R, x, "T"), { answer: "fet" }, dia);
    assert.deepStrictEqual([x.convo.node, C.torn(DC, R, x).resource], ["repeteix", "op.equacions.n2"]);
    x = C.retorn(DC, R, C.obre(DC, R, x, "T"), tandaDe(5, 1), dia);
    assert.strictEqual(x.convo.node, "deixem");
    assert.strictEqual(C.tria(DC, x, 0, dia).dema, "les equacions on et vas encallar");
    // 15 minuts: una sola tanda; el nivell ja vist: sense «Mira com es resol» (since review «Coherència» R1 «vist» is
    // the worked example seen this season, so the earlier session is closed first, as the end screen does)
    const tancada = { ...be, sessions: [...be.sessions, { ...be.avui, fi: 1 }], avui: null };
    let q = comenca(tancada, 15);
    assert.strictEqual(q.convo.node, "practica", "ja l'ha treballat: directament a practicar");
    q = C.retorn(DC, R, C.obre(DC, R, q, "T"), tandaDe(5, 5), dia);
    // (since page version 62 the end of the day checks a level the test only assumed: audit E2)
    const q2 = C.tria(DC, q, 0, dia);
    assert.deepStrictEqual([q2.convo.node, C.torn(DC, R, q2).suposat], ["repas", true], "15 minuts: una tanda, i el pas suposat es comprova");
    // el nivell 5 dominat a mitges: a partir del 5, el full de repàs en sessions de 30 o més, un cop per temporada
    // (the problems with the student's yes since version 52, D3: answered the day before)
    const alt = { ...be, temporada: { ...be.temporada, nivellInicial: 4, preguntats: { 6: { r: "si", day: "2026-12-10" } } } };
    let r = comenca(alt, 30);
    assert.strictEqual(C.torn(DC, R, r).resource, "op.resolucio.equacions4");
    r = C.retorn(DC, R, C.obre(DC, R, r, "T"), { answer: "no" }, dia);
    r = C.retorn(DC, R, C.obre(DC, R, r, "T"), tandaDe(5, 5), dia);
    r = C.tria(DC, r, 0, dia);
    assert.deepStrictEqual([r.convo.node, C.torn(DC, R, r).resource], ["seguent", "op.equacions.n5"], "després del 5, el pas 6 (versió 97, E3)");
    const senseFull = C.tria(DC, C.retorn(DC, R, C.obre(DC, R, r, "T"), tandaDe(10, 9), dia), 0, dia);
    assert.notStrictEqual(senseFull.convo.node, "consolida", "el pas 5 tot just començat: el full espera que estigui dominat");
    const mestre = copiaDe(r);
    for (const s of temes.get("equacions").nivells.find((l) => l.n === 5).skills) mestre.skills[s] = { st: "mastered", hyp: null, self: null, ev: [{ day: "2026-12-10", r: "ok" }, { day: "2026-12-11", r: "ok" }], errs: {} };
    mestre.avui.minutes = 45; // after two sets of 8 minutes, the sheet's 15 no longer fit in 30
    r = C.tria(DC, C.retorn(DC, R, C.obre(DC, R, mestre, "T"), tandaDe(10, 9), dia), 0, dia);
    assert.deepStrictEqual([r.convo.node, C.torn(DC, R, r).resource], ["consolida", "repas.full5.primer_grau"]);
    // tots els nivells dominats: la temporada ja està feta (P11)
    const tot = { ...be, temporada: { ...be.temporada, nivellInicial: 7 } };
    assert.strictEqual(comenca(tot, 30).convo.node, "final", "tot dominat: la prova final, ja (P11)");
  });
  check("el final de la temporada (pas 5): la prova final a l'últim capítol, les coses noves i la temporada a l'historial", () => {
    const T = { day: "2026-12-10", temes, R, pausaConversa: 3 };
    const m0 = ambTemporada(T); // nivell inicial 2, 9 capítols
    const dia = { ...T, day: "2027-01-20" };
    const fets = (k) => Array.from({ length: k }, (_, i) => ({ day: `2027-01-${String(10 + i).padStart(2, "0")}`, minuts: 20, talls: 0 }));
    // the priority (D2, version 52) answered the day before: not asked today
    // levels 3 and 4 shown by sets: since page version 62 only those are announced («Això ja ho saps fer: …», audit E2)
    const dom = { st: "mastered", hyp: null, self: null, ev: [{ day: "2027-01-12", r: "ok" }, { day: "2027-01-13", r: "ok" }], errs: {} };
    const sk = { ...m0.skills, "alg.eq1.dos-membres": dom, "alg.eq1.parentesis": dom };
    const amb = (k) => ({ ...m0, skills: sk, temporada: { ...m0.temporada, fets: fets(k), prioritat: { r: "tema", day: "2027-01-19" }, tria: { r: "igual", day: "2027-01-19" } } });
    const comenca = (m, minuts) => C.tria(DC, C.tria(DC, C.inicia(DC, m, dia), 0, dia), [15, 30].indexOf(minuts), dia);
    assert.strictEqual(comenca(amb(7), 30).convo.node, "veure", "el capítol 8 de 9: encara no");
    let m = comenca(amb(8), 30);
    let it = C.torn(DC, R, m);
    assert.deepStrictEqual([m.convo.node, it.resource], ["final", "op.equacions.prova"], "el capítol 9 de 9: la prova final");
    assert.match(it.text, /Últim capítol de la temporada/);
    m = C.retorn(DC, R, C.obre(DC, R, m, "T"), { preguntes: prova(4), visible: 600, pauses: [] }, dia);
    assert.deepStrictEqual([m.convo.node, m.temporada.nivellFinal, m.temporada.novetats.length], ["acabada", 4, 2]);
    it = C.torn(DC, R, m);
    assert.match(it.text, /Això ja ho saps fer: equacions amb la incògnita als dos costats i equacions de 1r grau amb parèntesis\./);
    assert.doesNotMatch(it.text, /nivell/, "cap nivell a la vista de l'alumne (B1)");
    assert.match(C.torn(DC, R, { ...m, vocab: "simple" }).text, /^\\bHem acabat les sessions d'aquest tema\./);
    m = C.tria(DC, m, 0, dia); // Gràcies!
    m.avui.done.push({ resource: "op.equacions.n2", visible: 900, pauses: [] });
    m = C.tria(DC, m, 0, dia); // tancament → fi
    assert.strictEqual(m.temporada, null, "la temporada es tanca en acabar la sessió");
    const h = m.historial[m.historial.length - 1];
    assert.deepStrictEqual([h.estat, h.fets, h.nivellInicial, h.nivellFinal, h.guany, h.novetats.length], ["acabada", 9, 2, 4, 0.4, 2]);
    assert.strictEqual(m.avui.capitol.n, 9, "l'últim capítol també compta");
    // (since page version 57 the end text is only «La sessió d'avui s'ha acabat…»: tomorrow's plan is kept for «Hola de nou!»)
    assert.strictEqual(m.dema, null, "un tema nou: no es promet res");
    // la sessió següent: el perfil i el tema (primer-dia), i la temporada 2 amb el seu capítol 0
    const d2 = { ...T, day: "2027-01-21" };
    assert.strictEqual(C.triaDialeg(DS, m, d2.day).id, "primer-dia");
    let n2 = C.inicia(D, m, d2);
    assert.strictEqual(n2.convo.node, "curs");
    for (const i of [0, 0, 1, 0]) n2 = C.tria(D, n2, i, d2); // 3r, un professor, sense calculadora, Equacions
    assert.deepStrictEqual([n2.convo.node, n2.temporada.n], ["temporada", 2]);
    // sense res nou (la prova no arriba més amunt): cap fracàs a la vista, només l'esforç (B4)
    let z = C.retorn(DC, R, C.obre(DC, R, comenca({ ...amb(8), skills: m0.skills }, 30), "T"), { preguntes: prova(1) }, dia);
    assert.deepStrictEqual([z.temporada.nivellFinal, z.temporada.novetats], [1, []], "el professor veu la xifra tal com és; l'alumne, res de nou");
    assert.match(C.torn(DC, R, z).text, /Has treballat molt/);
    // si l'alumne només diu com li ha anat: no hi ha mesura
    z = C.retorn(DC, R, C.obre(DC, R, comenca(amb(8), 30), "T"), { score: 1, font: "alumne" }, dia);
    assert.deepStrictEqual([z.convo.node, z.temporada.nivellFinal, z.temporada.provaFinal], ["acabada", null, "2027-01-20"], "sense mesura, sense nivell final");
  });
  check("capítols a l'atzar: 200 alumnes, 25 sessions cadascun, sense errors i sempre fins al final", () => {
    let llavor = 7;
    // today's first day: a finished topic's visits go there to choose another one
    const Dv = { ...DS, "primer-dia": JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "dialogs", "primer-dia.json"), "utf8")), manteniment: JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "dialogs", "manteniment.json"), "utf8")) };
    const atzar = (n) => { llavor = (llavor * 1103515245 + 12345) % 2147483648; return llavor % n; };
    for (let a = 0; a < 200; a++) {
      let m = ambTemporada({ day: "2026-12-10", temes, R, pausaConversa: 3 });
      if (atzar(2)) m = { ...m, temporada: { ...m.temporada, nivellInicial: atzar(6) } };
      for (let s = 0; s < 25; s++) {
        const dia = { day: `2027-01-${String(1 + s).padStart(2, "0")}`, temes, R, pausaConversa: 3, dialegs: Dv };
        m = C.inicia(C.triaDialeg(Dv, m, dia.day), m, dia);
        for (let pas = 0; pas < 60; pas++) {
          const DD = Dv[m.convo.dialog];
          const it = C.torn(DD, R, m);
          if (it.t === "end") break;
          if (it.t === "activity") {
            if (atzar(10) === 0) { m = C.rebutja(DD, m, dia); continue; }
            m = C.obre(DD, R, m, "T");
            m = C.retorn(DD, R, m, it.returns ? (atzar(8) === 0 ? { score: [1, 0.8, 0.4][atzar(3)], font: "alumne" } : tandaDe(5, atzar(6))) : { answer: atzar(2) ? "fet" : "no" }, dia);
          } else m = C.tria(DD, m, atzar(it.options.length), dia);
          if (pas === 59) throw new Error(`alumne ${a}, sessió ${s}: no s'acaba (${m.convo.node})`);
        }
        if (!m.temporada) break; // tornar a començar: la propera, el capítol 0 (primer-dia)
      }
    }
  });
  check("perfil, temps i calibratge", () => {
    let m = C.inicia(D, nouModel(), ctx);
    m = C.tria(D, m, 0, ctx); // inici → curs
    assert.strictEqual(m.convo.node, "curs");
    m = C.tria(D, m, 1, ctx); // 4t d'ESO
    assert.strictEqual(m.convo.node, "docent4", "un professor o una professora (C7, versió 49)");
    m = C.tria(D, m, 1, ctx); // una professora
    assert.strictEqual(m.profile.docent, "professora");
    assert.strictEqual(m.convo.node, "itinerari", "a 4t, A o B");
    m = C.tria(D, m, 1, ctx); // Matemàtiques B
    m = C.tria(D, m, 1, ctx); // no tinc calculadora
    m = C.tria(D, m, 0, ctx); // Equacions: la temporada 1
    assert.deepStrictEqual([m.temporada.n, m.temporada.tema, m.temporada.inici], [1, "equacions", "2026-12-10"]);
    m = C.tria(D, m, 0, ctx); // «D'acord» → capítol 0: la prova de nivell
    assert.strictEqual(m.convo.node, "actZero");
    const ambProva = C.retorn(D, R, C.obre(D, R, m, "T"), { preguntes: prova(3) }, ctx);
    assert.deepStrictEqual([ambProva.convo.node, ambProva.temporada.nivellInicial], ["durada", 3], "la prova arriba al nivell 3");
    const totes = C.retorn(D, R, C.obre(D, R, m, "T"), { preguntes: prova(5) }, ctx);
    assert.deepStrictEqual([totes.convo.node, totes.temporada.nivellInicial], ["z6", 5], "totes bé: falta el problema");
    assert.strictEqual(C.tria(D, totes, 0, ctx).temporada.nivellInicial, 6, "i el problema també: nivell 6");
    // la prova no ha tornat i l'alumne diu com li ha anat: la Maryam li pregunta equació per equació
    m = C.retorn(D, R, C.obre(D, R, m, "T"), { score: 0.5, font: "alumne" }, ctx);
    assert.strictEqual(m.convo.node, "z1");
    m = C.tria(D, m, 0, ctx); // z1: sí
    m = C.tria(D, m, 0, ctx); // z2: sí
    m = C.tria(D, m, 1, ctx); // z3: no → nivell 2
    assert.deepStrictEqual([m.convo.node, m.temporada.nivellInicial, m.temporada.maxim], ["durada", 2, 7]);
    assert.deepStrictEqual([m.skills["alg.eq1.dos-passos"].hyp, m.skills["alg.eq1.dos-membres"].hyp], ["claims", "suspect"]);
    assert.match(C.torn(D, R, m).text, /temporada de \\b12 capítols\\b/, "falten 5 nivells (l'escala de 7 passos, versió 97): 12 capítols");
    assert.match(C.torn(D, R, { ...m, vocab: "simple" }).text, /12 sessions/, "les paraules senzilles");
    assert.strictEqual(C.torn(D, R, { ...m, vocab: "simple" }).options[1].text, "9 sessions");
    m = C.tria(D, m, 1, ctx); // 9 capítols
    assert.strictEqual(m.temporada.capitols, 9);
    m = C.tria(D, m, 2, ctx); // 45 minuts
    assert.deepStrictEqual(m.profile, { curs: "4eso", calc: "cap", itinerari: "B", docent: "professora" });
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
  check("resultat que no encaixa: practicar-ho un cop més", () => {
    let m = C.inicia(D, nouModel(), ctx);
    m = at(m, "actEq");
    m = C.retorn(D, R, C.obre(D, R, m, "T"), { score: 0.4, codes: { GEN_CALCUL: 3 } }, ctx);
    assert.strictEqual(m.convo.node, D.defaults.noMatch.to);
    assert.strictEqual(C.torn(D, R, m).options[0].text, "Practiquem-ho");
    m = C.tria(D, m, 0, ctx);
    assert.strictEqual(m.convo.node, "actEq", "torna a la mateixa activitat");
    m = C.retorn(D, R, C.obre(D, R, m, "T"), { score: 0.4 }, ctx);
    assert.strictEqual(m.convo.node, D.defaults.decline.to, "el segon cop, tanca");
    const n = C.tria(D, C.retorn(D, R, at(C.inicia(D, nouModel(), ctx), "actPar"), { score: 0.1 }, ctx), 1, ctx);
    assert.strictEqual(n.convo.node, "tancament", "«Ho deixem aquí»");
  });
  // Del principi fins a «temps»: 3r, calculadora, Equacions, la prova de nivell (nivell 0), 6 capítols
  const finsTemps = () => {
    let m = C.inicia(D, nouModel(), ctx);
    for (const i of [0, 0, 0, 0, 0, 0]) m = C.tria(D, m, i, ctx);
    m = C.retorn(D, R, C.obre(D, R, m, "T"), { preguntes: prova(0) }, ctx);
    return C.tria(D, m, 0, ctx);
  };
  check("el temps triat", () => {
    // la prova de nivell ja n'ha gastat 8: amb 15 minuts, el repàs (10) ja no hi cap
    let m = finsTemps();
    assert.strictEqual(m.convo.node, "temps");
    for (const i of [0, 0, 1]) m = C.tria(D, m, i, ctx); // 15 minuts, equacions, «Ho he fet a classe…» → repas (10 min)
    assert.strictEqual(m.convo.node, D.defaults.noTime.to);
    assert.strictEqual(m.dema, D.defaults.noTime.tomorrow);
    // amb 30: el repàs sí (8 + 10), però després les equacions de dos passos (8 més) ja no
    m = finsTemps();
    for (const i of [1, 0, 1]) m = C.tria(D, m, i, ctx);
    assert.strictEqual(m.convo.node, "actRepas");
    m = C.retorn(D, R, C.obre(D, R, m, "T"), { codes: { EQ_TRANSPOSICIO_SIGNE: 3 } }, ctx); // → diagT
    m = C.tria(D, m, 0, ctx); // «D'acord» → actTransp (8 min): 8 + 10 + 8 = 26, hi cap
    assert.strictEqual(m.convo.node, "actTransp", "amb 30 minuts hi cap");
    let k = finsTemps();
    for (const i of [2, 0, 1]) k = C.tria(D, k, i, ctx); // 45 minuts
    k = C.tria(D, C.retorn(D, R, C.obre(D, R, k, "T"), { codes: { EQ_TRANSPOSICIO_SIGNE: 3 } }, ctx), 0, ctx);
    assert.strictEqual(k.convo.node, "actTransp", "amb 45 minuts sí que hi cap");
  });
  check("models desats per la versió 1 (sense usats ni repetides)", () => {
    let m = at(C.inicia(D, nouModel(), ctx), "actEq");
    delete m.avui.usats; delete m.avui.repetides;
    m = C.retorn(D, R, m, { score: 0.2 }, ctx);
    m = C.tria(D, m, 0, ctx);
    assert.strictEqual(m.convo.node, "actEq");
  });
  // Results sent back by a sibling (js/io/retorn.js has already turned each question into { bona, codis }).
  const P = (bona, ...codis) => ({ encert: bona, intents: 1, ajuda: false, segons: 30, errors: [], bona, codis });
  const web = (preguntes, extra = {}) => ({ font: "web", app: "operacions", act: "equacions", durada: 420, visible: 400, pauses: [], preguntes, ...extra });
  check("resultat d'un web germà", () => {
    const m0 = C.obre(D, R, at(C.inicia(D, nouModel(), ctx), "actEq"), "T");
    let m = C.retorn(D, R, m0, web([P(true), P(true), P(true), P(true), P(true)]), ctx);
    assert.strictEqual(m.convo.node, "eqBe");
    assert.deepStrictEqual(m.skills["alg.eq1.dos-membres"].ev.map((e) => e.r), ["ok"]);
    assert.strictEqual(m.avui.usats, 7, "el temps que de debò ha durat: 420 s són 7 minuts");
    assert.strictEqual(m.avui.done[0].preguntes.length, 5, "les preguntes queden apuntades");
    m = C.retorn(D, R, m0, web([P(true), P(true), P(true), P(false, "EQ_TRANSPOSICIO_SIGNE", "EQ_TRANSPOSICIO_SIGNE"), P(false, "GEN_CALCUL")]), ctx);
    assert.strictEqual(m.convo.node, "eqFalsa", "3 de 5, i l'error que més surt és el del signe en passar termes");
    m = C.retorn(D, R, m0, web([P(true), P(true), P(false)]), ctx); // 3: the minimum of a set of 5 (version 39)
    assert.strictEqual(m.convo.node, D.defaults.noMatch.to, "cap error conegut i no totes bé: «Ho tinc apuntat…»");
  });
  check("un error que val per dos codis: decideix l'ordre del diàleg", () => {
    // repas PARENTESI_NO_DISTRIBUIT is ENT_MENYS_PARENTESI and ALG_DISTRIB_INCOMPLETA: tied, and the dialog names the first
    const m0 = C.obre(D, R, at(C.inicia(D, nouModel(), ctx), "actRepas"), "T");
    const dos = ["ENT_MENYS_PARENTESI", "ALG_DISTRIB_INCOMPLETA"];
    const m = C.retorn(D, R, m0, web([P(false, ...dos), P(true), P(false, ...dos)], { app: "repas", act: "full5.primer_grau" }), ctx);
    assert.strictEqual(m.convo.node, "diagP");
  });
  check("massa pocs exercicis (C2)", () => {
    const rep = (ps) => web(ps, { app: "repas", act: "full5.primer_grau" });
    const m0 = C.obre(D, R, at(C.inicia(D, nouModel(), ctx), "actRepas"), "T");
    let m = C.retorn(D, R, m0, rep([P(true), P(true)]), ctx);
    assert.strictEqual(m.convo.node, D.defaults.pocs.to);
    assert.strictEqual(m.convo.parcial.preguntes.length, 2);
    m = C.tria(D, m, 0, ctx); // «Sí, en faig més»
    assert.strictEqual(m.convo.node, "actRepas", "torna a la mateixa activitat");
    m = C.retorn(D, R, C.obre(D, R, m, "U"), rep([P(true)]), ctx);
    assert.strictEqual(m.convo.node, "repasBe", "2 + 1 = 3, totes ben fetes: «Bona feina!»");
    assert.ok(!m.convo.parcial);
    assert.strictEqual(m.avui.done.length, 2, "les dues visites queden apuntades");
    let k = C.tria(D, C.retorn(D, R, m0, rep([P(true)]), ctx), 0, ctx);
    k = C.retorn(D, R, C.obre(D, R, k, "U"), rep([]), ctx);
    assert.strictEqual(k.convo.node, D.defaults.decline.to, "encara massa pocs el segon cop: com «Ara no»");
    // a set of operacions (minim 3 since version 39, audit v38 B3): none or too few → asks for more, once
    const z0 = C.obre(D, R, at(C.inicia(D, nouModel(), ctx), "actEq"), "T");
    const z = C.retorn(D, R, z0, web([]), ctx);
    assert.strictEqual(z.convo.node, D.defaults.pocs.to, "cap pregunta d'una tanda de 5: en demana més");
    assert.strictEqual(C.retorn(D, R, z0, web([P(true)]), ctx).convo.node, D.defaults.pocs.to, "una sola pregunta no diu prou (no 100 %)");
    const y = C.retorn(D, R, C.obre(D, R, C.tria(D, z, 0, ctx), "U"), web([]), ctx);
    assert.strictEqual(y.convo.node, D.defaults.decline.to, "cap pregunta el segon cop: com «Ara no»");
    const n = C.tria(D, C.retorn(D, R, m0, rep([P(true)]), ctx), 1, ctx);
    assert.strictEqual(n.convo.node, "tancament", "«Ho deixem per a la propera sessió»");
  });
  check("problemes: la Maryam pregunta què ha costat (C3)", () => {
    const m0 = C.obre(D, R, at(C.inicia(D, nouModel(), ctx), "actProb"), "T");
    const m = C.retorn(D, R, m0, web([P(true), P(false), P(true), P(true), P(false)], { app: "repas", act: "full5.problemes" }), ctx);
    assert.strictEqual(m.convo.node, "probQue");
    assert.strictEqual(C.tria(D, m, 0, ctx).convo.node, "probPlant");
    assert.strictEqual(C.tria(D, m, 0, ctx).skills["alg.eq1.problemes"].hyp, "suspect");
    assert.strictEqual(C.tria(D, m, 1, ctx).convo.node, "probRes");
    assert.strictEqual(C.retorn(D, R, m0, { score: 0.4, font: "alumne" }, ctx).convo.node, "probQue", "també amb el «Com t'ha anat?»");
    assert.strictEqual(C.retorn(D, R, m0, web([P(true), P(true), P(true)], { app: "repas" }), ctx).convo.node, "probBe");
  });
  check("la sessió apunta quan comença, quan acaba i el seu rellotge", () => {
    let m = at(C.inicia(D, nouModel(), { day: "2026-12-11", ara: 1000 }), "tancament");
    m.avui.rellotge = { visible: 120, pauses: [75] };
    m = C.tria(D, m, 0, { day: "2026-12-11", ara: 9000 });
    assert.deepStrictEqual([m.sessions[0].inici, m.sessions[0].fi], [1000, 9000]);
    assert.deepStrictEqual(m.sessions[0].rellotge, { visible: 120, pauses: [75] });
  });
  check("temps actiu (barem)", () => {
    assert.strictEqual(tempsActiu({ visible: 600, pauses: [90, 400] }, 5), 500, "de la pausa de 400 s, en sobren 100");
    assert.strictEqual(tempsActiu({ visible: 600, pauses: [90, 400] }, 1), 230);
    assert.strictEqual(tempsActiu({ visible: 100, pauses: [900] }, 3), 0, "mai negatiu");
    assert.strictEqual(tempsActiu(null, 3), 0);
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
    // page version 49 (R3): the harder step is promised only when it is granted (a season, ≥ 80 % that day:
    // tests/capitols.mjs); the first day has no season, so the end says nothing more
    assert.ok(it.text.endsWith("les equacions amb parèntesis."), it.text);
    assert.strictEqual(m.sessions[0].feeling, "facil");
    assert.strictEqual(m.sessions[0].challenge, "up");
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
    // only what came after the last gap counts (audit v39 D2, David's decision)
    const ev = (...xs) => s(xs.map(([day, r]) => ({ day, r })));
    assert.strictEqual(estat(ev(["d1", "ok"], ["d2", "gap"], ["d3", "gap"], ["d4", "gap"], ["d5", "ok"]), cal0), "learning", "ok, gap, gap, gap, ok");
    assert.strictEqual(estat(ev(["d1", "ok"], ["d2", "gap"], ["d3", "ok"], ["d4", "ok"]), cal0), "mastered", "dos dies ok després del gap");
    assert.strictEqual(estat(ev(["d1", "ok"], ["d2", "gap"], ["d2", "ok"], ["d3", "learn"]), cal0), "learning", "un sol dia ok després del gap");
    assert.strictEqual(estat(ev(["d1", "ok"], ["d2", "ok"], ["d3", "gap"], ["d4", "ok"]), cal0), "learning", "els ok d'abans del gap no compten");
    const dom = (xs) => ({ ...ev(...xs), self: "domino" });
    assert.strictEqual(estat(dom([["d1", "ok"], ["d2", "gap"], ["d3", "ok"]]), cal5), "mastered", "domino: un dia ok després del gap");
    assert.strictEqual(estat(dom([["d1", "ok"], ["d2", "gap"], ["d3", "learn"]]), cal5), "learning", "domino: cap ok després del gap");
    assert.ok(!fiable({ agree: 4, total: 4 }) && fiable({ agree: 4, total: 5 }));
  });
  // An option that goes on in another dialog (`dialeg`) reaches its turn like any other: a turn with one answer only
  // (`saltaSiUna`) takes it there too, and a dialog that is not in ctx.dialegs is an error, not a silent stop.
  check("«dialeg»: el torn de l'altre diàleg, com qualsevol altre", () => {
    const u = { id: "u", start: "a", defaults: {}, nodes: { a: { type: "choose", text: "A", options: [{ text: "Endavant", to: "x", dialeg: "v" }] } } };
    const v = {
      id: "v",
      start: "x",
      defaults: {},
      nodes: {
        x: { type: "choose", text: "X", saltaSiUna: true, options: [{ text: "Només aquesta", to: "y" }] },
        y: { type: "choose", text: "Y", options: [{ text: "D'acord", to: "y" }] },
      },
    };
    const c = { ...ctx, dialegs: { u, v } };
    const m = C.tria(u, C.inicia(u, nouModel(), c), 0, c);
    assert.deepStrictEqual([m.convo.dialog, m.convo.node, m.convo.path], ["v", "y", ["x", "y"]]);
    assert.throws(() => C.tria(u, C.inicia(u, nouModel(), ctx), 0, ctx), /no és a ctx.dialegs/);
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
