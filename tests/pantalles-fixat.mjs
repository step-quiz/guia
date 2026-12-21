// The HTML of every screen, frozen (`vistaHTML` of js/ui/screen.js, the modern look): for each of the 17 kinds of view, 40
// views made with a seeded chance out of every field the renderer reads (texts with marks and <br>, options with `apart` and
// `exemple`, `nuvol`, `anterior`, `enrere`, the activity's `returns`, the waiting screen's `prova`/`sensAnat`/`aviat`, the end
// screen's `episodi`/`recorda`/`repte`/`encallat`, the six aesthetics of «La meva evolució», the code's errors…), and a hash
// of the HTML each gives (or of the error it throws). It says «the same as before», not «right» (tests/ui.js and
// tests/dos.js do that): the refactors of js/ui/screen.js (task L2: `vistaHTML`) must leave every hash as it is. Like
// tests/golden.mjs it is NOT in tests/run-all.js (a change of a text or of the markup would be rejected by the upload gate
// until the fixture is rewritten); run it by hand after every change to js/ui/screen.js, js/ui/postit.js or the templates.
//   node tests/pantalles-fixat.mjs            compare with tests/fixtures/pantalles.json (version: tests/fixtures/registre.json)
//   node tests/pantalles-fixat.mjs --escriu   rewrite the fixture
// `SCREEN_MODUL` names another copy of screen.js (the equivalence and mutation runs of the version 128 ZIP).
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href + `?v=${VERSIO}`);
const { vistaHTML } = await mod("js/ui/" + (process.env.SCREEN_MODUL || "screen.js"));
const { ESTETIQUES } = await mod("js/ui/estetiques.js");
const { T } = await mod("js/voice/templates.ca.js");
const FIXTURE = path.join(ROOT, "tests", "fixtures", "pantalles.json");
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "registre.json"), "utf8")).fixtures["pantalles.json"];

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(20261220);
const pick = (xs) => xs[Math.floor(R() * xs.length)];
const sino = (p = 0.5) => R() < p;
const opt = (v, p = 0.5) => (sino(p) ? v : undefined);

const TEXTS = ["Hola!", "Hola!<br>Segona línia", "Quin <b>tema</b> & «més»?", "Hola!\\n\\bComencem?\\b", "", "Un text llarg ".repeat(8)];
const llistaOpcions = (n, ex) =>
  Array.from({ length: n }, (_, i) => ({ text: pick(TEXTS.slice(0, 4)) + i, ...(sino(0.2) ? { apart: true } : {}), ...(ex ? { exemple: pick(["3x - 4 = x + 6", "\\frac{1}{2} + \\frac{1}{3}", "x + y = 3 ; x - y = 1", "2^3 \\cdot 2^2 \\br 5"]) } : {}) }));
const ep = () => ({ n: pick([0, 1, 3, 6]), de: pick([1, 3, 6]), tema: pick(["Potències", "d'<b>x</b>"]), simple: pick([true, false, undefined]), estetica: pick([undefined, ...ESTETIQUES.map((e) => e[0])]) });
const HREFS = ["https://step-quiz.net/enters.html?a=1&guia=ABCD2345", "https://llibre.step-quiz.net/2eso.html#ud4"];
const anterior = () => opt({ text: pick(TEXTS), resposta: pick(["Sí", "<b>no</b>"]) }, 0.4);
const enrere = () => pick([true, false, undefined]);

const GEN = {
  carregant: () => ({}),
  error: () => ({ detall: opt("content/x.json: 404 <b>"), }),
  torn: () => {
    const nuvol = sino(0.3);
    const n = pick([0, 1, 2, 3, 4, 5, 6]);
    return { text: pick(TEXTS), opcions: llistaOpcions(n, nuvol && n > 0), enrere: enrere(), anterior: anterior(), ...(nuvol ? { nuvol: pick(["", "2027-01-11", undefined]) } : {}) };
  },
  activitat: () => ({ text: pick(TEXTS), label: opt("Nombres enters · 5 operacions <b>", 0.7), href: pick(HREFS), returns: pick([true, false, undefined]), enrere: enrere(), anterior: anterior() }),
  espera: () => ({ label: opt("Repàs", 0.7), href: pick(HREFS), returns: pick([true, false, undefined]), opcions: llistaOpcions(pick([0, 1, 2, 3]), false), prova: pick([null, undefined, llistaOpcions(pick([1, 2]), false)]), sensAnat: opt(true), aviat: opt(true), enrere: enrere() }),
  final: () => ({ text: pick(TEXTS), episodi: opt(ep()), recorda: opt({ docent: pick(["el teu professor", "<i>la teva professora</i>"]) }), repte: pick([undefined, "pot", "fet", "no", null]), encallat: opt("el teu professor"), festa: opt("x") }),
  codi: () => ({}),
  exits: () => {
    const tipus = ["forca", "victoria", "superacio", "esforc"];
    const aconseguits = Array.from({ length: pick([0, 1, 2, 4]) }, () => {
      const t = pick(tipus);
      return { tipus: t, n: pick([0, 3, 9]), record: pick([2, 5]), codi: pick(["X", "SIGNE_FINAL"]), min: pick([5, 37]), max: pick([12, 60]) };
    });
    return { estetica: pick([undefined, "inventada", ...ESTETIQUES.map((e) => e[0])]), curs: opt("2026-27"), nomError: opt("passar a l'altre costat <b>"), exits: { aconseguits, objectiu: { tipus: "objectiu", fet: pick([0, 3, 5]), total: pick([3, 5]) } } };
  },
  entraCodi: () => ({ error: pick([undefined, "versio", "illegible", "curt"]), valor: opt('abc"<', 0.6) }),
  benvinguda: () => ({ dema: pick([null, undefined, "les equacions <amb> parèntesis"]), capitol: opt(true), millora: opt({ abans: pick([0, 2]), ara: pick([3, 5]), total: pick([5, 6]) }, 0.4) }),
  altra: () => ({ retorn: pick([true, false, undefined]) }),
  canviTema: () => ({ deTema: pick(["d'equacions <b>", "de percentatges", ""]) }),
  segur: () => ({}),
  codiAntic: () => ({ codi: pick(["2026-11-09", "2026-12-02", "", undefined, 5]), local: pick(["2026-12-01", "x", undefined]), diferent: opt(true) }),
};

const calc = {};
const hash = (h) => crypto.createHash("sha1").update(h).digest("hex").slice(0, 16);
for (const [tipus, gen] of Object.entries(GEN))
  for (let k = 0; k < 40; k++) {
    const v = { tipus, ...gen() };
    let h;
    try {
      h = vistaHTML(v);
    } catch (e) {
      h = "ERR " + e.message;
    }
    calc[`${tipus}/${k}`] = hash(h);
  }
for (const [k, v] of Object.entries({ inventada: { tipus: "inventada" }, senseTipus: {} })) {
  let h;
  try {
    h = vistaHTML(v);
  } catch (e) {
    h = "ERR " + e.message;
  }
  calc[`desconeguda/${k}`] = hash(h);
}
calc["text/anatTotes"] = hash(T.anatTotes);

if (process.argv.includes("--escriu")) {
  fs.writeFileSync(FIXTURE, JSON.stringify(calc, null, 1) + "\n");
  console.log(`Fixture escrit: ${Object.keys(calc).length} pantalles.`);
  process.exit(0);
}
const fix = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
const diferents = Object.keys({ ...fix, ...calc }).filter((k) => fix[k] !== calc[k]);
if (diferents.length) {
  console.log(`✗ pantalles-fixat: ${diferents.length} pantalla(es) diferent(s) de la fixture (versió ${REG.versio})\n  ` + diferents.slice(0, 8).join("\n  "));
  process.exit(1);
}
console.log(`Pantalles fixades correctes: ${Object.keys(fix).length} vistes idèntiques a la fixture (versió ${REG.versio}).`);
