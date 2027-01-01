/**
 * tests/paper.mjs — the class exercise on paper (js/analisi/paper.js): each student's own equation is of the kind they
 * failed, with other numbers and a right solution, and the same codes give the same papers.
 * ÚS: node tests/paper.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { oportunitats } from "../js/analisi/equacions.js";
import { PASSOS, papers as ambTot, pasComu, pasDe } from "../js/analisi/paper.js";
import { MathEngine } from "../vendor/operacions/js/equacions/math-engine.js";
import { Renderer } from "../vendor/operacions/js/equacions/renderer.js";
import { ambAtzar, atzar } from "../js/simulacio/alumne.js";

const json = (f) => JSON.parse(fs.readFileSync(new URL(`../content/${f}`, import.meta.url)));
const { passos } = json("errors.json");
const { orals } = json("indicacions.json");
const papers = (files, o) => ambTot(files, { orals, ...o });
const OPCIONS = [{ nivell: 1, formes: "un-pas" }, { nivell: 1, formes: "dos-passos" }, { nivell: 2 }, { nivell: 3 }, { nivell: 4 }, { nivell: 5 }];
const forma = (t) => t.replace(/\d+/g, "N");
const numeros = (t) => t.match(/\d+/g).join(" ");
/** An equation as text, at x: both sides. */
const costats = (t, x) =>
  t.split(" = ").map((c) => Function("x", "return " + c.replace(/−/g, "-").replace(/(\d)(?=[x(])/g, "$1*"))(x));
const quadra = (e) => { const [l, r] = costats(e.text, e.solucio); return Math.abs(l - r) < 1e-9; };
const mostra = (eq, etiqueta, dia = "2027-01-20") => ({ eq, etiqueta, escrit: 1, bo: 2, dia });
const inf = (mostres, { n = 3, vegades = [] } = {}) => ({ darrer: "2027-01-22", mostres, onSEquivoca: { passos: vegades.map(([tag, k]) => ({ tag, n: k })), perNivell: n ? [{ nivell: n }] : [] } });
const un = (i, pas = 3) => papers([{ nom: "Aina", inf: i }], { passos, pas }).alumnes[0];
let n = 0;

// 1. Every kind of equation of every step, and every step a student can fail in it: the same kind, other numbers, a right solution
{
  let altresSignes = 0;
  let proves = 0;
  const senseBessona = [];
  for (let pas = 1; pas <= PASSOS; pas++) {
    const eqs = ambAtzar(atzar(pas), () =>
      Array.from({ length: 40 }, (_, i) => MathEngine.generateEquation(i % 4, { ...OPCIONS[pas - 1], totalOperations: 5, graduada: true, curtes: i % 4 === 0, pur: i % 4 === 1 }))
    );
    for (const eq of eqs) {
      const text = (eq.swapInitial ? [eq.dispRight, eq.dispLeft] : [eq.dispLeft, eq.dispRight]).map(Renderer.textTerms).join(" = ");
      assert.equal(pasDe(text), MathEngine.nivellEscala(eq), text);
      for (const tag of new Set(MathEngine.determineSteps(eq).flatMap((p) => MathEngine.etiquetesError(p, NaN)))) {
        const a = un(inf([mostra(text, tag)]));
        proves++;
        assert.ok(a.falla && a.falla.mostra.eq === text, text);
        assert.notEqual(a.seva.text, text);
        assert.notEqual(numeros(a.seva.text), numeros(text), `${text} → ${a.seva.text}`);
        if (forma(a.seva.text) !== forma(text)) {
          altresSignes++;
          assert.equal(forma(a.seva.text).replace(/[+−]/g, "±"), forma(text).replace(/[+−]/g, "±"), `${text} → ${a.seva.text}`);
        }
        assert.ok(quadra(a.seva), `${a.seva.text}, x = ${a.seva.solucio}`);
      }
      // and every slip that can come in it: it can come in the student's own too, whatever its numbers are
      for (const tag of oportunitats(eq)) {
        const a = un(inf([mostra(text, tag)]));
        if (a.falla) assert.ok(oportunitats(a.seva.eq).has(tag), `${tag}: ${text} → ${a.seva.text}`);
        else senseBessona.push(`${tag}: ${text}`);
      }
    }
  }
  assert.ok(senseBessona.length <= 3, senseBessona.join("; "));
  assert.ok(proves > 500 && altresSignes < proves / 20, `${altresSignes} de ${proves} amb altres signes`);
  n++;
}
// 2. What a student fails: the step with more wrong answers; on a tie, the later one (the sign before the denominators, David)
{
  const ms = [mostra("(x + 5)/2 + 2 = 10", "DEN_UN_TERME"), mostra("5x + 4 = 3x + 12", "AILLAR_SIGNE", "2027-01-14")];
  assert.equal(un(inf(ms, { vegades: [["PAS_DENOMINADOR", 2], ["PAS_TRANSPOSAR", 2]] })).falla.mostra.eq, "5x + 4 = 3x + 12");
  assert.equal(un(inf(ms, { vegades: [["PAS_DENOMINADOR", 3], ["PAS_TRANSPOSAR", 2]] })).falla.curt, "Denominador a mitges");
  assert.equal(un(inf([mostra("3(x + 2) = 21", "PARENTESI_UN_TERME"), mostra("4(x + 1) = 40", "PARENTESI_SUMA", "2027-01-12")])).falla.mostra.eq, "3(x + 2) = 21", "la més nova");
  // (older than two weeks, or a slip with no name: nothing)
  assert.equal(un(inf([mostra("3(x + 2) = 21", "PARENTESI_UN_TERME", "2027-01-05")])).falla, null);
  assert.equal(un(inf([mostra("3(x + 2) = 21", "QUALSEVOL")])).falla, null);
  // taking away instead of dividing has a name here, though the page only says the step
  const resta = un(inf([{ ...mostra("5x = 20", "PAS_AILLAR"), escrit: 15, bo: 4 }]));
  assert.deepEqual([resta.falla.curt, resta.falla.exemple.escrit], ["Resta per dividir", "x = 15"]);
  assert.match(resta.pregunta, /divideixes entre \d+ o restes \d+\?/);
  n++;
}
// 2b. The slip that repeats in the teacher's table goes before what was got wrong most, and the question is about it
{
  const e = (eq, tag) => ({ tag, curt: "Aquesta", falla: 7, de: 8, mostra: mostra(eq, tag), exemple: {} });
  const senseMostra = { ...e("", "DIVIDIR_SIGNE"), curt: "Una altra", mostra: null };
  const ms = [mostra("(x + 5)/2 + 2 = 10", "DEN_UN_TERME")];
  for (const [eq, tag, diu] of [["−3x = 12", "DIVIDIR_SIGNE", /^En l'equació .*, la solució és positiva o negativa\?/], ["5x + 8 = 33", "AILLAR_SIGNE", /^Quan passes el terme \d+ a l'altre costat/], ["8 − (x + 4) = x − 2", "PARENTESI_MENYS", /^Quan treus el parèntesi de −\(x . \d+\), el \d+ queda/]]) {
    const a = papers([{ nom: "Aina", inf: inf(ms, { vegades: [["PAS_DENOMINADOR", 9]] }), ara: { encallades: [senseMostra, e(eq, tag)] } }], { passos, pas: 3 }).alumnes[0];
    assert.deepEqual([a.falla.curt, a.falla.falla, a.falla.de], ["Aquesta", 7, 8]);
    assert.ok(oportunitats(a.seva.eq).has(tag), a.seva.text);
    assert.match(a.pregunta, diu);
  }
  // nothing that repeats and nothing wrong: one of the step they are on, and a question for any equation
  const iris = papers([{ nom: "Iris", inf: inf([], { n: 0 }), ara: { encallades: [], pas: { id: "equacions", n: 1 } } }], { passos, pas: 4 }).alumnes[0];
  assert.deepEqual([iris.seva.pas, iris.pregunta], [1, orals.general]);
  assert.equal(papers([{ nom: "Iris", inf: inf([], { n: 0 }), ara: { encallades: [], pas: { id: "percentatges", n: 1 } } }], { passos, pas: 4 }).alumnes[0].seva.pas, 4);
  n++;
}
// 3. With no wrong answer, or one written by hand in a code: an equation of the step they work on, or of the class's
{
  for (const [i, pas] of [[inf([], { n: 2 }), 2], [inf([], { n: 0 }), 5], [inf([], { n: 7 }), 5], [inf([mostra("<b>x</b> = 3", "AILLAR_SIGNE")], { n: 6 }), 6]]) {
    const a = un(i, 5);
    assert.equal(a.falla, null);
    assert.equal(a.seva.pas, pas);
    assert.ok(quadra(a.seva) && !a.seva.html.includes("<b>"));
  }
  assert.equal(pasComu([]), 3);
  assert.equal(pasComu([5, 1, 4, 2].map((k) => ({ inf: inf([], { n: k }) }))), 2, "la mediana, i de dues la més baixa");
  n++;
}
// 4. The whole class: by name, one equation for everybody and nobody's own, spare papers, and always the same ones
{
  const files = ["Èlia", "Biel", "Aina", "Zoe"].map((nom) => ({ nom, inf: inf([mostra("3(x + 2) = 21", "PARENTESI_UN_TERME")]) }));
  const r = papers(files, { passos, pas: 4, senseNom: 3 });
  assert.deepEqual(r.alumnes.map((a) => a.nom), ["Aina", "Biel", "Èlia", "Zoe", "", "", ""]);
  assert.ok(new Set(r.alumnes.map((a) => a.seva.text)).size >= 5, "no totes iguals");
  assert.ok(r.alumnes.every((a) => a.seva.text !== r.comuna.text && quadra(a.seva)) && quadra(r.comuna));
  assert.deepEqual(papers(files.slice().reverse(), { passos, pas: 4, senseNom: 3 }), r);
  const comunes = Array.from({ length: 12 }, (_, k) => papers([], { passos, pas: 4, k }).comuna.text);
  assert.ok(new Set(comunes).size >= 10, "«Una altra» en dona una altra");
  for (let pas = 1; pas <= PASSOS; pas++) assert.equal(pasDe(papers([], { passos, pas }).comuna.text), pas);
  n++;
}
console.log(`Paper per a classe: ${n} blocs correctes.`);
