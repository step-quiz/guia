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
/**
 * Its usual case: `T5`, the step to work on, and `R3`, one recovered below it (3 and 5, and 2 and 3 on a ladder of four);
 * `N`, how many steps its first activity has; `max`, the ladder's last level (the word problems, if it has them).
 */
let N, T5, R3, max;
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
/** What it saw of each step, "s r d t n" for surt, recuperat, diu, treball, nose: `t`, the step to work on (0: every one came out); `r` and `d`, the recovered and the only said. */
const veu = ({ t = 0, r = [], d = [] }) =>
  Array.from({ length: N }, (_, i) => (i + 1 === t ? "t" : t && i + 1 > t ? "n" : r.includes(i + 1) ? "r" : d.includes(i + 1) ? "d" : "s")).join(" ");
/** The activity's result, sent and read as in the student's browser. */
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

/** A student who can choose the topic: a new one, or one who has finished the topic it asks for (`requereix`). */
function nou() {
  const m = nouModel();
  const q = eq.requereix;
  if (q) m.historial = [{ n: 1, tema: q.tema, inici: mes(-40), fi: mes(-10), estat: "acabada", capitols: 6, fets: 6, talls: 0, minuts: 90, nivellInicial: 0, nivellFinal: q.nivell, maxim: q.nivell, guany: 1 }];
  return m;
}
/** … at the first activity of the topic. */
function alPrincipi(m = nou(), mapa = temes) {
  let x = C.inicia(D, m, cx(DIA, mapa));
  while (x.convo.node !== "triaTema") x = C.tria(D, x, 0, cx(DIA, mapa)); // the greeting, who teaches them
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
  assert.deepEqual(AMB.map((t) => t.id), [...temes.keys()], "tots");
  const una = ["equacions", "equacions-2", "enters", "fraccions-suma", "fraccions-producte"]; // una equació, una operació
  assert.deepEqual(AMB.map((t) => t.primera.paraules.unaAltra), AMB.map((t) => (una.includes(t.id) ? "una altra" : "un altre")), "un problema, un sistema, un exercici");
});

/** How many exercises each asks, at most: 8, but fewer where one is long or the ladder is short. */
const QUANTS = { "equacions-2": 6, sistemes: 5, "fraccions-suma": 7, "fraccions-producte": 5, pitagores: 7, recta: 7 };
for (eq of AMB) {
N = R.get(eq.primera.recurs).skills.length;
[R3, T5] = N > 4 ? [3, 5] : [2, 3];
max = Math.max(...eq.nivells.map((l) => l.n));
// the ladders of one to three steps have no room for the cases below: theirs are in «una escala curta»
const checkLlarga = N < 4 ? async () => {} : check;
await check("el primer dia: la primera activitat en lloc de la prova, amb les seves paraules", () => {
  const m = alPrincipi();
  const it = C.torn(D, R, m, temes);
  assert.deepEqual([it.node, it.resource, it.label, it.sensAraNo, it.text], ["provaNivell", eq.primera.recurs, null, true, eq.primera.paraules.provaIntro]);
  assert.notEqual(it.text, eq.paraules.provaIntro);
  const r = R.get(it.resource);
  const tipus = eq.id.startsWith("fraccions-") ? `&tipus=${eq.id.slice(10)}` : "";
  const cua = `?primera=1${tipus}&totaloperations=${QUANTS[eq.id] || 8}&maxintents=${r.tria ? 1 : 2}&totalsessions=1&guia=ABCD2345`;
  assert.ok(adreca(r, "ABCD2345").endsWith(cua), "un alumne nou: sense confiança");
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

await check("una escala curta: on comença, què ve després i què torna a explicar", () => {
  if (N >= 4) return;
  for (let t = 1; t <= N; t++) {
    const vist = comenca(torna(veu({ t }), [t]));
    assert.deepEqual([vist.temporada.nivellInicial, vist.temporada.partida, T.nivellActual(vist, eq)], [t - 1, t - 1, t]);
    assert.match(C.torn(DC, R, vist, temes).text, /^Gràcies! Ja sé per on començar\.\n/);
    assert.deepEqual(despres(vist), ["practica", nivell(t).practica], "ja n'ha vist una de resolta: la tanda");
    assert.deepEqual(despres(comenca(torna(veu({ t })))), ["veure", nivell(t).resolucio], "si no l'havia vista, primer «Mira com es resol»");
    const dubta = comenca(torna(veu({ t }), [], NOVA, [{ pas: t, diu: "encaraNo" }]));
    assert.equal(C.torn(DC, R, C.tria(DC, dubta, 0, cx(DIA)), temes).text, `Gràcies per la teva confiança. Mira com es resol ${eq.primera.paraules.unaAltra}, amb calma.`);
  }
  const recuperat = comenca(torna(veu({ r: [N] }), [N]));
  assert.deepEqual([recuperat.temporada.nivellInicial, recuperat.temporada.partida], [N - 1, N]);
  assert.equal(repas(recuperat, mes(1)), null);
  assert.deepEqual([repas(recuperat, mes(2)).nivell, repas(recuperat, mes(2)).suposat], [N, undefined]);
  if (max > N) assert.equal(despres(comenca(torna(veu({}))))[0], "problemes", "tot li surt: la pregunta dels problemes");
});

await checkLlarga("on comença: el pas on ha de treballar, i el que ja sabia abans de cap explicació", () => {
  const c = { a: 3.9, b: 1, dites: 2, certes: 2, mitges: 0 };
  const m = comenca(torna(veu({ t: T5, r: [R3] }), [R3, T5], c));
  const t = m.temporada;
  assert.deepEqual([t.nivellInicial, t.partida, T.nivellPartida(t), T.nivellActual(m, eq), t.maxim], [R3 - 1, T5 - 1, T5 - 1, T5, max]);
  assert.deepEqual(t.zero, { day: DIA, passos: veu({ t: T5, r: [R3] }).split(" ").map((x) => NOMS[x]), mirats: [R3, T5] });
  assert.deepEqual(m.paraula, c);
  assert.ok(!("primera" in m.avui.done[0]) && m.avui.done[0].preguntes.length === T5, "la sessió guarda les preguntes, no el resum un altre cop");
  // «ho diu ell» also counts as known before; nothing known; everything known
  assert.equal(comenca(torna(veu({ t: 4, d: [2] }))).temporada.nivellInicial, 3);
  assert.deepEqual([comenca(torna(veu({ t: 1 }), [1])).temporada].map((x) => [x.nivellInicial, x.partida]), [[0, 0]]);
  assert.deepEqual([comenca(torna(veu({}))).temporada].map((x) => [x.nivellInicial, x.partida]), [[N, N]]);
});

await checkLlarga("després: «Gràcies! Ja sé per on començar.» i la tanda del seu pas; res del que acaba de fer", () => {
  const m = comenca(torna(veu({ t: T5, r: [R3] }), [R3, T5]));
  assert.deepEqual([m.convo.dialog, m.convo.node, m.temporada.capitols], ["capitol", "temps", 6]);
  assert.match(C.torn(DC, R, m, temes).text, /^Gràcies! Ja sé per on començar\.\n/);
  assert.deepEqual(despres(m), ["practica", nivell(T5).practica], "ja n'ha vist una de resolta: directament la tanda");
  assert.deepEqual(despres(comenca(torna(veu({ t: 3 }), [2]))), ["veure", nivell(3).resolucio], "si no l'havia vista, primer «Mira com es resol»");
  if (max > N) {
    const tot = comenca(torna(veu({ r: [4] }), [4]));
    assert.equal(despres(tot)[0], "problemes", "tot li surt: la pregunta dels problemes");
    // «Encara no»: a set of the last step, which has just come out: neither «un pas nou» nor its explanation
    const encaraNo = C.torn(DC, R, C.tria(DC, C.tria(DC, tot, 0, cx(DIA)), 1, cx(DIA)), temes);
    assert.deepEqual([encaraNo.node, encaraNo.resource], ["practica", nivell(N).practica]);
  }
  // never the last step again, even when its level test would have left a doubt (repeteixDarrer)
  const amb = C.tria(DC, m, 0, cx(DIA));
  assert.equal(T.repetit(amb, eq, T5), 0);
  // after a weak day the promised worked example does come
  const s = { day: DIA, done: [{ resource: nivell(T5).practica, preguntes: Array.from({ length: 5 }, () => ({ bona: false })) }], temporada: m.temporada.n };
  const x = { ...m, sessions: [s], avui: { day: mes(1), done: [], minutes: 15, usats: 0 } };
  assert.equal(T.planifica(x, "resolucio", eq, R).resource, nivell(T5).resolucio);
});

await check("tot li surt i el tema no té problemes: una sola tanda de l'últim pas, i la prova final, un altre dia", () => {
  if (max > N) return;
  for (const passos of [veu({}), veu({ d: [2] })]) {
    let m = comenca(torna(passos));
    assert.deepEqual(despres(m), ["practica", nivell(N).practica], "no torna a fer les mateixes activitats");
    m = C.obre(DC, R, C.tria(DC, m, 0, cx(DIA)), "ABCD2346");
    const be = Array.from({ length: 5 }, () => ({ encert: true, intents: 1, ajuda: false, segons: 60, errors: [], bona: true, codis: [] }));
    m = C.retorn(DC, R, m, { font: "web", app: "operacions", act: R.get(nivell(N).practica).act, tk: "ABCD2346", durada: 300, visible: 300, pauses: [], preguntes: be }, cx(DIA));
    assert.equal(T.planifica(m, "practica", eq, R), null, "una de sola, si li va bé");
    assert.equal(T.planifica(m, "final", eq, R), null);
    const x = { ...m, sessions: [{ day: DIA, done: m.avui.done, temporada: m.temporada.n }], avui: { day: mes(2), done: [], minutes: 15, usats: 0 } };
    assert.equal(T.planifica(x, "final", eq, R).resource, eq.prova);
  }
  // badly: the last step is the one to work on, with its explanation
  const m = comenca(torna(veu({})));
  const s = { day: DIA, done: m.avui.done.concat({ resource: nivell(N).practica, preguntes: Array.from({ length: 5 }, () => ({ bona: false })) }), temporada: m.temporada.n };
  const x = ambEv({ ...m, sessions: [s], avui: { day: mes(1), done: [], minutes: 15, usats: 0 } }, N, [[0, "gap"]]);
  assert.deepEqual([T.nivellActual(x, eq), T.planifica(x, "final", eq, R), T.planifica(x, "resolucio", eq, R).resource], [N, null, nivell(N).resolucio]);
});

await check("no és cap tanda: ni compta a les ben fetes d'avui, ni tanca el dia amb un «exit», ni diu que està encallat", () => {
  const m = C.tria(DC, comenca(torna(veu({ t: 1 }), [1])), 0, cx(DIA));
  assert.deepEqual(T.fetAvui(m), { bones: 0, total: 0 });
  assert.equal(T.planifica({ ...m, avui: { ...m.avui, desDe: 0 } }, "exit", eq, R), null);
  const s = (day) => ({ day, done: [{ resource: eq.primera.recurs, preguntes: [{ bona: false }] }] });
  assert.equal(T.encallat([0, 1, 2, 3].map((k) => s(mes(k))), R, eq.prova), false);
  // nor does it start the topic's ÷100 detour (`centesimes`), whatever the codes of its mistakes
  if (eq.centesimes) {
    const res = torna(veu({ t: 3 }), [3]);
    res.codes = { [eq.centesimes.codi]: eq.centesimes.minim };
    for (const p of res.preguntes) p.codis = [eq.centesimes.codi];
    const { temporada } = comenca(res);
    assert.ok(!temporada.centesimes && !temporada.desviacio);
  }
});

await checkLlarga("els recuperats tornen al repàs al cap de dos dies, i després com qualsevol pas dominat (+7, +21)", () => {
  const m = comenca(torna(veu({ t: T5, r: [R3] }), [R3, T5]));
  const que = (x, k, tots) => ((r) => r && [r.nivell, !!r.suposat])(repas(x, mes(k), tots));
  assert.equal(que(m, 0), null, "el mateix dia, cap repàs del que acaba de fer");
  assert.equal(que(m, 1), null);
  assert.equal(que(m, 1, true), null, "ni si demana ell un repàs");
  assert.deepEqual(que(m, 2), [R3, false]);
  const be = ambEv(m, R3, [[2, "ok"]]);
  assert.deepEqual([que(be, 8), que(be, 9)], [[1, true], [R3, false]], "bé: al cap de 7 dies (mentrestant, un dels que li sortien)");
  const be2 = ambEv(m, R3, [[2, "ok"], [9, "ok"]]);
  assert.deepEqual([que(be2, 29)[0], que(be2, 30)], [1, [R3, false]]);
  // badly: it is the day's step until it comes out again
  const mal = ambEv(m, R3, [[2, "gap"]]);
  assert.deepEqual([T.nivellActual(mal, eq), que(mal, 9)], [R3, [1, true]]);
  assert.equal(T.nivellActual(ambEv(m, R3, [[2, "gap"], [3, "ok"]]), eq), T5, "i després, on era");
});

await checkLlarga("dels que no ha recuperat, primer els que només va dir que li sortien", () => {
  const m = comenca(torna(veu({ t: T5, d: [R3] }), [T5]));
  assert.equal(repas(m, mes(1)), null);
  assert.deepEqual([repas(m, mes(2)).nivell, repas(m, mes(2)).suposat], [R3, true]);
  assert.equal(repas(ambEv(m, R3, [[2, "ok"]]), mes(4)).nivell, 1);
  // a start given by a level test: as always, the lowest one, from the first day
  const p = T.durada(T.fixaInicial(T.comenca(nouModel(), eq.id, DIA), 3, eq, DIA), 6);
  assert.deepEqual([repas(p, DIA).nivell, repas(p, DIA).suposat], [1, true]);
});

await checkLlarga("la tria «un repàs o un pas nou» no surt perquè hagi recuperat un pas avui mateix", () => {
  const m = C.tria(DC, comenca(torna(veu({ t: 3, r: [2] }), [2, 3])), 0, cx(DIA));
  assert.equal(T.triaToca(m, eq, R), false);
});

await checkLlarga("encara no ho veia clar: la Maryam li ho torna a explicar, amb un exercici del mateix pas, i després la tanda", () => {
  const dit = (...xs) => xs.map(([pas, diu]) => ({ pas, diu }));
  const m = comenca(torna(veu({ t: 3 }), [], NOVA, dit([3, "altra"], [3, "encaraNo"])));
  assert.deepEqual(m.temporada.zero.explicacions, dit([3, "altra"], [3, "encaraNo"]));
  assert.deepEqual(despres(m), ["veure", nivell(3).resolucio]);
  const x = C.tria(DC, m, 0, cx(DIA));
  const { unaAltra } = eq.primera.paraules;
  assert.equal(C.torn(DC, R, x, temes).text, `Gràcies per la teva confiança. Mira com es resol ${unaAltra}, amb calma.`);
  const oberta = (y) => vista(y, { DS, R, temes, ctx: cx(DIA), avui: DIA, ara: 0, host: "", prova: false, testimoni: () => "ABCD2346" }).href;
  // the first board of a step of the equations is a simple one (`neta`); elsewhere, always the step's own examples
  const { url, neta } = R.get(nivell(3).resolucio);
  assert.equal(!!neta, eq.id.startsWith("equacions"));
  assert.equal(oberta(x), `${url}${neta ? "&neta=1" : ""}&guia=ABCD2346`);
  // seeing it clear, a slip that was none or a step it had not explained: «un pas nou»
  for (const [mirats, xs] of [[[], dit([3, "encaraNo"], [3, "despistat"])], [[], []], [[], dit([2, "encaraNo"])]]) {
    const y = C.tria(DC, comenca(torna(veu({ t: 3 }), mirats, NOVA, xs)), 0, cx(DIA));
    assert.deepEqual([C.torn(DC, R, y, temes).text, /&neta=1&/.test(oberta(y))], [DC.nodes.veure.text, !!neta], JSON.stringify(xs));
  }
  // … and once seen, the step's own examples
  const vist = { ...x, avui: { ...x.avui, done: [...x.avui.done, { resource: nivell(3).resolucio, answer: "fet" }] } };
  assert.doesNotMatch(oberta(vist), /neta/);
  assert.equal(despres(comenca(torna(veu({ t: 3 }), [3], NOVA, dit([3, "clar"]))))[0], "practica", "si ho veia clar, la tanda");
  // the day after a weak set it is a step already worked, as always
  const s = { day: DIA, done: [{ resource: nivell(3).practica, preguntes: Array.from({ length: 5 }, () => ({ bona: false })) }], temporada: m.temporada.n };
  const z = { ...m, sessions: [s], avui: { day: mes(1), done: [], minutes: 15, usats: 0 } };
  const p = T.planifica(z, "resolucio", eq, R);
  assert.deepEqual([p.resource, p.tornat, p.noHoVeia], [nivell(3).resolucio, true, undefined]);
});

await checkLlarga("el Guany del professor: des del que sabia abans de cap explicació, i es corregeix cap avall", () => {
  const m = comenca(torna(veu({ t: T5, r: [R3] }), [R3, T5]));
  const acaba = (t) => T.tanca({ ...m, temporada: { ...m.temporada, nivellFinal: T5, ...t } }, "acabada", mes(30)).historial.at(-1);
  const des = (n) => (T5 - n) / (max - n);
  assert.deepEqual([acaba({}).nivellInicial, acaba({}).partida, acaba({}).guany], [R3 - 1, T5 - 1, des(R3 - 1)]);
  assert.equal(acaba({ corregit: T5 - 2 }).guany, des(R3 - 1), "comença més avall, però no per sota del que sabia");
  assert.equal(acaba({ corregit: R3 - 2 }).guany, des(R3 - 2), "ni el que semblava que sabia: des del pas corregit");
  // a season with a level test: from the corrected start, as always
  const p = T.fixaInicial(T.comenca(nouModel(), eq.id, DIA), 4, eq, DIA).temporada;
  assert.deepEqual([T.nivellGuany(p), T.nivellGuany({ ...p, corregit: 2 }), T.nivellGuany({ ...p, corregit: 5 })], [4, 2, 5]);
});

await checkLlarga("«Prefereixo tornar a començar»: la confiança continua, i el tema es pot tornar a situar", () => {
  const c = { a: 5.44, b: 1, dites: 4, certes: 4, mitges: 0 };
  const m = comenca(torna(veu({ t: 3 }), [3], c));
  const nou = T.comenca(T.tanca(m, "no-acabada", mes(20)), eq.id, mes(20));
  assert.deepEqual(nou.paraula, c);
  const y = C.retorn(D, R, C.obre(D, R, { ...nou, avui: { day: mes(20), done: [], usats: 0 }, convo: { dialog: "primer-dia", node: "provaNivell", path: [], pla: { resource: eq.primera.recurs, nivell: 0, skills: [], returns: true } } }, "ABCD2345"), torna(veu({ t: T5, r: [T5 - 1] }), [T5 - 1, T5], { ...c, dites: 5, mitges: 1 }), cx(mes(20)));
  assert.deepEqual([y.temporada.nivellInicial, y.temporada.partida, y.paraula.dites], [T5 - 2, T5 - 1, 5]);
});

await checkLlarga("sense el resum (una pàgina de step-quiz.net d'abans): es llegeix com la prova de nivell", () => {
  const res = torna(veu({ t: 3 }));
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
  const it = C.torn(D, R, alPrincipi(nou(), mapa), mapa);
  assert.deepEqual([it.resource, it.text], [eq.prova, eq.paraules.provaIntro]);
});

await checkLlarga("el codi de l'alumne ho porta tot; un de fet a mà que no quadra, no es llegeix", async () => {
  const c = { a: 3.1, b: 1.9, dites: 3, certes: 1, mitges: 1 };
  const res = torna(veu({ t: T5, r: [R3] }), [R3, T5], c);
  res.preguntes[1].diu = "facil";
  res.preguntes[T5 - 1].diu = "costava";
  let m = comenca(res);
  m = { ...T.tanca(m, "canvi-tema", DIA), sessions: [{ day: DIA, inici: 1, fi: 2, done: m.avui.done, temporada: m.temporada.n }], avui: null, convo: null };
  const k = m.historial.length - 1; // the season (the topic it asks for, before)
  m.historial[k].pausa = { temporada: comenca(res).temporada };
  const torna_ = async (x) => descodificaRic(await codificaRic(x), nouModel);
  const { model } = await torna_(m);
  assert.deepEqual([model.paraula, model.historial[k].partida, model.historial[k].pausa.temporada.zero], [c, T5 - 1, m.historial[k].pausa.temporada.zero]);
  assert.deepEqual(model.sessions[0].done[0].preguntes.map((p) => p.diu || null), res.preguntes.map((_, i) => (i === 1 ? "facil" : i === T5 - 1 ? "costava" : null)));
  assert.ok(!("paraula" in (await torna_({ ...m, paraula: undefined })).model), "sense, tampoc");
  for (const dolenta of [{ ...c, a: "3" }, { ...c, certes: 9 }, 3]) assert.equal((await torna_({ ...m, paraula: dolenta })).error, "illegible");
  const amb = (z) => ({ ...m, historial: [{ ...m.historial[k], pausa: { temporada: { ...m.historial[k].pausa.temporada, zero: { day: DIA, ...z } } } }] });
  for (const z of [{ passos: ["bé"] }, { passos: "surt" }, { mirats: [0] }, { explicacions: [{ pas: 3, diu: "res" }] }, { explicacions: [[3, "clar"]] }]) assert.equal((await torna_(amb(z))).error, "illegible", JSON.stringify(z));
});

await checkLlarga("el que ha dit al final de cada explicació es guarda també quan la temporada es tanca", async () => {
  const xs = [{ pas: R3, diu: "recordo" }, { pas: T5, diu: "encaraNo" }];
  const m = comenca(torna(veu({ t: T5, r: [R3] }), [R3], NOVA, xs));
  const tancada = { ...T.tanca(m, "acabada", mes(30)), avui: null, convo: null };
  assert.deepEqual(tancada.historial.at(-1).explicacions, xs);
  assert.deepEqual((await descodificaRic(await codificaRic(tancada), nouModel)).model.historial.at(-1).explicacions, xs);
  assert.ok(!("explicacions" in comenca(torna(veu({ t: 3 }))).temporada.zero), "sense cap explicació, cap camp");
});

await check("un resultat que no quadra es rebutja sencer", () => {
  const bo = { lloc: 2, passos: ["surt", "treball"], mirats: [2], explicacions: [{ pas: 2, diu: "clar" }], paraula: NOVA };
  const llegeix_ = (primera) => llegeixRetorn(escriu("operacions", { tk: "ABCD2345", act: R.get(eq.primera.recurs).act, durada: 1, visible: 1, pauses: [], preguntes: [], primera }));
  assert.deepEqual(llegeix_({ ...bo, demes: 1 }).primera, bo, "un camp de més no passa");
  for (const p of [null, 3, { ...bo, lloc: 4 }, { ...bo, lloc: 0 }, { ...bo, passos: [] }, { ...bo, passos: ["bé", "malament"] }, { ...bo, mirats: ["2"] }, { ...bo, explicacions: undefined }, { ...bo, explicacions: [{ pas: 0, diu: "clar" }] }, { ...bo, explicacions: [{ pas: 2, diu: "bé" }] }, { ...bo, explicacions: Array(19).fill({ pas: 2, diu: "clar" }) }, { ...bo, paraula: null }, { ...bo, paraula: { ...NOVA, a: 0 } }, { ...bo, paraula: { ...NOVA, certes: 1 } }])
    assert.equal(llegeix_(p).error, "primera", JSON.stringify(p));
});

await checkLlarga("l'analitzador: d'on surt cada nivell, el Guany i la paraula de l'alumne", () => {
  const c = { a: 5.1, b: 1.8, dites: 6, certes: 4, mitges: 1 };
  // a ladder of four has room for no more than one step below the one to work on, besides these two
  const t = N > 4 ? 5 : 4;
  const m = comenca(torna(veu({ t, d: [2], r: [3] }), [3, t], c));
  const inf = informe({ ...m, sessions: [{ day: DIA, done: m.avui.done, temporada: m.temporada.n }], avui: null, convo: null }, { cal: null, R, errors: ERR.errors, passos: ERR.passos, skills: llegeix("content/skills.json").skills, temes, avui: DIA });
  assert.deepEqual(inf.nivells.map((l) => l.origen), eq.nivells.filter((l) => l.n > 0).map((l) => (l.n >= t ? "no" : ["surt", "diu", "recuperat", "surt"][l.n - 1])));
  assert.deepEqual([inf.temporada.nivellInicial, inf.temporada.partida, inf.temporada.nivell, inf.temporada.guany], [2, t - 1, t - 1, Math.round((100 * (t - 3)) / (max - 2))]);
  assert.deepEqual(inf.paraula, c);
  assert.ok(paragraf(inf, "Pol").includes(`ha passat del nivell 2 al ${t - 1} (de ${max})`), paragraf(inf, "Pol"));
  assert.ok(!("paraula" in informe(nouModel(), { cal: null, R, errors: ERR.errors, passos: ERR.passos, skills: [], temes, avui: DIA })), "sense haver dit res, res");
});

await checkLlarga("l'analitzador: què diuen els alumnes al final de cada explicació, un per un i tota la classe", () => {
  const inf = (xs, tanca) => {
    const m = comenca(torna(veu({ t: T5, r: [R3] }), [R3], NOVA, xs.map(([pas, diu]) => ({ pas, diu }))));
    return informe({ ...(tanca ? T.tanca(m, "acabada", mes(9)) : m), sessions: [{ day: DIA, done: m.avui.done, temporada: m.temporada.n }], avui: null, convo: null }, { cal: null, R, errors: ERR.errors, passos: ERR.passos, skills: [], temes, avui: DIA });
  };
  const anna = inf([[R3, "altra"], [R3, "clar"], [T5, "encaraNo"]]);
  const { unaAltra } = eq.primera.paraules;
  const net = (nom) => nom.replace(/\\m/g, "");
  assert.deepEqual({ ...anna.explicacions[0], nom: net(anna.explicacions[0].nom) }, { tema: eq.titol, nivell: R3, nom: net(nivell(R3).nom), diu: "altra", unaAltra });
  assert.ok(!("unaAltra" in anna.explicacions[1]));
  const files = [{ nom: "Anna", inf: anna }, { nom: "Biel", inf: inf([[R3, "encaraNo"], [T5, "recordo"]], true) }, { nom: "Cesc", inf: inf([[T5, "encaraNo"]]) }, { nom: "Duna", inf: inf([]) }, { nom: "Eloi", inf: inf([[R3, "despistat"], [1, "despistat"]]) }];
  assert.ok(!("explicacions" in files[3].inf) && files[4].inf.explicacions.length === 2);
  assert.deepEqual(
    explicacionsDeClasse(files).map((e) => [e.nivell, e.alumnes, e.clar, e.altra, e.encaraNo]),
    [
      [R3, 2, 1, 1, ["Biel"]],
      [T5, 3, 1, 0, ["Anna", "Cesc"]],
    ]
  );
});

}

if (errors.length) {
  console.error(errors.map((e) => "✗ primera activitat: " + e).join("\n"));
  process.exit(1);
}
console.log(`Primera activitat flexible correcta: ${grups} grups, ${AMB.map((t) => t.titol).join(", ")} (on comença, què no es repeteix, els repassos, el Guany, el codi, l'analitzador).`);
