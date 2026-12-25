/**
 * tests/primera.mjs — the flexible first activity (`primera` in content/temes/<id>.json; David's decisions, review «Primera
 * activitat flexible»): it takes the level test's place in chapter 0 and brings back, besides its questions, where to work,
 * what it saw of each step, the worked examples watched and the trust in the student's word (§7.2). Checked for every topic
 * that has it, from the result as step-quiz.net sends it to the days after: where the season starts, what is not asked
 * again, the reviews of what was recovered, the teacher's figures and the student's code. The activity itself is tested in
 * operacions.
 * ÚS: node tests/primera.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";
import { desplaca } from "../js/engine/dies.js";
import { adreca } from "../js/io/launch.js";
import { codificaRic, descodificaRic } from "../js/io/codiric.js";
import { escriu, index, llegeix as llegeixRetorn, tradueix } from "../js/io/retorn.js";
import { explicacionsDeClasse, informe, retorn as paragraf } from "../js/analisi/informe.js";
import { creaAran, diesDelCurs } from "../js/simulacio/aran.js";
import { PERSONES } from "../js/simulacio/persones.js";
import { vista } from "../js/vistes.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DS = {
  "primer-dia": llegeix("content/dialogs/primer-dia.json"),
  capitol: llegeix("content/dialogs/capitol.json"),
  manteniment: llegeix("content/dialogs/manteniment.json"),
};
const D = DS["primer-dia"];
const DC = DS.capitol;
const RJ = llegeix("content/resources.json");
const ERR = llegeix("content/errors.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const AMB = [...temes.values()].filter((t) => t.primera);
let eq; // the topic under test
const DIA = "2027-02-15";
const mes = (n) => desplaca(DIA, n);
const cx = (day, mapa = temes) => ({ day, ara: Date.parse(day) + 17 * 3600e3, temes: mapa, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
const idx = index(ERR.errors);

const errors = [];
let grups = 0;
const check = async (nom, fn) => {
  grups++;
  try {
    await fn();
  } catch (e) {
    errors.push(`${eq ? eq.titol + ", " : ""}${nom}: ${e.message}`);
  }
};

const NOVA = { a: 2, b: 1, dites: 0, certes: 0, mitges: 0 };
/** The activity's result, sent and read as in the student's browser. `passos`: "s r d t n" for surt, recuperat, diu, treball, nose. */
const NOMS = { s: "surt", r: "recuperat", d: "diu", t: "treball", n: "nose" };
function torna(passos, mirats = [], paraula = NOVA, explicacions = [], extra = {}) {
  const ps = passos.split(" ").map((x) => NOMS[x]);
  const lloc = ps.indexOf("treball") + 1 || ps.length + 1;
  const preguntes = ps.slice(0, lloc).map((p, i) => ({ encert: p !== "treball", intents: p === "treball" ? 2 : 1, ajuda: false, segons: 40, errors: [], nivell: i + 1, id: `f0.${i + 1}` }));
  const dades = { tk: "ABCD2345", act: R.get(eq.primera.recurs).act, durada: 420, visible: 400, pauses: [], preguntes, primera: { lloc, passos: ps, mirats, explicacions, paraula }, ...extra };
  const ret = llegeixRetorn(escriu("operacions", dades));
  assert.ok(!ret.error, ret.error);
  return tradueix(ret, idx);
}

/** A new student at the first activity of the topic. */
function alPrincipi(m = nouModel(), mapa = temes) {
  let x = C.inicia(D, m, cx(DIA, mapa));
  for (const i of [0, 0]) x = C.tria(D, x, i, cx(DIA, mapa)); // the greeting, who teaches them
  const quin = C.torn(D, R, x, mapa).options.findIndex((o) => o.text === eq.titol);
  assert.ok(quin >= 0, "el tema es pot triar el primer dia");
  return C.tria(D, x, quin, cx(DIA, mapa));
}
/** The first day up to «Quanta estona…?». */
const comenca = (res, m) => C.retorn(D, R, C.obre(D, R, alPrincipi(m), "ABCD2345"), res, cx(DIA));
/** What comes after choosing 15 minutes: { node, resource }. */
const despres = (m, minuts = 0) => {
  const t = C.torn(DC, R, C.tria(DC, m, minuts, cx(DIA)), temes);
  return [t.node, t.resource];
};
const nivell = (n) => eq.nivells.find((l) => l.n === n);
/** The model on another day, with today's session closed: what the reviews read. */
const dema = (m, day) => ({ ...m, avui: { day, done: [], minutes: 15 }, convo: null });
const repas = (m, day, tots) => T.repasPendent(dema(m, day), eq, day, tots);
const ambEv = (m, n, evs) => {
  const x = structuredClone(m);
  for (const s of nivell(n).skills) {
    x.skills[s] = { st: "learning", hyp: null, self: null, errs: {}, ev: evs.map(([k, r]) => ({ day: mes(k), r })) };
    if (evs.at(-1)[1] === "gap") x.skills[s].st = "gap";
  }
  return x;
};

await check("els temes que comencen així", () => {
  assert.deepEqual(AMB.map((t) => t.id), ["equacions", "percentatges"]);
  assert.deepEqual(AMB.map((t) => t.primera.paraules.unaAltra), ["una altra", "un altre"], "una equació, un problema");
});

for (eq of AMB) {
await check("el primer dia: la primera activitat en lloc de la prova, amb les seves paraules", () => {
  const m = alPrincipi();
  const it = C.torn(D, R, m, temes);
  assert.deepEqual([it.node, it.resource, it.label, it.sensAraNo, it.text], ["provaNivell", eq.primera.recurs, null, true, eq.primera.paraules.provaIntro]);
  assert.notEqual(it.text, eq.paraules.provaIntro);
  const r = R.get(it.resource);
  assert.match(adreca(r, "ABCD2345"), /\?primera=1&totaloperations=8&maxintents=2&totalsessions=1&guia=ABCD2345$/, "un alumne nou: sense confiança");
  assert.match(adreca(r, "ABCD2345", "", { a: 4.71, b: 1.5, dites: 4, certes: 3, mitges: 1 }), /&guia=ABCD2345&paraula=4\.71_1\.5_4_3_1$/, "la que ja en té va amb l'adreça");
  assert.ok(!adreca(R.get(eq.prova), "ABCD2345", "", NOVA).includes("paraula"), "a cap altra activitat");
});

await check("quants exercicis hi haurà: els alumnes simulats no en fan mai més dels que diu la Maryam", () => {
  const K = { DS, R, temes, idx, pausaConversa: RJ.pausaConversa };
  const dies = diesDelCurs(llegeix("content/calendari.json"));
  const n = Number(/^Et proposo (\d+) /.exec(eq.primera.paraules.provaIntro)[1]);
  const vistos = new Set();
  for (const nom of Object.keys(PERSONES))
    for (let llavor = 1; llavor <= 25; llavor++) {
      const c = creaAran(nom, eq.id, llavor, K);
      let abans = 0; // the number on the page goes up; a new visit starts again
      for (const f of dies.slice(0, 5).flatMap((d) => [...c.dia(d)])) {
        if (!f.act || f.act.resource !== eq.primera.recurs) continue;
        if (f.fase === "obre") abans = 0;
        if (f.t !== "exercici") continue;
        assert.ok(f.act.n === n && f.k > abans && f.k <= n, `${nom} ${llavor}: ${f.k} de ${f.act.n}, després del ${abans}`);
        vistos.add((abans = f.k));
      }
    }
  assert.ok(vistos.has(n), "algú hi arriba");
});

await check("on comença: el pas on ha de treballar, i el que ja sabia abans de cap explicació", () => {
  const c = { a: 3.9, b: 1, dites: 2, certes: 2, mitges: 0 };
  const m = comenca(torna("s s r s t n", [3, 5], c));
  const t = m.temporada;
  assert.deepEqual([t.nivellInicial, t.partida, T.nivellPartida(t), T.nivellActual(m, eq), t.maxim], [2, 4, 4, 5, 7]);
  assert.deepEqual(t.zero, { day: DIA, passos: ["surt", "surt", "recuperat", "surt", "treball", "nose"], mirats: [3, 5] });
  assert.deepEqual(m.paraula, c);
  assert.ok(!("primera" in m.avui.done[0]) && m.avui.done[0].preguntes.length === 5, "la sessió guarda les preguntes, no el resum un altre cop");
  // «ho diu ell» also counts as known before; nothing known; everything known
  assert.equal(comenca(torna("s d s t n n")).temporada.nivellInicial, 3);
  assert.deepEqual([comenca(torna("t n n n n n", [1])).temporada].map((x) => [x.nivellInicial, x.partida]), [[0, 0]]);
  assert.deepEqual([comenca(torna("s s s s s s")).temporada].map((x) => [x.nivellInicial, x.partida]), [[6, 6]]);
});

await check("després: «Gràcies! Ja sé per on començar.» i la tanda del seu pas; res del que acaba de fer", () => {
  const m = comenca(torna("s s r s t n", [3, 5]));
  assert.deepEqual([m.convo.dialog, m.convo.node, m.temporada.capitols], ["capitol", "temps", 6]);
  assert.match(C.torn(DC, R, m, temes).text, /^Gràcies! Ja sé per on començar\.\n/);
  assert.deepEqual(despres(m), ["practica", nivell(5).practica], "ja n'ha vist una de resolta: directament la tanda");
  assert.deepEqual(despres(comenca(torna("s s t n n n", [2]))), ["veure", nivell(3).resolucio], "si no l'havia vista, primer «Mira com es resol»");
  const tot = comenca(torna("s s s r s s", [4]));
  assert.equal(despres(tot)[0], "problemes", "tot li surt: la pregunta dels problemes");
  // «Encara no»: a set of the last step, which has just come out: neither «un pas nou» nor its explanation
  const encaraNo = C.torn(DC, R, C.tria(DC, C.tria(DC, tot, 0, cx(DIA)), 1, cx(DIA)), temes);
  assert.deepEqual([encaraNo.node, encaraNo.resource], ["practica", nivell(6).practica]);
  // never the last step again, even when its level test would have left a doubt (repeteixDarrer)
  const amb = C.tria(DC, m, 0, cx(DIA));
  assert.equal(T.repetit(amb, eq, 5), 0);
  // after a weak day the promised worked example does come
  const s = { day: DIA, done: [{ resource: nivell(5).practica, preguntes: Array.from({ length: 5 }, () => ({ bona: false })) }], temporada: 1 };
  const x = { ...m, sessions: [s], avui: { day: mes(1), done: [], minutes: 15, usats: 0 } };
  assert.equal(T.planifica(x, "resolucio", eq, R).resource, nivell(5).resolucio);
});

await check("no és cap tanda: ni compta a les ben fetes d'avui, ni tanca el dia amb un «exit», ni diu que està encallat", () => {
  const m = C.tria(DC, comenca(torna("t n n n n n", [1])), 0, cx(DIA));
  assert.deepEqual(T.fetAvui(m), { bones: 0, total: 0 });
  assert.equal(T.planifica({ ...m, avui: { ...m.avui, desDe: 0 } }, "exit", eq, R), null);
  const s = (day) => ({ day, done: [{ resource: eq.primera.recurs, preguntes: [{ bona: false }] }] });
  assert.equal(T.encallat([0, 1, 2, 3].map((k) => s(mes(k))), R, eq.prova), false);
  // nor does it start the topic's ÷100 detour (`centesimes`), whatever the codes of its mistakes
  if (eq.centesimes) {
    const res = torna("s s t n n n", [3]);
    res.codes = { [eq.centesimes.codi]: eq.centesimes.minim };
    for (const p of res.preguntes) p.codis = [eq.centesimes.codi];
    const { temporada } = comenca(res);
    assert.ok(!temporada.centesimes && !temporada.desviacio);
  }
});

await check("els recuperats tornen al repàs al cap de dos dies, i després com qualsevol pas dominat (+7, +21)", () => {
  const m = comenca(torna("s s r s t n", [3, 5]));
  const que = (x, k, tots) => ((r) => r && [r.nivell, !!r.suposat])(repas(x, mes(k), tots));
  assert.equal(que(m, 0), null, "el mateix dia, cap repàs del que acaba de fer");
  assert.equal(que(m, 1), null);
  assert.equal(que(m, 1, true), null, "ni si demana ell un repàs");
  assert.deepEqual(que(m, 2), [3, false]);
  const be = ambEv(m, 3, [[2, "ok"]]);
  assert.deepEqual([que(be, 8), que(be, 9)], [[1, true], [3, false]], "bé: al cap de 7 dies (mentrestant, un dels que li sortien)");
  const be2 = ambEv(m, 3, [[2, "ok"], [9, "ok"]]);
  assert.deepEqual([que(be2, 29)[0], que(be2, 30)], [1, [3, false]]);
  // badly: it is the day's step until it comes out again
  const mal = ambEv(m, 3, [[2, "gap"]]);
  assert.deepEqual([T.nivellActual(mal, eq), que(mal, 9)], [3, [1, true]]);
  assert.equal(T.nivellActual(ambEv(m, 3, [[2, "gap"], [3, "ok"]]), eq), 5, "i després, on era");
});

await check("dels que no ha recuperat, primer els que només va dir que li sortien", () => {
  const m = comenca(torna("s s d s t n", [5]));
  assert.equal(repas(m, mes(1)), null);
  assert.deepEqual([repas(m, mes(2)).nivell, repas(m, mes(2)).suposat], [3, true]);
  assert.equal(repas(ambEv(m, 3, [[2, "ok"]]), mes(4)).nivell, 1);
  // a start given by a level test: as always, the lowest one, from the first day
  const p = T.durada(T.fixaInicial(T.comenca(nouModel(), eq.id, DIA), 3, eq, DIA), 6);
  assert.deepEqual([repas(p, DIA).nivell, repas(p, DIA).suposat], [1, true]);
});

await check("la tria «un repàs o un pas nou» no surt perquè hagi recuperat un pas avui mateix", () => {
  const m = C.tria(DC, comenca(torna("s r t n n n", [2, 3])), 0, cx(DIA));
  assert.equal(T.triaToca(m, eq, R), false);
});

await check("encara no ho veia clar: la Maryam li ho torna a explicar, amb un exercici del mateix pas, i després la tanda", () => {
  const dit = (...xs) => xs.map(([pas, diu]) => ({ pas, diu }));
  const m = comenca(torna("s s t n n n", [], NOVA, dit([3, "altra"], [3, "encaraNo"])));
  assert.deepEqual(m.temporada.zero.explicacions, dit([3, "altra"], [3, "encaraNo"]));
  assert.deepEqual(despres(m), ["veure", nivell(3).resolucio]);
  const x = C.tria(DC, m, 0, cx(DIA));
  const { unaAltra } = eq.primera.paraules;
  assert.equal(C.torn(DC, R, x, temes).text, `Gràcies per la teva confiança. Mira com es resol ${unaAltra}, amb calma.`);
  const oberta = (y) => vista(y, { DS, R, temes, ctx: cx(DIA), avui: DIA, ara: 0, host: "", prova: false, testimoni: () => "ABCD2346" }).href;
  // the first board of a step of Equacions is a simple one (`neta`); of Percentatges, always the step's own examples
  const { url, neta } = R.get(nivell(3).resolucio);
  assert.equal(!!neta, eq.id === "equacions");
  assert.equal(oberta(x), `${url}${neta ? "&neta=1" : ""}&guia=ABCD2346`);
  // seeing it clear, a slip that was none or a step it had not explained: «un pas nou»
  for (const [mirats, xs] of [[[], dit([3, "encaraNo"], [3, "despistat"])], [[], []], [[], dit([2, "encaraNo"])]]) {
    const y = C.tria(DC, comenca(torna("s s t n n n", mirats, NOVA, xs)), 0, cx(DIA));
    assert.deepEqual([C.torn(DC, R, y, temes).text, /&neta=1&/.test(oberta(y))], [DC.nodes.veure.text, !!neta], JSON.stringify(xs));
  }
  // … and once seen, the step's own examples
  const vist = { ...x, avui: { ...x.avui, done: [...x.avui.done, { resource: nivell(3).resolucio, answer: "fet" }] } };
  assert.doesNotMatch(oberta(vist), /neta/);
  assert.equal(despres(comenca(torna("s s t n n n", [3], NOVA, dit([3, "clar"]))))[0], "practica", "si ho veia clar, la tanda");
  // the day after a weak set it is a step already worked, as always
  const s = { day: DIA, done: [{ resource: nivell(3).practica, preguntes: Array.from({ length: 5 }, () => ({ bona: false })) }], temporada: 1 };
  const z = { ...m, sessions: [s], avui: { day: mes(1), done: [], minutes: 15, usats: 0 } };
  const p = T.planifica(z, "resolucio", eq, R);
  assert.deepEqual([p.resource, p.tornat, p.noHoVeia], [nivell(3).resolucio, true, undefined]);
});

await check("el Guany del professor: des del que sabia abans de cap explicació, i es corregeix cap avall", () => {
  const m = comenca(torna("s s r s t n", [3, 5]));
  const acaba = (t) => T.tanca({ ...m, temporada: { ...m.temporada, nivellFinal: 5, ...t } }, "acabada", mes(30)).historial.at(-1);
  assert.deepEqual([acaba({}).nivellInicial, acaba({}).partida, acaba({}).guany], [2, 4, 3 / 5]);
  assert.equal(acaba({ corregit: 3 }).guany, 3 / 5, "comença més avall, però encara per sobre del que sabia");
  assert.equal(acaba({ corregit: 1 }).guany, 4 / 6, "ni el que semblava que sabia: des del pas corregit");
  // a season with a level test: from the corrected start, as always
  const p = T.fixaInicial(T.comenca(nouModel(), eq.id, DIA), 4, eq, DIA).temporada;
  assert.deepEqual([T.nivellGuany(p), T.nivellGuany({ ...p, corregit: 2 }), T.nivellGuany({ ...p, corregit: 5 })], [4, 2, 5]);
});

await check("«Prefereixo tornar a començar»: la confiança continua, i el tema es pot tornar a situar", () => {
  const c = { a: 5.44, b: 1, dites: 4, certes: 4, mitges: 0 };
  const m = comenca(torna("s s t n n n", [3], c));
  const nou = T.comenca(T.tanca(m, "no-acabada", mes(20)), eq.id, mes(20));
  assert.deepEqual(nou.paraula, c);
  const y = C.retorn(D, R, C.obre(D, R, { ...nou, avui: { day: mes(20), done: [], usats: 0 }, convo: { dialog: "primer-dia", node: "provaNivell", path: [], pla: { resource: eq.primera.recurs, nivell: 0, skills: [], returns: true } } }, "ABCD2345"), torna("s s s r t n", [4, 5], { ...c, dites: 5, mitges: 1 }), cx(mes(20)));
  assert.deepEqual([y.temporada.nivellInicial, y.temporada.partida, y.paraula.dites], [3, 4, 5]);
});

await check("sense el resum (una pàgina de step-quiz.net d'abans): es llegeix com la prova de nivell", () => {
  const res = torna("s s t n n n");
  delete res.primera;
  // the questions a level that the topic's level test asks
  const { passos, perPas } = eq.provaEscala;
  const quants = (n) => (!passos.includes(n) ? 0 : Array.isArray(perPas) ? perPas[passos.indexOf(n)] : perPas);
  res.preguntes = [1, 2, 3].flatMap((n) => Array.from({ length: quants(n) }, () => ({ ...res.preguntes[0], nivell: n, bona: n < 3, encert: n < 3 })));
  const t = comenca(res).temporada;
  assert.deepEqual([t.nivellInicial, t.partida, t.zero], [Math.max(...passos.filter((n) => n < 3)), undefined, { day: DIA }]);
});

await check("per tornar a la prova de nivell, treure el camp «primera» del tema", () => {
  const { primera, ...sense } = eq;
  const mapa = new Map([...temes, [eq.id, sense]]);
  const it = C.torn(D, R, alPrincipi(nouModel(), mapa), mapa);
  assert.deepEqual([it.resource, it.text], [eq.prova, eq.paraules.provaIntro]);
});

await check("el codi de l'alumne ho porta tot; un de fet a mà que no quadra, no es llegeix", async () => {
  const c = { a: 3.1, b: 1.9, dites: 3, certes: 1, mitges: 1 };
  const res = torna("s s r s t n", [3, 5], c);
  res.preguntes[1].diu = "facil";
  res.preguntes[4].diu = "costava";
  let m = comenca(res);
  m = { ...T.tanca(m, "canvi-tema", DIA), sessions: [{ day: DIA, inici: 1, fi: 2, done: m.avui.done, temporada: 1 }], avui: null, convo: null };
  m.historial[0].pausa = { temporada: comenca(res).temporada };
  const torna_ = async (x) => descodificaRic(await codificaRic(x), nouModel);
  const { model } = await torna_(m);
  assert.deepEqual([model.paraula, model.historial[0].partida, model.historial[0].pausa.temporada.zero], [c, 4, m.historial[0].pausa.temporada.zero]);
  assert.deepEqual(model.sessions[0].done[0].preguntes.map((p) => p.diu || null), [null, "facil", null, null, "costava"]);
  assert.ok(!("paraula" in (await torna_({ ...m, paraula: undefined })).model), "sense, tampoc");
  for (const dolenta of [{ ...c, a: "3" }, { ...c, certes: 9 }, 3]) assert.equal((await torna_({ ...m, paraula: dolenta })).error, "illegible");
  const amb = (z) => ({ ...m, historial: [{ ...m.historial[0], pausa: { temporada: { ...m.historial[0].pausa.temporada, zero: { day: DIA, ...z } } } }] });
  for (const z of [{ passos: ["bé"] }, { passos: "surt" }, { mirats: [0] }, { explicacions: [{ pas: 3, diu: "res" }] }, { explicacions: [[3, "clar"]] }]) assert.equal((await torna_(amb(z))).error, "illegible", JSON.stringify(z));
});

await check("el que ha dit al final de cada explicació es guarda també quan la temporada es tanca", async () => {
  const xs = [{ pas: 3, diu: "recordo" }, { pas: 5, diu: "encaraNo" }];
  const m = comenca(torna("s s r s t n", [3], NOVA, xs));
  const tancada = { ...T.tanca(m, "acabada", mes(30)), avui: null, convo: null };
  assert.deepEqual(tancada.historial[0].explicacions, xs);
  assert.deepEqual((await descodificaRic(await codificaRic(tancada), nouModel)).model.historial[0].explicacions, xs);
  assert.ok(!("explicacions" in comenca(torna("s s t n n n")).temporada.zero), "sense cap explicació, cap camp");
});

await check("un resultat que no quadra es rebutja sencer", () => {
  const bo = { lloc: 2, passos: ["surt", "treball"], mirats: [2], explicacions: [{ pas: 2, diu: "clar" }], paraula: NOVA };
  const llegeix_ = (primera) => llegeixRetorn(escriu("operacions", { tk: "ABCD2345", act: R.get(eq.primera.recurs).act, durada: 1, visible: 1, pauses: [], preguntes: [], primera }));
  assert.deepEqual(llegeix_({ ...bo, demes: 1 }).primera, bo, "un camp de més no passa");
  for (const p of [null, 3, { ...bo, lloc: 4 }, { ...bo, lloc: 0 }, { ...bo, passos: [] }, { ...bo, passos: ["bé", "malament"] }, { ...bo, mirats: ["2"] }, { ...bo, explicacions: undefined }, { ...bo, explicacions: [{ pas: 0, diu: "clar" }] }, { ...bo, explicacions: [{ pas: 2, diu: "bé" }] }, { ...bo, explicacions: Array(19).fill({ pas: 2, diu: "clar" }) }, { ...bo, paraula: null }, { ...bo, paraula: { ...NOVA, a: 0 } }, { ...bo, paraula: { ...NOVA, certes: 1 } }])
    assert.equal(llegeix_(p).error, "primera", JSON.stringify(p));
});

await check("l'analitzador: d'on surt cada nivell, el Guany i la paraula de l'alumne", () => {
  const c = { a: 5.1, b: 1.8, dites: 6, certes: 4, mitges: 1 };
  const m = comenca(torna("s d r s t n", [3, 5], c));
  const inf = informe({ ...m, sessions: [{ day: DIA, done: m.avui.done, temporada: 1 }], avui: null, convo: null }, { cal: null, R, errors: ERR.errors, passos: ERR.passos, skills: llegeix("content/skills.json").skills, temes, avui: DIA });
  assert.deepEqual(inf.nivells.map((l) => l.origen), ["surt", "diu", "recuperat", "surt", "no", "no", "no"]);
  assert.deepEqual([inf.temporada.nivellInicial, inf.temporada.partida, inf.temporada.nivell, inf.temporada.guany], [2, 4, 4, 40]);
  assert.deepEqual(inf.paraula, c);
  assert.match(paragraf(inf, "Pol"), /ha passat del nivell 2 al 4 \(de 7\)/);
  assert.ok(!("paraula" in informe(nouModel(), { cal: null, R, errors: ERR.errors, passos: ERR.passos, skills: [], temes, avui: DIA })), "sense haver dit res, res");
});

await check("l'analitzador: què diuen els alumnes al final de cada explicació, un per un i tota la classe", () => {
  const inf = (xs, tanca) => {
    const m = comenca(torna("s s r s t n", [3], NOVA, xs.map(([pas, diu]) => ({ pas, diu }))));
    return informe({ ...(tanca ? T.tanca(m, "acabada", mes(9)) : m), sessions: [{ day: DIA, done: m.avui.done, temporada: 1 }], avui: null, convo: null }, { cal: null, R, errors: ERR.errors, passos: ERR.passos, skills: [], temes, avui: DIA });
  };
  const anna = inf([[3, "altra"], [3, "clar"], [5, "encaraNo"]]);
  const { unaAltra } = eq.primera.paraules;
  const net = (nom) => nom.replace(/\\m.*?\\m/g, "").trim();
  assert.deepEqual({ ...anna.explicacions[0], nom: net(anna.explicacions[0].nom) }, { tema: eq.titol, nivell: 3, nom: net(nivell(3).nom), diu: "altra", unaAltra });
  assert.ok(!("unaAltra" in anna.explicacions[1]));
  const files = [{ nom: "Anna", inf: anna }, { nom: "Biel", inf: inf([[3, "encaraNo"], [5, "recordo"]], true) }, { nom: "Cesc", inf: inf([[5, "encaraNo"]]) }, { nom: "Duna", inf: inf([]) }, { nom: "Eloi", inf: inf([[3, "despistat"], [1, "despistat"]]) }];
  assert.ok(!("explicacions" in files[3].inf) && files[4].inf.explicacions.length === 2);
  assert.deepEqual(
    explicacionsDeClasse(files).map((e) => [e.nivell, e.alumnes, e.clar, e.altra, e.encaraNo]),
    [
      [3, 2, 1, 1, ["Biel"]],
      [5, 3, 1, 0, ["Anna", "Cesc"]],
    ]
  );
});

}

if (errors.length) {
  console.error(errors.map((e) => "✗ primera activitat: " + e).join("\n"));
  process.exit(1);
}
console.log(`Primera activitat flexible correcta: ${grups} grups, ${AMB.map((t) => t.titol).join(" i ")} (on comença, què no es repeteix, els repassos, el Guany, el codi, l'analitzador).`);
