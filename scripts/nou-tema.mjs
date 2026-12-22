/**
 * scripts/nou-tema.mjs — starts a new topic: content/temes/<id>.json with every required field to fill in, and its id
 * at the end of content/temes/index.json «ordre». Then: fill it in (the note of content/temes/index.json says what each
 * field means; the coherence checklist is docs/temes/README.md), `node scripts/temes.mjs`, and `npm test`.
 *   node scripts/nou-tema.mjs <id> "<Títol>"
 */
import fs from "node:fs";
import path from "node:path";
import { ARREL } from "./temes.mjs";

const [id, titol] = process.argv.slice(2);
if (!id || !/^[a-z][a-z0-9-]*$/.test(id) || !titol) {
  console.error(
    'Ús: node scripts/nou-tema.mjs <id> "<Títol>"  (id en minúscules, amb guionets: p. ex. «equacions-2n-grau»)'
  );
  process.exit(1);
}
const dir = path.join(ARREL, "content", "temes");
const fitxer = path.join(dir, id + ".json");
if (fs.existsSync(fitxer)) {
  console.error(`content/temes/${id}.json ja existeix.`);
  process.exit(1);
}
const OMPLE = "OMPLE-HO";
const tema = {
  id,
  titol,
  exemple: OMPLE,
  paraules: {
    tema: OMPLE,
    elTema: OMPLE,
    aElTema: OMPLE,
    deTema: OMPLE,
    unesQuantes: OMPLE,
    unesComPrimerDia: OMPLE,
    alguna: OMPLE,
    provaTotes: OMPLE,
    provaIntro: OMPLE,
  },
  cursos: ["3eso", "4eso"],
  nivells: [
    { n: 0, skills: [] },
    { n: 1, nom: OMPLE, skills: [], practica: OMPLE, resolucio: OMPLE },
  ],
  prova: OMPLE,
  provaEscala: { passos: [1], perPas: 3 },
  repeteixDarrer: true,
  prerequisits: {},
};
fs.writeFileSync(fitxer, JSON.stringify({ $schema: "./tema.schema.json", tema, recursos: [] }, null, 2) + "\n");
const idx = path.join(dir, "index.json");
const index = JSON.parse(fs.readFileSync(idx, "utf8"));
index.ordre.push(id);
fs.writeFileSync(idx, JSON.stringify(index, null, 2) + "\n");
console.log(`Fet: content/temes/${id}.json (omple cada «${OMPLE}») i «${id}» al final de content/temes/index.json.`);
console.log("Després: node scripts/temes.mjs, python3 prototip/construeix.py i npm test.");
