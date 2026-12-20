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

function enregistra() {
  const reg = { "model buit": sha(informeDe(nouModel(), "2026-12-15")) };
  for (const [k, m] of Object.entries(aMa())) for (const avui of ["2026-12-15", "2026-12-30"]) reg[`${k} · ${avui}`] = sha(informeDe(m, avui));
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
