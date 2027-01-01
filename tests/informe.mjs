/**
 * tests/informe.mjs — the teacher's analyser (js/analisi/informe.js): finding codes in pasted text, and the facts.
 * ÚS: node tests/informe.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { vocabulari, trobaCodis, resolCodis, agrupaAlumnes, informe, resumCsv, detallCsv, errorsDeClasse, encallatNivell, perADilluns, perReconeixer, perComentar, PER_COMENTAR, NO_PER_A_DILLUNS, deixemDosDies, MINUTS_SETMANA } from "../js/analisi/informe.js";
import * as Tp from "../js/engine/temporada.js";
import { codificaRic, descodificaRic } from "../js/io/codiric.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../content/" + f, import.meta.url)));
const cal = llegeix("calendari.json");
const R = new Map(llegeix("resources.json").resources.map((r) => [r.id, r]));
const errors = llegeix("errors.json").errors;
const passos = llegeix("errors.json").passos;
const skills = llegeix("skills.json").skills;
const temes = new Map(llegeix("temes.json").temes.map((t) => [t.id, t]));
const troba = (text) => resolCodis(trobaCodis(text), (c) => descodificaRic(c, nouModel));
let n = 0;

// 1. Finding codes, in every layout a teacher may paste
{
  const c1 = await codificaRic(nouModel());
  const tall = (c) => c.slice(0, 20) + "\n" + c.slice(20, 30) + "\n" + c.slice(30);
  const text = `Anna: ${c1}\n\nBiel\n${c1}\n${c1}\nCarla\t${tall(c1)}\n\nDavid — ${c1} (enviat dilluns)`;
  const t = await troba(text);
  assert.deepEqual(t.map((x) => x.nom), ["Anna", "Biel", "", "Carla", "David"]);
  for (const x of t) assert.equal(x.codi, c1, x.nom);
  assert.deepEqual(trobaCodis("res d'interessant"), []);
  n++;
}
// 1b. A name on its own line right after a code is not the end of that code (audit v39 B1)
{
  const alumne = (inici) => codificaRic({ ...nouModel(), sessions: [{ day: "2026-12-01", inici, minutes: 15, done: [] }], nSessions: 1 });
  const [ca, cb, cc] = await Promise.all([alumne(1), alumne(2), alumne(3)]);
  const tall = (c) => c.match(/.{1,60}/g).join("\n"); // as an e-mail wraps it
  const comprova = async (text, noms, que) => {
    const t = await troba(text);
    assert.deepEqual(t.map((x) => x.nom), noms, que);
    assert.deepEqual(t.map((x) => x.codi), [ca, cb, cc].slice(0, noms.length), que);
    for (const x of t) assert.ok(!x.r.error, que + ": " + x.nom);
  };
  await comprova(`Anna\n${ca}\nBiel\n${cb}\nCarla\n${cc}`, ["Anna", "Biel", "Carla"], "tres alumnes sense línies en blanc");
  await comprova(`Anna\n${tall(ca)}\nBiel\n${tall(cb)}\nCarla\n${tall(cc)}`, ["Anna", "Biel", "Carla"], "codis tallats pel correu");
  await comprova(`Anna: ${ca} gràcies\nBiel: ${cb}.\nCarla: ${cc} moltes gracies`, ["Anna", "Biel", "Carla"], "text o punt al darrere");
  await comprova(`Anna\n${tall(ca)}\nSalutacions\n\nBiel\n${cb}\nDavid Arso\nINS Miquel Tarradell`, ["Anna", "Biel"], "signatura al darrere");
  await comprova(`> Anna\n> ${tall(ca).replace(/\n/g, "\n> ")}\n> Biel\n> ${cb}`, ["Anna", "Biel"], "correu citat amb >");
  await comprova(`${ca}\n${cb}`, ["", ""], "sense noms");
  n++;
}
// 2. The facts of a student
const q = (bona, codis = [], ajuda = false) => ({ encert: bona || !ajuda, intents: bona ? 1 : 3, ajuda, errors: [], codis, bona });
const m = nouModel();
m.profile.curs = "4eso";
m.calib = { agree: 2, total: 3 };
m.skills["eq.primer"] = { st: "learning", hyp: null, self: null, ev: [{ day: "2026-12-10", r: "ok" }, { day: "2026-12-11", r: "ko", code: "X" }], errs: {} };
m.sessions = [
  { day: "2026-12-10", minutes: 30, feeling: "be", rellotge: { visible: 300, pauses: [] },
    done: [{ resource: "op.equacions.n1", app: "operacions", act: "equacions", visible: 600, pauses: [], preguntes: [q(false, ["EQ_TRANSPOSICIO_SIGNE"]), q(false, ["EQ_TRANSPOSICIO_SIGNE"]), q(false, [], true)] }] },
  { day: "2026-12-11", minutes: 15, feeling: "dificil", rellotge: { visible: 300, pauses: [] },
    done: [{ resource: "op.equacions.n1", app: "operacions", act: "equacions", visible: 600, pauses: [], preguntes: [q(true), q(true), q(true), q(true), q(true)] }, { resource: "llibre", font: "alumne" }] },
];
const { model } = await descodificaRic(await codificaRic(m), nouModel); // as the analyser gets it
const i = informe(model, { cal, R, errors, passos, skills, avui: "2026-12-15" });
assert.equal(i.sessions, 2);
assert.equal(i.dies, 2);
assert.deepEqual(i.regularitat, { dies: 2, setmanes: 1, perSetmana: 2, pct: 67, ratxa: 0, record: 2 }, "2 dies en una setmana, dels 3 que demana la Maryam");
{
  // a weekend day is a day of work like any other
  const amb = (dies) => informe({ ...nouModel(), sessions: dies.map((day) => ({ day, done: [] })) }, { cal, R, errors, passos, skills, avui: "2027-01-29" }).regularitat.pct;
  assert.equal(amb(["2027-01-13", "2027-01-16", "2027-01-17", "2027-01-20", "2027-01-23", "2027-01-24"]), amb(["2027-01-13", "2027-01-14", "2027-01-15", "2027-01-20", "2027-01-21", "2027-01-22"]));
}
assert.equal(i.temps.total, 30, "(300 + 600) × 2 s");
assert.equal(i.temps.triat, 22.5);
assert.deepEqual(i.preguntes, { total: 8, encert: 88, bones: 63, ajuda: 13, dites: 1, mirades: 0 });
assert.equal(i.activitats[0].preguntes, 8);
assert.deepEqual([i.activitats[0].abans, i.activitats[0].despres], [25, 100], "de 1 de 4 a 4 de 4");
assert.equal(i.errors[0].codi, "EQ_TRANSPOSICIO_SIGNE");
assert.equal(i.errors[0].superat, true, "dues vegades, i 6 preguntes sense");
assert.equal(i.destreses[0].titol !== "eq.primer" || !skills.some((s) => s.id === "eq.primer"), true);
assert.deepEqual(i.calibracio, { encerta: 2, de: 3 });
assert.deepEqual(i.sentiments, { be: 1, dificil: 1 });
n++;
// 3. The CSV
const csv = resumCsv([{ nom: 'Anna "la; gran"', inf: i }]);
assert.equal(csv.split("\n").length, 2);
assert.ok(csv.split("\n")[1].startsWith('"Anna ""la; gran"""'));
// «Curs» only when a code says it (the first day does not ask it): this one does
assert.ok(csv.startsWith("Alumne;Curs;Sessions;") && csv.split("\n")[1].includes(";4eso;"));
const senseCurs = resumCsv([{ nom: "Biel", inf: { ...i, curs: null } }]);
assert.ok(senseCurs.startsWith("Alumne;Sessions;") && senseCurs.split("\n")[0].split(";").length === csv.split("\n")[0].split(";").length - 1);
n++;
// 4. The seasons (step 6): a closed one and the one under way, levels and gain in absolute figures
{
  const eq = temes.get("equacions");
  let s = Tp.durada(Tp.fixaInicial(Tp.comenca(nouModel(), "equacions", "2026-10-01"), 1, eq, "2026-10-01"), 6);
  s = Tp.fixaFinal(s, 4);
  s.temporada.novetats = ["a", "b", "c"];
  s = Tp.tanca(s, "acabada", "2026-11-10");
  s = Tp.durada(Tp.fixaInicial(Tp.comenca(s, "equacions", "2026-11-20"), 4, eq, "2026-11-20"), 6);
  s.temporada.fets = [{ day: "2026-11-25", minuts: 20, talls: 1 }];
  for (const id of ["alg.eq1.un-pas", "alg.eq1.dos-passos", "alg.eq1.dos-membres", "alg.eq1.parentesis", "alg.eq1.denominadors"]) s.skills[id] = { st: "mastered", ev: [], errs: {} };
  s.sessions = [
    { day: "2026-10-05", minutes: 30, rellotge: { visible: 600, pauses: [] }, done: [{ resource: "op.equacions.n1", visible: 600, pauses: [], preguntes: [q(true), q(false)] }] },
    { day: "2026-11-25", minutes: 15, feeling: "be", capitol: { estat: "nou", n: 1 }, rellotge: { visible: 300, pauses: [] }, done: [{ resource: "op.equacions.n3", visible: 900, pauses: [], preguntes: [q(true), q(true), q(true)] }] },
  ];
  const { model: ms } = await descodificaRic(await codificaRic(s), nouModel)
  const f = informe(ms, { cal, R, errors, passos, skills, temes, avui: "2026-11-30" });
  assert.equal(f.temporades.length, 2);
  const [t1, t2] = f.temporades;
  assert.deepEqual([t1.n, t1.estat, t1.nivellInicial, t1.nivell, t1.maxim, t1.guany, t1.preguntes, t1.bones, t1.novetats.length], [1, "acabada", 1, 4, 7, 50, 2, 50, 3]);
  assert.deepEqual([t2.estat, t2.fets, t2.talls, t2.nivellInicial, t2.nivell, t2.guany, t2.preguntes, t2.minuts], ["en-marxa", 1, 1, 4, 5, 33, 3, 20]);
  assert.equal(f.temporada.n, 2);
  assert.deepEqual(f.detall.map((d) => [d.dia, d.temporada, d.capitol && d.capitol.estat]), [["2026-10-05", 1, null], ["2026-11-25", 2, "nou"]]);
  const res = resumCsv([{ nom: "Anna", inf: f }]).split("\n");
  assert.ok(res[0].endsWith("Nivell inicial;Nivell corregit;Nivell ara;Nivell màxim;Guany %;Es valora per sota;«No l'he pogut fer» (14 dies)") && res[1].endsWith(";2;Equacions;en marxa;1;6;4;;5;7;33;0;0"), res[1]);
  const det = detallCsv([{ nom: "Anna", inf: f }]).split("\n");
  assert.equal(det.length, 3);
  assert.ok(det[2].startsWith("Anna;2026-11-25;2;1;capítol;15;20;1;3;100;be"), det[2]);
  // page version 48: the sets answered at random, last column (in full sessions and in short ones)
  assert.ok(det[0].endsWith(";Tandes a l'atzar;Només dit per l'alumne") && det[2].endsWith(";0;0"), det[0]);
  const ambAtzar = JSON.parse(JSON.stringify(ms));
  ambAtzar.sessions.at(-1).done.forEach((x) => { x.atzar = true; });
  const fa = informe(ambAtzar, { cal, R, errors, passos, skills, temes, avui: "2026-11-30" });
  assert.equal(fa.detall.at(-1).atzar, ambAtzar.sessions.at(-1).done.length);
  assert.equal(informe({ ...ms, sessions: [{ day: "2026-10-05", resum: true, activitats: 2, preguntes: 4, bones: 1, atzar: 1 }] }, { cal, R, errors, passos, skills, temes, avui: "2026-11-30" }).detall[0].atzar, 1);
  // B3 (page version 48): «baixa» corrected the start from 4 to 3; the teacher sees both, the gain is from the corrected start (David, 2026-12-17),
  // and «ara» counts from the corrected start (level 4 is no longer assumed: with 4 and 5 mastered, it is 5)
  const corr = JSON.parse(JSON.stringify(ms));
  corr.temporada.corregit = 3;
  const fc = informe(corr, { cal, R, errors, passos, skills, temes, avui: "2026-11-30" });
  assert.deepEqual([fc.temporada.nivellInicial, fc.temporada.corregit, fc.temporada.nivell, fc.temporada.guany], [4, 3, 5, 50]);
  delete corr.skills["alg.eq1.parentesis"];
  const fc2 = informe(corr, { cal, R, errors, passos, skills, temes, avui: "2026-11-30" });
  assert.deepEqual([fc2.temporada.nivell, fc2.temporada.guany], [3, 0], "el 4 no dominat: ara 3, guany 0 des del nivell corregit (abans, -50)");
  assert.ok(resumCsv([{ nom: "Anna", inf: fc }]).split("\n")[1].endsWith(";4;3;5;7;50;0;0"));
  // several codes of the same student: the most recent work counts
  const vell = { ...ms, sessions: ms.sessions.slice(0, 1), nSessions: 1 };
  const nomsDe = (g) => g.alumnes.map((a) => [a.nom, a.index, a.de]);
  // without start times, codes of the same label are one student (with a notice); different labels are not
  let g = agrupaAlumnes([{ nom: "Anna" }, { nom: "Anna" }, { nom: "Biel" }, { nom: "" }], [ms, vell, vell, null]);
  assert.deepEqual(nomsDe(g), [["Anna", 0, 2], ["Biel", 2, 1]]);
  assert.equal(g.avisos.length, 1);
  // by history (audit v39 B2): two «Marc» with different histories stay two; one student under two labels is one
  const amb = (inicis, dia = "2026-12-01") => ({ ...nouModel(), sessions: inicis.map((inici) => ({ day: dia, inici, minutes: 15, done: [] })), nSessions: inicis.length });
  const marc1 = amb([10, 11]);
  const marc1nou = amb([10, 11, 12], "2026-12-05");
  const marc2 = amb([20]);
  g = agrupaAlumnes([{ nom: "Marc" }, { nom: "Marc" }, { nom: "Marc P." }, { nom: "" }], [marc1, marc2, marc1nou, amb([20, 21], "2026-12-06")]);
  assert.deepEqual(nomsDe(g), [["Marc P.", 2, 2], ["Marc", 3, 2]]); // each report takes its latest code's label
  assert.equal(g.avisos.length, 1);
  assert.ok(g.avisos[0].includes("«Marc»"), g.avisos[0]);
  g = agrupaAlumnes([{ nom: "Aquí tens el meu codi" }, { nom: "Aquí tens el meu codi" }], [marc1, marc2]);
  assert.deepEqual(nomsDe(g), [["Aquí tens el meu codi", 0, 1], ["Aquí tens el meu codi (2)", 1, 1]]);
  assert.equal(g.avisos.length, 1);
  n++;
}
// A spreadsheet must not read a value from a code as a formula (audit S1); numbers stay numbers
{
  const f = informe({ ...nouModel(), sessions: [], historial: [{ n: 1, tema: "=HYPERLINK(\"x\")", estat: "-1+1", inici: "2026-09-08", fi: "2026-10-01", capitols: 6, fets: 1, talls: 0, minuts: 0, nivellInicial: 1, nivellFinal: -1, maxim: 6, guany: null }] }, { avui: "2026-10-02" });
  const fila = resumCsv([{ nom: "@Anna", inf: f }]).split("\n")[1].split(";");
  assert.equal(fila[0], "'@Anna");
  assert.ok(fila.includes(`"'=HYPERLINK(""x"")"`) && fila.includes("'-1+1") && fila.includes("-1"), fila.join(";"));
  n++;
}
// The day one season closes and the next starts (audit v38 B7): each session in its own season, once
{
  const dia = "2027-02-01";
  const ses = (n, temporada) => ({ day: dia, temporada, minutes: 15, rellotge: { visible: 300, pauses: [] }, done: [{ resource: "op.equacions.n1", app: "operacions", act: "equacions", visible: 300, pauses: [], preguntes: Array.from({ length: n }, () => q(true)) }] });
  const m = { ...nouModel(), sessions: [ses(5, 1), ses(3, 2)], nSessions: 2,
    historial: [{ n: 1, tema: "equacions", estat: "acabada", inici: "2027-01-10", fi: dia, capitols: 6, fets: 6, talls: 0, minuts: 90, nivellInicial: 1, nivellFinal: 3, maxim: 6, guany: 0.4 }],
    temporada: { n: 2, tema: "equacions", inici: dia, zero: { day: dia }, capitols: null, nivellInicial: 3, nivellFinal: null, maxim: 6, fets: [] } };
  const f = informe(m, { avui: "2027-02-02" });
  assert.deepEqual(f.temporades.map((t) => [t.n, t.preguntes]), [[1, 5], [2, 3]], "cada sessió, a la seva temporada");
  assert.deepEqual(f.detall.map((d) => d.temporada), [1, 2]);
  n++;
}
// «Superació» and the analyser agree (audit v38 B8): an error once in each of two activities is overcome in neither
{
  const act = (actv, ps) => ({ resource: "x", app: "operacions", act: actv, visible: 60, pauses: [], preguntes: ps });
  const E = "EQ_TRANSPOSICIO_SIGNE";
  const m = { ...nouModel(), nSessions: 1, sessions: [{ day: "2027-02-01", minutes: 15, rellotge: { visible: 60, pauses: [] },
    done: [act("a", [q(false, [E]), q(true)]), act("b", [q(false, [E]), ...Array.from({ length: 12 }, () => q(true))])] }] };
  const f = informe(m, { avui: "2027-02-02" });
  assert.equal(f.errors.find((e) => e.codi === E).superat, false, "una vegada a cada activitat: no superat");
  assert.ok(!f.exits.aconseguits.some((x) => x.tipus === "superacio"), "ni per a l'alumne");
  m.sessions[0].done[1].preguntes.splice(1, 0, q(false, [E]));
  const g = informe(m, { avui: "2027-02-02" });
  assert.equal(g.errors.find((e) => e.codi === E).superat, true, "dues vegades a «b» i després 12 sense: superat");
  n++;
}
// Page version 49: what the student said against what they did (I1), where each level comes from (I3), the class's
// errors of the last two weeks (I4)
{
  const pq = (b, codis = []) => ({ encert: b, intents: 1, ajuda: false, bona: b, codis, errors: [] });
  const ses = (day, feeling, bones, n = 5, codis = []) => ({ day, feeling, done: [{ resource: "op.equacions.n1", preguntes: Array.from({ length: n }, (_, k) => pq(k < bones, k === 0 ? codis : [])) }] });
  const m = nouModel();
  m.sessions = [
    ses("2027-02-01", "be", 2),
    { day: "2027-02-02", feeling: "be", done: [{ resource: "op.resolucio.equacions1a", answer: "fet" }] }, // no questions: neither breaks nor counts
    ses("2027-02-03", "be", 1),
    ses("2027-02-04", "dificil", 4),
    ses("2027-02-05", "dificil", 4, 4),
    { day: "2027-02-06", feeling: "be", done: [{ resource: "op.equacions.n1", atzar: true, preguntes: [pq(false), pq(false), pq(false)] }, { resource: "op.equacions.n1", preguntes: [pq(true), pq(true)] }] },
  ];
  const f = informe(m, { cal, R, errors, passos, skills, temes, avui: "2027-02-10" });
  assert.deepEqual(f.calibratge, { perSota: ["2027-02-04"] }, "4 preguntes no són prou");
  assert.ok(resumCsv([{ nom: "Anna", inf: f }]).split("\n")[0].endsWith(";Es valora per sota;«No l'he pogut fer» (14 dies)"));
  // the levels of the season under way: test 1 (level 1 assumed), 2 by sets, 3 by a review, 4 by a challenge, 5 not yet
  const eq = temes.get("equacions");
  const s = Tp.durada(Tp.fixaInicial(Tp.comenca(nouModel(), "equacions", "2026-10-01"), 1, eq, "2026-10-01"), 9);
  const sk = (ev, extra = {}) => ({ st: "mastered", hyp: null, self: null, ev, errs: {}, ...extra });
  const okd = (d, r = "ok") => ({ day: d, r });
  s.skills["alg.eq1.dos-passos"] = sk([okd("2026-10-05"), okd("2026-10-06")]);
  s.skills["alg.eq1.dos-membres"] = sk([okd("2026-10-07"), okd("2026-10-08"), okd("2026-10-10")]);
  s.skills["alg.eq1.parentesis"] = sk([okd("2026-11-20")], { repte: "2026-11-20" });
  s.sessions = [{ day: "2026-10-10", done: [{ resource: "op.equacions.n2.repas", preguntes: [pq(true), pq(true), pq(true)] }] }];
  const nv = informe(s, { cal, R, errors, passos, skills, temes, avui: "2026-11-25" }).nivells;
  assert.deepEqual(nv.map((l) => [l.n, l.origen, l.dies]), [[1, "prova", null], [2, "tandes", 50], [3, "repas", 46], [4, "repte", null], [5, "no", null], [6, "no", null], [7, "no", null]]);
  // the class's errors: within the 14 days before the newest session of all the codes
  const E = Object.keys(errors)[0];
  const a = informe({ ...nouModel(), sessions: [ses("2027-03-01", null, 3, 5, [E])] }, { cal, R, errors, passos, skills, temes, avui: "2027-03-20" });
  const b = informe({ ...nouModel(), sessions: [ses("2027-03-16", null, 3, 5, [E])] }, { cal, R, errors, passos, skills, temes, avui: "2027-03-20" });
  const c = informe({ ...nouModel(), sessions: [ses("2027-03-10", null, 5)] }, { cal, R, errors, passos, skills, temes, avui: "2027-03-20" });
  assert.deepEqual(errorsDeClasse([{ nom: "Anna", inf: a }, { nom: "Biel", inf: b }, { nom: "Cesc", inf: c }], errors), [{ codi: E, nom: errors[E].nom, alumnes: ["Biel"] }], "l'1 de març és fora dels 14 dies");
  n++;
}
// 7. «On s'equivoca» (D1): the raw tags of the last 14 days, the equations of each level, repas's hints
{
  const eqp = (bona, nivell, errors = []) => ({ encert: bona, intents: bona ? 1 : 3, ajuda: false, errors, codis: [], bona, nivell });
  const rp = (bona, extra = {}) => ({ encert: bona, intents: bona ? 1 : 3, ajuda: false, errors: [], codis: [], bona, ...extra });
  const tanda = (day, ps) => ({ day, done: [{ resource: "op.equacions.n3", app: "operacions", act: "equacions", preguntes: ps }] });
  const m = nouModel();
  m.sessions = [
    tanda("2027-03-01", [eqp(false, 4, ["PAS_AILLAR"])]), // more than 14 days before the last session: left out
    tanda("2027-03-20", [eqp(true, 4), eqp(false, 4, ["PAS_PARENTESI", "AILLAR_SIGNE"]), eqp(false, 5, ["PAS_DENOMINADOR", "DEN_UN_TERME"]), eqp(true, 2)]),
    { day: "2027-03-22", done: [{ resource: "rp.x", app: "repas", act: "full5.primer_grau", preguntes: [rp(true, { pistes: 2, opcions: true }), rp(false, { resolucio: true }), rp(true)] }] },
  ];
  const o = informe(m, { cal, R, errors, passos, skills, temes, avui: "2027-03-25" }).onSEquivoca;
  assert.deepEqual(o.passos.map((p) => [p.tag, p.n]), [["PAS_DENOMINADOR", 1], ["PAS_PARENTESI", 1]], "el PAS_AILLAR de l'1 de març és fora");
  assert.deepEqual(o.errades.map((g) => [g.pas, g.llista.map((p) => [p.tag, p.n])]), [["PAS_DENOMINADOR", [["DEN_UN_TERME", 1]]], ["PAS_TRANSPOSAR", [["AILLAR_SIGNE", 1]]]], "cada errada sota el seu pas");
  const ambParentesi = informe({ ...nouModel(), sessions: [tanda("2027-03-20", [eqp(false, 4, ["PAS_PARENTESI", "PARENTESI_SUMA"]), eqp(false, 4, ["PAS_PARENTESI", "PARENTESI_SUMA"]), eqp(false, 4, ["PAS_PARENTESI", "PARENTESI_MENYS"])])] }, { cal, R, errors, passos, skills, temes, avui: "2027-03-25" }).onSEquivoca;
  assert.deepEqual(ambParentesi.errades.map((g) => [g.nomPas, g.llista.map((p) => [p.nom, p.n])]), [["treure parèntesis", [["suma el número de fora en lloc de multiplicar", 2], ["no canvia els signes amb un menys davant del parèntesi", 1]]]]);
  assert.deepEqual(o.perNivell, [{ nivell: 2, fetes: 1, bones: 1 }, { nivell: 4, fetes: 2, bones: 1 }, { nivell: 5, fetes: 1, bones: 0 }]);
  assert.deepEqual(o.repas, { preguntes: 3, pistes: 2, ambPistes: 1, opcions: 1, resolucio: 1 });
  assert.equal(informe({ ...nouModel(), sessions: [tanda("2027-03-10", [rp(true), rp(false)])] }, { cal, R, errors, passos, skills, temes, avui: "2027-03-20" }).onSEquivoca, null, "sense aquestes dades, res");
  // stuck on a level: 10 equations of level 4 since the last 3 in a row; a third good one in a row clears it
  const fils = (bones) => bones.map((b) => eqp(b, 4, b ? [] : ["PAS_PARENTESI"]));
  const nou = [true, true, true, false, true, true, false, true, false, false, true, false, true];
  const dosDies = (bs) => [tanda("2027-03-19", fils(bs.slice(0, 6))), tanda("2027-03-20", fils(bs.slice(6)))];
  assert.deepEqual(encallatNivell(dosDies(nou), passos), { nivell: 4, equacions: 10, pas: "treure parèntesis" });
  assert.equal(encallatNivell(dosDies(nou.slice(0, 12))), null, "9 equacions encara no");
  assert.equal(encallatNivell(dosDies([...nou, true, true])), null, "3 de bones seguides: ja no");
  // D2 (David's decision): one bad day is not being stuck; a level already known is never named
  assert.equal(encallatNivell([tanda("2027-03-20", fils(nou))], passos), null, "tot en un sol dia: encara no");
  assert.equal(encallatNivell(dosDies(nou), passos, new Set([1, 2, 3, 4])), null, "un nivell que ja sap: mai");
  const tast = dosDies(nou).map((s) => ({ ...s, done: s.done.map((d) => ({ ...d, tast: true })) }));
  assert.equal(encallatNivell(tast, passos), null, "«el pas següent» encara no s'ha treballat: no és estar encallat");
  assert.deepEqual(encallatNivell(dosDies(nou), passos, new Set([1, 2, 3])), { nivell: 4, equacions: 10, pas: "treure parèntesis" });
  // «Per a dilluns» (D3): stuck first, then no code for 7 days; at most 6; nobody with nothing to say
  const inf = (sessions) => informe({ ...nouModel(), sessions }, { cal, R, errors, passos, skills, temes, avui: "2027-03-25" });
  const encallada = inf([tanda("2027-03-23", fils(nou.slice(0, 6))), tanda("2027-03-24", fils(nou.slice(6)))]);
  const absent = inf([tanda("2027-03-10", [eqp(true, 1)])]);
  const be = inf([tanda("2027-03-24", [eqp(true, 1)])]);
  const llista = perADilluns([{ nom: "Biel", inf: absent }, { nom: "Anna", inf: encallada }, { nom: "Cesc", inf: be }]);
  assert.deepEqual(llista.map((a) => [a.nom, a.tipus, a.index]), [["Anna", "encallat", 1], ["Biel", "absent", 0]]);
  assert.match(llista[0].motiu, /nivell 4: 10 equacions/);
  assert.match(llista[1].motiu, /fa 14 dies/);
  assert.equal(perADilluns(Array.from({ length: 9 }, (_, k) => ({ nom: "A" + k, inf: encallada }))).length, 6);
  // before anybody, who wants something explained in class
  const vol = perADilluns([{ nom: "Anna", inf: encallada }, { nom: "Dina", inf: be, ara: { ajuda: { que: "2x = 10" } } }]);
  assert.deepEqual(vol.map((a) => [a.nom, a.motiu.slice(0, 29)]), [["Dina", "Vol que li expliquis: 2x = 10"], ["Anna", vol[1].motiu.slice(0, 29)]]);
  assert.ok(Number.isInteger(be.temps.perSetmana));
  // «Per comentar a classe» (D2): by slip, students counted once, one example, no names; the last 14 days of the class
  const amb = (eq, etiqueta, escrit, bo) => ({ ...eqp(false, 3, []), mostres: [{ eq, etiqueta, escrit, bo }] });
  const a = inf([tanda("2027-03-24", [amb("3(x + 2) = 11", "PARENTESI_SUMA", 5, 6), amb("2(x − 1) = 4", "PARENTESI_SUMA", 1, -2)])]);
  const b = inf([tanda("2027-03-23", [amb("5x − 2x = 9", "REDUIR_SIGNES", 7, 3), amb("4(x + 1) = 8", "PARENTESI_SUMA", 5, 4)])]);
  const c = inf([tanda("2027-03-22", [amb("x/2 = 3", "PAS_AILLAR", 3, 6)]), tanda("2027-03-01", [amb("x = 1", "DEN_SIGNE", 1, -1)])]);
  const pc = perComentar([{ nom: "Anna", inf: a }, { nom: "Biel", inf: b }, { nom: "Cesc", inf: c }], passos);
  assert.deepEqual(pc.map((e) => [e.etiqueta, e.alumnes, e.vegades]), [["PARENTESI_SUMA", 2, 3], ["PAS_AILLAR", 1, 1], ["REDUIR_SIGNES", 1, 1]], "per alumnes, i el DEN_SIGNE de fa 23 dies és fora");
  assert.equal(pc[1].nom, "s'equivoca en aïllar la x");
  assert.deepEqual(Object.keys(pc[0].exemple).sort(), ["bo", "eq", "escrit"], "l'exemple no porta cap nom");
  assert.ok(!JSON.stringify(pc).match(/Anna|Biel|Cesc/), "cap nom d'alumne");
  assert.deepEqual(perComentar([{ nom: "Cesc", inf: be }], passos), [], "sense exemples, res");
  const moltes = inf([tanda("2027-03-24", ["PAS_AILLAR", "PAS_REDUIR", "PAS_PARENTESI", "PAS_TRANSPOSAR", "PAS_DENOMINADOR", "REDUIR_SIGNES"].map((t) => amb("x = 1", t, 2, 1)))]);
  assert.equal(perComentar([{ nom: "Dina", inf: moltes }], passos).length, PER_COMENTAR);
  // «Ara no» (the student declined an activity): counted in the last 14 days, by activity, named by its label
  const Rn = new Map([["op.equacions.n3", { label: "Equacions · nivell 3 · uns 10 minuts" }]]);
  const ambNo = (day, ids) => ({ ...tanda(day, [eqp(true, 1)]), rebutjades: ids });
  const ino = informe({ ...nouModel(), sessions: [ambNo("2027-03-01", ["op.equacions.n3"]), ambNo("2027-03-20", ["op.equacions.n3", "rp.x"]), ambNo("2027-03-24", ["op.equacions.n3"]), { day: "2027-03-23", resum: true, rebutjades: 2 }] }, { cal, R: Rn, errors, skills, temes, avui: "2027-03-25" });
  assert.deepEqual(ino.rebutjades, { dies: 14, n: 5, activitats: [{ nom: "Equacions", n: 2 }, { nom: "rp.x", n: 1 }] }, "el de l'1 de març és fora; les sessions curtes compten sense nom");
  assert.equal(be.rebutjades, null, "sense «Ara no», res");
  const ll = perADilluns([{ nom: "Biel", inf: absent }, { nom: "Eva", inf: ino }]);
  assert.deepEqual(ll.map((x) => [x.nom, x.tipus]), [["Eva", "araNo"], ["Biel", "absent"]]);
  assert.match(ll[0].motiu, /5 vegades en dues setmanes, sobretot a «Equacions»/);
  assert.ok(NO_PER_A_DILLUNS === 3 && !perADilluns([{ nom: "Pol", inf: { ...be, rebutjades: { dies: 14, n: 2, activitats: [] } } }]).length, "2 «Ara no» encara no");
  // «Per reconèixer» (D1): 4 different days in the last 7 and a practice clearly better than the week before; at most 3
  const cinc = (k) => Array.from({ length: 5 }, (_, j) => eqp(j < k, 3));
  const abansB = [tanda("2027-03-12", cinc(2)), tanda("2027-03-13", cinc(2))];
  const constant = (k) => ["2027-03-19", "2027-03-20", "2027-03-23", "2027-03-24"].map((d) => tanda(d, cinc(k)));
  const rec = inf([...abansB, ...constant(5)]);
  assert.equal(rec.reconeixer.dies, 4);
  assert.equal(inf([...abansB, ...constant(5).slice(1)]).reconeixer, undefined, "3 dies i pocs minuts: encara no");
  assert.equal(inf([...abansB, ...constant(2)]).reconeixer, undefined, "constant però sense millorar: no");
  assert.equal(inf(constant(5)).reconeixer, undefined, "sense la setmana d'abans no hi ha millora a comparar");
  const pr = perReconeixer([{ nom: "Anna", inf: rec }, { nom: "Biel", inf: be }, ...["C", "D", "E"].map((nom) => ({ nom, inf: rec }))]);
  assert.deepEqual(pr.map((x) => x.nom), ["Anna", "C", "D"], "com a molt 3, i qui no en té, fora");
  assert.match(pr[0].motiu, /^Aquesta setmana ha treballat 4 dies \(\d+ minuts\) i li surt millor «[^»·]+»\.$/);
  assert.equal(pr[0].accio, "Digues-li que has vist la seva feina.");
  n++;
}
console.log(`Analitzador correcte: ${n} grups de comprovacions (trobar codis enganxats de qualsevol manera, els fets d'un alumne, el CSV, les temporades i el darrer codi).`);

{
  // the steps' and slips' names are data (content/errors.json «passos»): a new page needs no code
  const V = vocabulari({ pagines: { inequacions: [{ tag: "PAS_INVERTIR", nom: "girar la desigualtat", errades: { INV_OBLIDA: "no gira el signe" } }] } });
  assert.deepEqual([V.nomPas.PAS_INVERTIR, V.nomErrada.INV_OBLIDA, V.pasDe.INV_OBLIDA, V.ordre], ["girar la desigualtat", "no gira el signe", "PAS_INVERTIR", ["PAS_INVERTIR"]]);
  assert.deepEqual(vocabulari(undefined), { nomPas: {}, nomErrada: {}, curt: {}, pasDe: {}, ordre: [] }, "sense dades, cap nom");
  assert.equal(vocabulari(passos).ordre[0], "PAS_DENOMINADOR", "l'ordre dels passos és el de les dades");
}

{
  // E11 (David, 2026-12-18): the multiple-choice questions of repas apart from every other figure, and the day's
  // operacions sets after them against the others
  const pq = (encert, codis = []) => ({ encert, intents: 1, ajuda: false, errors: [], codis, bona: encert });
  const op = (bones, n = 5) => ({ resource: "op.equacions.dos-passos", app: "operacions", act: "equacions", visible: 300, pauses: [], preguntes: Array.from({ length: n }, (_, k) => pq(k < bones)) });
  const ms = { ...nouModel(), sessions: [
    { day: "2027-02-08", done: [{ resource: "repas.q.equacions.4.escalfa", app: "repas", act: "preguntes", preguntes: [pq(true), pq(false, ["ENT_SIGNE_SUMA"])] }, op(5)] },
    { day: "2027-02-09", done: [op(3), { resource: "repas.q.equacions.4", app: "repas", act: "preguntes", preguntes: [pq(true), pq(true), pq(false, ["ENT_SIGNE_SUMA"])] }] },
  ] };
  const io = informe(ms, { cal, R, errors, passos, skills, temes, avui: "2027-02-10" });
  assert.deepEqual([io.opcions.preguntes, io.opcions.encert, io.opcions.escalfaments, io.opcions.repassos], [5, 60, 1, 1]);
  assert.deepEqual(io.opcions.errors.map((e) => [e.codi, e.n]), [["ENT_SIGNE_SUMA", 2]]);
  assert.deepEqual(io.opcions.tandes, { despres: { n: 5, bones: 100 }, sense: { n: 5, bones: 60 } });
  assert.deepEqual([io.preguntes.total, io.preguntes.bones], [10, 80], "les altres xifres, sense les preguntes d'opcions");
  assert.equal(informe({ ...ms, sessions: [{ day: "2027-02-09", done: [op(3)] }] }, { cal, R, errors, passos, skills, temes, avui: "2027-02-10" }).opcions, null);
}

{
  // E11 also for a closed season: the session in short (codiric.resumSessio) keeps these questions apart
  const { resumSessio } = await import("../js/io/codiric.js");
  const pq = (encert, codis = []) => ({ encert, intents: 1, ajuda: false, errors: [], codis, bona: encert });
  const op = (bones, res = "op.equacions.dos-passos") => ({ resource: res, app: "operacions", act: "equacions", preguntes: Array.from({ length: 5 }, (_, k) => pq(k < bones)) });
  const s1 = resumSessio({ day: "2027-02-08", done: [{ resource: "repas.q.equacions.4.escalfa", app: "repas", act: "preguntes", preguntes: [pq(true), pq(false, ["ENT_SIGNE_SUMA"])] }, op(5), op(1, "op.equacions.un-pas.repas")] });
  assert.deepEqual([s1.preguntes, s1.bones, s1.opcions, s1.opcionsBe, s1.opcionsEscalfa, s1.opcionsRepas, s1.opcionsAbans, s1.op, s1.opcionsCodis],
    [10, 6, 2, 1, 1, 0, true, [5, 5], { ENT_SIGNE_SUMA: 1 }], "un rep\u00e0s d'operacions no \u00e9s una tanda del dia");
  const s2 = resumSessio({ day: "2027-02-09", done: [op(3)] });
  const io = informe({ ...nouModel(), sessions: [s1, s2] }, { cal, R, errors, passos, skills, temes, avui: "2027-02-10" });
  assert.deepEqual([io.opcions.preguntes, io.opcions.encert, io.opcions.escalfaments, io.opcions.tandes], [2, 50, 1, { despres: { n: 5, bones: 100 }, sense: { n: 5, bones: 60 } }]);
  assert.equal(io.preguntes.total, 15, "les altres xifres, sense les preguntes d'opcions");
}

{
  // E1 (version 99, review «L'Aran i la coherència tutorial»): two days in a row of «Ho deixem per avui» at the same
  // step: the step, the slip that failed most, a real answer; and «Per a dilluns» says so
  const q = (bona, extra = {}) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis: [], bona, ...extra });
  const set = (bones, res = "op.equacions.dos-passos", extra = {}) => ({ resource: res, app: "operacions", act: "equacions", visible: 300, pauses: [],
    preguntes: Array.from({ length: 5 }, (_, k) => q(k < bones, k >= bones ? { codis: ["EQ_TRANSPOSICIO_SIGNE"], ...extra } : {})) });
  const mostra = { mostres: [{ eq: "2x + 3 = 7", etiqueta: "EQ_TRANSPOSICIO_SIGNE", escrit: 5, bo: 2 }] };
  const dies = (a, b) => [{ day: "2027-02-08", done: [set(a[0]), set(a[1])] }, { day: "2027-02-10", done: [set(b[0]), set(b[1], undefined, mostra)] }];
  const d = deixemDosDies(dies([2, 3], [3, 2]), R, temes, passos, errors);
  assert.deepEqual([d.recurs, d.nom, d.dies, d.fetes, d.bones], ["op.equacions.dos-passos", "Equacions de dos passos", ["2027-02-08", "2027-02-10"], 20, 10]);
  assert.deepEqual([d.error, d.mostra], [`s'equivoca en ${errors.EQ_TRANSPOSICIO_SIGNE.alumne}`, { eq: "2x + 3 = 7", pas: null, escrit: 5, bo: 2 }]);
  assert.equal(deixemDosDies(dies([2, 4], [3, 2]), R, temes, passos), null, "un dia amb una tanda bona: no");
  assert.equal(deixemDosDies(dies([2, 3], [3, 2]).slice(1), R, temes, passos), null, "un sol dia: no");
  const other = [{ day: "2027-02-08", done: [set(2, "op.equacions.un-pas")] }, { day: "2027-02-10", done: [set(2)] }];
  assert.equal(deixemDosDies(other, R, temes, passos), null, "dos passos diferents: no");
  // in the report, «Per a dilluns» and the class table's minutes of the last 7 days (E2)
  const m = { ...nouModel(), sessions: dies([2, 3], [3, 2]).map((x) => ({ ...x, minutes: 15 })) };
  const inf = informe(m, { cal, R, errors, passos, skills, temes, avui: "2027-02-10" });
  assert.equal(inf.deixem.nom, "Equacions de dos passos");
  const [f] = perADilluns([{ nom: "Aran", inf }]);
  assert.match(f.motiu, /^Les dues últimes vegades \(08\/02 i 10\/02\), cap tanda de «Equacions de dos passos» li ha sortit bé: 10 de 20 ben fetes; .+ Una resposta seva: a 2x \+ 3 = 7, va escriure 5 \(era 2\)\.$/);
  assert.equal(f.tipus, "encallat");
  assert.equal(inf.temps.setmana, 20, "4 tandes de 300 s visibles els darrers 7 dies");
  assert.equal(MINUTS_SETMANA, 35);
  const vell = informe({ ...m, sessions: [{ ...m.sessions[0], day: "2027-01-20" }, m.sessions[1]] }, { cal, R, errors, passos, skills, temes, avui: "2027-02-10" });
  assert.equal(vell.temps.setmana, 10, "una sessió de fa més de 7 dies no compta");
}

