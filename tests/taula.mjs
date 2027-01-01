/**
 * tests/taula.mjs — the teacher's table of the week (js/analisi/): the equations written again from a code are the page's, a
 * slip is counted out of the times it could come, the Form's sheet is read whatever its columns, the weeks, what Maryam
 * would open next, and the invented class of the analyser (content/classe-inventada.tsv).
 * ÚS: node tests/taula.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { RESTA, equacioDe, equacionsDe, esResta, oportunitats, queVaEscriure, refes, textDe } from "../js/analisi/equacions.js";
import { compta, encallades, greu, historia, repeteix } from "../js/analisi/errades.js";
import { evolucio } from "../js/analisi/evolucio.js";
import { llegeixFull, nomDeCorreu } from "../js/analisi/full.js";
import { situacio } from "../js/analisi/indicacio.js";
import { informe, sessionsDe } from "../js/analisi/informe.js";
import { llegeixEnganxat } from "../js/analisi/lectura.js";
import { TRIA, seguent } from "../js/analisi/seguent.js";
import { nomDia, nomSetmana, properLectiu, salt, setmanaInicial, setmanesDe } from "../js/analisi/setmanes.js";
import { COLORS, COLUMNES, TALLS, celles, cellesSense, detall, filaDe, perUltimaSessio } from "../js/analisi/taula.js";
import { perAlCodi } from "../js/engine/conversation.js";
import { nouModel } from "../js/engine/model.js";
import { codificaRic, descodificaRic } from "../js/io/codiric.js";
import { index } from "../js/io/retorn.js";
import { creaAran, diesDelCurs } from "../js/simulacio/aran.js";
import { PERSONES } from "../js/simulacio/persones.js";

const json = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
const res = json("content/resources.json");
const er = json("content/errors.json");
const cal = json("content/calendari.json");
const DS = Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`content/dialogs/${d}.json`)]));
const R = new Map(res.resources.map((r) => [r.id, r]));
const temes = new Map(json("content/temes.json").temes.map((t) => [t.id, t]));
const ctx = { DS, R, temes, cal, errors: er.errors, passos: er.passos, skills: json("content/skills.json").skills, pausaConversa: res.pausaConversa, indicacions: json("content/indicacions.json") };
const K = { ...ctx, idx: index(er.errors) };
const descodifica = (codi) => descodificaRic(codi, nouModel);
let n = 0;
const grup = async (nom, f) => {
  try {
    await f();
  } catch (e) {
    e.message = `${nom}: ${e.message}`;
    throw e;
  }
  n++;
};

// ------------------------------------------------------------------------------------------------ the equations
await grup("les equacions d'un codi són les de la pàgina", () => {
  // (the real page's, read in a browser: 56 sets, each with its address and token)
  for (const { id, tk, query, eqs } of json("tests/fixtures/equacions-pagina.json"))
    assert.deepEqual(refes(tk, R.get(id).url, query.includes("curtes=1")).map(textDe), eqs, `${id} ${query}`);
});
/** A set as a session keeps it: the equations of the token, and what went wrong in some: { k: [tag, written, right] }. */
const tanda = (id, tk, errades = {}, extra = {}) => {
  const eqs = refes(tk, R.get(id).url);
  return {
    resource: id, app: "operacions", act: "equacions", tk, durada: 300, visible: 290, pauses: [], ...extra,
    preguntes: eqs.map((q, k) => {
      const [tag, escrit, bo] = errades[k] || [];
      return {
        nivell: undefined, encert: true, intents: tag ? 2 : 1, ajuda: false, segons: 40, bona: true, codis: [],
        errors: tag ? [PAS[tag], tag] : [],
        mostres: tag ? [{ eq: textDe(q), etiqueta: tag, escrit, bo }] : [],
      };
    }),
  };
};
const PAS = { AILLAR_SIGNE: "PAS_TRANSPOSAR", DIVIDIR_SIGNE: "PAS_AILLAR", DEN_UN_TERME: "PAS_DENOMINADOR" };
await grup("una tanda que no es pot refer no compta", () => {
  const d = tanda("op.equacions.n2", "3EP0BMX8", { 0: ["AILLAR_SIGNE", 34, 24] });
  assert.equal(equacionsDe(d, R).length, 5);
  assert.equal(equacionsDe({ ...d, tk: "AM0GYI4S" }, R), null, "la mostra no és d'aquest testimoni");
  assert.equal(equacionsDe(tanda("op.equacions.n2", "3EP0BMX8"), R), null, "res no diu que siguin aquestes");
  assert.equal(equacionsDe({ ...d, resource: "op.equacions.prova" }, R), null);
});
await grup("què es pot fallar en cada equació", () => {
  const q = (id, tk, k) => oportunitats(refes(tk, R.get(id).url)[k]);
  let amb = 0;
  for (let t = 0; t < 40; t++)
    for (let k = 0; k < 5; k++) {
      const eq = refes("t" + t, R.get("op.equacions.un-pas").url)[k];
      const op = q("op.equacions.un-pas", "t" + t, k);
      assert.ok(op.has("PAS_AILLAR") && !op.has("PAS_TRANSPOSAR"), textDe(eq));
      assert.equal(op.has("DIVIDIR_SIGNE"), textDe(eq).includes("−"), textDe(eq));
      if (op.has("DIVIDIR_SIGNE")) amb++;
    }
  assert.ok(amb > 10);
});
await grup("el que va escriure, com una línia d'àlgebra", () => {
  const va = (eq, etiqueta, escrit, bo) => queVaEscriure({ eq, etiqueta, escrit, bo });
  for (const [eq, etiqueta, escrit, bo, de, linia] of [
    ["4x + 7 = 31", "AILLAR_SIGNE", 38, 24, "4x + 7 = 31", "4x = 38"],
    ["5x + 4 = 3x + 12", "AILLAR_SIGNE", 8, 2, "5x + 4 = 3x + 12", "8x + 4 = 12"],
    ["24 = −6x", "DIVIDIR_SIGNE", 4, -4, "24 = −6x", "x = 4"],
    ["5x + 9 = 29", "PAS_AILLAR", 15, 4, "5x = 20", "x = 15"],
    ["5x + 9 = 29", "PAS_AILLAR", 1.5, 4, "5x = 20", "x = 1,5"],
    ["8 − (x + 4) = x − 2", "PARENTESI_MENYS", 4, -4, "8 − (x + 4) = x − 2", "8 − x + 4 = x − 2"],
    ["3(x + 2) = 21", "PARENTESI_UN_TERME", 2, 6, "3(x + 2) = 21", "3x + 2 = 21"],
    ["(x + 5)/2 + 2 = 10", "DEN_UN_TERME", 2, 4, "(x + 5)/2 + 2 = 10", "x + 5 + 2 = 2 · 10"],
    ["3x/4 − 7 = −10", "DEN_UN_TERME", -10, -40, "3x/4 − 7 = −10", "3x − 28 = −10"],
  ]) {
    const r = va(eq, etiqueta, escrit, bo);
    assert.deepEqual([r.de, r.escrit], [de, linia], eq);
    assert.notEqual(r.bo, r.escrit);
  }
  // written by hand in a code: the sample as it came
  assert.deepEqual(va("<b>x</b> = 3", "AILLAR_SIGNE", -3, 3), { de: "<b>x</b> = 3", escrit: "−3", bo: "3", sol: true });
});

// -------------------------------------------------------------------------------------------- where they get stuck
/** The questions of a set whose equation lets the student miss `tag`. */
const ons = (id, tk, tag) => refes(tk, R.get(id).url).flatMap((q, k) => (oportunitats(q).has(tag) ? [k] : []));
await grup("una errada, de quantes vegades", () => {
  const id = "op.equacions.dos-passos";
  const [a, b] = ["AAAA1111", "BBBB2222"];
  const [on1, on2] = [ons(id, a, "AILLAR_SIGNE"), ons(id, b, "AILLAR_SIGNE")];
  // 4x + 7 = 31: the term goes to the other side with its own sign, 31 + 7 and not 31 − 7
  const falla = (k, tk) => {
    const q = refes(tk, R.get(id).url)[k];
    const [dreta, terme] = [q.dispRight[0].v, q.dispLeft.find((x) => x.k === "n").v];
    return ["AILLAR_SIGNE", dreta + terme, dreta - terme];
  };
  const s = (day, tk, on, extra) => ({ day, done: [tanda(id, tk, Object.fromEntries(on.map((k) => [k, falla(k, tk)])), extra)] });
  const dos = [s("2027-01-18", a, on1.slice(0, 2)), s("2027-01-20", b, on2.slice(-1))];
  const [e] = encallades(dos, ctx, "2027-01-22");
  assert.deepEqual([e.tag, e.pas, e.falla, e.de, e.dies], ["AILLAR_SIGNE", "PAS_TRANSPOSAR", 3, on1.length + on2.length, 2]);
  assert.match(e.exemple.de, / = /);
  assert.ok(!e.exemple.sol, "l'última, sencera");
  // one day only; or the last three right: it does not repeat
  assert.deepEqual(encallades([dos[0]], ctx, "2027-01-22"), []);
  assert.ok(on2.length >= 4);
  assert.deepEqual(encallades([dos[0], s("2027-01-20", b, on2.slice(0, 1))], ctx, "2027-01-22"), []);
  // at random, or more than two weeks old: as if it had not happened
  assert.deepEqual(encallades([dos[0], s("2027-01-20", b, on2.slice(-1), { atzar: true })], ctx, "2027-01-22"), []);
  assert.deepEqual(encallades(dos, ctx, "2027-02-02"), []);
  // an equation left halfway says nothing of what was not reached
  const aMig = JSON.parse(JSON.stringify(dos));
  for (const p of aMig[1].done[0].preguntes) if (!p.errors.length) p.encert = false;
  assert.equal(encallades(aMig, ctx, "2027-01-22")[0].de, on1.length + 1);
  // a level test says what went wrong, never out of how many
  const prova = { ...dos[1].done[0], resource: "op.equacions.prova" };
  const h = historia([{ day: "2027-01-20", done: [prova] }], ctx).get("AILLAR_SIGNE");
  assert.deepEqual(h.map((x) => [x.falla, x.segura]), [[true, false]]);
});
await grup("quan es repeteix, i primer la més bàsica", () => {
  // the 1, a failure: each day's questions in order
  const f = (...dies) => dies.flatMap(([dia, fets]) => [...fets].map((x) => ({ dia, falla: x === "1", segura: true })));
  const [a, b] = ["2027-01-18", "2027-01-20"];
  assert.ok(repeteix(f([a, "1"], [b, "100"])), "dues de bones seguides: encara no");
  assert.ok(!repeteix(f([a, "1"], [b, "1000"])), "tres de bones seguides");
  assert.ok(!repeteix(f([a, "111"])), "un sol dia");
  assert.ok(!repeteix(f([a, "100000"], [b, "00001"])), "2 d'11: de tant en tant no és una errada que es repeteix");
  assert.ok(repeteix(f([a, "1000"], [b, "000001"])), "2 de 10, sí");
  // half of the times in the week that ends on Sunday: not overcome, whatever came last; the week before does not count
  const meitat = f([a, "1"], [b, "11000"]);
  assert.ok(!repeteix(meitat) && repeteix(meitat, "2027-01-24") && !repeteix(meitat, "2027-01-31"));
  assert.deepEqual([[1, 1], [2, 4], [2, 5], [3, null]].map(([falla, de]) => greu({ falla, de })), [false, true, false, false]);
  // a level test only says what went wrong: then there is no total
  const prova = { dia: a, falla: true, segura: false };
  assert.deepEqual([compta([prova, ...f([b, "00"])]), compta([prova, ...f([b, "10"])]), compta(f([b, "00"]))], [{ falla: 1, de: null }, { falla: 1, de: 2 }, { falla: 0, de: 2 }]);
  const d = (day, tag, tk) => ({ day, done: [{ resource: "op.equacions.prova", app: "operacions", act: "equacions", tk, preguntes: [{ encert: true, errors: [PAS[tag], tag] }] }] });
  const ss = ["DEN_UN_TERME", "AILLAR_SIGNE", "DIVIDIR_SIGNE"].flatMap((t) => [d("2027-01-18", t, "x"), d("2027-01-19", t, "y")]);
  const r = encallades(ss, ctx, "2027-01-20");
  assert.deepEqual(r.map((e) => e.tag), ["DIVIDIR_SIGNE", "AILLAR_SIGNE", "DEN_UN_TERME"]);
  assert.deepEqual(r.map((e) => [e.falla, e.de]), [[2, null], [2, null], [2, null]]);
  assert.match(r[2].nom, /^en treure denominadors, /);
});
await grup("primer, el que surt la meitat de cops o més", () => {
  // the brackets most of the times, and a sign, which is more basic, now and then: the red one goes first
  const id = "op.equacions.n3";
  const dia = (day, tk) => {
    const d = tanda(id, tk, Object.fromEntries(ons(id, tk, "PARENTESI_UN_TERME").map((k) => [k, ["PARENTESI_UN_TERME", 1, 2]])));
    d.preguntes.at(-1).errors = [...d.preguntes.at(-1).errors, "PAS_TRANSPOSAR", "AILLAR_SIGNE"];
    return { day, done: [d] };
  };
  const r = encallades([dia("2027-01-18", "AAAA1111"), dia("2027-01-20", "BBBB2222")], ctx, "2027-01-24");
  assert.deepEqual(r.map((e) => [e.tag, greu(e)]), [["PARENTESI_UN_TERME", true], ["AILLAR_SIGNE", false]]);
});
await grup("resta en lloc de dividir: es veu en el valor escrit", () => {
  const m = (eq, escrit, bo, etiqueta = "PAS_AILLAR") => ({ eq, etiqueta, escrit, bo });
  for (const [eq, escrit, bo] of [["5x = 20", 15, 4], ["20 = 5x", 15, 4], ["5x + 9 = 29", 15, 4], ["−6x = 24", 30, -4], ["3(x + 2) = 21", 12, 5]]) assert.ok(esResta(m(eq, escrit, bo)), eq);
  for (const [eq, escrit, bo, et] of [["5x = 20", 5, 4], ["5x + 9 = 29", 15, 4, "PAS_TRANSPOSAR"], ["<b>x</b> = 3", 1, 3]]) assert.ok(!esResta(m(eq, escrit, bo, et)), `${eq} ${escrit}`);
  // where taking away and dividing give the same, it cannot be seen: 2x = 4
  const op = (text) => [...oportunitats(equacioDe(text))];
  assert.ok(op("5x = 20").includes(RESTA) && !op("2x = 4").includes(RESTA));
  assert.deepEqual(queVaEscriure(m("5x + 9 = 29", 15, 4)).escrit, "x = 15");
  // the page only says the step: the name comes from the value, and the step is not counted twice
  const un = (day, escrit) => ({ day, done: [{ ...tanda("op.equacions.un-pas", "AAAA1111"), preguntes: [{ encert: true, intents: 2, errors: ["PAS_AILLAR"], mostres: [m("5x = 20", escrit, 4)] }] }] });
  const r = encallades([un("2027-01-18", 15), un("2027-01-20", 15)], ctx, "2027-01-24");
  assert.deepEqual(r.map((e) => [e.tag, e.pas, e.curt, e.falla]), [[RESTA, "PAS_AILLAR", "Resta per dividir", 2]]);
  assert.deepEqual(encallades([un("2027-01-18", 5), un("2027-01-20", 3)], ctx, "2027-01-24").map((e) => e.tag), ["PAS_AILLAR"]);
});
await grup("fora de les equacions, els errors amb nom", () => {
  const s = (day, codis) => ({ day, done: [{ resource: "op.enters.n2", app: "operacions", act: R.get("op.enters.n2").act, preguntes: codis.map((c) => ({ encert: !c, codis: c ? [c] : [] })) }] });
  const codi = Object.keys(er.errors).find((c) => c.startsWith("ENT"));
  const r = encallades([s("2027-01-18", [codi, null]), s("2027-01-20", [codi, codi])], ctx, "2027-01-22");
  assert.deepEqual(r.map((e) => [e.tag, e.nom, e.falla, e.de]), [[codi, er.errors[codi].nom, 3, null]]);
  assert.deepEqual(encallades([s("2027-01-18", [codi, codi])], ctx, "2027-01-22"), []);
});

// ------------------------------------------------------------------------------------------------ the Form's sheet
const [C1, C2] = ["TM2.eJxAAA-_bbb111", "TM2.eJyCCC"];
await grup("el full del formulari, com surti", () => {
  const fila = (correu, nom, quan, codi, k = 2) => ({ fila: k, correu, nom, quan, codi });
  const aina = fila("aina.puig@example.org", "Aina Puig", "2027-01-15", C1);
  for (const [que, text] of Object.entries({
    "les cel·les copiades": `Marca de temps\tAdreça electrònica\tCodi\n15/01/2027 18:00:22\taina.puig@example.org\t${C1}`,
    "el codi abans": `Codi\tAdreça electrònica\tMarca de temps\r\n${C1}\tAina.Puig@example.org\t15/01/2027 18:00:22`,
    "el CSV": `"Marca de temps","Adreça electrònica","Codi"\n"2027/01/15 6:00:22 p. m. GMT+1","aina.puig@example.org","${C1}"`,
    "el CSV amb punt i coma": `Marca de temps;Codi;Correu\n15/01/2027 18:00:22;${C1};aina.puig@example.org`,
  }))
    assert.deepEqual(llegeixFull(text), [aina], que);
  // no heading, and the month first because some day says so
  assert.deepEqual(
    llegeixFull(`1/12/2027 18:00:22\ta@example.org\t${C1}\n1/15/2027 9:00:00\tb@example.org\t${C2}`).map((f) => f.quan),
    ["2027-01-12", "2027-01-15"]
  );
  assert.equal(llegeixFull(`12/01/2027 18:00:22\ta@example.org\t${C1}`)[0].quan, "2027-01-12");
  // words around the code, in a cell with line breaks and quotes
  const [f, g] = llegeixFull(`15/01/2027 18:00:22\ta@example.org\t"El meu codi és ""aquest"":\n${C1}\nGràcies"\n16/01/2027 18:00:22\tb@example.org\t${C2}`);
  assert.equal(f.codi, `El meu codi és "aquest":\n${C1}\nGràcies`);
  assert.deepEqual([g.correu, g.codi], ["b@example.org", C2]);
  // a column with the names; the list of the class under the answers; a row with no e-mail
  assert.equal(llegeixFull(`Nom i cognoms,Correu,Codi\n"Puig, Aina",ap2@example.org,${C1}`)[0].nom, "Puig, Aina");
  assert.deepEqual(llegeixFull(`x\ta@example.org\t${C1}\n\na@example.org\nb@example.org\n`).map((x) => [x.correu, !!x.codi]), [["a@example.org", true], ["a@example.org", false], ["b@example.org", false]]);
  assert.deepEqual(llegeixFull(`x\ta@example.org\t${C1}\nx\t\t${C2}`)[1], fila(null, "Fila 2", null, C2));
  // loose codes are not a sheet, even with an e-mail for a name
  for (const t of [`Anna: ${C1}\nBiel: ${C2}`, `anna@example.org\n${C1}\nbiel@example.org\n${C2}`, `Anna <anna@example.org>: ${C1}`, "", "a@example.org"]) assert.equal(llegeixFull(t), null, t);
  assert.deepEqual(["aina.puig", "apuig2", "joan_marti", "a.b2", "12.34"].map((x) => nomDeCorreu(`${x}@example.org`)), ["Aina Puig", "apuig2", "Joan Marti", "A B2", "12.34"]);
});
/** A memory with a session on each day, its clock from `base`. */
const memoria = (dies, base) => {
  const m = nouModel();
  m.sessions = dies.map((day, k) => ({ day, inici: base + k * 1000, fi: base + k * 1000 + 500, minutes: 15, done: [], rellotge: { visible: 600, pauses: [] }, temporada: 0 }));
  m.nSessions = dies.length;
  return m;
};
await grup("de qui és cada codi", async () => {
  const codi = (dies, base) => codificaRic(memoria(dies, base));
  const [a1, a2, b, d] = await Promise.all([codi(["2027-01-12"], 1e12), codi(["2027-01-12", "2027-01-19"], 1e12), codi(["2027-01-20"], 2e12), codi(["2027-01-18"], 3e12)]);
  const t = (dia, qui, c) => `${dia}/01/2027 18:00:00\t${qui}@example.org\t${c}`;
  const r = await llegeixEnganxat(
    [t(13, "a", a1), t(20, "a", `Hola: ${a2}. Gràcies!`), t(20, "b", b), t(21, "b", b.slice(0, 60)), t(20, "c", "no em surt"), t(20, "d", b), t(19, "e", d), t(20, "e", a1), t(20, "f", "TM2.eJxxxx"), "z@example.org", "a@example.org"].join("\n"),
    descodifica
  );
  assert.deepEqual(r.alumnes.map((x) => [x.nom, x.de, x.enviat, x.trencat, x.codi]), [["a", 2, "2027-01-20", null, a2], ["b", 1, "2027-01-20", "2027-01-21", b], ["d", 1, "2027-01-20", null, b], ["e", 2, "2027-01-20", null, d]]);
  assert.deepEqual(r.sense.map((x) => [x.nom, x.motiu]), [["c", "buit"], ["f", "illegible"], ["z", "cap"]]);
  const avisos = Object.fromEntries(r.alumnes.map((x) => [x.nom, x.avisos.join(" ")]));
  assert.match(avisos.e, /^Ha enviat codis de dues feines/);
  assert.match(`${avisos.b} ${avisos.d}`, /mateixa feina que d: .* mateixa feina que b: /);
  assert.equal(avisos.a, "");
  // the same name twice: each by their address
  const iguals = await llegeixEnganxat([`x\tjo@a.example.org\t${b}`, `x\tjo@b.example.org\t${d}`].join("\n"), descodifica);
  assert.deepEqual(iguals.alumnes.map((x) => x.nom), ["jo@a.example.org", "jo@b.example.org"]);
  // loose codes, as always
  const solts = await llegeixEnganxat(`Zoe: ${b}\nAina: ${a1}\n${a2}\nX: TM2.eJxxxx`, descodifica);
  assert.deepEqual([solts.alumnes.map((x) => [x.nom, x.de]), solts.dolents.map((x) => x.nom)], [[["Zoe", 1], ["Aina", 2]], ["X"]]);
  assert.equal(await llegeixEnganxat("res", descodifica), null);
});

// ------------------------------------------------------------------------------------------------------- the weeks
await grup("les setmanes", () => {
  const nom = (des, fins) => nomSetmana({ des, fins });
  assert.equal(nom("2027-01-18", "2027-01-24"), "Setmana del 18 al 24 de gener");
  assert.equal(nom("2027-01-11", "2027-01-17"), "Setmana de l'11 al 17 de gener");
  assert.equal(nom("2027-04-05", "2027-04-11"), "Setmana del 5 a l'11 d'abril");
  assert.equal(nom("2027-03-29", "2027-04-04"), "Setmana del 29 de març al 4 d'abril");
  assert.equal(nomDia("2027-01-22"), "divendres 22/01");
  assert.equal(properLectiu(cal, "2027-01-22"), "2027-01-25");
  const ms = (...dies) => dies.map((d) => memoria(d, 1e12));
  const w = (models, avui) => setmanaInicial(models, avui).des;
  const tres = [["2027-01-13"], ["2027-01-14"], ["2027-01-15"]];
  assert.equal(w(ms(...tres), "2027-01-15"), "2027-01-11");
  assert.equal(w(ms(...tres, ["2027-01-18"]), "2027-01-18"), "2027-01-11", "dilluns, només n'hi ha entrat un: la d'abans");
  assert.equal(w(ms(...tres, ["2027-01-18"]), "2027-01-22"), "2027-01-18", "divendres, la d'ara: els que falten són la notícia");
  assert.equal(w(ms(...tres, ["2027-01-18"], ["2027-01-18"]), "2027-01-18"), "2027-01-18", "dilluns, ja n'hi han entrat prou");
  assert.deepEqual(setmanesDe(ms(...tres, ["2027-02-01"])).map((x) => x.des), ["2027-01-11", "2027-02-01"]);
  assert.equal(setmanaInicial([nouModel()], "2027-01-18"), null);
});
await grup("un salt sobtat", () => {
  const s = (day, bones, segons, resource = "op.equacions.n2", extra = {}) => ({ day, done: [{ resource, preguntes: Array.from({ length: 5 }, (_, k) => ({ bona: k < bones, segons })), ...extra }] });
  const setm = { des: "2027-01-18", fins: "2027-01-24" };
  const mal = s("2027-01-18", 1, 60);
  assert.deepEqual(salt([mal, s("2027-01-19", 5, 20)], setm, R), { abans: { dia: "2027-01-18", preguntes: 5, bones: 1 }, ara: { dia: "2027-01-19", preguntes: 5, bones: 5 } });
  for (const [que, t] of Object.entries({
    "sense anar més de pressa": s("2027-01-19", 5, 45),
    "encara amb errades": s("2027-01-19", 4, 20),
    "una altra activitat": s("2027-01-19", 5, 20, "op.enters.n1"),
    "a l'atzar": s("2027-01-19", 5, 20, "op.equacions.n2", { atzar: true }),
    "una altra setmana": s("2027-01-26", 5, 20),
  }))
    assert.equal(salt([mal, t], setm, R), null, que);
  const repas = [...R.values()].find((r) => r.opcions).id;
  assert.equal(salt([s("2027-01-18", 1, 60, repas), s("2027-01-19", 5, 20, repas)], setm, R), null, "preguntes d'opcions");
});

// ------------------------------------------------------------------------------------------ what Maryam would open
await grup("el que obrirà la Maryam és el que obre", async () => {
  for (const k of Object.keys(TRIA)) assert.ok(Object.values(DS).some((D) => D.nodes[k]), `el node ${k} ja no hi és (js/analisi/seguent.js TRIA)`);
  const DIES = diesDelCurs(cal).slice(0, 25);
  const vist = { activitat: 0, tria: 0 };
  const entre = new Set();
  for (const tema of ["equacions", "percentatges"])
    for (const nom of Object.keys(PERSONES)) {
      const c = creaAran(nom, tema, 77, K);
      for (const d of DIES) {
        if (c.acabat) break;
        // from the code they would send the day before
        const m = (await descodifica(await codificaRic(perAlCodi(DS, c.m, { ...ctx, day: d, ara: c.ara, dialegs: DS })))).model;
        const r = m.nSessions ? seguent(m, ctx, d) : null;
        // whatever is answered to the other questions, the same (a new one that matters goes to TRIA)
        for (const k of [1, 2, 3]) if (r) assert.deepEqual(seguent(m, ctx, d, (it) => Math.min(k, it.options.length - 1)), r, `${nom}, ${d}`);
        let primera = null;
        for (const f of c.dia(d)) if (!primera && f.t === "web" && f.fase !== "torna") primera = f.act.resource;
        if (!r || !primera) continue;
        vist[r.que]++;
        if (r.entre) entre.add(r.entre);
        if (r.que === "activitat") assert.equal(r.recurs, primera, `${tema}, ${nom}, ${d}`);
        else assert.equal(r.que, "tria", `${tema}, ${nom}, ${d}`);
      }
    }
  assert.ok(vist.activitat > 40 && vist.tria > 5, JSON.stringify(vist));
  // the turns where it is the student who chooses, never an option taken for them
  for (const x of ["Resoldre equacions o Llenguatge algebraic", TRIA.triaDia, TRIA.problemes]) assert.ok(entre.has(x), x);
});

// ------------------------------------------------------------------------------------------------------- the rows
const S = { des: "2027-01-18", fins: "2027-01-24" };
const fila = (m, extra = {}) => filaDe(m, informe(m, { ...ctx, avui: "2027-01-22" }), ctx, { w: S, dema: "2027-01-25", enviat: "2027-01-22", ...extra });
/** The cells a phone shows of how it goes, as «text|colour». */
const veu = (f) => celles(f).slice(0, 5).map((c) => `${c.text}${c.xifra ? " " + c.xifra : ""}|${c.color}`);
/** Exercises of a day, `be` of `n` well done; `extra` in the wrong ones. */
const exercicis = (n, be, extra = {}) => [{ resource: "op.potencies.propietats", app: "operacions", act: "potencies", preguntes: Array.from({ length: n }, (_, k) => (k < be ? { encert: true, intents: 1, bona: true } : { encert: false, intents: 2, bona: false, ...extra })) }];
await grup("els colors d'una fila: el que es fa, i el que no se sap", () => {
  assert.deepEqual(Object.keys(COLORS), ["vermell", "taronja", "", "verd", "lila"]);
  const abans = memoria(["2027-01-13"], 1e12);
  assert.deepEqual(veu(fila(abans)), ["0|vermell", "0|vermell", "—|", "—|", "No hi ha entrat|vermell"]);
  // without a code of this week nothing of it is known: never a zero
  for (const [extra, passa] of [[{ enviat: "2027-01-15" }, "Sense codi"], [{ enviat: "2027-01-15", trencat: "2027-01-20" }, "Codi il·legible"], [{ enviat: null }, "Codi antic"]])
    assert.deepEqual(veu(fila(abans, extra)), ["?|lila", "?|lila", "—|lila", "?|lila", `${passa}|lila`]);
  assert.deepEqual(cellesSense({ motiu: "cap" }).map((c) => c.text + c.color), [...Array(4).fill("?lila"), "Cap codilila", "", "", "Demana-li el codilila"]);
  // days, minutes and % well done: where each colour begins
  const dies = ["2027-01-18", "2027-01-19", "2027-01-20", "2027-01-21"];
  const color = (k, f) => celles(f)[k].color;
  assert.deepEqual([1, 2, 3, 4].map((k) => color(0, fila(memoria(dies.slice(0, k), 1e12)))), ["taronja", "", "verd", "verd"]);
  const amb = (camp, v) => ({ ...fila(memoria(["2027-01-20"], 1e12)), setmana: { dies: 1, minuts: 10, preguntes: 100, bones: 50, atzar: 0, [camp]: v } });
  for (const [k, camp, [a, b, c]] of [[1, "minuts", TALLS.minuts], [3, "bones", TALLS.be]])
    assert.deepEqual([a - 1, a, b - 1, b, c - 1, c].map((v) => color(k, amb(camp, v))), ["vermell", "taronja", "taronja", "", "", "verd"], camp);
  assert.deepEqual(celles({ ...amb("bones", 3), setmana: { dies: 1, minuts: 1, preguntes: 4, bones: 4, atzar: 0 } })[3], { text: "100", color: "lila" }, "quatre exercicis");
});
await grup("el pas: puja, baixa, igual, encallat", () => {
  const pas = (n, abans, extra = {}) => {
    const c = celles({ ...fila(memoria(["2027-01-20"], 1e12)), pas: { tema: "T", n, max: 7, abans }, ...extra })[2];
    return `${c.text}|${c.color}`;
  };
  assert.deepEqual([pas(4, 2), pas(2, 4), pas(3, 3), pas(3, null), pas(8, 7), pas(7, 8), pas(null, null)], ["2 → 4|verd", "4 → 2|taronja", "3|", "3|", "7 → ✓|verd", "✓ → 7|taronja", "—|"]);
  assert.deepEqual([pas(4, 2, { encallat: true }), pas(4, 2, { sap: false })], ["4|vermell", "4|lila"]);
});
/** A memory with what was done on each day. */
const feines = (...dies) => {
  const m = memoria(dies.map(([dia]) => dia), 1e12);
  m.sessions.forEach((s, k) => (s.done = dies[k][1]));
  return m;
};
/** An equation of one step where they wrote `escrit`: 15, taking away. */
const unPas = (escrit) => [{ ...tanda("op.equacions.un-pas", "AAAA1111"), preguntes: [{ encert: true, intents: 2, errors: ["PAS_AILLAR"], mostres: [{ eq: "5x = 20", etiqueta: "PAS_AILLAR", escrit, bo: 4 }] }] }];
await grup("la base que hi ha darrere, i si ja l'ha feta", () => {
  const inf = (tag) => ({ onSEquivoca: { passos: tag ? [{ tag, n: 9 }] : [] } });
  const base = (m, mesFalla) => filaDe(m, inf(mesFalla), ctx, { w: S, dema: "2027-01-25", enviat: "2027-01-22" }).base;
  const repetida = [["2027-01-18", unPas(5)], ["2027-01-20", unPas(3)]];
  // the step of the slip that repeats; with none, the step they fail most; with neither, the one of the ladder
  assert.deepEqual(base(feines(...repetida), "PAS_PARENTESI"), { recurs: "op.enters.n2", nom: "signes (· :)", feta: false });
  assert.equal(base(feines(["2027-01-18", []]), "PAS_PARENTESI").recurs, "op.expressions.distributiva");
  assert.equal(base(feines(["2027-01-18", []])), null);
  const vistes = new Set();
  for (const nom of Object.keys(PERSONES)) {
    const c = creaAran(nom, "equacions", 7, K);
    for (const d of diesDelCurs(cal).slice(0, 10)) for (const _ of c.acabat ? [] : c.dia(d)) void _;
    const f = filaDe({ ...c.m, sessions: [] }, inf(), ctx, { w: S, dema: "2027-01-25", enviat: "2027-01-22" });
    const { prerequisit } = temes.get("equacions").nivells.find((l) => l.n === f.pas.n) || {};
    assert.equal((f.base && f.base.recurs) || null, prerequisit || null, `${nom}, pas ${f.pas.n}`);
    vistes.add(prerequisit);
  }
  assert.ok(vistes.size >= 3, [...vistes].join());
  // done: practised in the last 14 days, and not at random; or mastered
  const practica = (dia, extra = {}) => base(feines([dia, [{ resource: "op.enters.n2", app: "operacions", act: R.get("op.enters.n2").act, preguntes: [], ...extra }]], ...repetida)).feta;
  assert.deepEqual([practica("2027-01-11"), practica("2027-01-10"), practica("2027-01-11", { atzar: true })], [true, false, false]);
  const m = feines(...repetida);
  m.skills = Object.fromEntries(R.get("op.enters.n2").skills.map((s) => [s, { st: "mastered", ev: [] }]));
  assert.equal(base(m).feta, true);
});
await grup("setmana a setmana: les quatre últimes, i només les errades que s'han repetit", () => {
  const dies = ["2027-01-12", "2027-01-19", "2027-01-26", "2027-02-02", "2027-02-09"];
  const setmanes = setmanesDe([memoria(dies, 1e12)]);
  const veu = (sessions, w = setmanes.at(-1)) => evolucio(sessions, ctx, { w, setmanes, ara: [], pasAl: () => null });
  const s = (k, done) => ({ day: dies[k], done });
  const des = (e) => e.setmanes.map((x) => x.w.des);
  assert.deepEqual(des(veu([s(0, unPas(5))])), setmanes.slice(1).map((w) => w.des));
  assert.deepEqual(des(veu([s(0, unPas(5))], setmanes[1])), ["2027-01-11", "2027-01-18"], "fins a la setmana de la taula");
  assert.deepEqual(des(veu([s(3, unPas(5))])), ["2027-02-01", "2027-02-08"], "des de la primera seva");
  // one day only; on two days; and on two days, and then three right
  const be = { ...tanda("op.equacions.un-pas", "AAAA1111") };
  be.preguntes = be.preguntes.map((p) => ({ ...p, nivell: 1 }));
  const noms = (...fets) => veu(fets.map((done, k) => s(k + 1, done))).noms.map((x) => x.curt);
  assert.deepEqual([noms(unPas(15)), noms(unPas(15), unPas(15)), noms(unPas(15), unPas(15), [be])], [[], ["Resta per dividir"], ["Resta per dividir"]]);
});
await grup("què passa: una sola cosa, la que més importa", () => {
  const base = { ...fila(memoria(["2027-01-20"], 1e12)), setmana: { dies: 1, minuts: 20, preguntes: 20, bones: 14, atzar: 0 }, recents: { preguntes: 20, bones: 14 } };
  const e = (falla, de) => ({ tag: "X", pas: "P", nom: "s'equivoca", curt: "Signe", falla, de, exemple: { de: "5x = 20", escrit: "x = 15", bo: "x = 4" } });
  const que = (extra) => veu({ ...base, ...extra })[4];
  assert.equal(que({ encallades: [e(4, 8)] }), "Signe 4/8|vermell");
  assert.equal(que({ encallades: [e(4, 9), e(4, 10)] }), "Signe 4/9|taronja");
  assert.equal(que({ encallades: [e(4, null)] }), "Signe 4×|taronja");
  assert.equal(que({ encallades: [e(4, 9)], encallat: true }), "Signe 4/9|vermell", "encallat: l'errada, però en vermell");
  assert.equal(que({ encallat: true }), "S'encalla|vermell");
  assert.equal(que({ setmana: { ...base.setmana, bones: 7 } }), "Menys del 40 % bé|vermell");
  assert.equal(que({ encallades: [e(4, 9)], salt: {} }), "Salt sobtat|taronja");
  assert.equal(que({ encallades: [e(4, 8)], salt: {} }), "Signe 4/8|vermell", "res de taronja no tapa un vermell");
  assert.equal(que({ encallades: [e(4, 8)], setmana: { ...base.setmana, atzar: 1 } }), "A l'atzar|vermell");
  assert.equal(que({ moltBe: true }), "Va molt bé|verd");
  assert.equal(que({}), "—|");
  assert.equal(que({ recents: { preguntes: 14, bones: 14 } }), "Poques dades|lila");
  // nothing that repeats is not the same as nothing known: the activities of some topics do not say what went wrong
  const falla = (extra) => {
    const m = memoria(["2027-01-20", "2027-01-21"], 1e12);
    m.sessions.forEach((s, k) => (s.done = exercicis(10, k ? 5 : 10, extra)));
    return veu(fila(m))[4];
  };
  assert.deepEqual([falla({}), falla({ errors: ["GENERAL"] })], ["No se sap en què|lila", "—|"]);
  // the algebra, and what is behind the row: the short name of each slip with what they wrote
  const f = { ...base, encallades: [e(4, 8), e(1, 3)] };
  assert.equal(celles(f)[5].text.replace(/\u00a0/g, " "), "5x = 20 → x = 15");
  const d = detall(f);
  assert.deepEqual(d.map(([x]) => x), ["Última sessió", "Signe", "Signe", "Obrirà"]);
  assert.equal(d[1][1].replace(/\u00a0/g, " "), "5x = 20 → x = 15");
  // (an error of another topic has no weeks above it: it says how many times)
  assert.deepEqual(detall({ ...base, encallades: [{ ...e(3, null), pas: undefined, exemple: null }] })[1], ["Errada", "S'equivoca: 3 vegades"]);
  assert.equal(detall({ ...f, avisos: ["Mira-ho."], pas: { tema: "Equacions" } }, { unTema: false }).slice(0, 2).join("; "), "Avís,Mira-ho.; Tema,Equacions");
});
await grup("el que compta com a exercici, i l'ordre", () => {
  // the multiple-choice questions are time of work, and no exercise
  const opcions = [...R.values()].find((r) => r.opcions);
  const m = memoria(["2027-01-20"], 1e12);
  m.sessions[0].done = [{ resource: opcions.id, app: opcions.app, act: opcions.act, visible: 300, pauses: [], preguntes: Array(20).fill({ encert: true, intents: 1, bona: true }) }];
  const soles = fila(m);
  assert.deepEqual([soles.setmana.preguntes, soles.setmana.minuts, soles.moltBe, veu(soles)[3]], [0, 15, false, "—|"]);
  assert.equal(celles({ ...soles, seguent: null })[6].text, "—");
  assert.equal(celles(soles).length, COLUMNES.length - 1);
  const alumnes = [["B", "2027-01-20"], ["C", "2027-01-21"], ["A", "2027-01-20"]].map(([nom, darrer]) => ({ nom, fila: { darrer } }));
  assert.deepEqual(alumnes.sort(perUltimaSessio).map((a) => a.nom), ["C", "A", "B"]);
});
await grup("on és: una temporada acabada, un tema acabat, més d'un tema", () => {
  const fites = new Set();
  for (const nom of ["Aran-1", "Aran-2", "Aran-4"])
    for (const llavor of [5, 36, 67]) {
      const c = creaAran(nom, "equacions", llavor, K);
      for (const d of diesDelCurs(cal).slice(0, 50)) {
        if (c.acabat) break;
        for (const _ of c.dia(d)) void _;
      }
      const w = setmanaInicial([c.m], "2027-06-01");
      const f = filaDe(c.m, informe(c.m, { ...ctx, avui: w.fins }), ctx, { w, dema: properLectiu(cal, w.fins), enviat: w.fins });
      const on = celles(f)[2];
      const darrere = Object.fromEntries(detall(f, { unTema: false }));
      assert.equal(darrere.Tema, "Equacions");
      assert.equal(darrere["Ha acabat"], c.m.acabat ? "el tema" : c.m.temporada ? undefined : "la temporada");
      if (c.m.acabat) assert.deepEqual(on, { text: "✓", color: "verd" });
      else assert.match(on.text, /^([1-7✓] → )?[1-7✓]$/);
      fites.add(c.m.acabat ? "tema" : c.m.temporada ? "en marxa" : "temporada");
      assert.ok(f.seguent && celles(f)[6].text.length > 2);
    }
  assert.ok(fites.has("tema") && fites.has("temporada"), [...fites].join());
});

// --------------------------------------------------------------------------------------------- the invented class
await grup("la classe inventada, amb la versió d'ara (si falla: node scripts/classe-inventada.mjs)", async () => {
  const text = fs.readFileSync(new URL("../content/classe-inventada.tsv", import.meta.url), "utf8");
  assert.ok([...text.matchAll(/[\w.]+@([\w.]+)/g)].every((m) => m[1] === "example.org"), "només adreces reservades");
  const r = await llegeixEnganxat(text, descodifica);
  assert.deepEqual([r.alumnes.length, r.sense.map((s) => s.motiu), r.dolents.length], [20, ["cap", "cap"], 0]);
  assert.deepEqual(r.alumnes.filter((a) => a.avisos.length).map((a) => a.nom), ["Didac S"]);
  const setmanes = setmanesDe(r.alumnes.map((a) => a.model));
  assert.deepEqual(setmanes.map((w) => w.des), ["2027-01-11", "2027-01-18", "2027-01-25"]);
  const w = setmanes.at(-1);
  const files = r.alumnes.map((a) => ({ ...a, fila: filaDe(a.model, informe(a.model, { ...ctx, avui: "2027-01-29" }), ctx, { ...a, w, setmanes, dema: "2027-02-01" }) }));
  // every situation but the two that are rare, and every kind of proposal, in somebody's row
  const te = (text) => files.filter((f) => celles(f.fila)[4].text === text).map((f) => f.nom);
  for (const [text, noms] of [["Sense codi", "Carla M"], ["Codi il·legible", "Marc O"], ["No hi ha entrat", "Quim B"], ["A l'atzar", "Joel F"], ["Salt sobtat", "Laia G"], ["Poques dades", "Farid B"], ["S'encalla", "Iris C,Rania K"], ["Va molt bé", "Elia V,Nora H"], ["Resta per dividir", "Txell V"]])
    assert.equal(te(text).join(), noms, text);
  const proposades = new Set(files.map((f) => situacio(f.fila).proposta.split(":")[0]));
  assert.deepEqual([...proposades].sort(), ["base", "cap", "codi", "exemple", "parla", "reptes"]);
  // short enough to read at a glance, and every slip with a short name of its own
  for (const f of files) assert.ok(celles(f.fila)[4].text.length <= 22, celles(f.fila)[4].text);
  for (const p of er.passos.pagines.equacions)
    for (const tag of [p.tag, ...Object.keys(p.errades)]) assert.ok(p.curts[tag] && p.curts[tag].length <= 22, tag);
  // every slip out of how many times, with its line of algebra; and every set rebuilt
  const amb = files.filter((f) => f.fila.encallades.length);
  assert.ok(amb.length >= 10 && new Set(amb.map((f) => f.fila.encallades[0].tag)).size >= 6);
  for (const f of amb)
    for (const e of f.fila.encallades) assert.ok(e.falla <= e.de && !e.exemple.sol && e.exemple.escrit !== e.exemple.bo, `${f.nom}: ${JSON.stringify(e)}`);
  for (const f of files)
    for (const s of sessionsDe(f.model))
      for (const d of s.done || [])
        if (/^op\.equacions\.(n\d|un-pas|dos-passos)$/.test(d.resource) && !d.atzar && (d.preguntes || []).length) assert.ok(equacionsDe(d, R), `${f.nom}, ${s.day}, ${d.resource}`);
});

console.log(`Taula de la setmana correcta: ${n} grups (les equacions d'un codi, les errades i de quantes vegades, el full del formulari, les setmanes, el que obrirà la Maryam, les files i la classe inventada).`);
