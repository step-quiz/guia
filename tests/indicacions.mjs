/**
 * tests/indicacions.mjs — the instruction proposed for each student (js/analisi/indicacio.js), the weeks behind each row
 * (evolucio.js), the table for the spreadsheet (copia.js) and the oral question of the paper (oral.js).
 * ÚS: node tests/indicacions.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { COLORS_FULL, perAlFull } from "../js/analisi/copia.js";
import { oportunitats, refes } from "../js/analisi/equacions.js";
import { equacioDe } from "../js/engine/equacio.js";
import { QUE_FARA, SITUACIONS, colorDe, indicacionsDe, motiuBase, nomIndicacio, situacio } from "../js/analisi/indicacio.js";
import { informe } from "../js/analisi/informe.js";
import { llegeixEnganxat } from "../js/analisi/lectura.js";
import { preguntaOral, totesLesPreguntes } from "../js/analisi/oral.js";
import { setmanesDe } from "../js/analisi/setmanes.js";
import { COLORS, COLUMNES, celles, cellesEvolucio, filaDe } from "../js/analisi/taula.js";
import { nouModel } from "../js/engine/model.js";
import { descodificaRic } from "../js/io/codiric.js";
import { index } from "../js/io/retorn.js";
import { creaAran, diesDelCurs } from "../js/simulacio/aran.js";
import { PERSONES } from "../js/simulacio/persones.js";

const json = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
const res = json("content/resources.json");
const er = json("content/errors.json");
const cal = json("content/calendari.json");
const indicacions = json("content/indicacions.json");
const temes = new Map(json("content/temes.json").temes.map((t) => [t.id, t]));
const R = new Map(res.resources.map((r) => [r.id, r]));
const DS = Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`content/dialogs/${d}.json`)]));
const ctx = { DS, R, temes, cal, errors: er.errors, passos: er.passos, skills: json("content/skills.json").skills, pausaConversa: res.pausaConversa, indicacions };
let n = 0;
const grup = (nom, f) => {
  try {
    f();
  } catch (e) {
    e.message = `${nom}: ${e.message}`;
    throw e;
  }
  n++;
};

// ---------------------------------------------------------------------------------------------------- the rules
/** The facts of a student with nothing to say of them: a good week at step 4, and the base of the brackets not done. */
const pas = { tema: "Equacions", id: "equacions", n: 4, max: 7, abans: 4, bases: ["op.enters.n2", "op.enters.n1", "op.expressions.distributiva"].map((recurs) => ({ recurs, nom: indicacions.bases[recurs] })) };
const f0 = {
  sap: true, enviat: "2027-01-22", trencat: null, avisos: [], darrer: "2027-01-22", encallat: false, encallades: [], muts: false, salt: null, moltBe: false, noHaPogut: 0, seguent: null, pas,
  setmana: { dies: 3, minuts: 40, preguntes: 20, bones: 14, atzar: 0 },
  recents: { preguntes: 30, bones: 21 },
  base: { recurs: "op.expressions.distributiva", nom: "parèntesis", feta: false },
};
const errada = (falla, de, extra = {}) => ({ tag: "PARENTESI_UN_TERME", pas: "PAS_PARENTESI", nom: "x", curt: "Parèntesi a mitges", falla, de, exemple: null, ...extra });
const senseNom = { tag: "PAS_PARENTESI", curt: "Treure parèntesis" };
const feta = { base: { ...f0.base, feta: true } };
const setmana = (x) => ({ setmana: { ...f0.setmana, ...x } });
const EX = "exemple:PARENTESI_UN_TERME";
const BASE = "base:op.expressions.distributiva";
grup("una proposta per a cada situació (David, B2)", () => {
  for (const [que, extra, id, proposta] of [
    ["res", {}, "res", "cap"],
    ["sense codi", { sap: false }, "sense", "codi"],
    ["no hi ha entrat", setmana({ dies: 0, minuts: 0, preguntes: 0, bones: 0 }), "absent", "parla"],
    ["a l'atzar, encara que repeteixi una errada", { ...setmana({ atzar: 1 }), encallades: [errada(6, 8)] }, "atzar", "parla"],
    ["una errada amb nom", { encallades: [errada(6, 8)] }, "errada", EX],
    ["menys de la meitat de cops", { encallades: [errada(3, 8)] }, "lleu", EX],
    ["encallat, amb una errada: l'exemple", { encallat: true, encallades: [errada(3, 8)] }, "errada", EX],
    ["ja l'ha llegit, i torna: la base", { encallades: [errada(6, 8, { provat: "exemple" })] }, "errada", BASE],
    ["ja l'ha llegit, i la base ja l'havia feta", { ...feta, encallades: [errada(6, 8, { provat: "exemple" })] }, "errada", "parla"],
    ["ja ha llegit l'exemple i ha fet la base", { encallades: [errada(6, 8, { provat: "base" })] }, "errada", "parla"],
    ["el mateix, menys de la meitat de cops", { encallades: [errada(3, 8, { provat: "exemple" })] }, "lleu", BASE],
    ["i després de la base: es vigila, i no li toca al professor", { encallades: [errada(3, 8, { provat: "base" })] }, "lleu", "cap"],
    ["o amb la base ja feta", { ...feta, encallades: [errada(3, 8, { provat: "exemple" })] }, "lleu", "cap"],
    ["l'acaba de llegir: encara no s'ha de fer res", { encallades: [errada(6, 8, { provat: null })] }, "lleu", "cap"],
    ["l'acaba de llegir, però està encallat", { encallat: true, encallades: [errada(6, 8, { provat: null })] }, "encallat", BASE],
    ["vol una explicació, encara que repeteixi una errada", { ajuda: { que: "5x = 20" }, encallades: [errada(6, 8)] }, "ajuda", "parla"],
    ["una errada sense nom: no té exemple", { encallades: [errada(6, 8, senseNom)] }, "errada", BASE],
    ["i la base ja l'ha feta", { ...feta, encallades: [errada(6, 8, senseNom)] }, "errada", "parla"],
    ["de tant en tant, i la base ja l'ha feta", { ...feta, encallades: [errada(3, 8, senseNom)] }, "lleu", "cap"],
    ["encallat: la base", { encallat: true }, "encallat", BASE],
    ["encallat, i la base ja l'ha feta", { ...feta, encallat: true }, "encallat", "parla"],
    ["encallat, i no hi ha base", { base: null, encallat: true }, "encallat", "parla"],
    ["menys del 40 % bé", setmana({ bones: 7 }), "baix", BASE],
    ["un salt sobtat", { salt: {}, encallades: [errada(3, 8)] }, "salt", "cap"],
    ["va molt bé", { moltBe: true }, "moltBe", "reptes"],
    ["va molt bé, a l'últim pas", { moltBe: true, pas: { ...pas, n: 7 } }, "moltBe", "cap"],
    ["ha acabat el tema", { moltBe: true, pas: { tema: "Equacions", acabat: true } }, "moltBe", "cap"],
    ["poques dades", { recents: { preguntes: 14, bones: 10 } }, "poques", "cap"],
    ["no se sap en què", { muts: true }, "muts", "cap"],
  ]) {
    const s = situacio({ ...f0, ...extra });
    assert.deepEqual([s.id, s.proposta], [id, proposta], que);
    const c = celles({ ...f0, ...extra });
    // a red always comes with something to do, and the teacher's own things are never white
    if (c.slice(0, 5).some((x) => x.color === "vermell")) assert.notEqual(s.proposta, "cap", que);
    assert.equal(c.at(-1).color, { parla: "vermell", codi: "lila" }[proposta] || "", que);
  }
});
grup("per què la base, o per què ja no", () => {
  const diu = (extra) => motiuBase({ ...f0, ...extra });
  assert.equal(diu({ encallat: true }), "parèntesis, no treballada aquests dies");
  assert.equal(diu({ ...feta, encallat: true }), "parèntesis, ja treballada");
  assert.equal(diu({ encallades: [errada(6, 8, senseNom)] }), "parèntesis, no treballada aquests dies");
  // the base has nothing to do with these
  for (const extra of [{}, { encallades: [errada(6, 8)] }, { ajuda: { que: "5x = 20" } }, setmana({ atzar: 1 }), setmana({ dies: 0 }), { base: null, encallat: true }]) assert.equal(diu(extra), null);
});
grup("les regles que es llegeixen són les que es fan servir", () => {
  const colors = Object.keys(COLORS);
  const ordre = SITUACIONS.map((s) => s.color);
  assert.ok(SITUACIONS.every((s) => colors.includes(s.color) && !s.nom === !s.regla));
  assert.ok(ordre.lastIndexOf("vermell") < ordre.indexOf("taronja"), "res de taronja abans d'un vermell");
  assert.equal(SITUACIONS.at(-1).hiEs({}), true);
  // every kind of instruction says what Maryam will do with it
  const mena = (x) => nomIndicacio(x, { ...f0, encallades: [errada(6, 8)] });
  const diuen = [EX, BASE, "reptes", "parla", "cap"].map(mena).map((x) => x.split(":")[0]);
  assert.deepEqual(diuen.filter((x) => !QUE_FARA.some(([nom]) => nom === x)), []);
});
grup("totes les que pot triar (David, A4)", () => {
  const f = { ...f0, encallades: [errada(6, 8), errada(3, 9, { tag: "AILLAR_SIGNE", pas: "PAS_TRANSPOSAR", curt: "Signe en passar" }), errada(2, 9, senseNom)] };
  const { proposta, altres } = indicacionsDe(f);
  assert.equal(proposta, EX);
  assert.deepEqual([proposta, ...altres].map((x) => nomIndicacio(x, f)), ["L'exemple", "Cap", "L'exemple: signe en passar", "Base: signes (· :)", "Base: signes (+ −)", "Base: parèntesis", "Que es quedi al pas 4", "Que salti al pas 5", "Que torni al pas 3", "Més difícils", "Que parli amb tu"]);
  assert.deepEqual(indicacionsDe({ ...f0, pas: { ...pas, n: 1 } }).altres.filter((x) => x.startsWith("pas")), ["pas:1", "pas:2"]);
  assert.deepEqual(indicacionsDe({ ...f0, pas: { ...pas, n: 8 } }).altres.filter((x) => x.startsWith("pas")), ["pas:7"]);
  // with no topic yet, or a finished one
  for (const p of [null, { tema: "Equacions", acabat: true }]) assert.deepEqual(indicacionsDe({ ...f0, pas: p, base: null }).altres, ["parla"]);
  assert.deepEqual(indicacionsDe({ ...f0, sap: false }).altres.slice(0, 2), ["cap", "base:op.enters.n2"]);
  assert.deepEqual(["cap", "reptes", "codi", "parla"].map(colorDe), ["", "", "lila", "vermell"]);
});
grup("cada base té nom, i cada pas, base", () => {
  const ids = [...new Set([...temes.values()].flatMap((t) => Object.keys(t.prerequisits || {})))];
  assert.deepEqual(ids.filter((id) => !indicacions.bases[id] || !R.get(id)), []);
  for (const nom of Object.values(indicacions.bases)) assert.ok(nom.length <= 24, nom);
  for (const p of er.passos.pagines.equacions) assert.ok(indicacions.bases[indicacions.basePerPas[p.tag]], p.tag);
});

// ------------------------------------------------------------------------------------- simulated students, for real
const K = { ...ctx, idx: index(er.errors) };
const DIES = diesDelCurs(cal).slice(0, 25);
const nens = Object.keys(PERSONES).flatMap((nom) =>
  [7, 38].map((llavor) => {
    const c = creaAran(nom, "equacions", llavor, K);
    for (const d of DIES) {
      if (c.acabat) break;
      for (const _ of c.dia(d)) void _;
    }
    return c.m;
  })
);
const setmanes = setmanesDe(nens);
const filaAl = (m, k) => filaDe(m, informe(m, { ...ctx, avui: setmanes[k].fins }), ctx, { w: setmanes[k], setmanes, dema: "2027-02-01", enviat: setmanes.at(-1).fins });
grup("amb alumnes simulats: cap vermell sense proposta, i tot té nom", () => {
  const vistes = new Set();
  for (const m of nens)
    for (const k of setmanes.keys()) {
      const f = filaAl(m, k);
      const c = celles(f);
      assert.equal(c.length, COLUMNES.length - 1);
      vistes.add(situacio(f).id);
      if (c.slice(0, 5).some((x) => x.color === "vermell")) assert.notEqual(situacio(f).proposta, "cap", JSON.stringify(c));
      const { proposta, altres } = indicacionsDe(f);
      if (proposta === "parla") assert.equal(situacio(f).color, "vermell");
      const noms = [proposta, ...altres].map((x) => nomIndicacio(x, f));
      assert.ok(noms.every((x) => x && !x.includes("undefined")) && new Set(noms).size === noms.length, noms.join());
    }
  assert.ok(vistes.size >= 6, [...vistes].join());
});
const classe = await llegeixEnganxat(fs.readFileSync(new URL("../content/classe-inventada.tsv", import.meta.url), "utf8"), (codi) => descodificaRic(codi, nouModel));
grup("setmana a setmana: les mateixes xifres que la fila", () => {
  let ambErrades = 0;
  for (const m of classe.alumnes.map((a) => a.model))
    for (const k of setmanes.slice(0, 3).keys()) {
      const f = filaAl(m, k);
      const { caps, files } = cellesEvolucio(f);
      assert.ok(caps.length <= 4 && files.every(([, xs]) => xs.length === caps.length));
      if (!caps.length) continue;
      const fila = celles(f);
      const darrera = files.map(([, xs]) => xs.at(-1));
      for (const i of [0, 1, 3]) assert.deepEqual(darrera[i], fila[i], `${files[i][0]}, ${setmanes[k].des}`);
      assert.equal(darrera[2].text, fila[2].text.split(" → ").at(-1));
      assert.equal(darrera[2].color, fila[2].color);
      // the last two weeks add up to what the row says of the slip
      f.encallades.filter((e) => e.de && caps.length >= 2).forEach((e) => {
        const i = f.evolucio.noms.findIndex((x) => x.tag === e.tag);
        const dues = f.evolucio.setmanes.slice(-2).map((x) => x.errades[i] || { falla: 0, de: 0 });
        if (dues.every((x) => x.de !== null)) assert.deepEqual([e.falla, e.de], [dues[0].falla + dues[1].falla, dues[0].de + dues[1].de], e.tag);
        ambErrades++;
      });
    }
  assert.ok(ambErrades >= 15, String(ambErrades));
});
grup("els colors de cada errada, setmana a setmana", () => {
  const errades = [{ falla: 3, de: 4 }, { falla: 1, de: 4 }, { falla: 0, de: 2 }, { falla: 0, de: 1 }, null, { falla: 1, de: 1 }, { falla: 2, de: null }];
  const evolucio = { noms: [{ tag: "X", curt: "Signe" }], setmanes: errades.map((e, k) => ({ w: { des: `2027-01-0${k + 1}` }, feina: f0.setmana, pas: 4, errades: [e] })) };
  const { caps, files } = cellesEvolucio({ ...f0, evolucio });
  assert.deepEqual(files.at(-1), ["Signe", ["3/4 vermell", "1/4 taronja", "0/2 verd", "0/1 ", "— ", "1/1 taronja", "2× taronja"].map((x) => ({ text: x.split(" ")[0], color: x.split(" ")[1] }))]);
  assert.equal(caps[0], "01/01");
  // a week the codes say nothing of, and being stuck only now
  const ara = cellesEvolucio({ ...f0, encallat: true, enviat: "2027-01-01", evolucio: { noms: [], setmanes: [0, 1].map((k) => ({ w: { des: `2027-01-0${k + 1}` }, feina: { ...f0.setmana, dies: k ? 0 : 3 }, pas: 4, errades: [] })) } });
  assert.deepEqual(ara.files[0][1].map((c) => c.text), ["3", "?"]);
  assert.deepEqual(ara.files[2][1].map((c) => c.color), ["", "lila"]);
});

// --------------------------------------------------------------------------------------------- the spreadsheet
grup("la taula per al full de càlcul", () => {
  const evolucio = { noms: [], setmanes: [] };
  const fila = { ...f0, evolucio };
  const files = [
    { nom: "=HYPERLINK(1)", fila: { ...fila, encallades: [errada(6, 8)] }, indicacio: null },
    { nom: "<b>Biel</b>", fila: { ...fila, avisos: ["x"], darrer: "2027-01-23" }, indicacio: "parla" },
  ];
  const { html, text } = perAlFull({ files, sense: [{ nom: "Nil", motiu: "cap" }], w: { des: "2027-01-18", fins: "2027-01-24" } });
  const linies = text.split("\n").map((l) => l.split("\t"));
  assert.deepEqual(linies[0], ["Setmana del 18 al 24 de gener"]);
  assert.deepEqual(linies[1], COLUMNES.map((c) => c.nom));
  assert.deepEqual(linies.slice(2).map((l) => [l[0], l[5], l.at(-1)]), [["<b>Biel</b>", "—", "Que parli amb tu"], ["'=HYPERLINK(1)", "Parèntesi a mitges 6/8", "L'exemple"], ["Nil", "Cap codi", "Demana-li el codi"]]);
  assert.ok(linies.slice(1).every((l) => l.length === COLUMNES.length));
  assert.ok(html.includes("&lt;b&gt;Biel") && !html.includes("<b>"));
  assert.ok(html.includes(`<td bgcolor="${COLORS_FULL.vermell}" style="background-color:${COLORS_FULL.vermell}">Que parli amb tu</td>`));
  // the same soft colours as on the page
  const css = fs.readFileSync(new URL("../css/analitzador.css", import.meta.url), "utf8");
  for (const [nom, hex] of Object.entries(COLORS_FULL)) assert.ok(css.includes(`--${nom}: ${hex};`), nom);
  // no cell a spreadsheet would take for a date or a formula
  for (const c of linies.flat()) assert.ok(!/^[=+\-@]/.test(c) && !/^\d+[/-]\d+$/.test(c), c);
});

// -------------------------------------------------------------------------------------------- the oral question
grup("la pregunta oral, amb els nombres de la seva equació", () => {
  const { orals } = indicacions;
  const pregunta = (eq, tag) => preguntaOral(equacioDe(eq), tag, orals);
  for (const [eq, tag, surt] of [
    ["24 = −6x", "DIVIDIR_SIGNE", "24 = −6x" ],
    ["31 = −6x + 7", "DIVIDIR_SIGNE", "−6x = 24" ],
    ["5x + 9 = 29", "DIVIDIR_RESTA", "divideixes entre 5 o restes 5" ],
    ["6x + 4 = 2x + 28", "AILLAR_SIGNE", "terme 2x" ],
    ["4x − 7 = 21", "AILLAR_SIGNE", "terme −7" ],
    ["−2x + 5x = 12", "REDUIR_SIGNES", "−2x + 5x" ],
    ["3(x + 2) − 9 = 21", "REDUIR_SIGNES", "6 − 9" ],
    ["8 − (x − 4) = x − 2", "PARENTESI_MENYS", "−(x − 4), el 4" ],
    ["8 − (x + 4) = x − 2", "PAS_PARENTESI", "−(x + 4), el 4" ],
    ["3x/4 − 7 = −10", "DEN_SIGNE", "−7 per 4" ],
    ["29 = 5x + 9", "PAS_TRANSPOSAR", "terme 9 a l'altre costat" ],
    ["4x − 9 − 2x = 7", "REDUIR_SIGNES", "(si guanyes 4 euros i després et gastes 2 euros)" ],
    ["−x − 5x = 12", "REDUIR_SIGNES", "(si et gastes 1 euro i després et gastes 5 euros més)" ],
  ])
    assert.ok(pregunta(eq, tag).includes(surt), `${tag}: ${pregunta(eq, tag)}`);
  // a slip that cannot come in the equation, or none: no question
  for (const tag of ["DEN_SIGNE", "QUALSEVOL", null, undefined]) assert.equal(pregunta("5x = 20", tag), "");
  // every slip and step has one, and none leaves a hole, whatever the equation
  const tags = er.passos.pagines.equacions.flatMap((p) => [p.tag, ...Object.keys(p.errades)]);
  assert.deepEqual(Object.keys(orals).sort(), tags.filter((t) => t !== "PAS_TRANSPOSAR").sort());
  assert.ok(totesLesPreguntes(orals).every((x) => x.eq && x.pregunta && !x.pregunta.includes("{")));
  assert.equal(totesLesPreguntes(orals).find((x) => x.tag === "REDUIR_SIGNES").pregunta,
    "Quin és el resultat de −2x + 5x? Et pot ajudar pensar en euros (si et gastes 2 euros i després guanyes 5 euros).");
  const vistos = new Set();
  for (const id of ["un-pas", "dos-passos", "n2", "n3", "n4", "n5"])
    for (let t = 0; t < 60; t++)
      for (const q of refes(`t${t}`, R.get(`op.equacions.${id}`).url))
        for (const tag of oportunitats(q)) {
          const p = preguntaOral(q, tag, orals);
          vistos.add(tag);
          assert.ok(!/[{}]|undefined|NaN/.test(p) && /[?.]$/.test(p), `${tag}: ${p}`);
        }
  assert.deepEqual(tags.filter((t) => !vistos.has(t)), []);
});
grup("un model buit no fa caure res", () => {
  const w = { des: "2027-01-18", fins: "2027-01-24" };
  const m = nouModel();
  const f = filaDe(m, informe(m, { ...ctx, avui: w.fins }), ctx, { w, dema: "2027-01-25", enviat: "2027-01-22" });
  assert.deepEqual([situacio(f).proposta, cellesEvolucio(f).caps], ["parla", []]);
});

console.log(`Indicacions correctes: ${n} grups (les regles, les que es poden triar, setmana a setmana, el full de càlcul i la pregunta oral).`);
