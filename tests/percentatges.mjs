/**
 * tests/percentatges.mjs — what the percentatges topic adds to the engine (docs/percentatges/GUIA-percentatges-plan.md):
 *   · its level test tests steps 1 and 3 with two problems each, 4 and 6 with one (David's decisions; the 7-step ladder of
 *     the review «Coherència», 2026-12-18) (temes.json provaEscala; «Aquest no el sé» ends it);
 *   · the season's first chapter repeats the step the test placed (repeteixDarrer);
 *   · a set with the ÷100 code twice starts the detour to «les centèsimes» at once (centesimes);
 *   · a calc worksheet after a step mastered, «Encara no» once more and then dropped (calc).
 * ÚS: node tests/percentatges.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DC = llegeix("content/dialogs/capitol.json");
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const pct = temes.get("percentatges");
const eq = temes.get("equacions");
const ctx = { day: "2027-02-15", ara: 1, temes, R, pausaConversa: RJ.pausaConversa };
const dia = (d) => ({ ...ctx, day: d, ara: Date.parse(d) });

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

// a set of 5 with `bones` well done; `cent`: how many of the wrong ones carry the ÷100 code
const q = (bona, codis = []) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis, bona, segons: 40 });
const tanda = (bones, cent = 0) => ({
  font: "web",
  preguntes: Array.from({ length: 5 }, (_, i) => q(i < bones, i >= bones && i - bones < cent ? ["PCT_CENTESIMES"] : [])),
  durada: 210,
  visible: 200,
  pauses: [],
});

/** A season of `tema` placed at `inicial`; `capitol`: chapters already done (0: today is chapter 1). */
function temporada(tema, inicial, { capitol = 0, dominats = [] } = {}) {
  const escala = temes.get(tema);
  const m = T.durada(T.fixaInicial(T.comenca(nouModel(), tema, "2027-01-11"), inicial, escala, "2027-01-11"), 6);
  m.profile.docent = "professora";
  m.temporada.fets = Array.from({ length: capitol }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
  for (const n of dominats)
    for (const s of escala.nivells.find((l) => l.n === n).skills)
      m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [{ day: "2027-01-12", r: "ok" }, { day: "2027-01-13", r: "ok" }], errs: {} };
  return m;
}

/** One day of the chapters: `respon(it)` gives what each activity brings back; every other turn takes its first option. */
function unDia(m, minuts, respon, c, vist = []) {
  m = C.inicia(DC, m, c);
  m = C.tria(DC, C.tria(DC, m, 0, c), [15, 30, 45].indexOf(minuts), c);
  for (let k = 0; k < 30; k++) {
    const it = C.torn(DC, R, m, temes);
    vist.push(it);
    if (it.t === "end") return m;
    if (it.t === "activity") {
      const res = respon(it);
      const obert = C.obre(DC, R, m, "ABCD2345");
      m = res === "araNo" ? C.rebutja(DC, obert, c) : C.retorn(DC, R, obert, res, c);
    } else m = C.tria(DC, m, it.node === "triaDia" ? 2 : 0, c);
  }
  throw new Error("el dia no s'acaba");
}
const acts = (v) => v.filter((it) => it.t === "activity").map((it) => it.resource);
const primer = (v) => v.find((it) => it.t === "activity");
// sets well done; «Mira com es resol» seen; calc as `calc` says
const respon = (calc = "fet", set = () => tanda(5)) => (it) =>
  R.get(it.resource).returns ? set(it) : { answer: R.get(it.resource).role === "calc" ? calc : "fet" };

check("la prova de nivell: passos 1, 3, 4 i 6 (l'escala de 7 passos, revisió «Coherència», 18/12/2026)", () => {
  const P = (nivell, bona) => ({ nivell, bona });
  const e = pct.provaEscala;
  assert.equal(T.nivellDeProva([], e), 0, "«Aquest no el sé» al primer problema");
  assert.equal(T.nivellDeProva([P(1, false)], e), 0);
  assert.equal(T.nivellDeProva([P(1, true)], e), 0, "el pas 1 en demana dos");
  assert.equal(T.nivellDeProva([P(1, true), P(1, true)], e), 1);
  assert.equal(T.nivellDeProva([P(1, true), P(1, false)], e), 0, "una de sort no n'hi ha prou");
  assert.equal(T.nivellDeProva([P(1, true), P(1, true), P(3, true), P(3, false)], e), 1);
  assert.equal(T.nivellDeProva([P(1, true), P(1, true), P(3, true), P(3, true)], e), 3, "«no el sé» al cinquè: el 2 (quin % és) ve amb el 3");
  assert.equal(T.nivellDeProva([P(1, true), P(1, true), P(3, true), P(3, true), P(4, true)], e), 4);
  assert.equal(T.nivellDeProva([P(1, true), P(1, true), P(3, true), P(3, true), P(4, true), P(6, false)], e), 4);
  assert.equal(T.nivellDeProva([P(1, true), P(1, true), P(3, true), P(3, true), P(4, true), P(6, true)], e), 6, "el 5 (preu d'abans) ve amb el 6");
  assert.equal(T.nivellDeProva([P(3, true), P(4, true)], e), 0, "sense el pas 1, cap");
  // the equations' test, as before: every level, PER_NIVELL_PROVA questions each
  const k = T.PER_NIVELL_PROVA;
  const eqs = (l, n) => Array.from({ length: n }, () => P(l, true));
  assert.equal(T.nivellDeProva([...eqs(1, k), ...eqs(2, k - 1)], eq.provaEscala), 1);
});

check("una temporada sencera a l'atzar: cada dia s'acaba, mai una activitat que no existeixi", () => {
  // a seeded walk (Mulberry32): every starting step, 15/30/45 minutes, 12 days of any answer
  let llavor = 7;
  const atzar = () => {
    llavor = (llavor + 0x6d2b79f5) | 0;
    let x = Math.imul(llavor ^ (llavor >>> 15), 1 | llavor);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const tria = (xs) => xs[Math.floor(atzar() * xs.length)];
  let dies = 0;
  for (let inicial = 0; inicial <= 7; inicial++)
    for (const minuts of [15, 30, 45])
      for (let rep = 0; rep < 3; rep++) {
        let m = temporada("percentatges", inicial);
        for (let d = 0; d < 12; d++) {
          const r = (it) => {
            assert.ok(R.has(it.resource), `${it.resource}: no és a resources.json`);
            if (!R.get(it.resource).returns) return tria([{ answer: "fet" }, { answer: "no" }, "araNo"]);
            return tria([tanda(5), tanda(4), tanda(2), tanda(3, 2), tanda(1, 3), "araNo"]);
          };
          m = unDia(m, minuts, r, dia(`2027-02-${String(10 + d).padStart(2, "0")}`));
          dies++;
          if (m.temporada === null || !m.temporada || m.temporada.provaFinal) break;
        }
      }
  assert.ok(dies > 300);
});

check("repeteixDarrer: el primer capítol repeteix el pas de la prova, sense «Mira com es resol»", () => {
  const v = [];
  const m = unDia(temporada("percentatges", 4), 30, respon(), dia("2027-01-12"), v);
  assert.deepEqual(acts(v).slice(0, 2), ["op.pct.rebaixa", "op.pct.preu"], "el pas 4 i després el 5");
  assert.ok(!acts(v).includes("op.resolucio.pct2r"), "el pas repetit no torna a «Mira com es resol»");
  const v2 = [];
  unDia(m, 15, respon(), dia("2027-01-13"), v2);
  assert.notEqual(primer(v2).resource, "op.pct.rebaixa", "el segon capítol ja no repeteix");
  // the step tried by «el pas següent» gets its «Mira com es resol» the first day it is the step of the day (R1)
  assert.equal(primer(v2).resource, "op.resolucio.pct3", "el pas 5, ara pas del dia: primer, com es resol");
  // from the second chapter on, as ever: the step above the test's
  const v3 = [];
  unDia(temporada("percentatges", 4, { capitol: 1 }), 15, respon(), dia("2027-02-15"), v3);
  assert.deepEqual(acts(v3).slice(0, 2), ["op.resolucio.pct3", "op.pct.preu"]);
  // placed at 0: nothing to repeat
  const v4 = [];
  unDia(temporada("percentatges", 0), 15, respon(), dia("2027-01-12"), v4);
  assert.equal(primer(v4).resource, "op.resolucio.pct1", "a 0: el pas 1 comença amb «Mira com es resol»");
  // every topic repeats since version 98 (review «L'Aran i la coherència tutorial», A1): the equations too
  const v5 = [];
  unDia(temporada("equacions", 2), 15, respon(), dia("2027-01-12"), v5);
  assert.equal(acts(v5)[0], eq.nivells[2].practica, "equacions: el pas 2, que la prova ha donat per bo");
  assert.equal(T.repetit(temporada("equacions", 2), eq, 3), 2);
  assert.equal(T.repetit(temporada("percentatges", 2), pct, 3), 2);
});

check("÷100: dos errors de centèsimes en una tanda → «les centèsimes» des de l'endemà (D1)", () => {
  const set = (it) => (it.resource.startsWith("op.pct.decimal") ? tanda(5) : tanda(3, 2));
  let m = unDia(temporada("percentatges", 2, { capitol: 1 }), 15, respon("fet", set), dia("2027-02-15"));
  const d = m.temporada.desviacio;
  // the variations' own reinforcement, the factor of a price (M4, review «Coherència»)
  assert.deepEqual([d.recurs, d.skills, d.nivell, d.des], ["op.pct.decimal.variacio", ["pct.centesimes"], 3, "2027-02-15"]);
  assert.equal(m.temporada.centesimes, "2027-02-15");
  const v = [];
  m = unDia(m, 15, respon("fet", set), dia("2027-02-16"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["desvia", "op.pct.decimal.variacio"]);
  assert.match(primer(v).text, /com es troba el factor multiplicador/);
  // steps 1–2: the hundredths inside a calculation
  const c = unDia(temporada("percentatges", 0, { capitol: 1 }), 15, respon("fet", set), dia("2027-02-15")).temporada.desviacio;
  assert.equal(c && c.recurs, "op.pct.decimal.calcul", "el pas 1: les centèsimes en un càlcul");
  // one code: no detour; once a season
  const u = unDia(temporada("percentatges", 2, { capitol: 1 }), 15, respon("fet", () => tanda(3, 1)), dia("2027-02-15"));
  assert.equal(u.temporada.desviacio, undefined);
  const w = { ...m, temporada: { ...m.temporada, desviacio: undefined } };
  assert.equal(T.centesimes(w, pct, R, { PCT_CENTESIMES: 3 }, 3, "2027-03-01"), w, "un cop per temporada");
  // the equations have no such detour
  const e = unDia(temporada("equacions", 2, { capitol: 1 }), 15, respon("fet", () => tanda(3, 2)), dia("2027-02-15"));
  assert.equal(e.temporada.desviacio, undefined);
});

check("calc: després d'un pas dominat, «Encara no» un cop més i prou (C4, M4)", () => {
  // the decreases (step 4) carry «un descompte» since the review «Coherència» (P1)
  const base = temporada("percentatges", 3, { capitol: 1, dominats: [4] });
  let v = [];
  let m = unDia(base, 30, respon("no"), dia("2027-02-15"), v);
  assert.ok(acts(v).includes("calc.pct.fotos"), "el full del pas 4");
  assert.equal(acts(v).filter((a) => R.get(a).role === "calc").length, 1, "un per sessió");
  const calc = v.find((it) => it.resource === "calc.pct.fotos");
  assert.equal(calc.node, "calc");
  v = [];
  m = unDia(m, 30, respon("no"), dia("2027-02-16"), v);
  assert.ok(acts(v).includes("calc.pct.fotos"), "«Encara no»: un cop més");
  v = [];
  unDia(m, 30, respon("no"), dia("2027-02-17"), v);
  assert.ok(!acts(v).includes("calc.pct.fotos"), "dues vegades «Encara no»: ja no");
  // «Sí»: never again
  v = [];
  m = unDia(base, 30, respon("fet"), dia("2027-02-15"), v);
  v = [];
  unDia(m, 30, respon("fet"), dia("2027-02-16"), v);
  assert.ok(!acts(v).includes("calc.pct.fotos"));
  // no step mastered with a calc worksheet: none
  v = [];
  unDia(temporada("percentatges", 1, { capitol: 1 }), 30, respon(), dia("2027-02-15"), v);
  assert.ok(!acts(v).some((a) => R.get(a).role === "calc"));
  // not a set: a day with only the calc worksheet does not make the plan done
  assert.equal(T.planFet({ done: [{ resource: "calc.pct.fotos", answer: "fet" }] }, R), false);
});

check("el pas 7 espera el sí de l'alumne (pregunta)", () => {
  const m = temporada("percentatges", 6, { capitol: 1, dominats: [1, 2, 3, 4, 5, 6] });
  assert.equal(T.nivellActual(m, pct), 7);
  assert.equal(T.preguntaToca(m, pct), true);
  const v = [];
  unDia(m, 15, respon(), dia("2027-02-15"), v);
  assert.ok(v.some((it) => (it.text || "").includes("Vols resoldre problemes de la vida quotidiana?")));
});

if (errors.length) {
  console.log(errors.map((e) => "  ✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`  ✓ percentatges: ${ok} comprovacions (prova de nivell, repetir el darrer pas, ÷100, calc, el pas 7)`);
