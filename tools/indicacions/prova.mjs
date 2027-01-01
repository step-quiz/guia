/**
 * tools/indicacions/prova.mjs — five experiments behind the teacher's instructions («indicacions», PLAN.md §0), with
 * the real engine and the simulated students. Prototypes: nothing of the site imports them.
 *   node tools/indicacions/prova.mjs enllac    one link for the whole class: each browser opens only its own part
 *   node tools/indicacions/prova.mjs equacio   an equation typed by the teacher → step-quiz.net's engine → its steps
 *   node tools/indicacions/prova.mjs classe    twenty students after two weeks: what Maryam would open next by herself
 *   node tools/indicacions/prova.mjs refes     every equation of a set, also the ones done right, from the token the code keeps
 *   node tools/indicacions/prova.mjs regla     when to propose the example of a slip: counting only slips, or right answers too
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { MathEngine } from "../../vendor/operacions/js/equacions/math-engine.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href + `?v=${VERSIO}`);
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "content", f), "utf8"));
const A = await mod("js/simulacio/aran.js");
const { PERSONES } = await mod("js/simulacio/persones.js");
const { index } = await mod("js/io/retorn.js");
const { codificaRic, descodificaRic } = await mod("js/io/codiric.js");
const { nouModel, inicis } = await mod("js/engine/model.js");

const RJ = json("resources.json");
const K = {
  DS: Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`dialogs/${d}.json`)])),
  R: new Map(RJ.resources.map((r) => [r.id, r])),
  temes: new Map(json("temes.json").temes.map((t) => [t.id, t])),
  idx: index(json("errors.json").errors),
  pausaConversa: RJ.pausaConversa,
};
const DIES = A.diesDelCurs(json("calendari.json"));
const FINS = "2027-01-22"; // the last Friday of the January pilot
const noms = Object.keys(PERSONES);

/** A simulated student after the pilot's two weeks, on the last evening with the season still under way; or null. */
function alumne(nom, llavor) {
  const c = A.creaAran(nom, "equacions", llavor, K);
  c.ara += (llavor % 997) * 1713; // (the simulator starts everybody at the same millisecond)
  let m = null;
  for (const d of DIES) {
    if (d > FINS || c.acabat) break;
    for (const _ of c.dia(d));
    if (!c.acabat) m = JSON.parse(JSON.stringify(c.m));
  }
  return m && m.sessions.length && m.temporada ? m : null;
}

// ------------------------------------------------------------------------------------- one link for the whole class
// version (1 byte) · salt (6) · for each student: mark (4) · length (1) · AES-GCM of the instruction, with a 4-byte tag.
// Mark, iv and key come from the start time of the student's first session, which only their browser and the code they
// sent have: no name, no e-mail, no new identifier.
const S = globalThis.crypto.subtle;
const primera = (m) => Math.min(...inicis(m));
async function claus(inici, sal) {
  const base = await S.importKey("raw", new TextEncoder().encode(String(inici)), "PBKDF2", false, ["deriveBits"]);
  const bits = await S.deriveBits({ name: "PBKDF2", salt: sal, iterations: 50000, hash: "SHA-256" }, base, 384);
  const b = new Uint8Array(bits);
  const clau = await S.importKey("raw", b.slice(16, 48), "AES-GCM", false, ["encrypt", "decrypt"]);
  return { marca: b.slice(0, 4), alg: { name: "AES-GCM", iv: b.slice(4, 16), tagLength: 32 }, clau };
}
async function fesEnllac(parts) {
  const sal = globalThis.crypto.getRandomValues(new Uint8Array(6));
  const trossos = [Uint8Array.of(1), sal];
  for (const p of parts) {
    const c = await claus(p.inici, sal);
    const x = new Uint8Array(await S.encrypt(c.alg, c.clau, new TextEncoder().encode(p.text)));
    trossos.push(c.marca, Uint8Array.of(x.length), x);
  }
  return Buffer.concat(trossos).toString("base64url");
}
async function obreEnllac(frag, model) {
  const u = new Uint8Array(Buffer.from(frag, "base64url"));
  if (u[0] !== 1 || ![...inicis(model)].length) return null;
  const c = await claus(primera(model), u.slice(1, 7));
  for (let k = 7; k < u.length; k += 5 + u[k + 4])
    if (c.marca.every((b, i) => b === u[k + i]))
      try {
        return new TextDecoder().decode(await S.decrypt(c.alg, c.clau, u.slice(k + 5, k + 5 + u[k + 4])));
      } catch {
        return null;
      }
  return null;
}
async function provaEnllac() {
  const nens = [];
  for (let k = 0; nens.length < 30; k++) {
    const m = alumne(noms[k % noms.length], 31 * k + 5);
    if (!m) continue;
    const r = await descodificaRic(await codificaRic(m), nouModel); // what the teacher reads
    if (r.error) throw new Error(r.error);
    nens.push({ navegador: m, codi: r.model });
  }
  const ordres = ["eAS,p3", "rEN", "s5,x", "p4,m", "eP1,t3,d3.15"];
  const frase = "Divendres ho vas fer molt bé a la pissarra. Aquesta setmana prova-ho sense mirar el full.";
  for (const n of [20, 25, 30])
    for (const amb of [0, 5, 10, n]) {
      const parts = nens
        .slice(0, n)
        .map((x, k) => ({ inici: primera(x.codi), text: ordres[k % 5] + (k < amb ? "|" + frase : "") }));
      const f = await fesEnllac(parts);
      let be = 0;
      let altres = 0;
      for (let k = 0; k < nens.length; k++) {
        const r = await obreEnllac(f, nens[k].navegador);
        if (k < n) be += r === parts[k].text;
        else altres += r !== null;
      }
      const url = "https://guia.step-quiz.net/#i." + f;
      console.log(
        `${n} alumnes, ${amb} amb una frase de ${frase.length} caràcters: ${url.length} caràcters · ${be} de ${n} obren la seva part · ${altres} de fora n'obren alguna`
      );
    }
}

// ------------------------------------------------------------------------------------- an equation typed by the teacher
/** One side of the equation as the engine's terms: c(x + n), s(ax + b)/d, cx, n; null if it is anything else. */
function costat(t) {
  const R = /([+-]?)(?:\((\d*)x([+-]\d+)?\)\/(\d+)|(\d*)\(x([+-]\d+)\)|(\d*)x(?:\/(\d+))?|(\d+))/y;
  const out = [];
  while (R.lastIndex < t.length) {
    const m = R.exec(t);
    if (!m) return null;
    const s = m[1] === "-" ? -1 : 1;
    const u = (x) => (x ? Number(x) : 1);
    if (m[4]) out.push({ k: "f", s, a: u(m[2]), b: Number(m[3] || 0), d: Number(m[4]) });
    else if (m[6]) out.push({ k: "p", c: s * u(m[5]), n: Number(m[6]) });
    else if (m[8]) out.push({ k: "f", s, a: u(m[7]), b: 0, d: Number(m[8]) });
    else if (m[9]) out.push({ k: "n", v: s * Number(m[9]) });
    else out.push({ k: "x", c: s * u(m[7]) });
  }
  return out;
}
/** The teacher's text → the engine's equation, or null (not an equation of this kind, or its solution is not an integer). */
export function equacio(text) {
  const parts = text.replace(/−/g, "-").replace(/[\s·]/g, "").split("=");
  const [e, d] = parts.map(costat);
  if (parts.length !== 2 || !e || !d || !e.length || !d.length) return null;
  const den = [...new Set([...e, ...d].filter((t) => t.k === "f").map((t) => t.d))];
  if (den.length > 1) return null;
  const q = den[0] || 1;
  const suma = (ts) =>
    ts.reduce(
      ([a, b], t) =>
        t.k === "x"
          ? [a + q * t.c, b]
          : t.k === "n"
            ? [a, b + q * t.v]
            : t.k === "p"
              ? [a + q * t.c, b + q * t.c * t.n]
              : [a + t.s * t.a, b + t.s * t.b],
      [0, 0]
    );
  const [lA, lB] = suma(e);
  const [rC, rD] = suma(d);
  const x = (rD - lB) / (lA - rC);
  if (!Number.isInteger(x)) return null;
  return { leftA: lA, leftB: lB, rightC: rC, rightD: rD, xSol: x, dispLeft: e, dispRight: d, swapInitial: false };
}
function provaEquacio() {
  const textos = process.argv.slice(3);
  const llista = textos.length
    ? textos
    : [
        "3(x − 2) = 2x + 5",
        "−4x = 20",
        "8 − (x + 4) = x − 2",
        "(x + 5)/2 + 2 = 10",
        "5x + 4 = 3x + 12",
        "2(x + 3) − 5 = 4(x − 1) + 1",
        "x/4 + 3 = 5",
      ];
  for (const t of llista) {
    const q = equacio(t);
    if (!q) console.log(`${t.padEnd(30)} no és d'aquesta mena, o la solució no és entera`);
    else {
      const passos = MathEngine.determineSteps(q).map((p) => `${p.type} ${p.answer}`);
      console.log(
        `${t.padEnd(30)} x = ${q.xSol} · pas ${MathEngine.nivellEscala(q)} de l'escala · ${passos.join(", ")}`
      );
    }
  }
}

// ------------------------------------------------------------------------------------- «if you say nothing»
/** What Maryam would open on the next school day by herself, from the student's own memory. */
function seguent(model, nom, dia) {
  const c = A.creaAran(nom, "equacions", 5, K);
  c.m = JSON.parse(JSON.stringify(model));
  c.P = {
    ...c.P,
    assist: 1,
    dies: [1, 2, 3, 4, 5],
    setmanaFora: 0,
    noMira: 0,
    atzar: 0,
    abandona: 0,
    diuSi: 0,
  };
  const obre = [];
  for (const f of c.dia(dia))
    if (f.t === "web" && f.fase === "obre") obre.push(f.act.titol + (f.act.nivell ? ` (pas ${f.act.nivell})` : ""));
  return obre;
}
function provaClasse() {
  for (let k = 0, n = 0; n < 20; k++) {
    const nom = noms[k % noms.length];
    const m = alumne(nom, 13 * k + 7);
    if (!m) continue;
    n++;
    console.log(
      `${String(n).padStart(2)} ${nom} · ${m.sessions.length} sessions → ${seguent(m, nom, "2027-01-25").join(" → ") || "—"}`
    );
  }
}

// ------------------------------------------------------------------------------------- a set rebuilt from its token
// step-quiz.net seeds each question with the token (operacions js/fixed-sessions.js): FNV-1a of «G<tk>|equacions|s0-q<k>»,
// then Mulberry32 in the place of Math.random. 280 of 280 equal to the real page (2027-01-01).
const hash32 = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193), 0x811c9dc5) >>> 0;
function ambLlavor(etiqueta, f) {
  const original = Math.random;
  let s = hash32(etiqueta);
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return f();
  } finally {
    Math.random = original;
  }
}
/** The equations of an ordinary set: the resource's address and the token. `curtes` is not in the code: try both. */
export function refes(tk, url, curtes = false) {
  const u = new URL(url).searchParams;
  const totalOperations = Number(u.get("totaloperations"));
  const nivell = Number(u.get("nivell")) || 0;
  return Array.from({ length: totalOperations }, (_, k) =>
    ambLlavor(`G${tk}|equacions|s0-q${k}`, () =>
      MathEngine.generateEquation(k, {
        nivell,
        totalOperations,
        formes: u.get("formes"),
        pur: k % 2 === 0,
        graduada: true,
        curtes,
      })
    )
  );
}
const signe = (v) => (v < 0 ? "−" : "+");
const sense1 = (v) => (Math.abs(v) === 1 ? "" : String(Math.abs(v)));
function terme(t) {
  if (t.k === "x") return [signe(t.c), sense1(t.c) + "x"];
  if (t.k === "n") return [signe(t.v), String(Math.abs(t.v))];
  if (t.k === "p") return [signe(t.c), `${sense1(t.c)}(x ${signe(t.n)} ${Math.abs(t.n)})`];
  const ax = (t.a < 0 ? "−" : "") + sense1(t.a) + "x";
  return [signe(t.s), (t.b ? `(${ax} ${signe(t.b)} ${Math.abs(t.b)})` : ax) + "/" + t.d];
}
const escriu = (ts) =>
  ts
    .map(terme)
    .map(([s, c], i) => (i ? ` ${s} ${c}` : (s === "−" ? "−" : "") + c))
    .join("");
const textEquacio = (q) =>
  (q.swapInitial ? [q.dispRight, q.dispLeft] : [q.dispLeft, q.dispRight]).map(escriu).join(" = ");
function provaRefes() {
  const tk = process.argv[3] || "ABCD1234";
  for (const id of ["un-pas", "dos-passos", "n2", "n3", "n4", "n5"]) {
    const rec = K.R.get("op.equacions." + id);
    console.log(`${rec.id.padEnd(24)} ${refes(tk, rec.url).map(textEquacio).join("   ")}`);
  }
}

// ------------------------------------------------------------------------------------- when to propose the example of a slip
/** One slip of the student, question after question: { dia, errada, neta }. «neta»: right at the first attempt. */
export const repeteix = (o) =>
  new Set(o.filter((x) => x.errada).map((x) => x.dia)).size >= 2 &&
  !(o.length >= 2 && o.slice(-2).every((x) => x.neta));
function provaRegla() {
  // one slip for each step: the best case for any rule that looks for a repeated one
  const LLOC = { 1: "dividir", 2: "passar", 3: "passar", 4: "parèntesi", 5: "denominador", 6: "menys" };
  const compta = { alumnes: 0, comptant: 0, jaLiSurt: 0, barreja: 0 };
  for (let k = 0; compta.alumnes < 360; k++) {
    const c = A.creaAran(noms[k % noms.length], "equacions", 41 * k + 3, K);
    for (const d of DIES) {
      if (d > FINS) break;
      for (const _ of c.dia(d));
    }
    if (!c.m.sessions.length) continue;
    compta.alumnes++;
    const per = {};
    for (const s of c.m.sessions)
      for (const d of s.done || []) {
        if (!/^op\.equacions\.(un-pas|dos-passos|n[2-5])$/.test(d.resource) || d.atzar) continue;
        for (const p of d.preguntes || [])
          if (LLOC[p.nivell]) {
            const neta = p.encert && p.intents === 1;
            (per[LLOC[p.nivell]] ||= []).push({ dia: s.day, errada: !neta, neta });
          }
      }
    const errades = (o) => o.filter((x) => x.errada).length;
    const o = Object.values(per).sort((a, b) => errades(b) - errades(a))[0];
    if (!o || errades(o) < 2) continue;
    compta.comptant++;
    if (o.slice(-2).every((x) => x.neta)) compta.jaLiSurt++;
    if (repeteix(o)) compta.barreja++;
  }
  console.log(
    `${compta.alumnes} alumnes simulats. Comptant només errades (2 o més): ${compta.comptant} propostes, ${compta.jaLiSurt} d'una cosa que ja els surt. Mirant també els encerts: ${compta.barreja}.`
  );
}

const QUE = {
  enllac: provaEnllac,
  equacio: provaEquacio,
  classe: provaClasse,
  refes: provaRefes,
  regla: provaRegla,
}[process.argv[2]];
if (!QUE)
  console.log(
    'ÚS: node tools/indicacions/prova.mjs enllac | equacio ["3(x − 2) = 2x + 5" …] | classe | refes [testimoni] | regla'
  );
else await QUE();
