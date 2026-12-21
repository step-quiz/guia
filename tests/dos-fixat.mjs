// The drawing of every screen of the «MS-DOS 1988» look, frozen (`dibuixa` and `dosHTML` of js/ui/dos.js): for each of the 14
// kinds of view, 40 views made with a seeded chance out of every field the renderer reads (texts with marks and <br>, options with
// `apart` and `exemple`, `enrere`, the activity's `returns`, the waiting screen's `prova`/`sensAnat`/`aviat`, the end screen's
// `episodi`/`recorda`/`repte`/`encallat`, the four kinds of success of «La meva evolució», the code's errors, the welcome's
// `millora`/`dema`/`capitol`…), each drawn at a random width (40 to 100 columns, and the default) and height (25, 30, 50 rows).
// For each view two hashes: one of the cells (`Buf`: character and attributes of every cell), the page controls (`ctls`) and
// the HTML under the window (`extra`); one of the whole HTML of `dosHTML` (which also runs `filaHTML`); or of the error thrown.
// It says «the same as before», not «right» (tests/dos.js does that): the refactors of `dibuixa` (task L2) must leave every
// hash as it is. Like tests/golden.mjs it is NOT in tests/run-all.js (a change of a text or of the drawing would be rejected by
// the upload gate until the fixture is rewritten); run it by hand after every change to js/ui/dos.js or the templates.
//   node tests/dos-fixat.mjs            compare with tests/fixtures/dos.json (version: tests/fixtures/registre.json)
//   node tests/dos-fixat.mjs --escriu   rewrite the fixture
// `DOS_MODUL` names another copy of dos.js, in js/ui/ (the equivalence and mutation runs of the version 130 ZIP).
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href + `?v=${VERSIO}`);
const D = await mod("js/ui/" + (process.env.DOS_MODUL || "dos.js"));
const { ESTETIQUES } = await mod("js/ui/estetiques.js");
const FIXTURE = path.join(ROOT, "tests", "fixtures", "dos.json");
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "registre.json"), "utf8")).fixtures["dos.json"];

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(20261221);
const pick = (xs) => xs[Math.floor(R() * xs.length)];
const sino = (p = 0.5) => R() < p;
const opt = (v, p = 0.5) => (sino(p) ? v : undefined);

const TEXTS = ["Hola!", "Hola!<br>Segona línia", "Quin <b>tema</b> & «més»?", "Hola!\\n\\bComencem?\\b", "", "Un text llarg ".repeat(8), "力 vol dir força — “així”", "Paraulallarguíssimaquenocabaenunalíniadelafinestra".repeat(2)];
const llistaOpcions = (n, ex) =>
  Array.from({ length: n }, (_, i) => ({
    text: pick(TEXTS.slice(0, 4)) + i,
    ...(sino(0.2) ? { apart: true } : {}),
    ...(ex ? { exemple: pick(["3x - 4 = x + 6", "\\frac{1}{2} + \\frac{1}{3}", "x + y = 3 ; x - y = 1", "2^3 \\cdot 2^2 \\br 5", "20% de 150"]) } : {}),
  }));
const ep = () => ({ n: pick([0, 1, 3, 6]), de: pick([1, 3, 6]), tema: pick(["Potències", "d'<b>x</b>"]), simple: pick([true, false, undefined]), estetica: pick([undefined, ...ESTETIQUES.map((e) => e[0])]) });
const HREFS = ["https://step-quiz.net/enters.html?a=1&guia=ABCD2345", "https://llibre.step-quiz.net/2eso.html#ud4"];
const enrere = () => pick([true, false, undefined]);

const GEN = {
  carregant: () => ({}),
  error: () => ({ detall: opt("content/x.json: 404 <b>") }),
  torn: () => {
    const nuvol = sino(0.3);
    const n = pick([0, 1, 2, 3, 4, 5, 6]);
    return { text: pick(TEXTS), opcions: llistaOpcions(n, nuvol && n > 0), enrere: enrere(), ...(nuvol ? { nuvol: pick(["", "2027-01-11", undefined]) } : {}), anterior: opt({ text: "x", resposta: "y" }, 0.4) };
  },
  activitat: () => ({ text: pick(TEXTS), label: opt("Nombres enters · 5 operacions <b>", 0.7), href: pick(HREFS), returns: pick([true, false, undefined]), enrere: enrere() }),
  espera: () => ({ label: opt("Repàs", 0.7), href: pick(HREFS), returns: pick([true, false, undefined]), opcions: llistaOpcions(pick([0, 1, 2, 3]), false), prova: pick([null, undefined, llistaOpcions(pick([1, 2]), false)]), sensAnat: opt(true), aviat: opt(true), enrere: enrere() }),
  final: () => ({ text: pick(TEXTS), episodi: opt(ep()), recorda: opt({ docent: pick(["el teu professor", "<i>la teva professora</i>"]) }), repte: pick([undefined, "pot", "fet", "no", null]), encallat: opt("el teu professor"), festa: opt("x") }),
  codi: () => ({}),
  exits: () => {
    const tipus = ["forca", "victoria", "superacio", "esforc"];
    const aconseguits = Array.from({ length: pick([0, 1, 2, 4]) }, () => {
      const t = pick(tipus);
      return { tipus: t, n: pick([0, 3, 9]), record: pick([2, 5]), codi: pick(["X", "SIGNE_FINAL"]), min: pick([5, 37]), max: pick([12, 60]) };
    });
    return { estetica: pick([undefined, ...ESTETIQUES.map((e) => e[0])]), curs: opt("2026-27"), nomError: opt("passar a l'altre costat <b>"), exits: { aconseguits, objectiu: { tipus: "objectiu", fet: pick([0, 3, 5]), total: pick([3, 5]) } } };
  },
  entraCodi: () => ({ error: pick([undefined, "versio", "illegible", "curt"]), valor: opt('abc"<', 0.6) }),
  benvinguda: () => ({ dema: pick([null, undefined, "les equacions <amb> parèntesis"]), capitol: opt(true), millora: opt({ abans: pick([0, 2]), ara: pick([3, 5]), total: pick([5, 6]) }, 0.4) }),
  altra: () => ({ retorn: pick([true, false, undefined]) }),
  canviTema: () => ({ deTema: pick(["d'equacions <b>", "de percentatges", ""]) }),
  segur: () => ({}),
  codiAntic: () => ({ codi: pick(["2026-11-09", "2026-12-02", "2026-12-21", "2027-01-30", "", undefined, 5]), local: pick(["2026-12-01", "2026-12-20", "x", undefined]), diferent: opt(true) }),
};

// Objects with their keys in order, so that the hash does not depend on the order the renderer wrote them in.
const canon = (x) => {
  if (Array.isArray(x)) return x.map(canon);
  if (x && typeof x === "object")
    return Object.fromEntries(
      Object.keys(x)
        .sort()
        .filter((k) => x[k] !== undefined)
        .map((k) => [k, canon(x[k])])
    );
  return x;
};
const hash = (h) => crypto.createHash("sha1").update(h).digest("hex").slice(0, 16);
const prova = (v, opcions) => {
  let cel;
  let pagina;
  try {
    const { b, ctls, extra } = D.dibuixa(v, opcions);
    cel = JSON.stringify(canon({ f: b.f, ctls, extra }));
  } catch (e) {
    cel = "ERR " + e.message;
  }
  try {
    pagina = D.dosHTML(v, opcions);
  } catch (e) {
    pagina = "ERR " + e.message;
  }
  return `${hash(cel)} ${hash(pagina)}`;
};

const calc = {};
const COLS = [40, 41, 45, 48, 64, 80, 100];
const ROWS = [25, 30, 50];
for (const [tipus, gen] of Object.entries(GEN))
  for (let k = 0; k < 40; k++) {
    const v = { tipus, ...gen() };
    const opcions = k % 8 === 0 ? undefined : { cols: pick(COLS), rows: pick(ROWS) };
    calc[`${tipus}/${k}`] = prova(v, opcions);
  }
for (const [k, v] of Object.entries({ inventada: { tipus: "inventada" }, senseTipus: {}, toString: { tipus: "toString" }, proto: { tipus: "__proto__" } }))
  calc[`desconeguda/${k}`] = prova(v);

if (process.argv.includes("--escriu")) {
  fs.writeFileSync(FIXTURE, JSON.stringify(calc, null, 1) + "\n");
  console.log(`Fixture escrit: ${Object.keys(calc).length} vistes.`);
  process.exit(0);
}
const fix = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
const diferents = Object.keys({ ...fix, ...calc }).filter((k) => fix[k] !== calc[k]);
if (diferents.length) {
  console.log(`✗ dos-fixat: ${diferents.length} vista(es) diferent(s) de la fixture (versió ${REG.versio})\n  ` + diferents.slice(0, 8).join("\n  "));
  process.exit(1);
}
console.log(`DOS fixat correcte: ${Object.keys(fix).length} vistes idèntiques a la fixture (versió ${REG.versio}).`);
