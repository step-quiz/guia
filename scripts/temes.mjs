/**
 * scripts/temes.mjs — builds content/temes.json and content/resources.json from content/temes/ (one file per topic).
 *
 * Sources: content/temes/index.json { note, ordre: [topic ids] } (the order «Quin tema vols millorar?» lists them in);
 * content/temes/<id>.json { tema: the topic's entry, recursos: the resources only that topic uses };
 * content/temes/recursos.json { schema, note, pausaConversa, resources: the shared ones and those no topic names }.
 * The two built files keep the shape every reader expects (the page, the analyser, the simulation, the tests), so a
 * new topic is a new file here, never an edit of a large shared file. tests/temes-fonts.mjs fails when the built files
 * are not what this script writes. Run it after any change in content/temes/ (then python3 prototip/construeix.py: the
 * mock embeds both files, and tests/ui.js gives its new script hashes for _headers):
 *   node scripts/temes.mjs          writes both files
 *   node scripts/temes.mjs --comprova  only says whether they are up to date (exit code 1 if not)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ARREL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ARREL, "content", "temes");
const AVIS = "Built by node scripts/temes.mjs from content/temes/ (edit there, never here). ";
const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const escriu = (x) => JSON.stringify(x, null, 2) + "\n";

/** The two files as they should be: { temes, resources } (their text), or an Error that says what is wrong. */
export function genera(dir = DIR) {
  const index = json(path.join(dir, "index.json"));
  const comuns = json(path.join(dir, "recursos.json"));
  const fitxers = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !["index.json", "recursos.json"].includes(f) && !f.endsWith(".schema.json"))
    .map((f) => f.slice(0, -5))
    .sort();
  const ordre = index.ordre || [];
  const falten = ordre.filter((id) => !fitxers.includes(id));
  const sobren = fitxers.filter((id) => !ordre.includes(id));
  if (falten.length || sobren.length)
    throw new Error(
      `content/temes/index.json «ordre»: sense fitxer ${falten.join(", ") || "—"}; fora de l'ordre ${sobren.join(", ") || "—"}`
    );
  if (new Set(ordre).size !== ordre.length) throw new Error("content/temes/index.json «ordre»: un tema repetit");
  const temes = [];
  const recursos = [];
  for (const id of ordre) {
    const f = json(path.join(dir, id + ".json"));
    if (!f.tema || f.tema.id !== id) throw new Error(`content/temes/${id}.json: «tema.id» ha de ser «${id}»`);
    temes.push(f.tema);
    recursos.push(...(f.recursos || []));
  }
  recursos.push(...(comuns.resources || []));
  const vistos = new Set();
  for (const r of recursos) {
    if (vistos.has(r.id)) throw new Error(`recurs repetit a content/temes/: ${r.id}`);
    vistos.add(r.id);
  }
  return {
    temes: escriu({ note: AVIS + index.note, temes }),
    resources: escriu({
      schema: comuns.schema,
      note: AVIS + comuns.note,
      pausaConversa: comuns.pausaConversa,
      resources: recursos,
    }),
  };
}

const FITXERS = { temes: "content/temes.json", resources: "content/resources.json" };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const g = genera();
  const comprova = process.argv.includes("--comprova");
  let tot = true;
  for (const [k, f] of Object.entries(FITXERS)) {
    const ara = fs.existsSync(path.join(ARREL, f)) ? fs.readFileSync(path.join(ARREL, f), "utf8") : null;
    if (ara === g[k]) continue;
    tot = false;
    if (!comprova) fs.writeFileSync(path.join(ARREL, f), g[k]);
    console.log(comprova ? `${f}: no és el que escriu scripts/temes.mjs` : `${f}: escrit`);
  }
  if (tot) console.log("content/temes.json i content/resources.json al dia.");
  else if (!comprova) console.log("Després: python3 prototip/construeix.py (la maqueta els porta dins) i npm test.");
  process.exit(comprova && !tot ? 1 : 0);
}
