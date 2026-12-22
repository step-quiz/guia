/**
 * tests/opcions.mjs — the multiple-choice questions of repas in the chapters (David's review «Encaix de repas»,
 * 2026-12-18: E2–E6, E8, E10). repas/preguntes.html shows one question at a time with its four options in view and
 * ONE attempt (E3: the exception to «two attempts», since with four options a second try is a guess among three).
 *   · E4: they never make a level mastered nor take it away: all well done "hold", anything else "learn";
 *   · E6: a level's spaced reviews alternate, operacions then its questions; one wrong question: operacions next;
 *   · E5: the warm-up, 2 questions of a mastered level before the day's plan, once a week at most, never the season's
 *     first day, never on a day with a review due or the day's choice; no evidence;
 *   · E10: one moment of questions a session at most;
 *   · E8: the same code in 2 questions of a season starts the detour to its prerequisite (`errorsOpcions`).
 * ÚS: node tests/opcions.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";
import { accepta, tradueix, index, llegeix as llegeixRetorn, escriu } from "../js/io/retorn.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DC = llegeix("content/dialogs/capitol.json");
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t]));
// Since the review «Coherència» (P2, 2026-12-18) Equacions' levels 1 and 2 have no multiple-choice questions (no repas
// item has their form). The mechanism is tested on a copy of the ladder that gives them some: fixtures with the shape
// of levels 4 and 5's resources.
for (const [id, de] of [
  ["repas.q.equacions.1", "repas.q.equacions.4"],
  ["repas.q.equacions.1.escalfa", "repas.q.equacions.4.escalfa"],
  ["repas.q.equacions.2", "repas.q.equacions.5"],
  ["repas.q.equacions.2.escalfa", "repas.q.equacions.5.escalfa"],
])
  R.set(id, { ...R.get(de), id });
{
  const real = temes.get("equacions");
  temes.set("equacions", {
    ...real,
    nivells: real.nivells.map((l) =>
      l.n === 1 || l.n === 2 ? { ...l, opcions: { repas: `repas.q.equacions.${l.n}`, escalfa: `repas.q.equacions.${l.n}.escalfa` } } : l
    ),
  });
}
const eq = temes.get("equacions");
const ctx = { day: "2027-02-15", ara: 1, temes, R, pausaConversa: RJ.pausaConversa };
const dia = (d) => ({ ...ctx, day: d, ara: Date.parse(d) });
let casos = 0;

const q = (bona, intents = 1, codis = []) => ({ encert: bona, intents, ajuda: false, errors: [], codis, bona, segons: 20 });
const tanda = (bones, n = 5) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < bones)), durada: n * 40 + 10, visible: n * 40, pauses: [] });
const opcions = (bones, n = 3, codis = []) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < bones, 1, i < bones ? [] : codis)), durada: n * 20 + 5, visible: n * 20, pauses: [] });
const vist = { answer: "fet" };
const ok = (d) => ({ day: d, r: "ok" });

/** A season of equations started on 11 January at level 0, with `dominats` levels mastered by two sets. */
function temporada(dominats = 1, ev = [ok("2027-02-01"), ok("2027-02-02")]) {
  const m = T.durada(T.fixaInicial(T.comenca(nouModel(), "equacions", "2027-01-11"), 0, eq, "2027-01-11"), 6);
  m.profile.docent = "professora";
  for (const l of eq.nivells.filter((l) => l.n >= 1 && l.n <= dominats))
    for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [...ev], errs: {} };
  return m;
}
/** One day, as tests/capitols.mjs unDia: every turn its first option, «M'és igual» at the day's choice. */
function unDia(m, respon, c, v = []) {
  m = C.inicia(DC, m, c);
  m = C.tria(DC, C.tria(DC, m, 0, c), 0, c); // «Continuem», 15 minuts
  for (let k = 0; k < 25; k++) {
    const it = C.torn(DC, R, m, temes);
    v.push(it);
    if (it.t === "end") return m;
    if (it.t === "activity") {
      const res = m.convo.pla && m.convo.pla.suposat ? "araNo" : respon(it);
      const obert = C.obre(DC, R, m, "ABCD2345");
      m = res === "araNo" ? C.rebutja(DC, obert, c) : C.retorn(DC, R, obert, res, c);
    } else m = C.tria(DC, m, it.node === "triaDia" ? 2 : 0, c);
  }
  throw new Error("el dia no s'acaba");
}
const acts = (v) => v.filter((it) => it.t === "activity" && !it.suposat).map((it) => it.resource);
const un = (m) => m.skills["alg.eq1.un-pas"];

// E2/E3: what repas/preguntes.html sends back is read as any return of repas: one attempt, the option's error code
{
  const idx = index(llegeix("content/errors.json").errors);
  const ret = { tk: "ABCD2345", act: "preguntes", durada: 50, visible: 48, pauses: [],
    preguntes: [{ encert: false, intents: 1, ajuda: false, segons: 20, id: "76a", errors: ["SIGNE_FINAL"] }, { encert: true, intents: 1, ajuda: false, segons: 12, id: "77b" }] };
  // read as the page reads it (#r1.repas.<base64url JSON>), then accepted for the activity open now
  const llegit = llegeixRetorn(escriu("repas", ret));
  assert.ok(llegit && llegit.app === "repas" && llegit.act === "preguntes", "el retorn es llegeix");
  const model = { pending: { token: "ABCD2345", node: "repas", resource: "repas.q.equacions.1" } };
  assert.deepEqual(accepta(model, { node: "repas", resource: "repas.q.equacions.1" }, R, llegit), { ok: true, obre: false }, "act «preguntes» acceptat");
  const res = tradueix(llegit, idx);
  assert.deepEqual(res.preguntes.map((p) => [p.id, p.bona, p.codis]), [["76a", false, ["ENT_SIGNE_SUMA"]], ["77b", true, []]]);
  casos++;
}

// E6 + E4: operacions, then the questions, then operacions; the questions all well done only «hold»
{
  const respon = (bones) => (it) => (!it.returns ? vist : R.get(it.resource).opcions ? opcions(bones) : R.get(it.resource).repas ? tanda(3, 3) : tanda(5));
  let v = [];
  let m = unDia(temporada(), respon(3), dia("2027-02-04"), v);
  assert.equal(acts(v).at(-1), "op.equacions.un-pas.repas", "el primer repàs: operacions");
  assert.deepEqual(T.repasDe(un(m)), { darrer: "2027-02-04", interval: 7 });
  v = [];
  m = unDia(m, respon(3), dia("2027-02-11"), v);
  const ara = acts(v);
  assert.ok(ara.includes("repas.q.equacions.1"), `el segon: preguntes d'opcions (${ara.join(", ")})`);
  assert.ok(!ara.some((r) => R.get(r).escalfa), "un dia de repàs no té escalfament (E10)");
  assert.deepEqual([un(m).ev.at(-1), un(m).st], [{ day: "2027-02-11", r: "hold" }, "mastered"], "3 de 3: confirma, no avança (E4)");
  assert.deepEqual(T.repasDe(un(m)), { darrer: "2027-02-11", interval: 7 }, "el mateix interval");
  assert.ok(!un(m).ev.some((e) => e.day === "2027-02-11" && (e.r === "ok" || e.r === "gap")), "mai ok ni gap");
  // (on the 18th level 2, mastered meanwhile, is the more overdue: one review a session, its first one operacions)
  v = [];
  m = unDia(m, respon(3), dia("2027-02-18"), v);
  assert.ok(acts(v).includes("op.equacions.dos-passos.repas"), "el nivell 2: el seu primer repàs, d'operacions");
  // the third review of level 1, whichever day it comes (one review a session: the most overdue first): operacions
  let tercer = null;
  for (let d = 19; d <= 28 && !tercer; d++) {
    v = [];
    m = unDia(m, respon(3), dia(`2027-02-${d}`), v);
    tercer = acts(v).find((r) => r === "op.equacions.un-pas.repas" || r === "repas.q.equacions.1") || null;
  }
  assert.equal(tercer, "op.equacions.un-pas.repas", "el tercer del nivell 1: operacions");
  casos++;
}

// E6: one question wrong: «learn», the level still mastered and still due: operacions at the next session
{
  const respon = (it) => (!it.returns ? vist : R.get(it.resource).opcions ? opcions(2) : R.get(it.resource).repas ? tanda(3, 3) : tanda(5));
  let m = unDia(temporada(), respon, dia("2027-02-04"));
  let v = [];
  m = unDia(m, respon, dia("2027-02-11"), v);
  assert.ok(acts(v).includes("repas.q.equacions.1"));
  assert.deepEqual([un(m).ev.at(-1).r, un(m).st, T.repasDe(un(m)).darrer], ["learn", "mastered", "2027-02-04"]);
  assert.ok(v.some((it) => it.node === "repasMig"), "2 de 3: «Gairebé tot bé»");
  v = [];
  m = unDia(m, respon, dia("2027-02-12"), v);
  assert.ok(acts(v).includes("op.equacions.un-pas.repas"), "l'endemà, el repàs d'operacions");
  casos++;
}

// E10: with questions done today already, the review is operacions
{
  const m = temporada();
  m.avui = { day: "2027-02-11", done: [{ resource: "repas.q.equacions.1.escalfa", preguntes: [q(true), q(true)] }] };
  m.sessions = [{ day: "2027-02-04", done: [{ resource: "op.equacions.un-pas.repas", preguntes: [q(true), q(true), q(true)] }] }];
  const rev = { nivell: 1, recurs: "op.equacions.un-pas.repas", skills: ["alg.eq1.un-pas"] };
  assert.equal(T.recursRepas(m, eq, rev, R), "op.equacions.un-pas.repas");
  m.avui.done = [];
  assert.equal(T.recursRepas(m, eq, rev, R), "repas.q.equacions.1");
  assert.equal(T.opcionsAvui({ avui: { done: [{ resource: "repas.q.equacions.1", preguntes: [q(1), q(1), q(0)] }] } }, R), 3);
  assert.ok(T.OPCIONS_SESSIO >= 3 && R.get("repas.q.equacions.1").url.endsWith("&n=3") && R.get("repas.q.equacions.1.escalfa").url.endsWith("&n=2"));
  casos++;
}

// E5: the warm-up: a day with no review due and no day's choice; once a week; never the season's first day
{
  // level 1 reviewed on 4 February (interval 7: due on the 11th); level 2 is the level of the day, already started
  const base = () => {
    const m = temporada(1, [ok("2027-02-01"), ok("2027-02-02"), ok("2027-02-04")]);
    for (const s of eq.nivells.find((l) => l.n === 2).skills) m.skills[s] = { st: "learning", hyp: null, self: null, ev: [{ day: "2027-02-05", r: "gap" }], errs: {} };
    return m;
  };
  assert.deepEqual(T.escalfament(base(), eq, R, "2027-02-08"), { nivell: 1, recurs: "repas.q.equacions.1.escalfa" });
  assert.equal(T.escalfament(base(), eq, R, "2027-01-11"), null, "mai el primer dia de la temporada");
  assert.equal(T.escalfament(base(), eq, R, "2027-02-11"), null, "un dia de repàs, no");
  const respon = (it) => (!it.returns ? vist : R.get(it.resource).opcions ? opcions(1, 2) : tanda(3));
  let v = [];
  let m = unDia(base(), respon, dia("2027-02-08"), v);
  assert.equal(acts(v)[0], "repas.q.equacions.1.escalfa", "abans del pla del dia");
  assert.equal(v.find((it) => it.node === "escalfa").text, "Per començar, et faig dues preguntes ràpides.");
  assert.deepEqual(T.repasDe(un(m)), { darrer: "2027-02-04", interval: 7 }, "sense evidència: no ajorna el repàs");
  assert.equal(un(m).ev.length, 3);
  assert.ok(!m.sessions.at(-1).plantat, "un escalfament no és el pla del dia");
  v = [];
  m = unDia(m, respon, dia("2027-02-10"), v);
  assert.ok(!acts(v).some((r) => R.get(r).escalfa), "com a molt un cop per setmana");
  // «Ara no» to the warm-up goes on to the day's plan, and is not leaving the plan
  v = [];
  m = unDia(base(), (it) => (R.get(it.resource).escalfa ? "araNo" : !it.returns ? vist : tanda(3)), dia("2027-02-08"), v);
  assert.ok(acts(v).length > 1 && !m.sessions.at(-1).plantat);
  casos++;
}

// E8: the same code in 2 questions of the season: the detour to its prerequisite, once a code
{
  const m = temporada(2);
  m.sessions = [{ day: "2027-02-04", done: [{ resource: "repas.q.equacions.1", preguntes: [q(false, 1, ["ENT_SIGNE_SUMA"]), q(true), q(true)] }] }];
  m.avui = { day: "2027-02-11", done: [] };
  assert.equal(T.errorOpcions(m, eq, R, 3, "2027-02-11"), m, "un cop no n'hi ha prou");
  m.avui.done = [{ resource: "repas.q.equacions.2", preguntes: [q(false, 1, ["ENT_SIGNE_SUMA", "GEN_CALCUL"]), q(true), q(true)] }];
  const d = T.errorOpcions(m, eq, R, 3, "2027-02-11");
  assert.deepEqual([d.temporada.desviacio.recurs, d.temporada.desviacio.codi, d.temporada.desviacio.nom, d.temporada.errorsOpcions],
    ["op.enters.n1", "ENT_SIGNE_SUMA", "les operacions amb nombres negatius", ["ENT_SIGNE_SUMA"]]);
  // once a code a season; operacions sets do not count
  const fet = { ...d, temporada: { ...d.temporada, desviacio: null } };
  assert.equal(T.errorOpcions(fet, eq, R, 3, "2027-02-11"), fet);
  const op = { ...m, avui: { day: "2027-02-11", done: [{ resource: "op.equacions.dos-passos", preguntes: [q(false, 1, ["ENT_SIGNE_SUMA"])] }] } };
  assert.equal(T.errorOpcions(op, eq, R, 3, "2027-02-11"), op);
  // through the conversation: a review of questions with the code a second time starts the detour
  const respon = (it) => (!it.returns ? vist : R.get(it.resource).opcions ? opcions(2, 3, ["ENT_SIGNE_SUMA"]) : R.get(it.resource).repas ? tanda(3, 3) : tanda(5));
  let s = unDia(temporada(), respon, dia("2027-02-04"));
  s.sessions.at(-1).done.push({ resource: "repas.q.equacions.1.escalfa", preguntes: [q(false, 1, ["ENT_SIGNE_SUMA"]), q(true)] });
  s = unDia(s, respon, dia("2027-02-11"));
  assert.equal(s.temporada.desviacio && s.temporada.desviacio.recurs, "op.enters.n1");
  casos++;
}

console.log(`Preguntes d'opcions correctes: ${casos} grups (retorn d'un sol intent, repàs alternat, mai no fan dominar, escalfament, una vegada per sessió, el detector d'errors).`);
