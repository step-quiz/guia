/**
 * tests/temes-fonts.mjs — content/temes.json and content/resources.json are built from content/temes/ (one file per
 * topic) by scripts/temes.mjs: they must be exactly what it writes, every topic file must hold its own topic, and
 * scripts/nou-tema.mjs must start a topic the builder accepts.
 * ÚS: node tests/temes-fonts.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ARREL, genera } from "../scripts/temes.mjs";

const g = genera();
assert.equal(
  fs.readFileSync(path.join(ARREL, "content/temes.json"), "utf8"),
  g.temes,
  "content/temes.json no és el que escriu scripts/temes.mjs: edita content/temes/ i executa node scripts/temes.mjs"
);
assert.equal(
  fs.readFileSync(path.join(ARREL, "content/resources.json"), "utf8"),
  g.resources,
  "content/resources.json no és el que escriu scripts/temes.mjs: edita content/temes/ i executa node scripts/temes.mjs"
);
const temes = JSON.parse(g.temes).temes;
const index = JSON.parse(fs.readFileSync(path.join(ARREL, "content/temes/index.json"), "utf8"));
assert.deepEqual(temes.map((t) => t.id), index.ordre, "els temes, en l'ordre de content/temes/index.json");

// a resource named by one topic only lives in that topic's file (so a topic's file is the whole topic)
const ids = new Set(JSON.parse(g.resources).resources.map((r) => r.id));
const usos = new Map();
const recorre = (x, t) => {
  if (typeof x === "string") {
    if (ids.has(x)) usos.set(x, new Set([...(usos.get(x) || []), t]));
  } else if (x && typeof x === "object") Object.values(x).forEach((y) => recorre(y, t));
};
for (const t of temes) recorre(t, t.id);
for (const t of temes) {
  const propis = new Set(JSON.parse(fs.readFileSync(path.join(ARREL, `content/temes/${t.id}.json`), "utf8")).recursos.map((r) => r.id));
  for (const [r, s] of usos)
    if (s.size === 1 && s.has(t.id)) assert.ok(propis.has(r), `${r} només el fa servir «${t.id}»: va a content/temes/${t.id}.json`);
}

// the builder refuses what it must refuse, and accepts a topic just started by scripts/nou-tema.mjs
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "temes-"));
fs.mkdirSync(path.join(tmp, "scripts"));
fs.mkdirSync(path.join(tmp, "content"));
for (const f of ["temes.mjs", "nou-tema.mjs"]) fs.copyFileSync(path.join(ARREL, "scripts", f), path.join(tmp, "scripts", f));
fs.cpSync(path.join(ARREL, "content/temes"), path.join(tmp, "content/temes"), { recursive: true });
execFileSync(process.execPath, [path.join(tmp, "scripts/nou-tema.mjs"), "tema-de-prova", "Tema de prova"], { stdio: "pipe" });
const nou = genera(path.join(tmp, "content/temes"));
assert.equal(JSON.parse(nou.temes).temes.at(-1).id, "tema-de-prova");
fs.writeFileSync(path.join(tmp, "content/temes/sobrer.json"), JSON.stringify({ tema: { id: "sobrer" }, recursos: [] }));
assert.throws(() => genera(path.join(tmp, "content/temes")), /fora de l'ordre sobrer/);
fs.rmSync(path.join(tmp, "content/temes/sobrer.json"));
const eq = JSON.parse(fs.readFileSync(path.join(tmp, "content/temes/equacions.json"), "utf8"));
eq.recursos.push(eq.recursos[0]);
fs.writeFileSync(path.join(tmp, "content/temes/equacions.json"), JSON.stringify(eq));
assert.throws(() => genera(path.join(tmp, "content/temes")), /recurs repetit/);
fs.rmSync(tmp, { recursive: true, force: true });

console.log(`Temes d'un fitxer cadascun correctes: ${temes.length} temes a content/temes/, i els dos fitxers que en surten al dia.`);
