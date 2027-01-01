// Tests of what the screen shows for a model (js/vistes.js) and of which tab is Maryam (js/pestanyes.js), both pure:
// run with node, no browser. Run by tests/run-all.js.
import assert from "node:assert";
import fs from "node:fs";
import { nouModel } from "../js/engine/model.js";
import * as T from "../js/engine/temporada.js";
import * as C from "../js/engine/conversation.js";
import { escriu, llegeix as llegeixRetorn, tradueix } from "../js/io/retorn.js";
import * as V from "../js/vistes.js";
import * as P from "../js/pestanyes.js";
import * as M from "../js/io/marc.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
const D = llegeix("content/dialogs/primer-dia.json");
const DS = { [D.id]: D, capitol: llegeix("content/dialogs/capitol.json") };
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const DIA = "2027-02-15";
const ctx = { day: DIA, ara: 1, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS };
const e = (extra = {}) => ({ DS, R, temes, ctx, avui: DIA, ara: 1, host: "", testimoni: () => "ABCD2345", ...extra });
let ok = 0;
const errors = [];
const check = (nom, fn) => {
  try {
    fn();
    ok++;
  } catch (x) {
    errors.push(`${nom}: ${x.message}`);
  }
};

check("purs: ni pantalla, ni memòria, ni rellotge, ni atzar", () => {
  for (const f of ["js/vistes.js", "js/pestanyes.js"]) {
    const src = fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    for (const bad of ["document", "window", "localStorage", "sessionStorage", "location", "Date", "Math.random"])
      assert.ok(!src.includes(bad), `${f}: ${bad}`);
  }
});

check("primera visita: la sessió comença, i el primer torn", () => {
  const p = V.prepara(nouModel(), e());
  assert.deepStrictEqual([p.nova, p.tancat, p.model.convo.dialog, p.model.convo.node], [true, false, "primer-dia", "inici"]);
  const v = V.vista(p.model, e());
  assert.strictEqual(v.tipus, "torn");
  assert.ok(v.text.includes("Maryam") && v.opcions.length === 1 && v.enrere === false);
});

check("una conversa que cap diàleg coneix s'oblida; amb feina d'abans, «Hola de nou!»", () => {
  const m = { ...nouModel(), nSessions: 2, convo: { dialog: "cap", node: "x", path: ["x"] } };
  const p = V.prepara(m, e());
  assert.deepStrictEqual([p.model.convo, p.nova, p.tancat, m.convo.dialog], [null, false, false, "cap"]);
  const v = V.vista(p.model, e());
  assert.deepStrictEqual([v.tipus, v.capitol], ["benvinguda", false]);
});

check("«Hola de nou!» diu que l'últim dia va millorar (A2, versió 99)", () => {
  const q = (b) => ({ encert: b, intents: 1, ajuda: false, errors: [], codis: [], bona: b });
  const set = (k) => ({ resource: "op.equacions.dos-passos", preguntes: [0, 1, 2, 3, 4].map((i) => q(i < k)) });
  const m = { ...nouModel(), nSessions: 2, sessions: [{ day: "2027-02-10", done: [set(1)] }, { day: "2027-02-12", done: [set(3), set(2)] }] };
  const v = V.vista(m, e());
  assert.deepStrictEqual([v.tipus, v.millora], ["benvinguda", { abans: 3, ara: 2, total: 5 }].map((x, i) => (i ? null : x)), "la darrera tanda (2) no millora l'anterior (3)");
  const m2 = { ...m, sessions: [m.sessions[0], { day: "2027-02-12", done: [set(2), set(3)] }] };
  assert.deepStrictEqual(V.vista(m2, e()).millora, { abans: 2, ara: 3, total: 5 });
  const m3 = { ...m, sessions: [m.sessions[0], { day: "2027-02-12", done: [set(2)] }] };
  assert.deepStrictEqual(V.vista(m3, e()).millora, { abans: 1, ara: 2, total: 5 }, "la d'un altre dia");
});

let m = V.prepara(nouModel(), e()).model;
for (const i of [0, 0, 0]) m = C.tria(D, m, i, ctx); // inici, un professor, Equacions: the level test

check("una activitat: l'enllaç amb el testimoni, i l'oferta per apuntar", () => {
  const v = V.vista(m, e({ enrere: true }));
  assert.deepStrictEqual([v.tipus, v.sensAraNo, v.returns, v.enrere], ["activitat", true, true, true]);
  assert.ok(/[?&]guia=ABCD2345(&|#|$)/.test(v.href) && v.href.startsWith("https://step-quiz.net/"), v.href);
  assert.deepStrictEqual(v.oferta, { token: "ABCD2345", resource: "op.equacions.primera", node: "provaNivell" });
  // the trust in the student's word goes with the first activity's address, also when it is opened again
  const paraula = { a: 3, b: 1, dites: 1, certes: 1, mitges: 0 };
  assert.ok(!v.href.includes("paraula=") && V.vista({ ...m, paraula }, e()).href.endsWith("&paraula=3_1_1_1_0"));
  assert.ok(V.vista(C.obre(D, R, { ...m, paraula }, "ABCD2345"), e()).href.endsWith("&guia=ABCD2345&paraula=3_1_1_1_0"));
  const g = V.vista(m, e({ host: "step-quiz.github.io" }));
  assert.ok(g.href.startsWith("https://step-quiz.github.io/operacions/"), g.href);
});

check("oberta: la primera activitat (i la prova de nivell) no es pot saltar; la caixa de prova només amb #prova", () => {
  const o = C.obre(D, R, m, "ABCD2345");
  const v = V.vista(o, e());
  // the level test: no «Com t'ha anat?» at all (David's decision, page version 61)
  assert.deepStrictEqual([v.tipus, v.opcions, v.sensAnat, v.aviat, v.prova], ["espera", [], true, null, null]);
  assert.ok(v.href.includes("guia=ABCD2345") && !("oferta" in v));
  const p = V.vista(o, e({ prova: true }));
  assert.ok(Array.isArray(p.prova) && p.prova.length >= 2 && p.prova.every((x) => typeof x.text === "string"));
});

check("una tanda oberta: «Com t'ha anat?» només al cap de ESPERA_ANAT", () => {
  // a chapter's set (a returning activity that is not the level test)
  let c = T.durada(T.fixaInicial(T.comenca(nouModel(), "equacions", DIA), 1, temes.get("equacions"), DIA), 6);
  c.profile.docent = "professora";
  c = C.inicia(DS.capitol, c, ctx);
  c = C.tria(DS.capitol, c, 0, ctx);
  c = C.tria(DS.capitol, c, 0, ctx);
  // chapter 1 repeats level 1, which the test passed (repeteixDarrer, version 98): its set comes first, no «Mira com es resol»
  const o = C.obre(DS.capitol, R, c, "ABCD2345");
  o.pending.obert = 1000;
  const aviat = V.vista(o, e({ ara: 1000 + V.ESPERA_ANAT - 1 }));
  assert.deepStrictEqual([aviat.opcions, aviat.aviat, aviat.sensAnat], [[], 1000 + V.ESPERA_ANAT, false]);
  const ja = V.vista(o, e({ ara: 1000 + V.ESPERA_ANAT }));
  assert.deepStrictEqual([ja.opcions.map((x) => x.text), ja.aviat], [V.ANAT.map((a) => a.text.replace("{meuDocent}", "la meva professora")), null]);
  // «Vull que el meu professor m'ho expliqui a classe»: only where the dialog has a turn for it, and the last one
  assert.ok(D.defaults.explica === undefined && DS.capitol.defaults.explica && V.ANAT.at(-1).explica);
  const sense = V.vista(o, e({ ara: 1000 + V.ESPERA_ANAT, DS: { ...DS, capitol: { ...DS.capitol, defaults: { ...DS.capitol.defaults, explica: undefined } } } }));
  assert.deepStrictEqual(sense.opcions.map((x) => x.text), ja.opcions.slice(0, -1).map((x) => x.text));
});

check("la caixa de prova d'una prova de nivell: un botó per nivell que pot assolir, sigui quin sigui el tema", () => {
  for (const t of temes.values()) {
    const m = C.inicia(D, T.comenca(nouModel(), t.id, DIA), ctx); // chapter 0 of the topic: its level test
    assert.equal(m.convo.node, "provaNivell", t.id);
    const b = V.caixaProva(C.obre(D, R, m, "ABCD2345"), e());
    if (t.primera) {
      // the flexible first activity: a button per step it may place the student at, read as step-quiz.net's result is
      assert.deepEqual(b.map((x) => x.res.primera.lloc), R.get(t.primera.recurs).skills.map((_, i) => i + 1).concat(b.length), t.id);
      for (const x of b) {
        const { font, ...res } = tradueix(llegeixRetorn(escriu("operacions", { tk: "ABCD2345", act: R.get(t.primera.recurs).act, durada: 60, visible: 50, pauses: [], preguntes: x.res.preguntes.map((q) => ({ encert: q.bona, intents: q.intents, nivell: q.nivell })), primera: x.res.primera })), { operacions: {}, repas: {} });
        assert.deepEqual([font, res.primera], ["web", x.res.primera], `${t.id} ${x.text}`);
      }
      continue;
    }
    assert.equal(b.length, t.provaEscala.passos.length + 1, t.id);
    // each button gives the level it says, read as the engine reads it
    b.forEach((x, i) => assert.equal(T.nivellDeProva(x.res.preguntes, t.provaEscala), [0, ...t.provaEscala.passos][i], `${t.id} ${x.text}`));
  }
});

check("el resultat que simula cada botó de la caixa de prova", () => {
  assert.deepStrictEqual(V.simula({ answer: "si" }), { answer: "si" });
  assert.deepStrictEqual(V.simula({ score: { min: 0.8 } }), { score: 0.8 });
  assert.deepStrictEqual(V.simula({ code: "X" }), { codes: { X: 2 } });
  const p = V.simula({ nivell: { min: 2 } }).preguntes;
  assert.deepStrictEqual([p.length, p.filter((q) => q.bona).length, p.at(-1).nivell], [9, 6, 3]); // 3 a level (page version 62)
});

check("el final: el dia que s'acaba la sessió; un altre dia, «Hola de nou!»", () => {
  const u = { id: "u", start: "a", defaults: {}, nodes: { a: { type: "end", text: "Fins demà!" } } };
  // on its end turn, the session not closed yet (C.inicia would close it at once: an end turn closes the session)
  const fet = { ...nouModel(), nSessions: 1, convo: { dialog: "u", node: "a", path: ["a"] }, avui: { day: DIA, inici: 1, minutes: null, feeling: null, challenge: null, done: [], usats: 0, repetides: [] } };
  const E = (x) => e({ DS: { u, capitol: DS.capitol }, ...x });
  const v = V.vista(fet, E());
  assert.deepStrictEqual([v.tipus, v.text, v.festa], ["final", "Fins demà!", null]);
  assert.strictEqual(V.vista(fet, E({ avui: "2027-02-16" })).tipus, "benvinguda");
  // closed after midnight: still the day it ended
  const tard = { ...fet, avui: { ...fet.avui, day: "2027-02-14", fi: new Date(2027, 1, 15, 0, 20).getTime() } };
  assert.strictEqual(V.vista(tard, E()).tipus, "final");
});

check("les tandes amb parèntesis, curtes fins que una surt bé després de l'últim forat (el David, versió 165)", () => {
  const r = R.get("op.equacions.n3");
  const curtes = (rs, recurs = r) => {
    const ev = rs.map((x, i) => ({ r: x, day: `2027-02-0${i + 1}` }));
    const u = { id: "u", start: "a", defaults: {}, nodes: { a: { type: "activity", text: "Fes-la.", activity: { resource: recurs.id }, results: [] } } };
    const model = { ...nouModel(), nSessions: 1, skills: { [r.skills[0]]: { st: "learning", ev } }, convo: { dialog: "u", node: "a", path: ["a"] } };
    const v = V.vista({ ...model, avui: { day: DIA, inici: 1, done: [] } }, e({ DS: { u, capitol: DS.capitol } }));
    assert.strictEqual(v.tipus, "activitat");
    return /&curtes=1&guia=/.test(v.href);
  };
  const casos = [[], ["gap"], ["gap", "learn"], ["ok", "gap"], ["gap", "ok"], ["ok"], ["gap", "ok", "learn"], ["ok", "gap", "ok"]];
  assert.deepStrictEqual(casos.map((x) => curtes(x)), [true, true, true, true, false, false, false, false]);
  // the other sets never, nor its spaced review
  for (const id of ["op.equacions.n2", "op.equacions.n4", "op.equacions.n3.repas"]) assert.ok(!curtes(["gap"], R.get(id)), id);
});

check("«Necessito uns altres reptes»: només si avui una tanda ha sortit bé i no ha dit que li ha costat (el David, versió 165)", () => {
  const eq = temes.get("equacions");
  const cap = { id: "capitol", start: "fi", defaults: {}, nodes: { fi: { type: "end", text: "Fins demà!" } } };
  const t = T.durada(T.fixaInicial(T.comenca(nouModel(), eq.id, DIA), 3, eq, DIA), 6);
  const set = (k, extra = {}) => ({ resource: "op.equacions.n2", preguntes: [0, 1, 2, 3, 4].map((i) => ({ encert: i < k, intents: 1, bona: i < k })), ...extra });
  const boto = (done, feeling = null) => {
    const avui = { day: DIA, inici: 1, minutes: null, feeling, challenge: null, done, usats: 0, repetides: [] };
    return V.vista({ ...t, nSessions: 1, convo: { dialog: "capitol", node: "fi", path: ["fi"] }, avui }, e({ DS: { capitol: cap } })).repte === "pot";
  };
  assert.deepStrictEqual([[set(4)], [set(1), set(5)], [set(3)], [set(5, { atzar: true })], []].map((x) => boto(x)), [true, true, false, false, false]);
  assert.deepStrictEqual(["be", "dificil", "encallat"].map((f) => boto([set(5)], f)), [true, false, false]);
});

check("pestanyes: qui és la Maryam", () => {
  const d = new Map();
  const st = { setItem: (k, v) => d.set(k, v) };
  P.reclama(st, "JO", true, 5);
  assert.deepStrictEqual(JSON.parse(d.get(P.CLAU)), { id: "JO", retorn: true, t: 5 });
  P.reclama({ setItem: () => { throw new Error("ple"); } }, "JO", false, 6); // never throws
  const ev = (v, key = P.CLAU) => ({ key, newValue: v });
  assert.deepStrictEqual(P.altra(ev(d.get(P.CLAU)), "ALTRA"), { retorn: true });
  assert.strictEqual(P.altra(ev(d.get(P.CLAU)), "JO"), null, "jo mateixa");
  assert.strictEqual(P.altra(ev(d.get(P.CLAU), "guia:v1"), "ALTRA"), null, "una altra clau");
  assert.strictEqual(P.altra(ev("{trencat"), "ALTRA"), null);
  assert.strictEqual(P.altra(ev(null), "ALTRA"), null);
});

check("pestanyes: el resultat que arriba per missatge", () => {
  const dades = { tk: "ABCD2345", act: "equacions", durada: 60, visible: 50, pauses: [], preguntes: [] };
  const r1 = (app) => escriu(app, dades).slice(4);
  const msg = (origin, data) => ({ origin, data });
  assert.deepStrictEqual(P.retornDeMissatge(msg("https://step-quiz.net", { tipus: "guia-retorn", r1: r1("operacions") })).tk, "ABCD2345");
  assert.strictEqual(P.retornDeMissatge(msg("https://step-quiz.github.io", { tipus: "guia-retorn", r1: r1("repas") })).app, "repas");
  assert.strictEqual(P.retornDeMissatge(msg("https://repas.step-quiz.net", { tipus: "guia-retorn", r1: r1("operacions") })), null, "repas no parla per operacions");
  assert.strictEqual(P.retornDeMissatge(msg("https://exemple.net", { tipus: "guia-retorn", r1: r1("operacions") })), null);
  assert.strictEqual(P.retornDeMissatge(msg("https://step-quiz.net", { tipus: "altre", r1: r1("operacions") })), null);
  assert.strictEqual(P.retornDeMissatge(msg("https://step-quiz.net", { tipus: "guia-retorn", r1: "x".repeat(60001) })), null);
  assert.strictEqual(P.retornDeMissatge(msg("https://step-quiz.net", { tipus: "guia-retorn", r1: "operacions.!!" })), null);
});

check("la capa de l'activitat (P2): el que diu la Maryam de dins i el que n'accepta la de fora", () => {
  const dades = { tk: "ABCD2345", act: "equacions", durada: 60, visible: 50, pauses: [], preguntes: [] };
  const hash = escriu("operacions", dades);
  assert.deepStrictEqual(M.missatgeMarc(hash), { tipus: "guia-retorn", r1: hash.slice(4) });
  assert.deepStrictEqual(M.missatgeMarc(""), { tipus: "guia-tanca" });
  assert.deepStrictEqual(M.missatgeMarc("#prova"), { tipus: "guia-tanca" });
  assert.deepStrictEqual(M.missatgeMarc("#r1." + "x".repeat(60001)), { tipus: "guia-tanca" }, "massa llarg");
  assert.deepStrictEqual(M.destinacions("http://127.0.0.1:8765"), ["https://guia.step-quiz.net", "https://step-quiz.github.io", "http://127.0.0.1:8765"]);
  assert.deepStrictEqual(M.destinacions("https://guia.step-quiz.net"), ["https://guia.step-quiz.net", "https://step-quiz.github.io"]);
  const w = {};
  w.self = w;
  w.top = w;
  assert.strictEqual(M.enMarc(w), false);
  assert.strictEqual(M.reenvia(w), false, "fora d'un marc, la pàgina arrenca");
  const enviats = [];
  const pare = { location: { origin: "https://guia.step-quiz.net" }, postMessage: (m, o) => enviats.push([m, o]) };
  const fill = (h, p = pare) => ({ location: { hash: h, origin: "https://guia.step-quiz.net" }, parent: p, top: p, self: null });
  const f1 = fill(hash);
  f1.self = f1;
  assert.strictEqual(M.reenvia(f1), true, "dins la capa, amb resultat: no arrenca");
  assert.deepStrictEqual(enviats, [[{ tipus: "guia-retorn", r1: hash.slice(4) }, "https://guia.step-quiz.net"]], "només a l'origen de la pàgina de fora");
  enviats.length = 0;
  const f2 = fill("");
  f2.self = f2;
  assert.strictEqual(M.reenvia(f2), true, "dins la capa, sense resultat: tampoc no arrenca");
  assert.strictEqual(enviats[0][0].tipus, "guia-tanca");
  const estrany = { get location() { throw new Error("cross-origin"); }, postMessage: () => {} };
  const f3 = fill("", estrany);
  f3.self = f3;
  assert.strictEqual(M.reenvia(f3), false, "dins el marc d'un altre web, sense resultat: arrenca com sempre");
  // the page around: only its own origin, only its layer's window
  const marc = {};
  const ev = (data, source = marc, origin = "https://guia.step-quiz.net") => ({ data, source, origin });
  const o = "https://guia.step-quiz.net";
  assert.strictEqual(P.retornDeMarc(ev({ tipus: "guia-retorn", r1: hash.slice(4) }), marc, o).ret.tk, "ABCD2345");
  assert.strictEqual(P.retornDeMarc(ev({ tipus: "guia-retorn", r1: escriu("repas", dades).slice(4) }), marc, o).ret.app, "repas");
  assert.deepStrictEqual(P.retornDeMarc(ev({ tipus: "guia-tanca" }), marc, o), { tanca: true });
  assert.strictEqual(P.retornDeMarc(ev({ tipus: "guia-retorn", r1: hash.slice(4) }, {}), marc, o), null, "una altra finestra");
  assert.strictEqual(P.retornDeMarc(ev({ tipus: "guia-retorn", r1: hash.slice(4) }, marc, "https://step-quiz.net"), marc, o), null, "un altre origen");
  assert.strictEqual(P.retornDeMarc(ev({ tipus: "guia-retorn", r1: "operacions.!!" }), marc, o), null);
  assert.strictEqual(P.retornDeMarc(ev({ tipus: "guia-retorn", r1: escriu("llibre", dades).slice(4) }), marc, o), null, "un web que no torna res");
  assert.strictEqual(P.retornDeMarc(ev({ tipus: "guia-tanca" }), null, o), null, "cap capa oberta");
  // how many questions are done, from the sibling's own page in the layer
  const pas = (extra = {}, font = marc, origen = "https://step-quiz.net", token = "ABCD2345") => P.pasDeMarc(ev({ tipus: "guia-pas", tk: "ABCD2345", n: 2, ...extra }, font, origen), marc, token);
  assert.deepStrictEqual([pas(), pas({ n: 0 }), pas({}, marc, "https://step-quiz.github.io")], [2, 0, 2]);
  for (const mal of [pas({ n: -1 }), pas({ n: 101 }), pas({ n: "2" }), pas({ n: 1.5 }), pas({ tk: "ZZZZ2345" }), pas({ tipus: "guia-retorn" }), pas({}, {}), pas({}, marc, "https://exemple.org"), pas({ tk: null }, marc, "https://step-quiz.net", null), P.pasDeMarc(ev(null, marc, "https://step-quiz.net"), marc, "ABCD2345")]) assert.strictEqual(mal, null);
});

if (errors.length) {
  console.log(errors.map((x) => "  ✗ vistes: " + x).join("\n"));
  process.exit(1);
}
console.log(`Vistes i pestanyes correctes: ${ok} grups de comprovacions (purs, provats sense navegador).`);
