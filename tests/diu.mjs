// The text the student sees (`diu` of js/engine/conversation.js, reached through `torn`): the plain vocabulary, the
// level-mastered and the «reported by the student» variants, and every placeholder ({novetats}, {capitols}, {temporada},
// {docent}, {millora}, {bones}/{total}, {prerequisit}, {preguntaNivell}, the topic's words), with the order they are
// replaced in. Hand-made cases, written before `diu` was split by family of placeholder. Run by tests/run-all.js (`DIU_MOTOR`
// names a copy of the module: the equivalence and mutation runs of the version 126 ZIP).
import assert from "node:assert";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const MOTOR = process.env.DIU_MOTOR || "conversation.js"; // a copy of the module may be given (equivalence and mutation runs)
const motor = (f) => import(pathToFileURL(path.join(ROOT, "js", "engine", f)).href + `?v=${VERSIO}`);
const { torn } = await motor(MOTOR);
const { nouModel } = await motor("model.js");

const errors = [];
const eq = (name, got, want) => {
  try {
    assert.strictEqual(got, want);
  } catch {
    errors.push(`${name}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
  }
};

/** A topic of three levels, none mastered; its words. */
const ESCALA = {
  nivells: [
    { n: 1, skills: ["s1"], pregunta: "Q1" },
    { n: 2, skills: ["s2"], pregunta: "Q2" },
    { n: 3, skills: ["s3"], pregunta: "Q3" },
  ],
  paraules: { tema: "les fraccions", elTema: "el tema" },
  acompanya: { nom: "els signes" },
};
const TEMES = new Map([["t", ESCALA]]);
/** The text of node `o` for a model with `extra` on top, the topic `ESCALA` when the model has a season. */
const diu = (o, extra = {}, convo = {}) => {
  const D = { defaults: {}, nodes: { x: { type: "say", ...o } } };
  const m = { ...nouModel(), convo: { dialog: "d", node: "x", path: ["x"], ...convo }, ...extra };
  return torn(D, new Map(), m, TEMES).text;
};
const T = (extra = {}) => ({ temporada: { tema: "t", n: 2, nivellInicial: 1, maxim: 3, ...extra } });

// the base text, the plain vocabulary
eq("base", diu({ text: "A" }), "A");
eq("simple", diu({ text: "A", simple: "S" }, { vocab: "simple" }), "S");
eq("simple sense text simple", diu({ text: "A" }, { vocab: "simple" }), "A");
eq("altre vocabulari", diu({ text: "A", simple: "S" }, { vocab: "ric" }), "A");
// every level mastered: the node's `dominat`
eq("dominat", diu({ text: "A", dominat: "D" }, T({ nivellInicial: 3 })), "D");
eq("dominat: encara un nivell", diu({ text: "A", dominat: "D" }, T({ nivellInicial: 2 })), "A");
eq("dominat: sense temporada", diu({ text: "A", dominat: "D" }), "A");
eq("dominat: el node no en té", diu({ text: "A" }, T({ nivellInicial: 3 })), "A");
eq("dominat guanya el simple", diu({ text: "A", simple: "S", dominat: "D" }, { ...T({ nivellInicial: 3 }), vocab: "simple" }), "D");
// the result the student only reported: `alumne`
eq("alumne", diu({ text: "A", alumne: "L" }, {}, { informat: true }), "L");
eq("alumne: no informat", diu({ text: "A", alumne: "L" }, {}, { informat: false }), "A");
eq("alumne: sense convo.informat", diu({ text: "A", alumne: "L" }), "A");
eq("alumne guanya el dominat", diu({ text: "A", dominat: "D", alumne: "L" }, T({ nivellInicial: 3 }), { informat: true }), "L");
// straight from the level test: `despresProva`
{
  const P = { ...ESCALA, prova: "op.t.prova" };
  const cas = (done, o = { text: "A", despresProva: "P" }) => {
    const D = { defaults: {}, nodes: { x: { type: "say", ...o } } };
    const m = { ...nouModel(), convo: { dialog: "d", node: "x", path: ["x"] }, avui: { day: "2027-01-12", done }, ...T() };
    return torn(D, new Map(), m, new Map([["t", P]])).text;
  };
  eq("despresProva: just feta", cas([{ resource: "op.t.prova" }]), "P");
  eq("despresProva: ja s'ha fet una altra cosa", cas([{ resource: "op.t.prova" }, { resource: "op.t.n1" }]), "A");
  eq("despresProva: avui no s'ha fet res", cas([]), "A");
  eq("despresProva: el node no en té", cas([{ resource: "op.t.prova" }], { text: "A" }), "A");
}
// {novetats}
const N = { text: "Has guanyat {novetats}.", senseNovetats: "Res nou.", simpleSenseNovetats: "Res (simple)." };
eq("novetats 1", diu(N, T({ novetats: ["a"] })), "Has guanyat a.");
eq("novetats 2", diu(N, T({ novetats: ["a", "b"] })), "Has guanyat a i b.");
eq("novetats 3", diu(N, T({ novetats: ["a", "b", "c"] })), "Has guanyat a, b i c.");
eq("novetats cap", diu(N, T({ novetats: [] })), "Res nou.");
eq("novetats sense llista", diu(N, T()), "Res nou.");
eq("novetats sense temporada", diu(N), "Res nou.");
eq("novetats cap, simple", diu(N, { ...T({ novetats: [] }), vocab: "simple" }), "Res (simple).");
eq("novetats cap, simple sense variant", diu({ text: N.text, senseNovetats: "Res nou." }, { ...T({ novetats: [] }), vocab: "simple" }), "Res nou.");
eq("novetats cap, sense frase", diu({ text: N.text }, T({ novetats: [] })), "Has guanyat .");
eq("novetats: la frase «sense» no substitueix un text sense marcador", diu({ text: "Hola", senseNovetats: "Res nou." }, T({ novetats: [] })), "Hola");
eq("novetats: idem en vocabulari simple", diu({ text: "Hola", simpleSenseNovetats: "Res." }, { ...T({ novetats: [] }), vocab: "simple" }), "Hola");
eq("novetats dues vegades", diu({ text: "{novetats} / {novetats}" }, T({ novetats: ["a", "b"] })), "a i b / a i b");
eq("novetats amb simple", diu({ text: "A", simple: "S {novetats}" }, { ...T({ novetats: ["a"] }), vocab: "simple" }), "S a");
eq("novetats amb un marcador dins", diu({ text: "{novetats}" }, T({ novetats: ["{docent}"] })), "el teu professor o la teva professora");
eq("novetats i prerequisit dins", diu({ text: "{novetats}" }, T({ novetats: ["{prerequisit}"] }), { pla: { nom: "P" } }), "P");
// {capitols}: the season's recommended length, 6 without a season or when nothing is left to gain
eq("capitols 6", diu({ text: "{capitols}" }, T({ nivellInicial: 1, maxim: 2 })), "6");
eq("capitols 9", diu({ text: "{capitols}" }, T({ nivellInicial: 1, maxim: 5 })), "9");
eq("capitols 12", diu({ text: "{capitols}" }, T({ nivellInicial: 1, maxim: 6 })), "12");
eq("capitols 6 (falten 2)", diu({ text: "{capitols}" }, T({ nivellInicial: 3, maxim: 5 })), "6");
eq("capitols 9 (falten 3)", diu({ text: "{capitols}" }, T({ nivellInicial: 2, maxim: 5 })), "9");
eq("capitols: res a guanyar", diu({ text: "{capitols}" }, T({ nivellInicial: 3, maxim: 3 })), "6");
eq("capitols: sense temporada", diu({ text: "{capitols}" }), "6");
// {temporada}
eq("temporada", diu({ text: "{temporada}" }, T({ n: 3 })), "3");
eq("temporada 0", diu({ text: "{temporada}" }, T({ n: 0 })), "1");
eq("temporada sense n", diu({ text: "{temporada}" }, T({ n: undefined })), "1");
eq("temporada: sense temporada", diu({ text: "{temporada}" }), "1");
// {docent}
eq("docent professor", diu({ text: "{docent}" }, { profile: { docent: "professor" } }), "el teu professor");
eq("docent professora", diu({ text: "{docent}" }, { profile: { docent: "professora" } }), "la teva professora");
eq("docent sense dir", diu({ text: "{docent}" }), "el teu professor o la teva professora");
// {millora}: only on the turn right after the better set, in the node's own words
const ML = { text: "{millora}Continuem.", millora: "Abans {abans}, ara {ara} de {total}." };
const mi = { node: "x", abans: 2, ara: 4, total: 5 };
eq("millora", diu(ML, {}, { millora: mi }), "Abans 2, ara 4 de 5. Continuem.");
eq("millora: un altre torn", diu(ML, {}, { millora: { ...mi, node: "y" } }), "Continuem.");
eq("millora: el node no en diu res", diu({ text: ML.text }, {}, { millora: mi }), "Continuem.");
eq("millora: cap millora", diu(ML), "Continuem.");
eq("millora: sense marcador", diu({ text: "Hola", millora: ML.millora }, {}, { millora: mi }), "Hola");
eq("millora amb zero", diu({ text: "{millora}.", millora: "{abans}-{ara}-{total}" }, {}, { millora: { node: "x", abans: 0, ara: 0, total: 0 } }), "0-0-0 .");
eq("millora amb dades dins", diu({ text: "{millora}", millora: "Ara {ara} ({bones})" }, {}, { millora: mi, dades: { bones: 7, total: 9 } }), "Ara 4 (7) ");
// {bones}, {total}
eq("dades", diu({ text: "{bones} de {total}" }, {}, { dades: { bones: 3, total: 5 } }), "3 de 5");
eq("dades zero", diu({ text: "{bones} de {total}" }, {}, { dades: { bones: 0, total: 0 } }), "0 de 0");
eq("dades buides", diu({ text: "{bones} de {total}" }), " de ");
eq("dades nul·les", diu({ text: "{bones} de {total}" }, {}, { dades: { bones: null, total: 5 } }), " de 5");
eq("dades només total", diu({ text: "{bones}|{total}" }, {}, { dades: { total: 4 } }), "|4");
eq("dades repetides", diu({ text: "{bones}{bones}" }, {}, { dades: { bones: 2 } }), "22");
// the plan's placeholders
eq("prerequisit del pla", diu({ text: "{prerequisit}" }, T(), { pla: { nom: "Equacions" } }), "Equacions");
eq("prerequisit de la desviació", diu({ text: "{prerequisit}" }, T({ desviacio: { nom: "Fraccions" } })), "Fraccions");
eq("prerequisit: el del pla primer", diu({ text: "{prerequisit}" }, T({ desviacio: { nom: "F" } }), { pla: { nom: "P" } }), "P");
eq("prerequisit: res", diu({ text: "{prerequisit}." }, T()), ".");
eq("prerequisit: pla sense nom", diu({ text: "{prerequisit}." }, T({ desviacio: { nom: "F" } }), { pla: {} }), "F.");
eq("preguntaNivell", diu({ text: "{preguntaNivell}" }, T({ nivellInicial: 1 })), "Q2");
eq("preguntaNivell: nivell 1", diu({ text: "{preguntaNivell}" }, T({ nivellInicial: 0 })), "Q1");
eq("preguntaNivell: tot dominat", diu({ text: "[{preguntaNivell}]" }, T({ nivellInicial: 3 })), "[]");
eq("preguntaNivell: sense temporada", diu({ text: "{preguntaNivell}" }), "{preguntaNivell}");
// the topic's words, last
eq("paraules del tema", diu({ text: "Parlem de {tema}." }, T()), "Parlem de les fraccions.");
eq("paraules sense tema", diu({ text: "Parlem de {tema}." }), "Parlem de {tema}.");
eq("acompanyaNom", diu({ text: "{acompanyaNom}" }, T()), "els signes");
eq("paraules + docent + dades", diu({ text: "{docent} diu {tema}: {bones}" }, { ...T(), profile: { docent: "professor" } }, { dades: { bones: 1 } }), "el teu professor diu les fraccions: 1");
eq("un text sense marcadors", diu({ text: "Res de res." }, { ...T(), vocab: "simple" }), "Res de res.");
// the options go through the same function
{
  const D = { defaults: {}, nodes: { x: { type: "say", text: "Pregunta {temporada}", options: [{ text: "Sí, {docent}", simple: "Sí", to: "x" }, { text: "No, {temporada}", to: "x" }] } } };
  const m = { ...nouModel(), ...T({ n: 4 }), vocab: "simple", profile: { docent: "professora" }, convo: { dialog: "d", node: "x", path: ["x"] } };
  const r = torn(D, new Map(), m, TEMES);
  eq("opcions: text del node", r.text, "Pregunta 4");
  eq("opcions: la variant simple", r.options[0].text, "Sí");
  eq("opcions: un marcador", r.options[1].text, "No, 4");
}

if (errors.length) {
  console.log(`✗ diu: ${errors.length} error(s)\n  ` + errors.join("\n  "));
  process.exit(1);
}
console.log("Text de «diu» correcte");
