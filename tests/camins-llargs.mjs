/**
 * tests/camins-llargs.mjs — the long paths: a topic taken again or finished, the teacher's link halfway, a code copied
 * halfway, what the student only says. node tests/camins-llargs.mjs. The real engine on the real dialogs.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const { VERSIO: V } = await import("../js/versio.js");
const js = (f) => import(`../js/${f}?v=${V}`);
const C = await js("engine/conversation.js"), T = await js("engine/temporada.js"), { nouModel } = await js("engine/model.js");
const { codificaRic, descodificaRic } = await js("io/codiric.js"), INF = await js("analisi/informe.js");
const RJ = llegeix("content/resources.json"), R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t])), eq = temes.get("equacions");
// these walks start with the level test, as every topic without `primera` does; the flexible first activity: tests/primera.mjs
delete eq.primera;
const er = llegeix("content/errors.json"), skills = llegeix("content/skills.json").skills, cal = llegeix("content/calendari.json");
const DS = Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, llegeix(`content/dialogs/${d}.json`)]));
const cx = (day, min = 0) => ({ day, ara: Date.parse(day + "T17:00:00Z") + min * 60e3, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
const q = (bona, nivell, extra = {}) => ({ encert: bona, intents: bona ? 1 : 2, ajuda: false, segons: 60, errors: [], codis: [], bona, ...(nivell ? { nivell } : {}), ...extra });
const tanda = (k, n = 5, extra) => ({ app: "operacions", act: "equacions", durada: 300, visible: 290, pauses: [], preguntes: Array.from({ length: n }, (_, i) => q(i < k, 0, i < k ? {} : extra)) });
/** The level test, passed up to level p (0…5). */
const prova = (p) => ({ ...tanda(0, 0), preguntes: [...Array.from({ length: p }, (_, l) => [q(true, l + 1), q(true, l + 1), q(true, l + 1)]).flat(), ...(p < 5 ? [q(false, p + 1), q(false, p + 1)] : [])] });
/** One visit: `fa(it, r)` answers the activities; `tria` { node: option }. The turns go to `v`. `fins`: a turn where it stops. */
function visita(m, day, fa, { tria = {}, minuts = 15, fins, v = [] } = {}) {
  let min = 0;
  m = C.inicia(C.triaDialeg(DS, m, day), m, cx(day));
  for (let k = 0; k < 90; k++) {
    const D = DS[m.convo.dialog], it = C.torn(D, R, m, temes);
    v.push(it);
    min += 1;
    if (it.t === "end" || it.node === fins) return m;
    if (it.t === "activity") {
      m = C.retorn(D, R, C.obre(D, R, m, "ABCD2345"), fa(it, R.get(it.resource)), cx(day, (min += 5)));
      continue;
    }
    const per = { temps: `${minuts} minuts`, triaTema: "Equacions", ...tria }[it.node];
    const i = typeof per === "string" ? it.options.findIndex((o) => o.text === per) : per || 0;
    assert.ok(i >= 0, `${it.node}: «${per}» no hi és (${it.options.map((o) => o.text)})`);
    m = C.tria(D, m, i, cx(day, min));
  }
  throw new Error("no s'acaba");
}
const be = (p) => (it, r) => (!r.returns ? { answer: "fet" } : it.resource === eq.prova ? prova(p) : r.repas ? tanda(3, 3) : tanda(5));
const acts = (v) => v.filter((it) => it.t === "activity").map((it) => it.resource);
const nou = () => ({ ...nouModel(), vocab: "simple", profile: { ...nouModel().profile, docent: "professora" } });
const DIES = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2027, 0, 11 + 2 * i)).toISOString().slice(0, 10));
const inf = (m, avui) => INF.informe(m, { R, cal, temes, skills, errors: er.errors, passos: er.passos, pausaConversa: 3, avui });
let n = 0;
const check = async (nom, f) => {
  try {
    await f();
    n++;
  } catch (e) {
    console.error("✗ " + nom + ": " + e.stack);
    process.exitCode = 1;
  }
};

await check("«tema acabat» amb els passos que la prova va donar per sabuts; i viatja amb el codi", async () => {
  let m = nou(), k = 0;
  while (!m.acabat && k < 12) m = visita(m, DIES[k++], be(5), { minuts: 30 });
  assert.equal(m.acabat && m.acabat.tema, "equacions");
  const v = [];
  visita(m, DIES[k + 3], be(5), { tria: { nouTema: 1 }, v }); // a week later, when the problems are due again
  assert.ok(acts(v).length, "la visita és un repàs, no un tema per triar");
  const r = await descodificaRic(await codificaRic(m), nouModel);
  assert.deepEqual(r.model.acabat, m.acabat);
  assert.ok(inf(r.model, DIES[k]).acabat, "i l'analitzador ho veu");
  // a finished topic with multiple-choice questions badly done is still finished
  const D = DS.manteniment, x = JSON.parse(JSON.stringify(m));
  x.avui = { day: DIES[k], done: [], usats: 0 };
  x.convo = { dialog: "manteniment", node: "mRepas", path: [], pla: { resource: "repas.q.equacions.4", nivell: 4, skills: ["alg.eq1.parentesis"], opcions: true, minutes: 3, returns: true } };
  assert.ok(C.retorn(D, R, C.obre(D, R, x, "ABCD2345"), { ...tanda(0, 3), app: "repas" }, cx(DIES[k])).acabat);
});
await check("una temporada nova del mateix tema comença on l'alumne havia arribat", () => {
  let m = nou(), k = 0;
  while ((m.temporada || !m.historial.length) && k < 12) m = visita(m, DIES[k++], be(3));
  assert.equal(m.historial.at(-1).estat, "acabada");
  const sabut = T.nivellSabut(m, eq);
  assert.ok(sabut >= 4);
  m = visita(m, DIES[k], be(3));
  assert.equal(m.temporada.nivellInicial, sabut);
});
await check("«Prefereixo tornar a començar»: la prova que s'anuncia es fa", () => {
  const m = visita(visita(nou(), "2027-01-11", be(2)), "2027-01-13", be(2));
  const v = [];
  visita(m, "2027-02-03", be(2), { tria: { aturada: 1 }, v });
  assert.deepEqual(v.slice(0, 3).map((it) => it.node), ["aturada", "reinici", "provaNivell"]);
});
await check("un repàs fluix d'un pas suposat: aquell pas sol, i després es continua on era", () => {
  const m = visita(nou(), "2027-01-11", (it, r) => (r.repas ? tanda(1, 3) : be(4)(it, r)));
  assert.deepEqual([T.nivellActual(m, eq), m.temporada.corregit], [1, undefined]);
  const v = [];
  const s = visita(m, "2027-01-13", be(4), { minuts: 30, v });
  assert.deepEqual(acts(v).slice(1, 3), ["op.equacions.un-pas", "op.equacions.n4"], "la tanda del pas 1 i, si surt bé, el pas on era");
  assert.ok(T.nivellActual(s, eq) >= 5);
});
await check("dues tandes fluixes del pas on el va posar la prova: l'endemà, el mateix pas", () => {
  const dubte = { ...prova(2), preguntes: [q(true, 1), q(true, 1), q(true, 1), q(true, 2), { ...q(true, 2), intents: 2 }, q(true, 2), q(false, 3), q(false, 3)] };
  const m = visita(nou(), "2027-01-11", (it, r) => (it.resource === eq.prova ? dubte : r.returns && !r.repas ? tanda(1) : be(2)(it, r)));
  assert.equal(T.nivellActual(m, eq), 2);
});
await check("qui ho resol tot bé, sovint al segon intent, no torna mai enrere", () => {
  // (David, 2027-01-01: «Endavant: qui ho resol al segon intent també en sap»)
  const segon = (it, r) => {
    const t = be(3)(it, r);
    return r.repas && !r.opcions ? { ...t, preguntes: t.preguntes.map((p, i) => ({ ...p, intents: i ? 2 : 1 })) } : t;
  };
  let m = nou();
  const nivells = [], v = [];
  for (const d of DIES.slice(0, 5)) {
    m = visita(m, d, segon, { v });
    nivells.push(T.nivellActual(m, eq));
  }
  assert.ok(v.some((it) => it.node === "repasSegon"), "hi ha hagut repassos");
  assert.ok(nivells.every((n, i) => !i || n >= nivells[i - 1]) && nivells.at(-1) > nivells[0], nivells.join(" "));
});
await check("el que diu l'alumne no canvia de nivell", () => {
  let m = visita(nou(), "2027-01-11", be(4), { fins: "repas" });
  m = C.retorn(DS.capitol, R, C.obre(DS.capitol, R, m, "ABCD2345"), { score: 0.4, font: "alumne" }, cx("2027-01-11", 30));
  assert.equal(T.nivellActual(m, eq), 5);
});
await check("l'enllaç del docent: comença exactament al pas que diu, i mou qui ja havia començat", async () => {
  const a = C.aplicaEncarrec(nou(), { clau: "a", tema: "equacions", nivell: 4 }, cx("2027-01-11")).model;
  let v = [];
  visita(a, "2027-01-11", be(0), { v });
  assert.equal(acts(v).find((x) => /^op\.equacions/.test(x)), "op.equacions.n3", "el pas 4");
  const base = visita(nou(), "2027-01-11", be(4));
  for (const [nivell, recurs] of [[2, "op.equacions.dos-passos"], [6, "op.equacions.n5"]]) {
    let m = C.aplicaEncarrec(base, { clau: "b", tema: "equacions", nivell }, cx("2027-01-13")).model;
    assert.equal(T.nivellActual(m, eq), nivell);
    v = [];
    m = visita(m, "2027-01-13", be(4), { v });
    assert.equal(acts(v).find((x) => /^op\.equacions/.test(x)), recurs);
    assert.equal(inf(m, "2027-01-13").nivells[0].origen, "enllac");
    assert.ok(!(await descodificaRic(await codificaRic(m), nouModel)).error);
  }
});
await check("el codi copiat a mitja sessió porta la feina d'aquell dia, i la conversa continua", async () => {
  const m = visita(nou(), "2027-01-11", be(4), { minuts: 30, fins: "be" });
  const abans = JSON.stringify(m);
  const { model } = await descodificaRic(await codificaRic(C.perAlCodi(DS, m, cx("2027-01-11", 20))), nouModel);
  assert.equal(JSON.stringify(m), abans);
  assert.deepEqual([model.sessions.length, inf(model, "2027-01-11").preguntes.total], [1, m.avui.done.flatMap((d) => d.preguntes || []).length]);
  const mateixDia = visita(model, "2027-01-11", be(4));
  assert.equal(mateixDia.temporada.fets.length, 1, "la sessió d'abans i aquesta, un sol dia");
});
await check("el dia que s'acaba el tema, l'analitzador encara veu on fallava; i «No recordo res» hi arriba", async () => {
  let m = nou(), k = 0;
  const mal = (it, r) => (!r.returns ? { answer: "fet" } : it.resource === eq.prova ? { ...prova(0), preguntes: [q(false, 1, { norecorda: true }), ...prova(0).preguntes] } : r.repas ? tanda(1, 3, { errors: ["PAS_REDUIR"] }) : tanda(2, 5, { errors: ["PAS_REDUIR"] }));
  while (!(m.historial.length && !m.temporada) && k < 14) m = visita(m, DIES[k++], mal);
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  const i = inf(model, DIES[k - 1]);
  assert.ok(i.onSEquivoca && i.onSEquivoca.passos[0].n > 5 && i.errors[0].codi === "PAS_REDUIR");
  assert.equal(INF.perADilluns([{ nom: "Pol", inf: i }])[0].tipus, "encallat");
  assert.match(INF.retorn(i, "Pol"), /(Li convé que ho mireu una estona|Proposa-li repassar el seu nivell amb tu.*)\.$/);
  assert.ok(i.temporades[0].saltades >= 1);
});
await check("noms enganxats després del codi, a la mateixa línia", async () => {
  const c = "TM2.AAAAbbbb", d = async (x) => (x === c ? { model: {} } : { error: "x" });
  const noms = async (t) => (await INF.resolCodis(INF.trobaCodis(t), d)).map((x) => x.nom);
  for (const t of [`${c}\tAnna\n${c}\tBiel`, `Codi;Nom\n${c};Anna\n${c};Biel`, `"${c}","Anna"\n"${c}","Biel"`, `${c} Anna\n${c} Biel`, `Anna\n${c}\nBiel\n${c}`, `Anna: ${c}\nBiel: ${c}`])
    assert.deepEqual(await noms(t), ["Anna", "Biel"], t);
});

// ---- What Maryam says is true, and what the analyser counts («Auditoria en quatre passades», C1–C27, E20–E29) ----
const { acusament } = await js("voice/acusament.js"), VI = await js("vistes.js"), { T: TX } = await js("voice/templates.ca.js");
const X = await js("engine/exits.js"), { franja } = await js("engine/franja.js");
const text = (v, n) => (v.filter((it) => it.node === n).at(-1) || {}).text;
const vista = (m, day, min = 40) => VI.vista(m, { DS, R, temes, ctx: cx(day, min), avui: day, ara: cx(day, min).ara, cal, errs: er.errors, pausaConversa: 3 });
/** Sessions until the season is about to end; every set as `fa` answers. */
const fins = (m, dies, fa, opt) => dies.reduce((x, d) => visita(x, d, fa, opt), m);
const mal = (p) => (it, r) => (!r.returns ? { answer: "fet" } : it.resource === eq.prova ? prova(p) : tanda(1, r.repas ? 3 : 5));

await check("C2, C4: «ho tornarem a mirar pas a pas» es compleix, i un pas ja treballat no és nou", () => {
  const m = visita(nou(), DIES[0], mal(2), { minuts: 30 });
  const v = [];
  visita(m, DIES[1], be(2), { v });
  const primera = v.find((it) => it.t === "activity");
  assert.match(primera.resource, /^op\.resolucio\.equacions/);
  assert.match(primera.text, /^Avui tornem a un pas que ja has treballat\./);
});
await check("C1, C15: la salutació parla en passat, i un tema nou només diu que ho és", () => {
  const m = visita(nou(), DIES[0], mal(2), { minuts: 30 });
  assert.ok(!/avui/.test(m.dema || ""), m.dema);
  const b = vista({ ...m, convo: null, temporada: null, historial: [{ n: 1, tema: "equacions" }] }, DIES[4]);
  assert.deepEqual([b.tipus, b.dema, b.capitol], ["benvinguda", null, false]);
  assert.equal(TX.aprenent, "Avui comencem un tema nou.");
});
await check("C3, C14: la 5a sessió sense cap progrés allarga el tema; si n'hi ha hagut, anuncia la prova final i no promet res més", () => {
  let m = fins(nou(), DIES.slice(0, 5), mal(2), { minuts: 30 });
  assert.match(vista(m, DIES[4]).text, /Hem afegit 3 sessions a aquest tema, perquè tinguis més temps per a aquest pas\./);
  m = fins(nou(), DIES.slice(0, 4), be(2), { minuts: 30 });
  assert.ok(!/prova final/.test(vista(m, DIES[3]).text));
  const v = [];
  m = visita(m, DIES[4], (it, r) => (it.node === "exit" || !r.returns || r.repas ? be(2)(it, r) : tanda(1)), { minuts: 30, v });
  assert.equal(m.temporada.fets.length, m.temporada.capitols - 1);
  assert.match(vista(m, DIES[4]).text, /La propera sessió farem la prova final\./);
  assert.ok(!v.some((it) => /propera sessió (ho|hi|tornem|el practicarem)|[Uu]ns quants dies/.test(it.text || "")), v.map((it) => it.text).join(" | "));
  assert.equal(m.dema, null);
});
await check("C5, C8: una estona més el mateix dia ho diu; una sessió massa curta, també, i sense targeta", () => {
  let m = visita(nou(), DIES[0], be(2), { minuts: 30 });
  m = visita(m, DIES[0], be(2), { minuts: 15 });
  assert.match(vista(m, DIES[0]).text, /Avui has fet una estona més\. Portes fetes 1 de 6 sessions\./);
  const curt = (it, r) => (it.resource === eq.prova ? prova(2) : r.returns ? { answer: "no" } : { answer: "no" });
  const c = visita(visita(nou(), DIES[0], be(2), { minuts: 15 }), DIES[1], curt);
  const f = vista(c, DIES[1]);
  if (c.avui.capitol.estat === "no") assert.deepEqual([f.episodi, /Aquesta sessió ha estat curta/.test(f.text), /Portes fetes/.test(f.text)], [null, true, false]);
  else assert.fail(JSON.stringify(c.avui.capitol));
});
await check("C7: als repassos, quantes a la primera", () => {
  const segon = { ...q(true), intents: 2 };
  const diu = (...preguntes) => acusament({ entrada: { preguntes }, valora: true, primer: true, day: DIES[0] });
  assert.equal(diu(q(true), q(true), q(true)), "3 de 3 a la primera.");
  assert.equal(diu(q(true), segon, q(false)), "1 de 3 a la primera.");
  // all well done, not all at the first attempt: never «1 de 3» (David, 2027-01-01)
  assert.equal(diu(q(true), segon, segon), "3 de 3 bé.");
  assert.equal(diu(segon, segon, segon), "3 de 3 bé.");
  assert.equal(acusament({ entrada: { preguntes: [q(true), segon, segon] }, valora: true, day: DIES[0] }), "3 de 3 bé.");
  assert.ok(C.comptaPrimer(DS.capitol.nodes.repas) && !C.comptaPrimer(DS.capitol.nodes.practica));
});
await check("C9, C20: demanar més reptes: el pas dominat avui compta, i a l'últim pas no se'n promet cap més", () => {
  let m = visita(nou(), DIES[0], be(2), { minuts: 15 });
  for (let k = 1; k < 5 && T.nivellActual(m, eq) < 4; k++) m = visita(m, DIES[k], be(2), { minuts: 15 });
  assert.ok(m.avui.nivellDia < T.nivellActual(m, eq), "aquell dia ha pujat");
  const r = T.demanaRepte(m, eq, m.avui.day);
  assert.equal(vista(r, m.avui.day).repte, "fet");
  const alt = JSON.parse(JSON.stringify(m));
  alt.avui.repte = alt.avui.nivellDia = 7;
  assert.equal(vista(alt, m.avui.day).repte, "ultim");
});
await check("C10: «el pas següent» tornat a provar ho diu", () => {
  const seg = (k) => (it, r) => (it.node === "seguent" ? tanda(k) : be(2)(it, r));
  for (const [k, re] of [[5, /que l'altre dia et va anar bé/], [1, /L'altre dia et va costar/]]) {
    let m = visita(nou(), DIES[0], seg(k), { minuts: 30 });
    const v = [];
    m = visita(m, DIES[1], seg(k), { minuts: 30, v });
    const t = text(v, "seguent");
    if (t && v.find((it) => it.node === "seguent").resource) assert.ok(re.test(t) || /encara no l'hem treballat/.test(t), t);
  }
});
await check("C11, E27: un error només és superat amb preguntes on podia tornar a sortir", () => {
  const e = (nivell) => ({ ...q(false, nivell), codis: ["SIGNE"] });
  const amb = (n) => [e(3), e(3), ...Array.from({ length: 5 }, () => q(true, n))];
  assert.equal(X.superadaEn(amb(1), "SIGNE").superada, false, "cinc de 3x = 12 no diuen res d'un signe en passar un terme");
  assert.equal(X.superadaEn(amb(3), "SIGNE").superada, true);
  assert.equal(X.superadaEn(amb(4), "SIGNE").superada, true, "un pas més alt, també");
});
await check("C13: «Hem acabat» el tema només per a qui el domina; a la resta, les sessions", () => {
  const v = [];
  fins(nou(), DIES.slice(0, 6), be(2), { minuts: 15, v });
  assert.match(text(v, "acabada"), /^\\bHem acabat les sessions d'aquest tema\.\\b Si vols, hi podem continuar\./);
});
await check("C16: les contraccions", () => {
  const de = (docent) => C.aDocent({ profile: { docent } });
  assert.deepEqual([de("professor"), de("professora"), de(null)], ["al teu professor", "a la teva professora", "al teu professor o a la teva professora"]);
});
await check("C18, C24, C25: en tancar un tema no es perd res del que s'ha fet, ni la prova final és una tanda", async () => {
  const s = (day, done, x = {}) => ({ day, inici: Date.parse(day), done, temporada: 1, minutsActius: 12, ...x });
  const op = { ...tanda(3, 3), app: "repas", act: "preguntes", resource: "repas.q.equacions.4" };
  const errada = Array.from({ length: 2 }, () => ({ ...q(false, 3), codis: ["SIGNE_SUMA"] }));
  const bones = { ...tanda(5), preguntes: [...errada, ...Array.from({ length: 6 }, () => q(true, 3))] };
  const m = { ...nou(), historial: [{ n: 1, tema: "equacions", inici: "2027-01-11", fi: "2027-01-20", estat: "acabada", capitols: 6, fets: 6, minuts: 90, nivellInicial: 0, nivellFinal: 3 }], sessions: [s("2027-01-11", [bones, op]), s("2027-03-01", [tanda(5)], { temporada: 2 })], nSessions: 2 };
  const { escurca } = await js("io/codiric.js");
  const c = escurca(m), ex = (x) => X.exits(x, { cal, R, errors: null, pausaConversa: 3, avui: "2027-03-01" }).aconseguits;
  assert.ok(c.sessions[0].resum);
  for (const t of ["victoria", "superacio"]) assert.deepEqual(ex(c).find((a) => a.tipus === t), ex(m).find((a) => a.tipus === t), t);
  const viatge = await descodificaRic(await codificaRic(c), nouModel);
  assert.ok(!viatge.error, JSON.stringify(viatge.error));
  assert.equal(viatge.model.superat, "SIGNE_SUMA");
  const fl = (d) => ({ day: d, done: [{ ...tanda(1), resource: "op.equacions.n3" }] }), pf = { day: "2027-01-20", done: [{ ...prova(2), resource: eq.prova }] };
  assert.equal(T.encallat([fl("2027-01-11"), fl("2027-01-13"), fl("2027-01-15"), pf], R, null), false, "tres de fluixes i la prova final");
  let k = 0, a = nou();
  while (!a.acabat && k < 12) a = visita(a, DIES[k++], be(5), { minuts: 30 });
  a = visita(a, DIES[k + 3], be(5), { tria: { nouTema: 1 } });
  assert.ok(a.sessions.at(-1).minutsActius > 0, "una visita de repàs també té minuts");
  assert.ok(franja(a, { avui: DIES[k + 3], cal, R, pausaConversa: 3 }) > 0);
});
await check("C21: qui hi ha treballat fa poc no ha deixat el tema, encara que les sessions no comptessin", () => {
  const t = { n: 1, tema: "equacions", inici: "2027-01-11", capitols: 6, zero: { day: "2027-01-11" }, fets: [{ day: "2027-01-11", minuts: 20 }] };
  const curta = [{ day: "2027-01-25", temporada: 1, done: [tanda(1, 1)] }];
  assert.equal(T.aturada(t, "2027-01-29", []), true);
  assert.equal(T.aturada(t, "2027-01-29", curta), false);
  assert.equal(T.aturada(t, "2027-02-20", curta), true);
});
await check("C22: els problemes són problemes", () => {
  const m = { ...nou(), temporada: { n: 1, tema: "equacions", inici: DIES[0], nivellInicial: 0, capitols: 6, zero: { day: DIES[0] }, fets: [] }, avui: { day: DIES[0], done: [] } };
  const pla = (nivell, resource) => ({ ...m, convo: { dialog: "capitol", node: "practica", path: [], pla: { resource, nivell, skills: [], label: "x", minutes: 8, returns: true } } });
  assert.match(C.torn(DS.capitol, R, pla(7, eq.nivells[6].practica), temes).text, /^Ara tu resoldràs uns quants problemes\./);
  assert.match(C.torn(DS.capitol, R, pla(3, eq.nivells[2].practica), temes).text, /^Ara tu resoldràs unes quantes equacions\./);
});
await check("C26: un repàs de manteniment que surt malament: la visita següent torna a aquell pas, sense triar tema", async () => {
  let m = nou(), k = 0;
  while (!m.acabat && k < 12) m = visita(m, DIES[k++], be(5), { minuts: 30 });
  const d = DIES[k + 20];
  m = visita(m, d, (it, r) => (it.node === "mRepas" ? { ...tanda(0, 3), app: "operacions" } : be(5)(it, r)), { tria: { nouTema: 1 } });
  if (m.acabat) return assert.fail("el repàs no ha canviat res");
  assert.equal(m.torna, "equacions");
  assert.equal((await descodificaRic(await codificaRic(m), nouModel)).model.torna, "equacions", "i viatja amb el codi");
  const seg = DIES[k + 22], b = vista({ ...m, convo: null }, seg), v = [];
  assert.deepEqual([b.capitol, b.dema], [true, "les equacions que et van costar"]);
  const pas = eq.nivells.find((l) => l.n >= 1 && l.skills.every((s) => (m.skills[s].ev.at(-1) || {}).r === "gap")).n;
  m = visita(m, seg, be(5), { v });
  assert.ok(!v.some((it) => ["triaTema", "provaNivell"].includes(it.node)), v.map((it) => it.node).join());
  assert.equal(m.avui.nivellDia, pas);
  assert.equal(m.torna, null);
});
await check("E21, E26, E28: el que l'analitzador no ha de comptar, i els noms en una línia seva", async () => {
  const atzar = { ...tanda(0), atzar: true, resource: "op.equacions.n3" };
  atzar.preguntes = atzar.preguntes.map((p) => ({ ...p, nivell: 4, errors: ["PAS_PARENTESI"], mostres: [{ eq: "2(x+1)=4", etiqueta: "PAS_PARENTESI", escrit: 3, bo: 2 }] }));
  const op = { ...tanda(1, 3), app: "repas", act: "preguntes", resource: "repas.q.equacions.4" };
  const m = visita(nou(), DIES[0], be(2), { minuts: 15 });
  const abans = inf(m, DIES[0]);
  m.sessions[0].done.push(op, atzar);
  const i = inf(m, DIES[0]);
  assert.deepEqual((i.onSEquivoca || { passos: [] }).passos, (abans.onSEquivoca || { passos: [] }).passos);
  assert.equal((i.mostres || []).length, 0);
  assert.equal(i.temporades[0].preguntes, abans.temporades[0].preguntes + 5, "les d'opcions tenen la seva taula");
  const codi = await codificaRic(m);
  const r = await INF.resolCodis(INF.trobaCodis(`Joan\n${codi}\nMaria Garcia\n${codi}\nPol\n${codi}`), (c) => descodificaRic(c, nouModel));
  assert.deepEqual(r.map((x) => [x.nom, !!x.r.error]), [["Joan", false], ["Maria Garcia", false], ["Pol", false]]);
});
if (!process.exitCode) console.log(`Camins llargs correctes: ${n} grups (tornar a fer un tema, acabar-lo, l'enllaç, el codi a mitges, el que diu l'alumne).`);
