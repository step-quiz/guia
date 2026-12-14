/**
 * scripts/recu.mjs — whether content/recu.json is still a faithful snapshot of recu's curricular map
 * (step-quiz/recu, assets/js/mapa.js, ARCHITECTURE.md §3.1). content/recu.json is a copy taken by hand, so a change
 * of the map in recu would leave guia's skills pointing at sabers that no longer exist, with no test failing here.
 * The nightly check of the siblings (scripts/germans.mjs) runs it against a checkout of recu.
 *
 *   node scripts/recu.mjs <path of a checkout of step-quiz/recu>
 *
 *   compara(mapa, sabers) → [differences]   pure; mapa: recu's window.MAPA; sabers: content/recu.json's `sabers`
 *   llegeixMapa(text)     → window.MAPA     the object of assets/js/mapa.js («window.MAPA = {…};», generated JSON)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CAMPS = ["curs", "sentit", "titol"];

export function llegeixMapa(text) {
  const i = text.indexOf("{");
  const j = text.lastIndexOf("}");
  if (!/window\.MAPA\s*=/.test(text) || i < 0 || j < i) throw new Error("recu: assets/js/mapa.js has no window.MAPA");
  return JSON.parse(text.slice(i, j + 1));
}

export function compara(mapa, sabers) {
  const deRecu = new Map();
  for (const c of mapa.cursos || []) for (const s of c.sabers || []) deRecu.set(s.id, { ...s, curs: c.id });
  const aqui = new Map(sabers.map((s) => [s.id, s]));
  const dif = [];
  for (const [id, s] of aqui) {
    const r = deRecu.get(id);
    if (!r) dif.push(`${id}: no longer in recu's map`);
    else for (const k of CAMPS) if (r[k] !== s[k]) dif.push(`${id}: ${k} is «${r[k]}» in recu, «${s[k]}» here`);
  }
  for (const [id, r] of deRecu) if (!aqui.has(id)) dif.push(`${id}: new in recu's map (${r.curs}, «${r.titol}»)`);
  return dif;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const recu = process.argv[2];
  if (!recu) {
    console.error("ús: node scripts/recu.mjs <checkout de step-quiz/recu>");
    process.exit(2);
  }
  const mapa = llegeixMapa(fs.readFileSync(path.join(recu, "assets", "js", "mapa.js"), "utf8"));
  const sabers = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "recu.json"), "utf8")).sabers;
  const dif = compara(mapa, sabers);
  if (dif.length) {
    console.error(
      `✗ recu: content/recu.json no coincideix amb el mapa de recu (${dif.length}):\n  ` + dif.join("\n  ")
    );
    process.exit(1);
  }
  console.log(`recu: content/recu.json coincideix amb el mapa de recu (${sabers.length} sabers).`);
}
