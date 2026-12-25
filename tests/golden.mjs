/**
 * tests/golden.mjs — golden node-path traces (OPTIMIZATION.md, task G1): the proof that an engine refactor changed no
 * behaviour. It replays seeded walks of the three dialogs (every topic, every starting level, the usual situations of a
 * season, the maintenance visits) and, for every session, records
 *   · `cami`: the path (dialog nodes visited, what came back from every activity, the answer taken at every turn);
 *   · `h`: a hash chained over EVERYTHING the student is shown (every screen item of conversation.torn) and over the
 *     learner model after every step (JSON with the keys sorted: the order objects are built in does not matter), so a difference anywhere in a walk, not only at its end, changes it.
 * The result is compared, byte for byte, with tests/fixtures/golden.json; the page version it holds, and why it was last
 * rewritten, are in tests/fixtures/registre.json.
 *
 * This is NOT a test of what is right (tests/promeses.mjs and tests/capitols.mjs are); it only says «the same as before».
 * So the fixture is regenerated only when a change of behaviour is intended and approved: `node tests/golden.mjs --escriu`.
 * It is part of tests/run-all.js, so of the upload gate (David's decision, 2026-12-21, PLAN G1-a): a ZIP that changes
 * behaviour on purpose rewrites the fixture in the same ZIP, updates tests/fixtures/registre.json and says in its
 * CHANGELOG entry how many sessions changed (tests/informe-fixat.mjs already worked that way).
 *
 * The scenarios and the walker are a frozen copy of the skeleton of tests/promeses.mjs (without its invariants): this file
 * does not follow that one's edits. It was edited in version 117, when the dialogs' `pas` key became a rule
 * (`.pas` → `C.pasDe`), with the traces unchanged, and in version 157, for the flexible first activity (`primera`: its
 * results at the first day, and part 4). Seeds: mulberry32, seed s0, s0+1…, as there. Nothing here reads the clock or
 * Math.random.
 *
 * ÚS: node tests/golden.mjs            compare with the fixture (exit 1 and the first differences if they differ)
 *     node tests/golden.mjs --escriu   rewrite the fixture
 *     GOLDEN_N=<walks per start>       default 8 (the fixture holds the figure it was made with: set it only with --escriu)
 */
import fs from "node:fs";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const FIXTURE = new URL("./fixtures/golden.json", import.meta.url);
const REG = llegeix("tests/fixtures/registre.json").fixtures["golden.json"];
// run by hand (node tests/golden.mjs) or imported by tests/run-all.js, which must not be ended by process.exit
const DIRECTE = !!process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
const falla = (msg) => {
  if (DIRECTE) {
    console.error(msg);
    process.exit(1);
  }
  throw new Error(msg);
};
const DS = {
  "primer-dia": llegeix("content/dialogs/primer-dia.json"),
  capitol: llegeix("content/dialogs/capitol.json"),
  manteniment: llegeix("content/dialogs/manteniment.json"),
};
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
const DIA = "2027-02-15";
const ctx = { day: DIA, ara: Date.parse(DIA) + 17 * 3600e3, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS };
const MAX = 70;

const q = (bona, extra = {}) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis: [], bona, segons: 40, ...extra });
const tanda = (n, bones, durada = 40 * n) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < bones)), durada, visible: durada, pauses: [] });
const atzar = (n) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < 1, { segons: 3 })), durada: 3 * n + 2, visible: 3 * n, pauses: [] });
const i0 = (ps) => {
  const f = ps.findIndex((p) => !p.bona);
  return f < 0 ? ps : ps.slice(0, f + 1);
};
/** A level test that passes its first `k` steps. */
function prova(escala, k) {
  const pe = escala.provaEscala;
  const passos = pe ? pe.passos : [1, 2, 3, 4, 5];
  const per = (i) => (pe && Array.isArray(pe.perPas) ? pe.perPas[i] : (pe && pe.perPas) || 3);
  const preguntes = [];
  for (let i = 0; i < passos.length && i <= k; i++) for (let j = 0; j < per(i); j++) preguntes.push(q(i < k, { nivell: passos[i] }));
  return { font: "web", preguntes: i0(preguntes), durada: 400, visible: 390, pauses: [] };
}

/** A flexible first activity: `passos`, a letter a step (s surt, r recuperat, d diu, t treball; the rest are not known). */
const VISTOS = { s: "surt", r: "recuperat", d: "diu", t: "treball" };
function primera(escala, passos) {
  const quants = R.get(escala.primera.recurs).skills.length;
  const ps = Array.from({ length: quants }, (_, i) => VISTOS[passos[i]] || "nose");
  const lloc = ps.indexOf("treball") + 1 || quants + 1;
  const mirats = ps.flatMap((p, i) => (p === "recuperat" || p === "treball" ? [i + 1] : []));
  const preguntes = ps.slice(0, lloc).flatMap((p, i) => (p === "diu" ? [] : [q(p !== "treball", { nivell: i + 1 })]));
  return { font: "web", preguntes, durada: 400, visible: 390, pauses: [], primera: { lloc, passos: ps, mirats, explicacions: mirats.map((pas) => ({ pas, diu: "clar" })), paraula: { a: 2, b: 1, dites: 0, certes: 0, mitges: 0 } } };
}

/** What can come back from the activity on screen (the order matters: the seeded draw indexes into it). */
function retorns(D, it, m) {
  const r = R.get(it.resource);
  const rar = !((m.avui && m.avui.repetides) || []).length ? [{ score: 0.5, font: "web" }] : [];
  if (!r.returns) return [{ answer: "fet" }, { answer: "no" }, "araNo", ...rar];
  const t = m.temporada && temes.get(m.temporada.tema);
  const pas = D.nodes[m.convo.node] && C.pasDe(D.nodes[m.convo.node]);
  // (as many as a level test's, so the draws after it stay where they were)
  if (t && t.primera && it.resource === t.primera.recurs) return [primera(t, "t"), primera(t, "srt"), primera(t, "sdsrss"), { score: 1, font: "alumne" }, "araNo"];
  if (t && (pas === "prova" || pas === "final" || it.resource === t.prova)) {
    const n = (t.provaEscala ? t.provaEscala.passos : [1, 2, 3, 4, 5]).length;
    const poques = r.minim ? [{ ...prova(t, 0), preguntes: [] }] : [];
    return [prova(t, 0), prova(t, 1), prova(t, n), { score: 1, font: "alumne" }, "araNo", ...poques];
  }
  const n = r.repas ? 3 : r.minim || 5;
  const avui = (m.avui && m.avui.done) || [];
  const aCop = !avui.some((d) => d.atzar);
  return [
    tanda(n, n),
    tanda(n, n - 1),
    tanda(n, 1),
    tanda(n, 1, 900),
    tanda(n, n, 900),
    { score: 0.4, font: "alumne" },
    "araNo",
    ...(r.minim && !(m.convo && m.convo.parcial) ? [tanda(r.minim - 1, 0)] : []),
    ...(aCop ? [atzar(n)] : []),
  ];
}

function llavor(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const etiqueta = (res) =>
  res === "araNo" ? "ara no" : res.answer || (res.font === "alumne" ? "diu" : !res.preguntes ? "sense resultat"
    : `${res.preguntes.filter((p) => p.bona).length}/${res.preguntes.length}${res.durada >= 600 ? " lenta" : ""}`);

// JSON with the keys of every object sorted: a refactor that builds an object in another order changes nothing the student
// or the model can tell, so it must not change the hash either (arrays keep their order: that one does matter)
const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v));

const sessions = []; // { nom, cami, h }
const nodesVists = new Set(); // "dialog:node"
const respostes = new Set(); // "dialog:node → option text"

/** One session to its end, every choice drawn by `rnd`; recorded in `sessions`. */
function sessio(m, rnd, nom) {
  const cami = [];
  const hash = crypto.createHash("sha256");
  const veu = (x) => hash.update(canon(x) + "\n");
  const fi = () => sessions.push({ nom, cami: cami.join(" → "), h: hash.digest("hex").slice(0, 20) });
  for (let k = 0; k <= MAX; k++) {
    const D = DS[m.convo.dialog];
    const it = C.torn(D, R, m, temes);
    const node = m.convo.node;
    const lloc = `${m.convo.dialog === "capitol" ? "" : m.convo.dialog + ":"}${node}`;
    nodesVists.add(`${m.convo.dialog}:${node}`);
    veu(it);
    veu(m);
    if (it.t === "end") {
      cami.push(lloc + " ■");
      fi();
      return m;
    }
    cami.push(lloc);
    if (it.t === "activity") {
      const rs = retorns(D, it, m);
      const res = rs[Math.floor(rnd() * rs.length)];
      const obert = C.obre(D, R, m, "ABCD2345");
      m = res === "araNo" ? C.rebutja(D, obert, ctx) : C.retorn(D, R, obert, res, ctx);
      cami.push(`[${etiqueta(res)}]`);
      continue;
    }
    const i = Math.floor(rnd() * it.options.length);
    const n = D.nodes[node];
    const opt = n.options && n.options.length === it.options.length ? n.options[i] : { text: it.options[i].text };
    respostes.add(`${m.convo.dialog}:${node} → ${opt.text}`);
    cami.push(`(${i})`); // the index, not the words: the words are in the hash, the node says which turn it is
    m = C.tria(D, m, i, ctx);
  }
  cami.push("… MASSA TORNS");
  fi();
  return m;
}

// A season of `t` started on 2027-01-11 at `inicial`, in one of the situations of a chapter.
function temporada(t, inicial, cas) {
  let m = T.durada(T.fixaInicial(T.comenca(nouModel(), t.id, "2027-01-11"), inicial, t, "2027-01-11"), 6);
  m.profile.docent = "professora";
  const ok = [{ day: "2026-12-01", r: "ok" }, { day: "2026-12-02", r: "ok" }];
  if (cas === "darrer") m.temporada.fets = Array.from({ length: 5 }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
  else m.temporada.fets = [{ day: "2027-01-12", minuts: 20, talls: 0 }];
  if (cas === "senseDocent") delete m.profile.docent;
  const dominats = { repas: inicial + 1, embranzida: inicial, complet: T.maxim(t), gairebe: T.maxim(t) - 1 }[cas] || 0;
  for (const l of t.nivells.filter((x) => x.n >= 1 && x.n <= dominats)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [...ok], errs: {} };
  const nivell = t.nivells.find((l) => l.n === T.nivellActual(m, t));
  if (nivell && ["fluix", "desviat", "embranzida"].includes(cas)) {
    const k = cas === "embranzida" ? T.TANDES_EMBRANZIDA : T.TANDES_FLUIXES;
    for (const s of nivell.skills) m.skills[s] = { st: "gap", hyp: null, self: null, ev: Array.from({ length: k }, (_, i) => ({ day: `2027-02-0${2 + i}`, r: "gap" })), errs: {} };
    for (const id of T.pissarres(nivell)) m.sessions.push({ day: "2027-01-12", done: [{ resource: id, answer: "fet" }], temporada: m.temporada.n });
    if (cas === "embranzida") m.temporada.comprovats = [nivell.n];
    if (cas === "desviat" && nivell.prerequisit) {
      const r = R.get(nivell.prerequisit);
      m = T.comprovat(m, { nivell: nivell.n, resource: r.id, skills: r.skills, nom: "" }, true, "2027-02-10");
    }
  }
  return m;
}

const N = Number(process.env.GOLDEN_N || 8); // walks per start: with 8 the walks reach every turn the walks of tests/promeses.mjs can
let s0 = 1;
let inicis = 0;
const recorre = (fes, n = N) => {
  inicis++;
  for (let k = 0; k < n; k++) fes(llavor(s0++));
};
// 1. The first day of a new student: one start, so many walks (as tests/promeses.mjs) to reach every answer
recorre((rnd) => sessio(C.inicia(DS["primer-dia"], nouModel(), ctx), rnd, "primer-dia"), 40);
// 2. The chapters of every topic, from every start, in every situation; then the next two days
for (const t of temes.values())
  for (let inicial = 0; inicial < T.maxim(t); inicial++)
    for (const cas of ["", "fluix", "desviat", "repas", "darrer", "embranzida", "complet", "gairebe", "senseDocent"]) {
      const nom = `${t.id}:${inicial}:${cas || "normal"}`;
      recorre((rnd) => {
        let m = temporada(t, inicial, cas);
        for (const d of [DIA, "2027-02-16", "2027-02-17"]) {
          const c = { ...ctx, day: d, ara: Date.parse(d) + 17 * 3600e3 };
          m = sessio(C.inicia(C.triaDialeg(DS, m, d), m, c), rnd, `${nom} ${d}`);
          m = { ...m, avui: null, convo: null, pending: null };
          if (!m.temporada) break;
        }
      });
    }
// 3. A finished topic: the maintenance visits
const domina = (m, t, dies) => {
  for (const l of t.nivells.filter((x) => x.n >= 1))
    for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: dies.map((day) => ({ day, r: "ok" })), errs: {} };
};
for (const t of temes.values())
  for (const cas of ["vell", "recent", "tots"])
    recorre((rnd) => {
      const m = nouModel();
      m.profile = { curs: "3eso", calc: null, itinerari: null, docent: "professora" };
      for (const u of cas === "tots" ? temes.values() : [t]) domina(m, u, cas === "recent" ? ["2027-02-13", "2027-02-14"] : ["2026-12-01", "2026-12-02"]);
      m.acabat = { tema: t.id, day: "2027-01-13" };
      if (cas === "recent") m.sessions = [{ day: "2027-02-14", done: [{ resource: "repas.full5.problemes.equacions", ...tanda(5, 5) }] }];
      sessio(C.inicia(C.triaDialeg(DS, m, DIA), m, ctx), rnd, `${t.id}:acabat:${cas}`);
    });

// 4. A season begun with the flexible first activity: from every step, all below it known, the last two recovered, or only said
for (const t of temes.values())
  for (let k = 0; t.primera && k <= R.get(t.primera.recurs).skills.length; k++)
    for (const [cas, sota] of [["surt", "ssssss"], ["recuperat", "ssssss".slice(0, Math.max(0, k - 2)) + "rr"], ["diu", "ssssss".slice(0, Math.max(0, k - 2)) + "ds"]])
      recorre((rnd) => {
        const { primera: p } = primera(t, sota.slice(0, k) + "t");
        let m = T.durada(T.fixaInicial(T.comenca(nouModel(), t.id, "2027-02-14"), p.lloc - 1, t, "2027-02-14", p), 6);
        m.profile.docent = "professora";
        m.temporada.fets = [{ day: "2027-02-14", minuts: 20, talls: 0 }];
        for (const d of [DIA, "2027-02-16", "2027-02-17"]) {
          const c = { ...ctx, day: d, ara: Date.parse(d) + 17 * 3600e3 };
          m = sessio(C.inicia(C.triaDialeg(DS, m, d), m, c), rnd, `${t.id}:primera:${cas}:${k} ${d}`);
          m = { ...m, avui: null, convo: null, pending: null };
          if (!m.temporada) break;
        }
      });

// Coverage, so that nobody mistakes a thin fixture for a wide one.
const totsNodes = Object.entries(DS).flatMap(([id, D]) => Object.keys(D.nodes).map((k) => `${id}:${k}`));
const totesResp = Object.entries(DS).flatMap(([id, D]) => Object.entries(D.nodes).flatMap(([k, n]) => (n.options || []).map((o) => `${id}:${k} → ${o.text}`)));
const resum = {
  format: 1,
  nota: "Golden traces (tests/golden.mjs); the page version they hold is in tests/fixtures/registre.json. Regenerate only for an approved change of behaviour.",
  caminsPerInici: N, // (40 for the first day, which has one start)
  inicis,
  sessions: sessions.length,
  nodes: `${nodesVists.size} of ${totsNodes.length} visited`,
  respostes: `${totesResp.filter((a) => respostes.has(a)).length} of ${totesResp.length} taken`,
  nodesSenseVisitar: totsNodes.filter((k) => !nodesVists.has(k)),
  respostesSenseTriar: totesResp.filter((a) => !respostes.has(a)),
};
const text = '{\n"resum": ' + JSON.stringify(resum, null, 1) + ',\n"sessions": [\n' + sessions.map((s) => JSON.stringify(s)).join(",\n") + "\n]\n}\n";

if (process.argv.includes("--escriu")) {
  fs.writeFileSync(FIXTURE, text);
  console.log(`Fixture escrit: ${sessions.length} sessions de ${inicis} inicis (${(text.length / 1024).toFixed(0)} KB); nodes ${resum.nodes}.`);
  process.exit(0);
}

if (!fs.existsSync(FIXTURE)) falla("✗ golden: no hi ha tests/fixtures/golden.json (node tests/golden.mjs --escriu)");
const antic = fs.readFileSync(FIXTURE, "utf8");
if (antic === text) {
  console.log(`Golden correcte: ${sessions.length} sessions de ${inicis} inicis idèntiques byte a byte a la fixture (versió ${REG.versio}; nodes ${resum.nodes}).`);
} else {
  // Not identical: say where it starts to differ.
  const vell = JSON.parse(antic).sessions;
  const lines = [];
  const talla = (s) => (s.length > 230 ? s.slice(0, 115) + " … " + s.slice(-110) : s);
  for (let i = 0; i < Math.max(vell.length, sessions.length) && lines.length < 8; i++) {
    const a = vell[i], b = sessions[i];
    if (a && b && a.nom === b.nom && a.cami === b.cami && a.h === b.h) continue;
    if (!a || !b) { lines.push(`sessió ${i}: ${a ? "falta ara" : "nova"}: ${(a || b).nom}`); continue; }
    const pa = a.cami.split(" → "), pb = b.cami.split(" → ");
    let j = 0;
    while (j < pa.length && j < pb.length && pa[j] === pb[j]) j++;
    lines.push(
      a.nom !== b.nom ? `sessió ${i}: era «${a.nom}», ara «${b.nom}» (l'ordre o el nombre de passejades ha canviat)`
      : a.cami !== b.cami ? `${b.nom}: el camí es separa al pas ${j + 1}\n      era:  ${talla(pa.slice(Math.max(0, j - 2), j + 3).join(" → "))}\n      ara:  ${talla(pb.slice(Math.max(0, j - 2), j + 3).join(" → "))}`
      : `${b.nom}: mateix camí, però el que veu l'alumne o el model difereix (hash ${a.h} → ${b.h})`);
  }
  falla(`✗ golden: les traces ja no coincideixen amb la fixture (versió ${REG.versio}; ${sessions.length} sessions ara, ${vell.length} abans). Primeres diferències:\n  ✗ ${lines.join("\n  ✗ ")}`);
}
