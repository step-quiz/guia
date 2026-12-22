/**
 * tests/coherencia.mjs — the topics' data fit together, not only exist (David's review «Coherència de les tres webs
 * germanes», 2026-12-18, T2). tests/temes.js checks that every field exists; this checks what a reordering of a ladder
 * can leave behind:
 *   1. no skill of a level depends, in the skill graph (content/skills.json, prereq, transitively), on a skill of a
 *      later level of the same ladder (O1: Percentatges had its steps 1–5 depending on step 6);
 *   2. no «Mira com es resol» is shared by two levels (R2: the board cannot tell which level it explains);
 *   3. the review worksheet of a season (`consolida`) only reviews skills of levels up to its `desDe` (P1);
 *   4. a level's calc worksheet works on that level's skills (P1);
 *   5. in the engine, «el pas següent» is the level right after the set just done, also when that set has just mastered
 *      the level of the day, and «una altra tanda del teu pas» is that same level (S1).
 *   7. no topic opens the mixed set of integers (`op.enters`): a stalled level goes to the exact kind (`op.enters.n1`…
 *      `n5`; David's decision, docs/temes/TOPIC-ENTERS.md D2).
 * ÚS: node tests/coherencia.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { nouModel } from "../js/engine/model.js";
import * as T from "../js/engine/temporada.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const temes = llegeix("content/temes.json").temes;
const R = new Map(llegeix("content/resources.json").resources.map((r) => [r.id, r]));
const S = new Map(llegeix("content/skills.json").skills.map((s) => [s.id, s]));
let ok = 0;
const errors = [];
const check = (nom, fn) => {
  try {
    fn();
    ok++;
  } catch (e) {
    errors.push(`${nom}: ${e.message}`);
  }
};

/** Every skill `s` depends on, through the graph's prerequisites. */
function prerequisits(s, vist = new Set()) {
  for (const p of (S.get(s) || { prereq: [] }).prereq)
    if (!vist.has(p)) {
      vist.add(p);
      prerequisits(p, vist);
    }
  return vist;
}
const nivellDe = (t) => new Map(t.nivells.flatMap((l) => l.skills.map((s) => [s, l.n])));

check("1. cap pas no depèn, al graf, d'un pas posterior", () => {
  for (const t of temes) {
    const de = nivellDe(t);
    for (const l of t.nivells)
      for (const s of l.skills)
        for (const p of prerequisits(s))
          assert.ok(!(de.has(p) && de.get(p) > l.n), `${t.id}: el pas ${l.n} (${s}) depèn de ${p}, que és el pas ${de.get(p)}`);
  }
});

check("2. cap «Mira com es resol» no és de dos passos (R2)", () => {
  for (const t of temes) {
    const vist = new Map();
    for (const l of t.nivells)
      for (const id of T.pissarres(l)) {
        assert.ok(!vist.has(id), `${t.id}: els passos ${vist.get(id)} i ${l.n} comparteixen ${id}`);
        vist.set(id, l.n);
      }
  }
});

check("3. el full de consolidació només repassa passos fins al seu desDe", () => {
  for (const t of temes.filter((x) => x.consolida)) {
    const de = nivellDe(t);
    for (const s of R.get(t.consolida.recurs).skills)
      assert.ok(de.has(s) && de.get(s) <= t.consolida.desDe, `${t.id}: ${t.consolida.recurs} repassa ${s} (pas ${de.get(s)}), però surt des del pas ${t.consolida.desDe}`);
  }
});

check("7. les operacions amb enters d'un prerequisit, del tipus exacte (D2)", () => {
  for (const t of temes)
    assert.ok(!JSON.stringify(t).includes('"op.enters"'), `${t.id}: «op.enters» és una barreja; tria op.enters.n1 … n5`);
});

check("4. la calculadora d'un pas és d'aquell pas", () => {
  for (const t of temes)
    for (const l of t.nivells.filter((x) => x.calc))
      assert.ok(R.get(l.calc).skills.every((s) => l.skills.includes(s)), `${t.id}: ${l.calc} no és del pas ${l.n}`);
});

check("5. «el pas següent» és el de just després de la tanda feta, encara que la tanda domini el pas del dia", () => {
  for (const t of temes) {
    const passos = t.nivells.filter((l) => l.n > 0 && l.practica);
    for (const l of passos.slice(0, -1)) {
      const seg = t.nivells.find((x) => x.n === l.n + 1);
      if (!seg || seg.pregunta) continue;
      // the season starts below this level; the set of the day has just mastered it (its skills, two days of ok)
      const m = T.durada(T.fixaInicial(T.comenca(nouModel(), t.id, "2027-01-11"), l.n - 1, t, "2027-01-11"), 6);
      m.temporada.zero = null;
      for (const s of l.skills) m.skills[s] = { st: "mastered", ev: [], errs: {} };
      m.avui = { day: "2027-01-13", done: [], usats: 0, minutes: 45, nivellDia: l.n };
      assert.strictEqual(T.nivellActual(m, t), l.n + 1, `${t.id}: el pas ${l.n} ja és dominat`);
      const p = T.planifica(m, "seguent", t, R);
      assert.ok(p && p.nivell === l.n + 1, `${t.id}: després d'una tanda del pas ${l.n}, el pas següent és ${p && p.nivell}`);
      const q = T.planifica(m, "practica", t, R);
      assert.ok(q && q.nivell === l.n, `${t.id}: «una altra tanda del teu pas» és el ${q && q.nivell}, no el ${l.n}`);
    }
  }
});

check("6. un dia tranquil (S2): sense pas següent, full de repàs, calculadora ni escalfament", () => {
  const t = temes.find((x) => x.id === "percentatges");
  const m = T.durada(T.fixaInicial(T.comenca(nouModel(), t.id, "2027-01-11"), 5, t, "2027-01-11"), 6);
  m.temporada.zero = null;
  m.avui = { day: "2027-01-14", done: [], usats: 0, minutes: 45, nivellDia: 6 };
  m.sessions = [{ day: "2027-01-12", feeling: "dificil", done: [] }];
  assert.ok(T.diaTranquil(m));
  for (const pas of ["seguent", "consolida", "calc", "escalfa"]) assert.strictEqual(T.planifica(m, pas, t, R), null, pas);
  assert.ok(T.planifica(m, "practica", t, R), "la tanda del dia, sí");
  m.sessions.push({ day: "2027-01-13", feeling: "be", done: [] });
  assert.ok(!T.diaTranquil(m), "«M'ha anat bé» després: ja no");
  m.sessions = [{ day: "2026-12-20", feeling: "dificil", done: [] }];
  assert.ok(!T.diaTranquil(m), `més de ${T.DIES_TRANQUIL} dies: ja no`);
});

check("6b. els dies tranquils s'acaben amb una tanda ben feta en una sessió posterior (P1)", () => {
  const t = temes.find((x) => x.id === "percentatges");
  const m = T.durada(T.fixaInicial(T.comenca(nouModel(), t.id, "2027-01-11"), 5, t, "2027-01-11"), 6);
  m.avui = { day: "2027-01-15", done: [], usats: 0, minutes: 45, nivellDia: 6 };
  const tanda = (bones, n = 5, mes = {}) => ({
    resource: "op.equacions.dos-passos",
    preguntes: Array.from({ length: n }, (_, k) => ({ bona: k < bones })),
    ...mes,
  });
  const amb = (...done) => [{ day: "2027-01-12", feeling: "dificil", done: [tanda(5)] }, { day: "2027-01-13", done }];
  m.sessions = amb(tanda(3));
  assert.ok(T.diaTranquil(m), "només tandes fluixes després: encara tranquil");
  m.sessions = amb(tanda(4));
  assert.ok(!T.diaTranquil(m), "una tanda del 80 % després: ja no");
  for (const [nom, d] of [
    ["un repàs", tanda(5, 5, { resource: "op.equacions.un-pas.repas" })],
    ["una prova de nivell", tanda(5, 5, { resource: "op.equacions.prova" })],
    ["una tanda a l'atzar", tanda(5, 5, { atzar: true })],
    ["l'exercici de sortida", tanda(3, 3, { exit: true })],
    ["dues preguntes", tanda(2, 2)],
  ]) {
    m.sessions = amb(d);
    assert.ok(T.diaTranquil(m), `${nom} no l'acaba`);
  }
  m.sessions = amb();
  m.avui.done = [tanda(5)];
  assert.ok(!T.diaTranquil(m), "una tanda ben feta avui mateix: ja no");
  m.avui.done = [];
  m.sessions = [{ day: "2027-01-12", feeling: "dificil", done: [tanda(5)] }];
  assert.ok(T.diaTranquil(m), "la tanda del mateix dia de «massa difícil» no compta");
});

if (errors.length) {
  console.error(errors.map((e) => "  ✗ " + e).join("\n"));
  throw new Error(`coherència: ${errors.length} errors`);
}
console.log(`Coherència correcta: ${ok} comprovacions (graf i escala, pissarres, full de repàs, enters exactes, calculadora, pas següent, dia tranquil).`);
