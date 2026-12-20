// The facts of `informe` (js/analisi/informe.js), pinned: the analyser's report of every simulated student (the five
// Aran on every topic of content/temes.json, js/simulacio/) at four moments of the term, plus the empty model, against
// tests/fixtures/informe-v120.json (one SHA-256 of the report's canonical JSON per case, recorded from the code
// before `informe` was split). A change of behaviour fails here; one that was meant rewrites the fixture:
//   node tests/informe-fixat.mjs --escriu
import assert from "node:assert";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE = path.join(ROOT, "tests", "fixtures", "informe-v120.json");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href + `?v=${VERSIO}`);
const A = await mod("js/simulacio/aran.js");
const { PERSONES } = await mod("js/simulacio/persones.js");
const { index } = await mod("js/io/retorn.js");
const { informe } = await mod("js/analisi/informe.js");
const { nouModel } = await mod("js/engine/model.js");
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));

const RJ = json("content/resources.json");
const ERR = json("content/errors.json");
const K = {
  DS: Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`content/dialogs/${d}.json`)])),
  R: new Map(RJ.resources.map((r) => [r.id, r])),
  temes: new Map(json("content/temes.json").temes.map((t) => [t.id, t])),
  idx: index(ERR.errors),
  pausaConversa: RJ.pausaConversa,
};
const cal = json("content/calendari.json");
const skills = json("content/skills.json").skills;
const DIES = A.diesDelCurs(cal);
const MOMENTS = [2, 9, 24]; // the days walked before each snapshot; the last one is the end of the walk

/** The report of a model as the analyser's page asks for it, on `avui`. */
const informeDe = (m, avui) =>
  informe(m, {
    cal,
    R: K.R,
    errors: ERR.errors,
    passos: ERR.passos,
    skills,
    temes: K.temes,
    pausaConversa: RJ.pausaConversa,
    avui,
  });

/** JSON with the keys sorted: the values are pinned, not the order the object was built in. */
const canonic = (x) =>
  JSON.stringify(x, (k, v) =>
    v instanceof Set
      ? [...v].sort()
      : v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]]))
        : v
  );
const sha = (x) => crypto.createHash("sha256").update(canonic(x)).digest("hex").slice(0, 20);

/** Models made by hand for what the simulated students never have: evidence of skills, sessions without minutes, a summarised one. */
function aMa() {
  const q = (bona, codis = []) => ({ encert: bona, intents: bona ? 1 : 3, ajuda: false, errors: [], codis, bona });
  const fet = (preguntes) => ({ resource: "op.equacions.n1", app: "operacions", act: "equacions", visible: 600, pauses: [], preguntes });
  const m = nouModel();
  m.profile.curs = "4eso";
  m.skills["eq.primer"] = { st: "learning", hyp: null, self: "ok", ev: [{ day: "2026-12-10", r: "ok" }, { day: "2026-12-11", r: "ko" }], errs: {} };
  m.skills["sense.fitxa"] = { st: "new", hyp: null, self: null, errs: {} };
  m.sessions = [
    { day: "2026-12-10", feeling: "be", done: [fet([q(true), q(false, ["EQ_TRANSPOSICIO_SIGNE"])])] },
    { day: "2026-12-11", minutes: 0, feeling: "dificil", done: [{ ...fet([q(true)]), atzar: true }, { ...fet([q(false)]), font: "alumne" }] },
    { day: "2026-12-12", resum: true, minutes: 30, activitats: 3, preguntes: 8, bones: 5, atzar: 1, informats: 1 },
    { day: "2026-12-14", minutes: 45, capitol: { n: 2, estat: "nou" }, done: [] },
  ];
  m.avui = { inici: 99, day: "2026-12-15", fi: true, minutes: 15, feeling: "be", done: [fet([q(true)])] };
  const senseAvui = { ...m, avui: { ...m.avui, fi: false } };
  const repetit = { ...m, avui: { ...m.sessions[0], fi: true } };
  return { "a mà: models complets": m, "a mà: l'avui sense acabar": senseAvui, "a mà: un avui ja a la llista": repetit };
}

/**
 * Models made by hand for the three analyses the simulated students rarely reach: the multiple-choice questions of repas
 * (`opcions`), two days in a row «Ho deixem per avui» (`deixem`) and «On s'equivoca» (`onSEquivoca`). Each is
 * { model, camp, nonNull }: the report field it is about and whether the case must reach it.
 */
function aMaAnalisis() {
  const q = (bona, extra = {}) => ({ encert: bona, intents: bona ? 1 : 3, ajuda: false, errors: [], codis: [], bona, ...extra });
  const f = (resource, app, preguntes, extra = {}) => ({ resource, app, visible: 300, pauses: [], preguntes, ...extra });
  const dia = (day, done, extra = {}) => ({ day, minutes: 15, done, ...extra });
  const model = (sessions, extra = {}) => ({ ...nouModel(), acabat: { tema: "equacions" }, sessions, ...extra });
  const OP = "op.equacions.n1";
  const PRACT = "op.equacions.un-pas"; // the practice of level 1 of Equacions
  const casos = {};

  // multiple-choice questions: before/after the first set, a warm-up and a review, closed seasons, what is not a set
  casos["opcions: abans i sense de la primera tanda"] = {
    camp: "opcions",
    nonNull: true,
    model: model([
      dia("2026-12-01", [
        f("repas.q.equacions.4.escalfa", "repas", [q(true), q(false, { codis: ["ENT_ORDRE_NEGATIUS"] })]),
        f(OP, "operacions", [q(true), q(true), q(false)]),
      ]),
      dia("2026-12-02", [f(OP, "operacions", [q(true), q(false)]), f("repas.q.equacions.4", "repas", [q(false, { codis: ["ENT_ORDRE_NEGATIUS"] })]), f("op.equacions.n2", "operacions", [q(true)])]),
      dia("2026-12-03", [
        f("repas.q.equacions.5", "repas", [q(true)]),
        f(OP, "operacions", [q(true)], { atzar: true }), // at random: not a set
        f("op.equacions.prova", "operacions", [q(true), q(false)]), // the level test of the topic
        f("repas.full5.primer_grau", "repas", [q(true)]), // a worksheet of repas
        f(OP, "operacions", []), // no questions
        f("desconegut.x", "operacions", [q(true)]), // not in resources.json
        f("op.equacions.n3", "operacions", [q(false), q(false)]),
      ]),
    ]),
  };
  casos["opcions: sessions d'una temporada tancada"] = {
    camp: "opcions",
    nonNull: true,
    model: model([
      { day: "2026-11-01", resum: true, opcions: 4, opcionsBe: 2, opcionsEscalfa: 1, opcionsRepas: 1, opcionsCodis: { ENT_ORDRE_NEGATIUS: 2 }, op: [5, 3], opcionsAbans: true },
      { day: "2026-11-02", resum: true, opcions: 2, op: [4, 1] },
      { day: "2026-11-03", resum: true, op: [6, 6], opcionsAbans: true },
      dia("2026-12-01", [f("repas.q.equacions.4", "repas", [q(true)]), f(OP, "operacions", [q(true), q(false)])]),
    ]),
  };
  casos["opcions: cap pregunta d'opcions"] = {
    camp: "opcions",
    nonNull: false,
    model: model([dia("2026-12-01", [f(OP, "operacions", [q(true)])]), { day: "2026-11-01", resum: true, op: [5, 3] }]),
  };

  // two days in a row at the same step
  const dues = (d1, d2, extra = {}) => model([dia("2026-12-01", [f(PRACT, "operacions", d1)]), dia("2026-12-02", [f(PRACT, "operacions", d2)])], extra);
  casos["deixem: un pas de l'errada"] = {
    camp: "deixem",
    nonNull: true,
    model: dues([q(false, { errors: ["PAS_PARENTESI"], mostres: [{ eq: "3(x-1)=9", escrit: "3x-1=9", bo: "3x-3=9", etiqueta: "PARENTESI_UN_TERME" }] }), q(false, { errors: ["PARENTESI_UN_TERME"] }), q(true)], [q(false, { errors: ["PARENTESI_UN_TERME"], mostres: [{ eq: "2(x+1)=6", escrit: "2x+1=6", bo: "2x+2=6", etiqueta: "PARENTESI_UN_TERME" }] }), q(false)]),
  };
  casos["deixem: només codis de Maryam"] = {
    camp: "deixem",
    nonNull: true,
    model: dues([q(false, { codis: ["ENT_ORDRE_NEGATIUS"] }), q(false)], [q(false, { codis: ["ENT_ORDRE_NEGATIUS", "CODI_QUE_NO_EXISTEIX"] })]),
  };
  casos["deixem: sense cap pista"] = { camp: "deixem", nonNull: true, model: dues([q(false), q(false)], [q(false)]) };
  casos["deixem: l'últim dia va bé"] = { camp: "deixem", nonNull: false, model: dues([q(false), q(false)], [q(true), q(true), q(true), q(true), q(false)]) };
  casos["deixem: un altre recurs"] = {
    camp: "deixem",
    nonNull: false,
    model: model([dia("2026-12-01", [f(PRACT, "operacions", [q(false)])]), dia("2026-12-02", [f("op.equacions.dos-passos", "operacions", [q(false)])])]),
  };
  casos["deixem: un dia amb una tanda parcial"] = {
    camp: "deixem",
    nonNull: false,
    model: model([dia("2026-12-01", [f(PRACT, "operacions", [q(false)], { parcial: true })]), dia("2026-12-02", [f(PRACT, "operacions", [q(false)])])]),
  };
  casos["deixem: un sol dia"] = { camp: "deixem", nonNull: false, model: model([dia("2026-12-02", [f(PRACT, "operacions", [q(false)])])]) };
  casos["deixem: tres dies, només els dos últims"] = {
    camp: "deixem",
    nonNull: true,
    model: model([
      dia("2026-12-01", [f(PRACT, "operacions", [q(true), q(true), q(true), q(true), q(true)])]),
      dia("2026-12-02", [f(PRACT, "operacions", [q(false, { errors: ["PAS_DENOMINADOR"] })])]),
      dia("2026-12-03", [f(PRACT, "operacions", [q(false, { errors: ["PAS_DENOMINADOR", "DEN_SUMA"] })]), f(PRACT, "operacions", [q(false)])]),
    ]),
  };
  casos["deixem: el que no compta"] = {
    camp: "deixem",
    nonNull: false,
    model: model([
      dia("2026-12-01", [f(PRACT, "operacions", [q(false)], { atzar: true }), f(PRACT, "operacions", [q(false)], { font: "alumne" }), f(PRACT, "operacions", [q(false)], { parcial: true }), f(PRACT, "operacions", [])]),
      { day: "2026-12-02", resum: true, preguntes: 5, bones: 0 },
      { resum: false, minutes: 15, done: [f(PRACT, "operacions", [q(false)])] },
    ]),
  };

  // «On s'equivoca»: the steps and slips of the last DIES_ON days, the levels of the sets, repas's hints
  casos["onSEquivoca: passos, errades i nivells"] = {
    camp: "onSEquivoca",
    nonNull: true,
    model: model([
      dia("2026-11-20", [f(OP, "operacions", [q(false, { errors: ["PAS_PARENTESI"], nivell: 3 })])]), // out of the window
      { day: "2026-12-10", resum: true, preguntes: 4, bones: 2 }, // short: not counted
      dia("2026-12-12", [
        f(OP, "operacions", [q(false, { errors: ["PAS_PARENTESI", "PARENTESI_UN_TERME"], nivell: 2 }), q(true, { nivell: 2 }), q(false, { errors: ["PAS_DENOMINADOR", "DEN_SUMA", "DEN_SIGNE"], nivell: 3 }), q(false, { errors: ["TAG_DESCONEGUT"], nivell: 1.5 })]),
        f("op.llenguatge-algebraic", "operacions", [q(true, { errors: ["PAS_PARENTESI"] })]),
      ]),
      dia("2026-12-15", [f(OP, "operacions", [q(false, { errors: ["PAS_PARENTESI", "DEN_SUMA"], nivell: 2 })])]),
      { minutes: 15, done: [f(OP, "operacions", [q(false, { errors: ["PAS_PARENTESI"] })])] }, // no day
    ]),
  };
  casos["onSEquivoca: només repas"] = {
    camp: "onSEquivoca",
    nonNull: true,
    model: model([dia("2026-12-12", [f("repas.full5.primer_grau", "repas", [q(true, { pistes: 2 }), q(false, { opcions: true }), q(false, { resolucio: true }), q(true), q(false, { pistes: 1, opcions: true, resolucio: true })])])]),
  };
  for (const [nom, extra] of [["només una solució", { resolucio: true }], ["només una opció", { opcions: true }], ["només una pista", { pistes: 3 }]])
    casos[`onSEquivoca: repas amb ${nom}`] = { camp: "onSEquivoca", nonNull: true, model: model([dia("2026-12-12", [f("repas.full5.primer_grau", "repas", [q(false, extra)])])]) };
  casos["onSEquivoca: dos passos igual de frequents"] = {
    camp: "onSEquivoca",
    nonNull: true,
    model: model([dia("2026-12-12", [f(OP, "operacions", [q(false, { errors: ["PAS_PARENTESI", "PAS_DENOMINADOR"] })])])]),
  };
  casos["onSEquivoca: repas sense ajudes"] = {
    camp: "onSEquivoca",
    nonNull: false,
    model: model([dia("2026-12-12", [f("repas.full5.primer_grau", "repas", [q(true), q(false)])])]),
  };
  casos["onSEquivoca: res que comptar"] = {
    camp: "onSEquivoca",
    nonNull: false,
    model: model([dia("2026-12-12", [f(OP, "operacions", [q(true), q(false)])])]),
  };
  return casos;
}

function enregistra() {
  const reg = { "model buit": sha(informeDe(nouModel(), "2026-12-15")) };
  for (const [k, m] of Object.entries(aMa())) for (const avui of ["2026-12-15", "2026-12-30"]) reg[`${k} · ${avui}`] = sha(informeDe(m, avui));
  for (const [k, c] of Object.entries(aMaAnalisis())) {
    const inf = informeDe(c.model, "2026-12-20");
    assert.strictEqual(inf[c.camp] !== null, c.nonNull, `el cas «${k}» ${c.nonNull ? "ha d'arribar a" : "no ha d'arribar a"} ${c.camp}`);
    reg[`a mà: ${k}`] = sha(inf);
  }
  for (const tema of K.temes.keys())
    for (const nom of Object.keys(PERSONES)) {
      const c = A.creaAran(nom, tema, 1, K);
      let dia = null;
      let fets = 0;
      const foto = () => (reg[`${tema} · ${nom} · ${fets} dies`] = sha(informeDe(structuredClone(c.m), dia)));
      for (const d of DIES) {
        if (c.acabat) break;
        Array.from(c.dia(d)); // the day's frames: only the model they leave matters
        dia = d;
        fets++;
        if (MOMENTS.includes(fets)) foto();
      }
      foto();
    }
  return reg;
}

const ara = enregistra();
if (process.argv.includes("--escriu")) {
  fs.writeFileSync(FIXTURE, JSON.stringify(ara, null, 1) + "\n");
  console.log(`Fixture escrit: ${Object.keys(ara).length} casos`);
} else {
  const abans = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
  assert.deepStrictEqual(Object.keys(ara).sort(), Object.keys(abans).sort(), "informe: els casos han canviat");
  for (const k of Object.keys(abans)) assert.strictEqual(ara[k], abans[k], `informe: l'informe de «${k}» ha canviat`);
  console.log(`Informe fixat correcte (${Object.keys(abans).length} casos)`);
}
