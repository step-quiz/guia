/**
 * tests/informe.mjs — the teacher's analyser (js/analisi/informe.js): finding codes in pasted text, and the facts.
 * ÚS: node tests/informe.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { trobaCodis, informe, resumCsv } from "../js/analisi/informe.js";
import { codificaRic, descodificaRic } from "../js/io/codiric.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../content/" + f, import.meta.url)));
const cal = llegeix("calendari.json");
const R = new Map(llegeix("resources.json").resources.map((r) => [r.id, r]));
const errors = llegeix("errors.json").errors;
const skills = llegeix("skills.json").skills;
let n = 0;

// 1. Finding codes, in every layout a teacher may paste
{
  const c1 = await codificaRic(nouModel());
  const tall = (c) => c.slice(0, 20) + "\n" + c.slice(20, 30) + "\n" + c.slice(30);
  const text = `Anna: ${c1}\n\nBiel\n${c1}\n${c1}\nCarla\t${tall(c1)}\n\nDavid — ${c1} (enviat dilluns)`;
  const t = trobaCodis(text);
  assert.deepEqual(t.map((x) => x.nom), ["Anna", "Biel", "", "Carla", "David"]);
  for (const x of t) assert.equal(x.codi, c1, x.nom);
  assert.deepEqual(trobaCodis("res d'interessant"), []);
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
const i = informe(model, { cal, R, errors, skills, avui: "2026-12-15" });
assert.equal(i.sessions, 2);
assert.equal(i.dies, 2);
assert.deepEqual(i.regularitat, { lectius: 4, fets: 2, pct: 50, ratxa: 0, record: 2 }, "dj, dv, dl, dt: 2 de 4");
assert.equal(i.temps.total, 30, "(300 + 600) × 2 s");
assert.equal(i.temps.triat, 22.5);
assert.deepEqual(i.preguntes, { total: 8, encert: 88, bones: 63, ajuda: 13, dites: 1 });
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
n++;
console.log(`Analitzador correcte: ${n} grups de comprovacions (trobar codis enganxats de qualsevol manera, els fets d'un alumne, el CSV).`);
