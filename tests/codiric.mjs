/**
 * tests/codiric.js — the rich code (js/io/codiric.js, version 2): round trip, damage, versions and size.
 * ÚS: node tests/codiric.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import { codificaRic, descodificaRic, esRic, compacta, PREFIX } from "../js/io/codiric.js";
import { nouModel } from "../js/engine/model.js";
import { bona } from "../js/io/retorn.js";
import { informe } from "../js/analisi/informe.js";
import { exits } from "../js/engine/exits.js";

let n = 0;
const r = (k) => Math.floor(Math.random() * k);

function curs(sessions, preguntesPerAct = 10) {
  const m = nouModel();
  m.profile = { curs: "4t", calc: "be", itinerari: "B", docent: "professora" };
  m.nSessions = sessions;
  m.dema = "les equacions amb parèntesis";
  for (let s = 0; s < sessions; s++) {
    const day = new Date(Date.UTC(2026, 8, 8) + s * 864e5).toISOString().slice(0, 10);
    const done = [0, 1, 2].map((a) => ({
      resource: ["op-eq1", "repas-primer", "op-enters"][a], font: "web", app: a === 1 ? "repas" : "operacions",
      act: a === 1 ? "full5.primer_grau" : "equacions", durada: 300 + r(600), visible: 250 + r(500), pauses: r(3) ? [] : [60 + r(300)],
      preguntes: Array.from({ length: preguntesPerAct }, () => {
        const p = { encert: r(5) > 0, intents: 1 + r(3), ajuda: r(6) === 0, errors: r(3) ? [] : ["AILLAR_SIGNE"], codis: r(3) ? [] : ["EQ_TRANSPOSICIO_SIGNE"] };
        if (r(4)) p.segons = 5 + r(200);
        if (r(2)) p.id = "76" + "abc"[r(3)];
        p.bona = bona(p);
        return p;
      }),
    }));
    m.sessions.push({ day, inici: 1e12 + s, fi: 1e12 + s + 9e5, minutes: 30, feeling: "be", done, rellotge: { visible: 1500, pauses: [80] }, dialog: "primer-dia", dema: "x" });
  }
  m.skills.eq1 = { st: "ok", hyp: null, self: "domino", ev: [{ day: "2026-10-01", r: "ok" }, { day: "2026-10-02", r: "ko", code: "EQ_TRANSPOSICIO_SIGNE" }], errs: { EQ_TRANSPOSICIO_SIGNE: 1 } };
  m.calib = { agree: 3, total: 4 };
  return m;
}

const sense = (m) => { const c = JSON.parse(JSON.stringify(m)); c.convo = null; c.pending = null; return c; };

// 1. Round trip: everything comes back, «bona» included (worked out again)
for (const s of [0, 1, 5, 40]) {
  const m = curs(s);
  const c = await codificaRic(m);
  assert.ok(c.startsWith(PREFIX) && esRic(c) && /^TM2\.[A-Za-z0-9_-]+$/.test(c));
  const { model, error } = await descodificaRic(c, nouModel);
  assert.equal(error, undefined);
  assert.deepEqual(model, sense(m), `anada i tornada amb ${s} sessions`);
  n++;
}
// 2. What does not travel: a conversation halfway, an opened activity, an unfinished session
{
  const m = curs(2);
  m.convo = { dialog: "primer-dia", node: "x", path: ["x"] };
  m.pending = { token: "ABCD2345", resource: "op-eq1", node: "x" };
  m.avui = { day: "2026-12-11", inici: 1, minutes: 30, done: [], usats: 0 };
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  assert.equal(model.convo, null); assert.equal(model.pending, null); assert.equal(model.avui, null);
  m.avui.fi = 2; // a finished session of today does travel (the other computer shows the end of today)
  assert.equal((await descodificaRic(await codificaRic(m), nouModel)).model.avui.fi, 2);
  n++;
}
// 2b. A code made before the series (schema 1) comes back as schema 2, with the series blank
{
  const m = curs(2);
  const { vocab, temporada, historial, ...vell } = m;
  vell.schema = 1;
  vell.profile = { curs: "3eso", calc: "si" };
  const { model } = await descodificaRic(await codificaRic(vell), nouModel);
  assert.deepEqual([model.schema, model.vocab, model.temporada, model.historial, model.profile], [2, "serie", null, [], { curs: "3eso", calc: "si", itinerari: null, docent: null }]);
  n++;
}
// 2c. The level test's questions keep their level (chapter 0 of a season, version 27)
{
  const m = curs(1);
  m.sessions[0].done[0].preguntes.forEach((p, i) => { p.nivell = Math.floor(i / 2) + 1; });
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  assert.deepEqual(model.sessions[0].done[0].preguntes.map((p) => p.nivell), m.sessions[0].done[0].preguntes.map((p) => p.nivell));
  n++;
}
// 2d. repas's hints, options and worked solution travel only when there are any, and come back as they went
{
  const m = curs(1);
  const ps = m.sessions[0].done[0].preguntes;
  ps[0].pistes = 3; ps[0].opcions = true;
  if (ps[1]) ps[1].resolucio = true;
  if (ps[2]) { ps[2].pistes = 1; ps[2].opcions = true; ps[2].resolucio = true; }
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  const tria = (p) => [p.pistes, p.opcions, p.resolucio];
  assert.deepEqual(model.sessions[0].done[0].preguntes.map(tria), ps.map(tria), "pistes, opcions i resolució fan anada i tornada");
  n++;
}
// 2e. Samples of failed answers (A3): they travel as they went, only from the last 14 days, at most 20, the newest
{
  const mo = (k) => ({ eq: `${k}(x − 2) = x + 4`, etiqueta: "PARENTESI_SUMA", escrit: k + 2, bo: -2 * k });
  const ses = (day, k) => ({ day, inici: k + 1, minutes: 15, done: [{ resource: "op.equacions.n3", app: "operacions", act: "equacions", preguntes: [{ encert: false, intents: 3, ajuda: false, errors: [], codis: [], mostres: [mo(k), mo(k + 100)] }] }] });
  const m = nouModel();
  // 12 sessions, 2 samples each: one 20 days before the newest (out), then 11 inside the window (22 samples)
  m.sessions = [ses("2027-01-01", 0), ...Array.from({ length: 11 }, (_, k) => ses(`2027-01-${String(11 + k).padStart(2, "0")}`, k + 1))];
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  const totes = model.sessions.flatMap((s) => s.done[0].preguntes[0].mostres || []);
  assert.equal(totes.length, 20, "com a màxim 20");
  assert.equal(model.sessions[0].done[0].preguntes[0].mostres, undefined, "les de fa més de 14 dies no viatgen");
  assert.equal(model.sessions[1].done[0].preguntes[0].mostres, undefined, "les més antigues de la finestra cauen primer");
  assert.deepEqual(model.sessions[11].done[0].preguntes[0].mostres, [mo(11), mo(111)], "fan anada i tornada");
  assert.equal(m.sessions[0].done[0].preguntes[0].mostres.length, 2, "el model del navegador no es toca");
  n++;
}
// 2f. The «Ara no» of a session travel as they went; a closed season's session in short keeps only how many
{
  const m = curs(1);
  m.sessions[0].rebutjades = ["op.equacions.n3", "rp.full5"];
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  assert.deepEqual(model.sessions[0].rebutjades, ["op.equacions.n3", "rp.full5"], "fan anada i tornada");
  const { resumSessio } = await import("../js/io/codiric.js");
  assert.equal(resumSessio(m.sessions[0]).rebutjades, 2, "en curt, quants");
  const mal = curs(1);
  mal.sessions[0].rebutjades = "op.equacions.n3";
  assert.ok((await descodificaRic(await codificaRic(mal), nouModel)).error, "si no és una llista, el codi no s'accepta");
  n++;
}
// 3. Pasting forgives spaces, line breaks and a lower-case prefix
{
  const c = await codificaRic(curs(3));
  const trossejat = " " + "tm2." + c.slice(4).replace(/(.{60})/g, "$1\n ") + "\n";
  assert.ok((await descodificaRic(trossejat, nouModel)).model);
  n++;
}
// 4. Damage is detected: any one character changed, cut short, or not a code at all
{
  const c = await codificaRic(curs(10));
  const original = (await descodificaRic(c, nouModel)).model;
  for (let k = 0; k < 60; k++) {
    const i = PREFIX.length + r(c.length - PREFIX.length);
    const nou = c[i] === "A" ? "B" : "A";
    const r2 = await descodificaRic(c.slice(0, i) + nou + c.slice(i + 1), nouModel);
    // a change can only be invisible if it touches bits nobody reads: the last base64 character's unused bits, or the
    // padding bits of deflate's last byte (before the Adler-32 check); then the model read is exactly the same. Before
    // page version 48 this asserted i === c.length − 1 only, and failed about once in 60 runs on the deflate padding
    // (docs/arxiu/PEDAGOGY-TRACK.md §6).
    if (!r2.error) assert.deepEqual(r2.model, original, `un canvi no detectat que altera les dades (posició ${i - c.length} des del final)`);
    n++;
  }
  for (const t of [c.slice(0, -10), c.slice(0, 40), "TM2.", "hola", "0640-001G-2NW8", ""])
    assert.equal((await descodificaRic(t, nouModel)).error, "illegible", t.slice(0, 20));
  n++;
}
// 5. A code from a newer Maryam
{
  const json = new TextEncoder().encode(JSON.stringify({ v: 3, m: {} }));
  const z = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  const c = "TM2." + btoa(String.fromCharCode(...z)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.equal((await descodificaRic(c, nouModel)).error, "versio");
  n++;
}
// 6. Size: a whole course (179 school days, 3 activities a day, 10 questions each) stays within 50 KB
const any = await codificaRic(curs(179));
assert.ok(any.length < 50 * 1024, `un curs: ${any.length} caràcters`);
assert.ok(!JSON.stringify(compacta(curs(1))).includes('"bona"'), "«bona» no viatja");
// 7. The short code (C3): the sessions of a closed season travel in short; the season under way, whole
{
  const m = curs(179);
  for (const s of m.sessions) s.minutsActius = 25;
  const fi = m.sessions[119].day;
  m.historial = [{ n: 1, tema: "equacions", inici: m.sessions[0].day, fi, estat: "acabada", capitols: 12, fets: 12, talls: 0, minuts: 300, nivellInicial: 1, nivellFinal: 4, maxim: 6, guany: 0.6 }];
  m.temporada = { n: 2, tema: "equacions", inici: m.sessions[120].day, zero: { day: m.sessions[120].day }, capitols: 9, nivellInicial: 4, nivellFinal: null, maxim: 6, fets: [] };
  const codi = await codificaRic(m);
  const { model: d } = await descodificaRic(codi, nouModel);
  assert.ok(d.sessions.slice(0, 120).every((s) => s.resum && !s.done && s.preguntes === 30), "la temporada tancada, en resum");
  assert.ok(d.sessions.slice(120).every((s) => !s.resum && s.done.length === 3), "la temporada en marxa, sencera");
  const tot = await codificaRic(curs(179));
  assert.ok(codi.length < tot.length / 2, `més curt: ${codi.length} de ${tot.length}`);
  // the teacher's figures do not change (the detail of the closed season is in the detailed CSV)
  const [a, b] = [m, d].map((x) => informe(x, { pausaConversa: 3, avui: "2027-03-31" }));
  assert.deepEqual([b.preguntes.total, b.preguntes.bones, b.preguntes.encert, b.preguntes.ajuda, b.sessions], [a.preguntes.total, a.preguntes.bones, a.preguntes.encert, a.preguntes.ajuda, a.sessions]);
  assert.equal(b.detall[0].preguntes, 30);
  const v = (x) => exits(x, { pausaConversa: 3, avui: "2027-03-31" }).aconseguits.find((e) => e.tipus === "victoria");
  assert.equal(v(d).n, v(m).n, "«Victòria» compta igual");
  n++;
}
// 7b. The day a season closes and the next one starts: each session goes by the season it belongs to (audit B4)
{
  const m = curs(2);
  const dia = m.sessions[1].day;
  m.sessions[0].day = dia;
  m.sessions[0].temporada = 1; // the last chapter of season 1
  m.sessions[1].temporada = 2; // «Vull fer una mica més»: chapter 0 of season 2, the same day
  m.historial = [{ n: 1, tema: "equacions", inici: "2026-09-01", fi: dia, estat: "acabada", capitols: 6, fets: 6, talls: 0, minuts: 90, nivellInicial: 1, nivellFinal: 4, maxim: 6, guany: 0.6 }];
  m.temporada = { n: 2, tema: "equacions", inici: dia, zero: { day: dia }, capitols: null, nivellInicial: 4, nivellFinal: null, maxim: 6, fets: [] };
  assert.ok(!(await descodificaRic(await codificaRic(m), nouModel)).model.sessions.some((s) => s.resum), "els últims 14 dies, sencers: el dia que s'acaba el tema el docent encara veu on fallava");
  m.sessions.push({ day: new Date(Date.parse(dia) + 14 * 864e5).toISOString().slice(0, 10), temporada: 2, done: [] });
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  assert.deepEqual(model.sessions.map((s) => !!s.resum), [true, false, false], "la temporada nova del mateix dia, sencera");
  assert.equal(model.sessions[0].temporada, 1);
  n++;
}
// 8. Codes written by hand (audit S1, R4): a TM2 code is only deflate + base64 of JSON, so anyone can make one
{
  const fes = async (obj) => {
    const z = new Uint8Array(await new Response(new Blob([new TextEncoder().encode(JSON.stringify(obj))]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
    return "TM2." + Buffer.from(z).toString("base64url");
  };
  const base = () => JSON.parse(JSON.stringify(compacta(curs(2)).m));
  const h = { n: 1, tema: "equacions", estat: "acabada", inici: "2026-09-08", fi: "2026-10-01", capitols: 6, fets: 3, talls: 0, minuts: 50, nivellInicial: 1, nivellFinal: 3, maxim: 6, guany: 0.4 };
  const ok = base(); ok.historial = [h];
  assert.ok((await descodificaRic(await fes({ v: 2, m: ok }), nouModel)).model, "un codi fet a mà però ben format es llegeix");
  const dolents = [
    (m) => { m.historial = [{ ...h, capitols: '<img src=x onerror="alert(1)">' }]; },
    (m) => { m.historial = [{ ...h, n: "<b>1</b>" }]; },
    (m) => { m.historial = [{ ...h, inici: "<script>" }]; },
    (m) => { m.temporada = { n: 1, tema: "equacions", inici: "2026-09-08", capitols: "9", fets: [] }; },
    (m) => { m.sessions[0].day = "ahir"; },
    (m) => { m.sessions[0].done[0].visible = "10"; },
    (m) => { m.sessions[0].minutes = { a: 1 }; },
    (m) => { m.calib = { agree: "3", total: 4 }; },
    (m) => { m.skills.eq1.ev = [{ day: 3, r: "ok" }]; },
    (m) => { m.dema = { text: "x" }; },
    (m) => { m.profile = { curs: ["3eso"] }; },
    (m) => { m.nSessions = "2"; },
    (m) => { m.avui = { day: "2026-10-01", feeling: { toString: null, valueOf: null }, done: [] }; }, // audit v38 B10
    (m) => { m.avui = { day: "2026-10-01", done: [{ visible: "x" }] }; },
  ];
  for (const [k, canvia] of dolents.entries()) {
    const m = base();
    canvia(m);
    assert.equal((await descodificaRic(await fes({ v: 2, m }), nouModel)).error, "illegible", `codi fet a mà ${k}`);
    n++;
  }
  // only the fields a model has (audit v39 B7): «__proto__» does not become the model's prototype, an unknown key
  // does not travel on into every later code
  {
    const raw = JSON.stringify(base()).replace(/^\{/, '{"__proto__":{"polluted":"yes"},"intrus":"x".repeat(1),');
    const r = await descodificaRic(await fes({ v: 2, m: JSON.parse(raw.replace('"x".repeat(1)', '"x"')) }), nouModel);
    assert.ok(!r.error, r.error);
    assert.equal(r.model.polluted, undefined, "__proto__");
    assert.equal(Object.getPrototypeOf(r.model), Object.prototype, "el prototip no canvia");
    assert.ok(!("intrus" in r.model), "una clau desconeguda no es queda");
    assert.equal(({}).polluted, undefined);
    n++;
  }
  // a tiny code that inflates to more than 8 MB is refused while inflating, without holding it all
  const bomba = await fes({ v: 2, m: { ...base(), dema: "a".repeat(9 * 1024 * 1024) } });
  assert.ok(bomba.length < 40000, "la bomba és petita");
  assert.equal((await descodificaRic(bomba, nouModel)).error, "illegible", "bomba de deflate");
  n++;
}
// A code typed in against this browser's work (audit v39 B4): replace it only when nothing done here is lost
{
  const { queFerAmbCodi } = await import("../js/engine/model.js");
  const ses = (inici, day = "2026-12-01") => ({ day, inici, minutes: 15, done: [] });
  const mod = (inicis, extra = {}) => ({ ...nouModel(), sessions: inicis.map((t, k) => ses(t, `2026-12-0${k + 1}`)), nSessions: inicis.length, ...extra });
  const avui = (done, fi) => ({ day: "2026-12-09", inici: 99, minutes: 30, done: Array(done).fill({}), ...(fi ? { fi } : {}) });
  const casos = [
    ["res aquí", nouModel(), mod([1, 2]), "usa"],
    ["el mateix codi", mod([1, 2]), mod([1, 2]), "usa"],
    ["el codi continua aquesta feina", mod([1, 2]), mod([1, 2, 3]), "usa"],
    ["el codi és d'abans", mod([1, 2, 3]), mod([1, 2]), "antic"],
    ["dos ordinadors, mateix nombre de sessions", mod([1, 2, 3]), mod([1, 2, 4]), "diferent"],
    ["dos ordinadors, el codi en té més", mod([1, 2, 3]), mod([1, 2, 4, 5]), "diferent"],
    ["un altre alumne", mod([1]), mod([7, 8, 9]), "diferent"],
    ["avui començada, sense res fet", mod([1, 2], { avui: avui(0) }), mod([1, 2]), "usa"],
    ["avui, una activitat feta que el codi no té", mod([1, 2], { avui: avui(1) }), mod([1, 2, 3]), "diferent"],
    ["avui, una activitat feta; el codi és d'abans", mod([1, 2], { avui: avui(1) }), mod([1, 2]), "antic"],
    ["avui acabada i al codi", mod([1, 2], { avui: avui(2, 5) }), mod([1, 2], { avui: avui(2, 5) }), "usa"],
    // no start times (sessions from before they existed): by the last day, then the number of sessions
    ["sense hores: el codi és d'abans", mod([null, null, null]), mod([null, null]), "antic"],
    ["sense hores: el codi és més nou", mod([null, null]), mod([null, null, null]), "usa"],
    ["sense hores: començada avui sense res", mod([null], { avui: avui(0) }), mod([null, null]), "usa"],
  ];
  for (const [que, local, codi, esperat] of casos) {
    assert.equal(queFerAmbCodi(local, codi), esperat, que);
    n++;
  }
}
// Page version 48: the detour to a prerequisite, the levels checked and the corrected start travel in the code; a
// malformed detour is refused
{
  const m = nouModel();
  m.temporada = {
    n: 1, tema: "equacions", inici: "2027-01-11", zero: { day: "2027-01-11" }, capitols: 9, nivellInicial: 3, corregit: 2,
    nivellFinal: null, maxim: 6, fets: [], comprovats: [2], baixats: [3],
    desviacio: { nivell: 2, recurs: "op.enters", skills: ["ent.suma-resta", "ent.mult-div"], nom: "les operacions amb nombres negatius", des: "2027-02-15" },
  };
  m.historial = [{ n: 0, tema: "equacions", estat: "acabada", inici: "2026-10-01", fi: "2026-12-01", capitols: 6, fets: 6, talls: 0, minuts: 90, nivellInicial: 2, corregit: 1, nivellFinal: 4, maxim: 6, guany: 0.5 }];
  const { model, error } = await descodificaRic(await codificaRic(m), nouModel);
  assert.equal(error, undefined);
  assert.deepEqual([model.temporada.desviacio, model.temporada.comprovats, model.temporada.baixats, model.temporada.corregit, model.historial[0].corregit], [m.temporada.desviacio, [2], [3], 2, 1], "la desviació i el nivell corregit fan anada i tornada");
  for (const espatlla of [(t) => { t.desviacio.skills = "ent.suma-resta"; }, (t) => { t.corregit = "2"; }, (t) => { t.baixats = [1.5]; }]) {
    const mal = JSON.parse(JSON.stringify(m));
    espatlla(mal.temporada);
    assert.ok((await descodificaRic(await codificaRic(mal), nouModel)).error, "una temporada mal feta no s'accepta");
  }
  n++;
}
console.log(`Codi ric correcte: ${n} comprovacions; un curs sencer (179 dies) fa ${(any.length / 1024).toFixed(0)} KB (amb una temporada tancada, molt menys); un canvi d'un caràcter es detecta.`);
