// The series, its seasons and their chapters (js/engine/temporada.js, ARCHITECTURE.md §4.1).
import assert from "node:assert";
import fs from "node:fs";
import { nouModel } from "../js/engine/model.js";
import * as T from "../js/engine/temporada.js";
import { franja } from "../js/engine/franja.js";
import { fet, fetAbans, encaraNo } from "../js/engine/base.js";

const temes = JSON.parse(fs.readFileSync(new URL("../content/temes.json", import.meta.url), "utf8")).temes;
const skills = new Set(JSON.parse(fs.readFileSync(new URL("../content/skills.json", import.meta.url), "utf8")).skills.map((s) => s.id));
let ok = 0;
const errors = [];
const check = (nom, fn) => { try { fn(); ok++; } catch (e) { errors.push(`${nom}: ${e.message}`); } };

check("content/temes.json: nivells 0..n seguits, destreses que existeixen", () => {
  for (const t of temes) {
    t.nivells.forEach((l, i) => assert.strictEqual(l.n, i, `${t.id}: nivell ${i}`));
    for (const l of t.nivells) for (const s of l.skills) assert.ok(skills.has(s), `${t.id}: ${s} no és al graf`);
  }
});
check("content/temes.json: cada nivell amb les seves activitats (el pla del capítol)", () => {
  const R = new Map(JSON.parse(fs.readFileSync(new URL("../content/resources.json", import.meta.url), "utf8")).resources.map((r) => [r.id, r]));
  for (const t of temes) {
    for (const l of t.nivells.filter((l) => l.n > 0)) {
      assert.ok(R.has(l.practica) && R.get(l.practica).returns && R.get(l.practica).label, `${t.id} ${l.n}: practica que torna, amb etiqueta`);
      for (const id of T.pissarres(l)) assert.ok(R.has(id) && !R.get(id).returns && R.get(id).label, `${t.id} ${l.n}: resolucio sense tornada`);
    }
    // the level test: no label since page version 54 (its card says only «D'acord»)
    if (t.prova) assert.ok(R.has(t.prova) && R.get(t.prova).returns && !("label" in R.get(t.prova)), `${t.id}: prova`);
    for (const l of t.nivells.filter((l) => l.n > 0)) assert.ok(typeof l.nom === "string" && l.nom && !/nivell/i.test(l.nom), `${t.id} ${l.n}: un nom per a l'alumne, sense «nivell»`);
    if (t.consolida) assert.ok(R.has(t.consolida.recurs) && R.get(t.consolida.recurs).returns && R.get(t.consolida.recurs).label, `${t.id}: consolida`);
  }
});
check("content/temes.json: cada activitat que un tema nomena existeix (qualsevol tema)", () => {
  const R = new Map(JSON.parse(fs.readFileSync(new URL("../content/resources.json", import.meta.url), "utf8")).resources.map((r) => [r.id, r]));
  const cursos = ["1eso", "2eso", "3eso", "4eso", "1bat", "2bat"];
  for (const t of temes) {
    for (const l of t.nivells.filter((l) => l.n > 0)) {
      for (const k of ["prerequisit", "repas"]) if (l[k]) assert.ok(R.has(l[k]) && R.get(l[k]).returns, `${t.id} ${l.n}: ${k} ${l[k]}`);
      if (l.calc) assert.ok(R.has(l.calc) && R.get(l.calc).role === "calc" && !R.get(l.calc).returns, `${t.id} ${l.n}: calc ${l.calc}`);
      if (l.prerequisit) assert.ok(t.prerequisits && t.prerequisits[l.prerequisit], `${t.id}: les paraules de ${l.prerequisit}`);
    }
    if (t.provaEscala) for (const n of t.provaEscala.passos) assert.ok(t.nivells.some((l) => l.n === n && n > 0), `${t.id}: provaEscala ${n}`);
    if (t.centesimes) {
      const r = R.get(t.centesimes.recurs);
      assert.ok(r && r.returns && t.prerequisits[t.centesimes.recurs] && t.centesimes.minim >= 1, `${t.id}: centesimes`);
    }
    for (const c of t.cursos || []) assert.ok(cursos.includes(c), `${t.id}: curs ${c}`);
  }
});
const eq = temes.find((t) => t.id === "equacions");
const domina = (m, ids) => { for (const id of ids) m.skills[id] = { st: "mastered", ev: [], errs: {} }; return m; };

check("model nou: la sèrie buida", () => {
  const m = nouModel();
  assert.deepStrictEqual([m.vocab, m.temporada, m.historial, m.profile.itinerari], ["serie", null, [], null]);
});
check("nivell conegut: els nivells dominats seguits des de l'1", () => {
  const m = domina(nouModel(), ["alg.eq1.un-pas", "alg.eq1.dos-passos", "alg.eq1.parentesis"]);
  assert.strictEqual(T.nivellConegut(m, eq), 2, "el 4 sense el 3 no compta");
  assert.strictEqual(T.nivellConegut(nouModel(), eq), 0);
});
check("capítol 0: el punt de partida mai és més baix del que la Maryam ja sabia (B5)", () => {
  let m = domina(nouModel(), ["alg.eq1.un-pas", "alg.eq1.dos-passos"]);
  m = T.comenca(m, "equacions", "2027-01-11");
  const m1 = T.fixaInicial(m, 1, eq, "2027-01-11");
  assert.deepStrictEqual([m1.temporada.nivellInicial, m1.temporada.maxim, m1.temporada.zero.day], [2, 7, "2027-01-11"]);
  assert.strictEqual(T.fixaInicial(m, 4, eq, "2027-01-11").temporada.nivellInicial, 4);
  assert.strictEqual(m.temporada.nivellInicial, null, "no canvia el model que rep");
});
check("recomanació: 1-2 nivells → 6, 3-4 → 9, 5 o més → 12, cap → null", () => {
  assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 0].map((f) => T.recomana(6 - f, 6)), [6, 6, 9, 9, 12, 12, null]);
});
check("capítol: 15 minuts actius i una activitat (A4)", () => {
  assert.ok(T.compta(15, 1));
  assert.ok(!T.compta(14.9, 3));
  assert.ok(!T.compta(40, 0));
});
const iniciada = () => T.durada(T.fixaInicial(T.comenca(nouModel(), "equacions", "2027-01-11"), 2, eq, "2027-01-11"), 6);
check("un capítol per dia; la segona sessió del dia és el director's cut (A5)", () => {
  let m = iniciada();
  const s = (day, n) => ({ day, done: Array(n).fill({}) });
  m = T.registra(m, s("2027-01-12", 2), 20);
  m = T.registra(m, s("2027-01-12", 1), 12);
  m = T.registra(m, s("2027-01-13", 1), 10); // too short: not a chapter
  m = T.registra(m, s("2027-01-14", 1), 30);
  assert.deepStrictEqual(m.temporada.fets, [{ day: "2027-01-12", minuts: 32, talls: 1 }, { day: "2027-01-14", minuts: 30, talls: 0 }]);
});
check("sense durada triada no es compta res; mai més capítols dels triats", () => {
  const m0 = T.comenca(nouModel(), "equacions", "2027-01-11");
  assert.strictEqual(T.registra(m0, { day: "2027-01-12", done: [{}] }, 20), m0);
  let m = iniciada();
  for (let d = 12; d < 22; d++) m = T.registra(m, { day: `2027-01-${d}`, done: [{}] }, 20);
  assert.strictEqual(m.temporada.fets.length, 6);
});
check("durada: només 6, 9 o 12", () => {
  assert.throws(() => T.durada(T.comenca(nouModel(), "equacions", "2027-01-11"), 7));
});
check("aturada: 14 dies sense capítol (A6)", () => {
  const m = T.registra(iniciada(), { day: "2027-01-12", done: [{}] }, 20);
  assert.ok(!T.aturada(m.temporada, "2027-01-25"));
  assert.ok(T.aturada(m.temporada, "2027-01-26"));
  assert.ok(T.aturada(iniciada().temporada, "2027-01-25"), "sense capítols, des del capítol 0");
  assert.ok(!T.aturada(null, "2027-01-26"));
});
check("curs escolar d'un dia: des del setembre, el nou", () => {
  assert.deepStrictEqual(["2026-08-31", "2026-09-01", "2027-06-20", "2099-12-01"].map(T.cursEscolarDe), ["2025-26", "2026-27", "2026-27", "2099-00"]);
});
check("la prova de nivell: el darrer nivell amb totes les preguntes ben fetes (B2)", () => {
  const P = (nivell, bona) => ({ nivell, bona });
  // 3 a level since page version 62 (audit E2)
  const tres = (l, b = true) => [P(l, b), P(l, b), P(l, b)];
  assert.strictEqual(T.nivellDeProva([...tres(1), P(2, true), P(2, true), P(2, false)]), 1);
  assert.strictEqual(T.nivellDeProva([P(1, false), P(1, true), P(1, true)]), 0);
  assert.strictEqual(T.nivellDeProva([1, 2, 3, 4, 5].flatMap((l) => tres(l))), 5);
  assert.strictEqual(T.nivellDeProva([P(1, true), P(1, true)]), 0, "dues d'un nivell ja no el passen");
  assert.strictEqual(T.nivellDeProva([...tres(1), ...tres(3)]), 1, "sense el nivell 2, el 3 no compta");
  assert.strictEqual(T.nivellDeProva([{ bona: true }]), 0, "preguntes sense nivell");
});
check("guany normalitzat (B3)", () => {
  assert.strictEqual(T.guany(2, 5, 6), 0.75);
  assert.strictEqual(T.guany(2, 2, 6), 0);
  assert.strictEqual(T.guany(6, 6, 6), null, "ja era al màxim");
  assert.strictEqual(T.guany(2, null, 6), null, "sense prova final");
});
check("tancar: el resum va a l'historial i la temporada següent és la 2", () => {
  let m = iniciada();
  m = T.registra(m, { day: "2027-01-12", done: [{}] }, 20);
  m = T.registra(m, { day: "2027-01-12", done: [{}] }, 5);
  m = T.fixaFinal(m, 5);
  m = T.tanca(m, "acabada", "2027-02-01");
  assert.strictEqual(m.temporada, null);
  assert.deepStrictEqual(m.historial, [{ n: 1, tema: "equacions", inici: "2027-01-11", fi: "2027-02-01", estat: "acabada", capitols: 6, fets: 1, talls: 1, minuts: 25, nivellInicial: 2, nivellFinal: 5, maxim: 7, guany: 0.6 }]);
  assert.strictEqual(T.comenca(m, "equacions", "2027-02-02").temporada.n, 2);
});

check("en acabar una sessió: capítol nou, director's cut o no compta (avui.capitol)", () => {
  const ses = (day, n) => ({ day, done: Array(n).fill({}) });
  const acaba = (m, sessio, minuts) => { m = { ...m, sessions: [...m.sessions, sessio], avui: { day: sessio.day, fi: 1 } }; return T.tancaSessio(m, sessio, minuts); };
  let m = iniciada();
  // since page version 57 the first day (the level test, then chapter 1's plan at once) is chapter 1 (David)
  m = acaba(m, ses("2027-01-11", 2), 30);
  assert.deepStrictEqual([m.temporada.fets.length, m.avui.capitol], [1, { estat: "nou", n: 1, de: 6 }], "el primer dia és el capítol 1 (versió 57)");
  m = acaba(m, ses("2027-01-12", 1), 20);
  assert.deepStrictEqual(m.avui.capitol, { estat: "nou", n: 2, de: 6 });
  m = acaba(m, ses("2027-01-12", 1), 8);
  assert.deepStrictEqual([m.avui.capitol, m.temporada.fets[1].minuts, m.temporada.fets[1].talls], [{ estat: "tall", n: 2, de: 6 }, 28, 1]);
  m = acaba(m, ses("2027-01-13", 1), 9);
  assert.deepStrictEqual(m.avui.capitol, { estat: "no", n: 3, de: 6 }, "9 minuts no són un capítol");
  m.sessions[m.sessions.length - 1].minutsActius = 9;
  m = acaba(m, ses("2027-01-13", 0), 7);
  assert.deepStrictEqual([m.avui.capitol, m.temporada.fets[2]], [{ estat: "nou", n: 3, de: 6 }, { day: "2027-01-13", minuts: 16, talls: 0 }], "9 + 7 minuts del mateix dia, amb una activitat: sí");
});
check("una temporada sense cap pas nou s'allarga un cop (A6, versió 98)", () => {
  const eq = temes.find((t) => t.id === "equacions");
  const ses = (day) => ({ day, done: [{}] });
  const acaba = (m, sessio) => { m = { ...m, sessions: [...m.sessions, sessio], avui: { day: sessio.day, fi: 1 } }; return T.tancaSessio(m, sessio, 20, undefined, eq); };
  const dies = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-18", "2027-01-19", "2027-01-20", "2027-01-21"];
  let m = iniciada();
  for (const d of dies.slice(0, 4)) m = acaba(m, ses(d));
  assert.deepStrictEqual([m.temporada.capitols, m.avui.capitol], [6, { estat: "nou", n: 4, de: 6 }]);
  // chapter 5: the next one would be the final test, and nothing was mastered above the start
  m = acaba(m, ses(dies[4]));
  assert.deepStrictEqual([m.temporada.capitols, m.temporada.allargada, m.avui.capitol], [9, 3, { estat: "nou", n: 5, de: 9, allargada: 3 }]);
  for (const d of dies.slice(5)) m = acaba(m, ses(d));
  assert.deepStrictEqual([m.temporada.capitols, m.temporada.fets.length], [9, 9], "un cop només");
  // a step gained: as before
  let g = iniciada();
  for (const s of eq.nivells.find((l) => l.n === 3).skills) g.skills[s] = { st: "mastered", hyp: null, self: null, ev: [], errs: {} };
  for (const d of dies.slice(0, 5)) g = acaba(g, ses(d));
  assert.strictEqual(g.temporada.capitols, 6, "amb un pas nou, la prova final");
  // an old season (28 days or more): as before
  let v = iniciada();
  for (const d of ["2027-01-11", "2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08"]) v = acaba(v, ses(d));
  assert.strictEqual(v.temporada.capitols, 6, "fa 28 dies: la prova final");
  // without the topic (older callers): as before
  let s = iniciada();
  for (const d of dies.slice(0, 5)) s = T.tancaSessio({ ...s, sessions: [...s.sessions, ses(d)], avui: { day: d } }, ses(d), 20);
  assert.strictEqual(s.temporada.capitols, 6);
});
check("el capítol d'un dia, per a la pantalla", () => {
  let m = iniciada();
  assert.deepStrictEqual(T.capitolDe(m.temporada, "2027-01-11"), { n: 1, de: 6 }, "el primer dia, el capítol 1 (versió 57)");
  assert.deepStrictEqual(T.capitolDe(m.temporada, "2027-01-12"), { n: 1, de: 6 });
  m = T.registra(m, { day: "2027-01-12", done: [{}] }, 20);
  assert.deepStrictEqual([T.capitolDe(m.temporada, "2027-01-12"), T.capitolDe(m.temporada, "2027-01-14")], [{ n: 1, de: 6 }, { n: 2, de: 6 }]);
  assert.deepStrictEqual(T.capitolDe(T.comenca(nouModel(), "equacions", "2027-01-11").temporada, "2027-01-11"), { n: 0, de: null });
  assert.strictEqual(T.capitolDe(null, "2027-01-11"), null);
});
check("aturada i «Continuem»: els 14 dies tornen a comptar des d'aquell dia", () => {
  const m = T.repren(iniciada(), "2027-01-30");
  assert.ok(!T.aturada(m.temporada, "2027-02-12"));
  assert.ok(T.aturada(m.temporada, "2027-02-13"));
});
check("minuts actius d'una sessió: la pàgina de la Maryam i cada activitat, amb la seva escala", () => {
  const R = new Map([["a", { pausa: 4 }]]);
  const s = { rellotge: { visible: 600, pauses: [300] }, done: [{ resource: "a", visible: 900, pauses: [360] }, { score: 1 }] };
  assert.strictEqual(T.minutsSessio(s, R, 3), (600 - 120 + 900 - 120) / 60);
  assert.strictEqual(T.minutsSessio({ done: [] }), 0);
});
check("tandes fluixes: les darreres seguides de cada destresa; un nivell sense destreses, cap", () => {
  const m = nouModel();
  m.skills["alg.eq1.un-pas"] = { ev: [{ r: "ok" }, { r: "gap" }, { r: "gap" }], errs: {} };
  m.skills["alg.eq1.dos-passos"] = { ev: [{ r: "gap" }], errs: {} };
  assert.strictEqual(T.fluixes(m, { skills: ["alg.eq1.un-pas", "alg.eq1.dos-passos"] }), 1);
  assert.strictEqual(T.fluixes(m, { skills: [] }), 0);
  // after a day (desDe, a detour's start: «baixa» A4, version 98): only the sets after it
  const d = nouModel();
  d.skills["alg.eq1.un-pas"] = { ev: [{ day: "2027-01-02", r: "gap" }, { day: "2027-01-03", r: "gap" }, { day: "2027-01-05", r: "gap" }], errs: {} };
  assert.deepStrictEqual([T.fluixes(d, { skills: ["alg.eq1.un-pas"] }), T.fluixes(d, { skills: ["alg.eq1.un-pas"] }, "2027-01-03")], [3, 1]);
});

check("repetir el pas de la prova: no, si les seves preguntes han sortit bé al primer intent i n'hi ha un de damunt", () => {
  const sis = temes.find((t) => t.id === "sistemes");
  const pct = temes.find((t) => t.id === "percentatges");
  const DIA = "2027-01-11";
  // a season placed at `p` whose test asked level p the questions `intents` (0: not well done)
  const amb = (escala, p, intents) => {
    const m = T.durada(T.fixaInicial(T.comenca(nouModel(), escala.id, DIA), p, escala, DIA), 6);
    const preguntes = intents.map((i) => ({ nivell: p, bona: i > 0, intents: i || 2 }));
    m.sessions = [{ day: DIA, done: [{ resource: escala.prova, preguntes }] }];
    return m;
  };
  const rep = (escala, p, intents) => T.repetit(amb(escala, p, intents), escala, p + 1);
  assert.strictEqual(rep(eq, 3, [1, 1, 1]), 0, "neta: al pas següent");
  assert.strictEqual(rep(eq, 3, [1, 2, 1]), 3, "un segon intent: es repeteix");
  assert.strictEqual(rep(eq, 3, [1, 0, 1, 1]), 3, "amb la de reserva: es repeteix");
  assert.strictEqual(rep(pct, 4, [1]), 4, "una sola pregunta és massa poc");
  assert.strictEqual(rep(eq, 7, [1, 1, 1]), 7, "cap pas damunt");
  // the step above waits for a yes (`pregunta`): repeated meanwhile, not once it is said
  const s = amb(sis, 2, [1, 1]);
  assert.strictEqual(T.repetit(s, sis, 3), 2);
  s.temporada.preguntats = { 3: { r: "si", day: DIA } };
  assert.strictEqual(T.repetit(s, sis, 3), 0);
});
check("pas repetit sense cap de damunt: una sola tanda si va bé, una altra si va fluixa", () => {
  const R = new Map(JSON.parse(fs.readFileSync(new URL("../content/resources.json", import.meta.url), "utf8")).resources.map((r) => [r.id, r]));
  const pot = temes.find((t) => t.id === "potencies");
  const top = T.maxim(pot);
  const DIA = "2027-01-11";
  let m = T.durada(T.fixaInicial(T.comenca(nouModel(), "potencies", DIA), top, pot, DIA), 6);
  const provat = { resource: pot.prova, preguntes: [1, 2].map(() => ({ nivell: top, bona: true, intents: 1 })) };
  const tanda = (bones) => ({ resource: pot.nivells[top].practica, preguntes: [0, 1, 2, 3, 4].map((i) => ({ bona: i < bones, intents: 1 })) });
  const pla = (...fetes) => {
    m = { ...m, avui: { day: DIA, minutes: 30, nivellDia: top, done: [provat, ...fetes] } };
    const p = T.planifica(m, "practica", pot, R);
    return p && p.resource;
  };
  assert.strictEqual(pla(), pot.nivells[top].practica);
  assert.strictEqual(pla(tanda(4)), null, "cap «altra tanda»");
  assert.strictEqual(pla(tanda(2)), pot.nivells[top].practica, "fluixa: es pot repetir");
});

check("la franja: els darrers 10 dies lectius amb 10 minuts actius o més (P3), mai encerts", () => {
  const cal = { inici: "2026-09-08", fi: "2027-06-22", vacances: [{ des: "2026-12-23", fins: "2027-01-07" }] };
  const amb = (avui, ...s) =>
    franja({ ...nouModel(), sessions: s.map(([day, minutsActius, done = [{}]]) => ({ day, minutsActius, done })) }, { avui, cal });
  const AV = "2027-01-22"; // a Friday: the window is 11–22 January (10 school days)
  assert.strictEqual(amb(AV), 0);
  assert.strictEqual(amb(AV, ["2027-01-22", 4]), 0.05, "el mínim visible");
  assert.strictEqual(amb(AV, ["2027-01-22", 4, []]), 0, "només parlar amb la Maryam: buida");
  const avui = (done) => franja({ ...nouModel(), avui: { day: AV, rellotge: { visible: 40, pauses: [] }, done } }, { avui: AV, cal });
  assert.strictEqual(avui([]), 0, "un alumne nou, a les primeres preguntes");
  assert.strictEqual(avui([{ resource: "op.equacions.n1", visible: 60, pauses: [] }]), 0.05, "amb una activitat feta");
  assert.strictEqual(amb(AV, ["2027-01-22", 10]), 0.1, "un dia de 10 minuts");
  assert.strictEqual(amb(AV, ["2027-01-22", 6], ["2027-01-22", 5]), 0.1, "dues sessions del mateix dia se sumen");
  assert.strictEqual(amb(AV, ["2027-01-22", 200]), 0.1, "un dia llarg és un dia");
  const tres = ["2027-01-11", "2027-01-13", "2027-01-15", "2027-01-18", "2027-01-20", "2027-01-22"].map((d) => [d, 15]);
  assert.strictEqual(amb(AV, ...tres), 0.6, "tres dies per setmana: 6 de 10");
  const cada = Array.from({ length: 12 }, (_, i) => [`2027-01-${String(11 + i).padStart(2, "0")}`, 30]);
  assert.strictEqual(amb(AV, ...cada), 1, "cada dia: plena (el cap de setmana no hi suma de més)");
  assert.strictEqual(amb(AV, ["2027-01-08", 30]), 0, "fora de la finestra");
  assert.strictEqual(amb("2027-01-12", ["2026-12-22", 30], ["2027-01-11", 30]), 0.2, "les vacances se salten");
  assert.strictEqual(amb(AV, ["2027-01-16", 30]), 0.1, "un dissabte treballat compta");
});
check("la franja: no depèn de la temporada, i compta avui en curs", () => {
  const m = T.comenca(nouModel(), "equacions", "2027-01-20");
  m.sessions = [{ day: "2027-01-18", temporada: 0, minutsActius: 20, done: [] }];
  m.avui = { day: "2027-01-20", done: [{ resource: "op.equacions.n1", visible: 700, pauses: [] }] };
  assert.strictEqual(franja(m, { avui: "2027-01-20" }), 0.2, "la temporada d'abans i la sessió d'avui (11 minuts)");
});

// Which season a session belongs to: the number it carries, the day only for older sessions (review «Auditoria v101–v136»,
// B1, B2). The day alone mixed up the two seasons of the day the student changes topic.
const DIA2 = "2027-01-11";
const dues = () => {
  const m = T.comenca(nouModel(), "equacions", "2027-01-04");
  m.historial = [{ n: 1, tema: "fraccions", inici: "2027-01-04", fi: DIA2 }];
  m.temporada = { ...m.temporada, n: 2, inici: DIA2 };
  return m;
};
check("fet, fetAbans, encaraNo: una activitat de la temporada d'abans, el mateix dia, no compta", () => {
  const m = dues();
  const X = "op.equacions.n1";
  const Y = "op.equacions.n2";
  m.sessions = [{ day: DIA2, temporada: 1, done: [{ resource: X, act: 100 }, { resource: Y, answer: "no" }] }];
  m.avui = { day: "2027-01-12", done: [] };
  assert.deepStrictEqual([fet(m, X), fetAbans(m, X), encaraNo(m, Y)], [false, false, 0]);
  m.sessions[0].temporada = 2;
  assert.deepStrictEqual([fet(m, X), fetAbans(m, X), encaraNo(m, Y)], [true, true, 1]);
  delete m.sessions[0].temporada;
  assert.strictEqual(fet(m, X), true, "sense número: pel dia");
});
check("«No recordo res»: la pregunta saltada no és cap errada; quan s'atura ho decideix l'activitat", () => {
  const { nivellDeProva } = T;
  const q = (bona, nivell, norecorda) => ({ bona, nivell, ...(norecorda ? { norecorda: true } : {}) });
  const tres = (n) => [q(true, n), q(true, n), q(true, n)];
  assert.strictEqual(nivellDeProva([q(false, 1, 1), ...tres(1), ...tres(2)]), 2, "una saltada: la següent del mateix nivell");
  assert.strictEqual(nivellDeProva([...tres(1), q(false, 2, 1), q(true, 2), q(false, 2, 1), q(true, 2), q(true, 2)]), 2, "dues al nivell 2, i l'activitat ha continuat: el que ve després compta");
  assert.strictEqual(nivellDeProva([q(false, 1, 1), q(false, 1), ...tres(1), ...tres(2)]), 2, "una saltada i una errada: segueix");
  assert.strictEqual(nivellDeProva([q(false, 1), q(false, 1, 1), q(false, 1), ...tres(1)]), 0, "dues errades: s'atura igual");
});
check("S10, casos que faltaven: prova en dues sessions, la d'una altra temporada, avui ja tancat", () => {
  const eqs = temes.find((t) => t.id === "equacions");
  const prova = (n, intents) => ({ resource: eqs.prova, preguntes: intents.map((i) => ({ nivell: 3, bona: i > 0, intents: i || 2 })) });
  const base = () => T.durada(T.fixaInicial(T.comenca(nouModel(), "equacions", DIA2), 3, eqs, DIA2), 6);
  let m = base();
  const n = m.temporada.n;
  m.sessions = [{ day: DIA2, temporada: n, done: [prova(n, [1])] }, { day: DIA2, temporada: n, done: [prova(n, [1])] }];
  assert.strictEqual(T.repetit(m, eqs, 4), 0, "dues sessions, una pregunta neta a cada una: n'hi ha prou");
  m = base();
  m.sessions = [{ day: DIA2, temporada: n + 7, done: [prova(n, [0])] }, { day: DIA2, temporada: n, done: [prova(n, [1, 1])] }];
  assert.strictEqual(T.repetit(m, eqs, 4), 0, "l'error d'una altra temporada, el mateix dia, no compta");
  m = base();
  const sessio = { day: DIA2, temporada: n, done: [prova(n, [1])], fi: 1 };
  m.sessions = [sessio];
  m.avui = sessio;
  assert.strictEqual(T.repetit(m, eqs, 4), 3, "avui ja tancat no es compta dues vegades");
});
const { codificaRic, descodificaRic } = await import("../js/io/codiric.js");
try {
  // a real change of topic: season 1 closed and season 2 started the same day, one session in each
  let m = T.comenca(nouModel(), "fraccions", "2027-01-04");
  m.sessions = [{ day: "2027-01-05", temporada: m.temporada.n, minutsActius: 12, minutes: 15, done: [] }];
  m = T.comenca(T.tanca(m, "no-acabada", DIA2), "equacions", DIA2);
  m.sessions.push({ day: DIA2, temporada: m.temporada.n, minutsActius: 9, minutes: 15, done: [] });
  const { model } = await descodificaRic(await codificaRic(m), nouModel);
  assert.strictEqual(franja(m, { avui: DIA2 }), 0.1, "el dia 5, 12 minuts; l'11, 9");
  assert.strictEqual(franja(model, { avui: DIA2 }), franja(m, { avui: DIA2 }), "la franja, igual abans i després del codi");
  ok++;
} catch (e) {
  errors.push(`la franja i el codi: ${e.message}`);
}

if (errors.length) {
  console.log(errors.map((e) => "  ✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`  ✓ temporades: ${ok} comprovacions`);
