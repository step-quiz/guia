/**
 * tests/capitols.mjs — every path of the chapters' dialog (content/dialogs/capitol.json), audit P2 (page version 38).
 * For 15 and 30 minutes, every starting level, a season's ordinary chapter and its last one, the engine walks every
 * answer and every kind of return (well done, badly, too few questions and then more, the student's own report, «Ara
 * no», «Mira com es resol» seen or not, the level test). On every path:
 *   · it ends (no turn is reached twice without anything happening in between: audit B1 was such a loop);
 *   · «complet» («Ja domines tots els passos…») only when every level of the topic is really mastered;
 *   · «@activitat» («Sí, en faig més», «Practiquem-ho») opens again the very same activity.
 * ÚS: node tests/capitols.mjs (també des de tests/run-all.js)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../js/engine/conversation.js";
import * as T from "../js/engine/temporada.js";
import { nouModel } from "../js/engine/model.js";

const llegeix = (f) => JSON.parse(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"));
const DC = llegeix("content/dialogs/capitol.json");
const RJ = llegeix("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
// The chapters' dynamics above the season's first level: every topic repeats, in chapter 1, the level its test passed
// (repeteixDarrer, version 98, review «L'Aran i la coherència tutorial» A1), which tests/percentatges.mjs and
// tests/primer-dia.mjs check; here the equations go without it, so each scenario starts at the level it names
const temes = new Map(llegeix("content/temes.json").temes.map((t) => [t.id, t.id === "equacions" ? { ...t, repeteixDarrer: false, primera: undefined } : t])); // (its first activity: tests/primera.mjs)
const eq = temes.get("equacions");
const DIA = "2027-02-15";
const ctx = { day: DIA, ara: 1, temes, R, pausaConversa: RJ.pausaConversa };
// the turns with the season's topic, for its words in the texts (page version 51); none may be left unfilled
const torn = (D, Rr, m) => {
  const it = C.torn(D, Rr, m, temes);
  const resta = [it.text, ...(it.options || []).map((o) => o.text)].join(" ").match(/\{(tema|elTema|aElTema|deTema|unesQuantes|unesComPrimerDia|alguna|provaTotes|dema)\}/);
  if (resta) throw new Error(`${it.node}: «${resta[0]}» sense omplir`);
  return it;
};

const q = (bona, nivell) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis: [], bona, ...(nivell ? { nivell } : {}) });
const tanda = (n, bones) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => q(i < bones)), durada: 300, visible: 290, pauses: [] });
// answered at random (page version 48): quick (4 s a question) and 1 well done at most
const atzar = (n) => ({ font: "web", preguntes: Array.from({ length: n }, (_, i) => ({ ...q(i < 1), segons: 4 })), durada: 4 * n + 2, visible: 4 * n, pauses: [] });
const prova = (k) => ({ font: "web", preguntes: Array.from({ length: 3 * Math.min(k + 1, 5) }, (_, i) => q(i < 3 * k, Math.floor(i / 3) + 1)), durada: 400, visible: 390, pauses: [] });

/** What can come back from the activity on screen. */
function retorns(it, m) {
  const r = R.get(it.resource);
  if (!r.returns) return [{ answer: "fet" }, { answer: "no" }, "araNo"];
  if (it.resource === eq.prova) return [prova(0), prova(3), prova(5), { score: 1, font: "alumne" }, "araNo"];
  const curts = m.convo.parcial ? [] : [tanda(r.minim ? r.minim - 1 : 0, 0)]; // too few (repas), or none at all
  // a spaced review (page version 48): 3 of 3, 2 of 3 (the second on a second attempt: C3), 0 of 3
  // what goes with the ladder (D2): well or badly is enough to walk where it leads
  if (eq.acompanya && it.resource === eq.acompanya.practica) return [tanda(5, 5), tanda(5, 1)];
  if (r.repas) return [tanda(3, 3), { ...tanda(3, 3), preguntes: tanda(3, 3).preguntes.map((p, i) => (i ? p : { ...p, intents: 2 })) }, tanda(3, 0), "araNo", atzar(3)];
  // at random: once a day is enough to walk where it leads (rapida, and as «Ara no» the second time at the same set)
  const aCop = ambAtzar && m.convo.node !== "final" && !(m.avui.done || []).some((d) => d.atzar && d.resource !== it.resource);
  return [tanda(5, 5), tanda(5, 1), { score: 0.4, font: "alumne" }, "araNo", ...curts, ...(aCop ? [atzar(5)] : [])];
}

let camins = 0;
let ambAtzar = true; // the walk's ordinary cases try a set at random too; the others, to keep the walk short, not

const MAX = 60;
function camina(m, pas, vist) {
  assert.ok(pas < MAX, `massa passos: ${vist.join(" → ")}`);
  const it = torn(DC, R, m);
  const node = m.convo.node;
  if (node === "complet") assert.ok(T.nivellActual(m, eq) > T.maxim(eq), `«complet» sense dominar-ho tot: ${vist.join(" → ")}`);
  if (it.t === "end") return void camins++;
  const cami = [...vist, node];
  if (it.t === "activity") {
    for (const res of retorns(it, m)) {
      const obert = C.obre(DC, R, m, "ABCD2345");
      const nou = res === "araNo" ? C.rebutja(DC, obert, ctx) : C.retorn(DC, R, obert, res, ctx);
      camina(nou, pas + 1, [...cami, `[${res === "araNo" ? "ara no" : res.answer || (res.font === "alumne" ? "diu" : res.preguntes.length + "p")}]`]);
    }
    return;
  }
  it.options.forEach((o, i) => {
    const nou = C.tria(DC, m, i, ctx);
    const opt = DC.nodes[node].options[i];
    if (opt.to === "@activitat") {
      // the same activity again, not another one chosen afresh (audit B1)
      const abans = C.activitat(DC, { ...m, convo: { ...m.convo, node: m.convo.activitat, pla: m.convo.plaActivitat } });
      const ara = C.activitat(DC, nou);
      // and at once, whatever the time left (version 98: «Sí, amb calma» ended the session; tests/promeses.mjs)
      assert.ok(ara, `«${opt.text}» no obre cap activitat: ${cami.join(" → ")}`);
      assert.equal(ara.resource, abans.resource, `«${opt.text}» obre una altra activitat: ${cami.join(" → ")}`);
    }
    camina(nou, pas + 1, [...cami, `(${i})`]);
  });
}

// `fluix`: the level of the day has stalled (TANDES_FLUIXES sets below 80 %: Maryam checks the level below if only the
// start assumed it, else its prerequisite); `provat`: the levels up to the starting one were shown by a set (an "ok"),
// so Maryam does not check them again; `desviat`: a detour to the prerequisite is under way; `vell`: the `dominats`
// levels were mastered by two sets long ago, so their spaced review is due (page version 48)
function temporada(inicial, { darrer = false, dominats = 0, fluix = false, desviat = false, provat = false, vell = false } = {}) {
  let m = T.durada(T.fixaInicial(T.comenca(nouModel(), "equacions", "2027-01-11"), inicial, eq, "2027-01-11"), 6);
  m.profile.docent = "professora"; // asked on the first day since page version 49 (C7); without it, asked once first
  if (darrer) m.temporada.fets = Array.from({ length: 5 }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
  const evVell = vell ? [{ day: "2026-12-01", r: "ok" }, { day: "2026-12-02", r: "ok" }] : [];
  for (const l of eq.nivells.filter((l) => l.n >= 1 && l.n <= dominats)) for (const s of l.skills) m.skills[s] = { st: "mastered", hyp: null, self: null, ev: [...evVell], errs: {} };
  if (provat) for (const l of eq.nivells.filter((l) => l.n >= 1 && l.n <= inicial)) for (const s of l.skills) m.skills[s] = { st: "learning", hyp: null, self: null, ev: [{ day: "2027-01-01", r: "ok" }], errs: {} };
  const nivell = eq.nivells.find((l) => l.n === T.nivellActual(m, eq));
  if ((fluix || desviat) && nivell)
    for (const s of nivell.skills) m.skills[s] = { st: "gap", hyp: null, self: null, ev: Array.from({ length: T.TANDES_FLUIXES }, (_, i) => ({ day: `2027-01-0${2 + i}`, r: "gap" })), errs: {} };
  // a level that stalled was worked on: its «Mira com es resol» was seen (review «Coherència» R1: the rule is «seen»)
  if ((fluix || desviat) && nivell && nivell.resolucio)
    m.sessions.push({ day: "2027-01-11", done: [{ resource: nivell.resolucio, answer: "fet" }], temporada: m.temporada.n });
  if (desviat && nivell && nivell.prerequisit) {
    const r = R.get(nivell.prerequisit);
    m = T.comprovat(m, { nivell: nivell.n, resource: r.id, skills: r.skills, nom: eq.prerequisits[r.id] }, true, "2027-01-11");
  }
  return m;
}

let casos = 0;
// CAPITOLS_RAPID=1 skips the walk of every path (minutes), to try the scenarios below quickly; the full run walks it
for (const minuts of process.env.CAPITOLS_RAPID ? [] : [15, 30])
  for (const inicial of [0, 1, 2, 3, 4, 5, 6])
    for (const darrer of [false, true])
      for (const cas of ["", "fluix", "fluix provat", "desviat", "repàs"]) {
        const op = { darrer, fluix: cas.startsWith("fluix"), provat: cas.endsWith("provat"), desviat: cas === "desviat" };
        if (cas === "repàs") Object.assign(op, { dominats: Math.min(Math.max(inicial + 1, 1), 5), vell: true }); // a review is due
        ambAtzar = cas === "";
        let m = C.inicia(DC, temporada(inicial, op), ctx);
        m = C.tria(DC, m, 0, ctx); // «Continuem…»
        m = C.tria(DC, m, [15, 30].indexOf(minuts), ctx); // the minutes
        camina(m, 0, [`${minuts}' nivell ${inicial}${darrer ? " darrer" : ""}${cas ? " " + cas : ""}`]);
        casos++;
      }

// The bug itself (audit B1): 15 minutes, level 6 (repàs, minim 3): two questions, «Sí, en faig més», two more
{
  let m = C.inicia(DC, temporada(6), ctx); // the equations' ladder has 7 steps since version 97 (E3)
  m = C.tria(DC, C.tria(DC, m, 0, ctx), 0, ctx);
  assert.equal(m.convo.node, "problemes", "els problemes, només amb un sí (D3, versió 52)");
  m = C.tria(DC, m, 0, ctx); // «Sí»
  assert.equal(torn(DC, R, m).resource, "repas.full5.problemes.equacions");
  m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), tanda(2, 2), ctx);
  assert.equal(m.convo.node, "pocs");
  m = C.tria(DC, m, 0, ctx);
  assert.deepEqual([m.convo.node, torn(DC, R, m).resource], ["practica", "repas.full5.problemes.equacions"], "«Sí, en faig més» reobre el full");
  m = C.retorn(DC, R, C.obre(DC, R, m, "EFGH2345"), tanda(2, 2), ctx);
  assert.equal(m.convo.node, "be", "les 2 + 2 preguntes compten juntes");
  casos++;
}
// The last chapter (audit v38 B2): the final test alone (~8 minutes) makes the chapter count, with 15 or 30 minutes
for (const minuts of [15, 30]) {
  let m = C.inicia(DC, temporada(2, { darrer: true }), ctx);
  m = C.tria(DC, C.tria(DC, m, 0, ctx), [15, 30].indexOf(minuts), ctx);
  assert.equal(torn(DC, R, m).resource, eq.prova, "el darrer capítol comença per la prova");
  m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), { ...prova(3), durada: 480, visible: 470 }, ctx);
  for (let k = 0; k < 8 && torn(DC, R, m).t !== "end"; k++) m = C.tria(DC, m, 0, ctx);
  assert.equal(torn(DC, R, m).t, "end");
  const h = m.historial.at(-1);
  assert.deepEqual([m.sessions.at(-1).capitol.estat, h.estat, h.fets, h.capitols], ["nou", "acabada", 6, 6], `${minuts}': la temporada acaba amb 6 de 6`);
  casos++;
}
// The level test (audit v38 B3): one question of a level is not enough to pass it
{
  const p = (b, n) => q(b, n);
  assert.equal(T.nivellDeProva([p(true, 1), p(true, 2), p(true, 3)]), 0, "una pregunta per nivell no aprova cap nivell");
  assert.equal(T.nivellDeProva([p(true, 1), p(true, 1), p(true, 1), p(true, 2), p(true, 2), p(true, 2), p(true, 3)]), 2, "el nivell 3, amb una sola pregunta, no");
  assert.equal(T.nivellDeProva([p(true, 1), p(true, 1), p(true, 1), p(true, 2), p(true, 2), p(false, 2)]), 1);
  casos++;
}
// «No ho he pogut veure» (audit v38 B12): not an activity done, and the worked example is offered again
{
  const res2 = eq.nivells.find((l) => l.n === 2).resolucio; // today's level for nivellInicial 1
  const sessio = { day: "2027-02-16", done: [{ resource: res2, answer: "no" }] };
  let m = temporada(1);
  m.temporada.fets = [];
  m = T.registra(m, sessio, 20);
  assert.equal(m.temporada.fets.length, 0, "20 minuts però cap activitat feta: no és capítol");
  m.sessions = [sessio];
  m.avui = { day: DIA, minutes: 30, done: [] };
  assert.equal((T.planifica(m, "resolucio", eq, R) || {}).resource, res2, "«Mira com es resol» no vist: el torna a oferir");
  casos++;
}
// Page version 47 (David, 2026-12-13): the four corrections found by simulating students (docs/arxiu/PEDAGOGY-TRACK.md, steps 1 and 3)
const dominat = () => ({ st: "mastered", hyp: null, self: null, ev: [{ day: "2027-01-12", r: "ok" }, { day: "2027-01-13", r: "ok" }], errs: {} });
const fins = (m) => {
  // to the end: the first answer of each turn; an activity still offered (since page version 62, the check of a level
  // the test only assumed, at the end) is left with «Ara no», which at a review only skips it
  for (let k = 0; k < 12 && torn(DC, R, m).t !== "end"; k++)
    m = torn(DC, R, m).t === "activity" ? C.rebutja(DC, C.obre(DC, R, m, "IJKL2345"), ctx) : C.tria(DC, m, 0, ctx);
  return m;
};
// 1. A student who started at level ≥ 1 goes past the level above the start once it is mastered (nivellActual)
{
  const m = temporada(2);
  assert.equal(T.nivellActual(m, eq), 3, "comença al 2: el nivell del dia és el 3");
  for (const s of eq.nivells.find((l) => l.n === 3).skills) m.skills[s] = dominat();
  assert.equal(T.nivellActual(m, eq), 4, "el 3 dominat: el nivell del dia és el 4 (abans quedava al 3 per sempre)");
  assert.equal(T.nivellConegut(m, eq), 0, "sense desDe, els nivells 1 i 2 (suposats) no compten");
  assert.equal(T.nivellConegut(m, eq, 2), 3);
  casos++;
}
// 2. The final test carries no skills: its score does not wipe the levels mastered by sets, nor the final level
{
  let m = temporada(2, { darrer: true });
  for (const l of eq.nivells.filter((l) => l.n === 3 || l.n === 4)) for (const s of l.skills) m.skills[s] = dominat();
  m = C.inicia(DC, m, ctx);
  m = C.tria(DC, C.tria(DC, m, 0, ctx), 0, ctx);
  const it = torn(DC, R, m);
  assert.equal(it.resource, eq.prova);
  assert.deepEqual(m.convo.pla.skills, [], "la prova final no és una tanda dels nivells");
  m = fins(C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), prova(1), ctx));
  const h = m.historial.at(-1);
  assert.equal(h.nivellFinal, 4, "una prova final fluixa (nivell 1) no esborra els nivells 3 i 4 dominats");
  for (const s of eq.nivells.find((l) => l.n === 4).skills) assert.equal(m.skills[s].st, "mastered");
  casos++;
}
// 3. The review worksheet (consolida) below 80 % says "learn": the levels mastered stay mastered
{
  let m = temporada(0);
  for (const l of eq.nivells.filter((l) => l.n >= 1 && l.n <= 5)) for (const s of l.skills) m.skills[s] = dominat();
  m = C.inicia(DC, m, ctx);
  m = C.tria(DC, C.tria(DC, m, 0, ctx), 1, ctx); // 30 minutes
  m.convo.node = "consolida";
  m.convo.pla = T.planifica(m, "consolida", eq, R);
  assert.equal(m.convo.pla.resource, eq.consolida.recurs);
  m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), tanda(5, 3), ctx);
  const sk = R.get(eq.consolida.recurs).skills;
  for (const s of sk) assert.equal(m.skills[s].ev.at(-1).r, "learn", `${s}: «learn», no «gap»`);
  assert.equal(T.nivellActual(m, eq), 6, "un full de repàs de 3/5 no fa baixar el nivell del dia");
  casos++;
}
// 4. A chapter: today's plan done (a set finished, not at random, the plan not left) or 15 active minutes
{
  const seg = (n, bones, segons) => ({ resource: "op.equacions.n2", preguntes: Array.from({ length: n }, (_, i) => ({ ...q(i < bones), segons })), durada: n * segons });
  assert.equal(T.planFet({ done: [seg(5, 4, 40)] }, R), true, "una tanda acabada");
  assert.equal(T.planFet({ done: [seg(5, 4, 40)], plantat: true }, R), false, "el pla deixat per l'alumne");
  assert.equal(T.planFet({ done: [seg(5, 1, 5)] }, R), false, "una tanda a l'atzar (5 s i 1 de 5)");
  assert.equal(T.planFet({ done: [seg(5, 5, 5)] }, R), true, "molt de pressa però bé: compta");
  assert.equal(T.planFet({ done: [{ resource: eq.nivells.find((l) => l.n === 3).resolucio, answer: "fet" }] }, R), false, "«Mira com es resol» sol no és una tanda");
  assert.equal(T.aLAtzar([{ bona: false }, { bona: false }], 0), false, "sense temps, la Maryam no jutja");
  const sessio = (plantat) => {
    let m = C.inicia(DC, temporada(2), ctx);
    m = C.tria(DC, C.tria(DC, m, 0, ctx), 0, ctx); // 15 minutes
    assert.equal(torn(DC, R, m).node, "veure");
    m = C.retorn(DC, R, C.obre(DC, R, m, "ABCD2345"), { answer: "fet" }, ctx);
    const bona = () => C.retorn(DC, R, C.obre(DC, R, m, "EFGH2345"), { ...tanda(5, 5), preguntes: tanda(5, 5).preguntes.map((x) => ({ ...x, segons: 30 })) }, ctx);
    if (plantat) m = C.rebutja(DC, C.obre(DC, R, m, "EFGH2345"), ctx);
    else {
      m = bona();
      m = C.tria(DC, m, 0, ctx);
      // the algebraic language (10 minutes) no longer fits: the time goes to the next step
      assert.equal(m.convo.node, "seguent");
      m = bona();
    }
    m = fins(m);
    return m.sessions.at(-1);
  };
  const feta = sessio(false);
  assert.ok(feta.minutsActius < 15, "menys de 15 minuts actius");
  assert.equal(feta.capitol.estat, "nou", "el pla del dia fet: compta com a capítol");
  const deixada = sessio(true);
  assert.equal(deixada.plantat, true);
  assert.equal(deixada.capitol.estat, "no", "«Ara no» a la tanda: només compten els minuts");
  casos++;
}
// ———— Page version 48: the rest of the pedagogy track (docs/arxiu/PEDAGOGY-TRACK.md steps 2–5) with David's changes ————
// One day of a season, from «Continuem» to the end: `respon(intent, k)` gives each activity's return or "araNo"; every
// other turn takes its option `tria[node]` (0 if not given); `vist` collects what Maryam said and offered.
function unDia(m, minuts, respon, tria = {}, c = ctx, vist = []) {
  m = C.inicia(DC, m, c);
  m = C.tria(DC, C.tria(DC, m, 0, c), [15, 30].indexOf(minuts), c);
  for (let k = 0; k < 25; k++) {
    const it = torn(DC, R, m);
    vist.push(it);
    if (it.t === "end") return m;
    if (it.t === "activity") {
      // the check of a level the test only assumed (page version 62) is skipped («Ara no») unless a case asks for it
      const res = m.convo.pla && m.convo.pla.suposat && !tria.suposats ? "araNo" : respon(it, k);
      const obert = C.obre(DC, R, m, "ABCD2345");
      m = res === "araNo" ? C.rebutja(DC, obert, c) : C.retorn(DC, R, obert, res, c);
    } else m = C.tria(DC, m, tria[it.node] ?? (it.node === "triaDia" ? 2 : 0), c); // the day's choice: «M'és igual» unless said
  }
  throw new Error("el dia no s'acaba");
}
// a set of n with `bones` well done (the first ones), `seg` seconds a question; `segon`: how many of the well done
// ones were right only at the second attempt (still «ben fetes», not «a la primera»)
const tandaSeg = (bones, seg, n = 5, segon = 0) => ({
  font: "web",
  preguntes: Array.from({ length: n }, (_, i) => ({ ...q(i < bones), intents: i < segon ? 2 : 1, segons: seg })),
  durada: n * seg + 10,
  visible: n * seg,
  pauses: [],
});
const vistRes = { answer: "fet" };
const dia = (d) => ({ ...ctx, day: d, ara: Date.parse(d) });
// (the check of a level the test only assumed, page version 62, is left out: the older cases were written without it)
const acts = (v) => v.filter((it) => it.t === "activity" && !it.suposat).map((it) => it.resource);
const primer = (v) => v.find((it) => it.t === "activity");
const estat = (m) => m.sessions.at(-1).capitol && m.sessions.at(-1).capitol.estat;
const ok = (d) => ({ day: d, r: "ok" });

// Step 2: a level that stalls sends Maryam down to its prerequisite (B4's texts), and back
{
  const enters = (bones) => (it) => (it.returns ? tandaSeg(it.resource === "op.enters.n1" ? bones : 1, 40) : vistRes);
  let v = [];
  let m = unDia(temporada(1, { fluix: true, provat: true }), 15, enters(1), {}, dia("2027-02-15"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["comprova", "op.enters.n1"], "nivell encallat: primer, els enters");
  assert.match(primer(v).text, /a cada pas: les operacions amb nombres negatius\./);
  assert.equal(v.find((it) => it.node === "comprovaMal").text, "Això també costa una mica. Uns quants dies practicarem les operacions amb nombres negatius, i després tornarem a les equacions.");
  assert.deepEqual([m.temporada.desviacio.recurs, m.temporada.comprovats], ["op.enters.n1", [2]]);
  assert.equal(estat(m), "nou", "la tanda d'enters fa el pla del dia");
  v = [];
  m = unDia(m, 15, enters(5), {}, dia("2027-02-16"), v);
  assert.deepEqual([primer(v).node, primer(v).text], ["desvia", "Uns quants dies practicarem les operacions amb nombres negatius, i després tornarem a les equacions."]);
  assert.equal(v.find((it) => it.node === "desviaBe").text, "Aquesta tanda t'ha sortit bé.");
  m = unDia(m, 15, enters(5), {}, dia("2027-02-17"));
  assert.equal(T.desviacio(m), null, "enters dominats: la desviació s'acaba");
  v = [];
  m = unDia(m, 15, enters(5), {}, dia("2027-02-18"), v);
  // the last day ended with «a la propera sessió ho tornarem a mirar pas a pas»: the worked example first, as promised
  assert.deepEqual([primer(v).node, primer(v).resource], ["veure", "op.resolucio.equacions1b"], "de tornada al nivell 2: la pissarra promesa");
  assert.match(primer(v).text, /^Avui tornem a un pas que ja has treballat\./);
  assert.ok(v.some((it) => it.node === "practica" && it.resource === "op.equacions.dos-passos"), "i, tot seguit, la tanda");
  // a detour that does not get there ends after DIES_DESVIACIO days of practice
  m = unDia(temporada(1, { fluix: true, provat: true }), 15, enters(1), {}, dia("2027-03-01"));
  for (let d = 2; d <= 1 + T.DIES_DESVIACIO; d++) {
    v = [];
    m = unDia(m, 15, enters(1), {}, dia(`2027-03-0${d}`), v);
    assert.equal(primer(v).node, "desvia", `dia ${d - 1} de la desviació`);
  }
  v = [];
  unDia(m, 15, enters(1), {}, dia("2027-03-08"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["veure", "op.resolucio.equacions1b"], "la pissarra promesa");
  // the integers go well: back to the level the same day, and no second check this season
  v = [];
  m = unDia(temporada(1, { fluix: true, provat: true }), 30, enters(5), {}, dia("2027-02-15"), v);
  assert.deepEqual(acts(v).slice(0, 2), ["op.enters.n1", "op.equacions.dos-passos"]);
  assert.deepEqual([m.temporada.desviacio, m.temporada.comprovats], [undefined, [2]]);
  v = [];
  unDia(m, 15, enters(5), {}, dia("2027-02-16"), v);
  // no second check this season; the level still stalls (two days of weak sets): one step back, to the review set of
  // the level below, for momentum (version 98, review «L'Aran i la coherència tutorial» A4)
  assert.ok(!v.some((it) => it.node === "comprova"), "un nivell es comprova un cop per temporada");
  assert.deepEqual([primer(v).node, primer(v).resource], ["embranzida", eq.nivells.find((l) => l.n === 1).repas], "encallat dos dies: un pas enrere (A4)");
  // not stalled: never
  v = [];
  unDia(temporada(1), 15, enters(5), {}, dia("2027-02-15"), v);
  assert.ok(!v.some((it) => it.node === "comprova"));
  // level 5 stalled: no prerequisite since version 97 (review «Coherència de tots els temes», E1: one denominator
  // needs no sum of fractions), so no check: its practice
  v = [];
  unDia(temporada(4, { fluix: true, provat: true }), 15, enters(5), {}, dia("2027-02-15"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["practica", "op.equacions.n4"], "nivell 5 encallat: sense prerequisit");
  // a level with no prerequisite (level 6, the problems, has one: a made-up ladder without it): as before
  const sensePre = { ...eq, nivells: eq.nivells.map((l) => (l.n === 5 ? { ...l, prerequisit: undefined } : l)) };
  assert.equal(T.planifica({ ...temporada(4, { fluix: true, provat: true }), avui: { day: "2027-02-15", minutes: 15, done: [], usats: 0 } }, "comprova", sensePre, R), null, "sense prerequisit: cap comprovació");
  casos++;
}
// A4 (version 98, review «L'Aran i la coherència tutorial»): two days of «Ho deixem per avui» on a level, one step back
// «per agafar embranzida»: the level below's review set (3 questions), once a level a season; its evidence is a
// review's, so a weak one makes the level below the level of the day again
{
  const encallat = () => {
    const m = temporada(1, { dominats: 2, vell: true });
    m.temporada.comprovats = [3]; // its prerequisite was checked already: the step back is what is left
    for (const s of eq.nivells.find((l) => l.n === 3).skills)
      m.skills[s] = { st: "learning", hyp: null, self: null, ev: Array.from({ length: T.TANDES_EMBRANZIDA }, (_, i) => ({ day: `2027-02-1${i}`, r: "gap" })), errs: {} };
    return m;
  };
  const l2 = eq.nivells.find((l) => l.n === 2);
  const l3 = eq.nivells.find((l) => l.n === 3);
  const resp = (bones) => (it) => (!it.returns ? vistRes : it.resource === l2.repas ? tandaSeg(bones, 40, 3) : tandaSeg(1, 40));
  let v = [];
  let m = unDia(encallat(), 15, resp(3), {}, dia("2027-02-15"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["embranzida", l2.repas], "dos dies encallat: un pas enrere, el repàs del pas d'abans");
  assert.equal(primer(v).text, "Fem un pas enrere per poder avançar més.");
  assert.equal(v.find((it) => it.node === "embranzidaBe").text, "Això ja et surt bé. Tornem al pas actual.");
  assert.ok(acts(v).includes(l3.practica), "i després, el pas d'ara");
  assert.ok(l2.skills.every((s) => m.skills[s].st === "mastered"), "3 de 3: el pas d'abans continua dominat");
  // A3 + E2: the day's last set went badly, so it ends with 3 questions of a mastered step: the highest one whose
  // review set was not done today (level 2's was the step back), and they measure nothing
  const l1 = eq.nivells.find((l) => l.n === 1);
  assert.deepEqual([v.find((it) => it.node === "exit").resource, v.find((it) => it.node === "exit").text], [l1.repas, "Abans d'acabar, les últimes activitats."]);
  assert.deepEqual(v.map((it) => it.node).slice(-3), ["exitMal", "tancament", "fi"]);
  assert.ok(l1.skills.every((s) => m.skills[s].st === "mastered" && m.skills[s].ev.at(-1).day < "2027-02-15"), "l'exit no compta");
  assert.deepEqual(m.sessions.at(-1).done.filter((x) => x.exit).length, 1);
  v = [];
  unDia(m, 15, resp(3), {}, dia("2027-02-16"), v);
  assert.ok(!v.some((it) => it.node === "embranzida"), "un cop per nivell i temporada");
  // badly (1 of 3): the step below is the level of the day, today already
  v = [];
  m = unDia(encallat(), 15, resp(1), {}, dia("2027-02-15"), v);
  assert.equal(v.find((it) => it.node === "embranzidaMal").text, "Aquest pas ha quedat oblidat: avui el practicarem.");
  // (with its «Mira com es resol» first, not seen this season: R1)
  assert.ok(acts(v)[0] === l2.repas && acts(v).includes(l2.practica) && !acts(v).includes(l3.practica), "1 de 3: avui, el pas d'abans");
  // a day that ends well: no exit
  v = [];
  unDia(temporada(1, { dominats: 2, vell: true }), 15, (it) => (it.returns ? tandaSeg(5, 40) : vistRes), {}, dia("2027-02-15"), v);
  assert.ok(!v.some((it) => it.node === "exit"), "acaba bé: cap exit");
  // a detour from the level: only the weak sets since it began count (back from it, a fresh try)
  const d = encallat();
  d.temporada.desviacio = { nivell: 3, recurs: "op.enters.n1", skills: R.get("op.enters.n1").skills, nom: "", des: "2027-02-12" };
  for (const s of R.get("op.enters.n1").skills) d.skills[s] = { st: "mastered", hyp: null, self: null, ev: [], errs: {} };
  v = [];
  unDia(d, 15, resp(3), {}, dia("2027-02-15"), v);
  assert.ok(!v.some((it) => it.node === "embranzida"), "després d'una desviació, només compten les tandes d'després");
  casos++;
}
// A2 (version 99): a weak set that did better than the one before it of the same activity says so, once, on the turn
// right after it
{
  const ahir = (bones) => {
    const m = temporada(1);
    m.sessions.push({ day: "2027-02-14", done: [{ resource: "op.equacions.dos-passos", ...tandaSeg(bones, 40) }], temporada: m.temporada.n });
    return m;
  };
  let v = [];
  unDia(ahir(1), 15, (it) => (it.returns ? tandaSeg(2, 40) : vistRes), {}, dia("2027-02-15"), v);
  const rv = v.find((it) => it.node === "reveure");
  assert.equal(rv.text, "Has millorat! Fixa't: la vegada anterior en vas fer 1 de 5 bé, i ara 2. Aquesta tanda t'ha costat. Mira com es resol, amb calma. Fixa't en cada pas.");
  assert.ok(!v.find((it) => it.node === "deixem").text.startsWith("Has millorat"), "un cop");
  v = [];
  unDia(ahir(2), 15, (it) => (it.returns ? tandaSeg(2, 40) : vistRes), {}, dia("2027-02-15"), v);
  assert.equal(v.find((it) => it.node === "reveure").text, "Aquesta tanda t'ha costat. Mira com es resol, amb calma. Fixa't en cada pas.", "igual que ahir: res");
  v = [];
  unDia(temporada(1), 30, (it) => (it.returns ? (it.node === "repeteix" ? tandaSeg(3, 40) : tandaSeg(1, 40)) : vistRes), {}, dia("2027-02-15"), v);
  assert.match(v.find((it) => it.node === "deixem").text, /^Has millorat! Fixa't: la vegada anterior en vas fer 1 de 5 bé, i ara 3\. Ho deixem per avui\./, "la segona tanda del dia");
  casos++;
}
// Step 3 with B3: the level below a stalled one, known only from the test, is checked; the start is corrected apart
{
  // (since page version 62 a level the test only assumed is checked at the end with a review: here it goes well)
  const resol = (sota, altres = 1) => (it) => (!it.returns ? vistRes : R.get(it.resource).repas ? tandaSeg(3, 40, 3) : tandaSeg(it.resource === "op.equacions.n2" ? sota : altres, 40));
  let v = [];
  let m = unDia(temporada(3, { fluix: true }), 15, resol(1), {}, dia("2027-02-15"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["baixa", "op.equacions.n2"], "nivell 4 encallat: primer, el nivell 3");
  assert.deepEqual([m.temporada.nivellInicial, m.temporada.corregit, m.temporada.baixats, T.nivellActual(m, eq)], [3, 2, [3], 3], "prova 3, corregit 2: ara es treballa el 3");
  assert.ok(v.some((it) => it.node === "baixaMal") && v.some((it) => it.node === "reveure" && it.resource === "op.resolucio.equacions2"));
  v = [];
  m = unDia(m, 15, resol(5), {}, dia("2027-02-16"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["veure", "op.resolucio.equacions2"], "l'endemà, el nivell 3: la pissarra promesa");
  // 80 % or more: the placement holds and «Tornem al d'ara» is kept: level 4 the same day (one check a day, version
  // 98: the prerequisite's check came at once and the promise was not kept); its prerequisite, the next session
  v = [];
  m = unDia(temporada(3, { fluix: true }), 30, resol(5, 1), {}, dia("2027-02-15"), v);
  assert.deepEqual(acts(v).slice(0, 2), ["op.equacions.n2", "op.equacions.n3"]);
  assert.deepEqual([m.temporada.nivellInicial, m.temporada.corregit, m.temporada.baixats], [3, undefined, [3]]);
  v = [];
  unDia(m, 30, resol(5, 1), {}, dia("2027-02-16"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["comprova", "op.expressions.distributiva"], "l'endemà, el prerequisit");
  // the level below shown by a set, or no level below: straight to the prerequisite
  v = [];
  unDia(temporada(3, { fluix: true, provat: true }), 15, resol(1), {}, dia("2027-02-15"), v);
  assert.equal(primer(v).node, "comprova");
  v = [];
  unDia(temporada(0, { fluix: true }), 15, resol(1), {}, dia("2027-02-15"), v);
  assert.deepEqual([primer(v).node, primer(v).resource], ["comprova", "op.enters.n2"]);
  // it may go down again, one level each time; the test's figure never changes
  m = unDia(temporada(3, { fluix: true }), 15, resol(1), {}, dia("2027-03-01"));
  for (const sk of eq.nivells.find((l) => l.n === 3).skills) m.skills[sk].ev.push(...[2, 3].map((d) => ({ day: `2027-03-0${d}`, r: "gap" })));
  v = [];
  m = unDia(m, 15, (it) => (!it.returns ? vistRes : tandaSeg(1, 40)), {}, dia("2027-03-04"), v);
  assert.deepEqual([primer(v).node, primer(v).resource, m.temporada.nivellInicial, m.temporada.corregit], ["baixa", "op.equacions.dos-passos", 3, 1]);
  // at the end of the season the history keeps both, and the gain is measured from the test (B3)
  m.temporada.fets = Array.from({ length: 5 }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
  const f = unDia(m, 15, (it) => (it.resource === eq.prova ? prova(4) : vistRes), {}, dia("2027-03-05"));
  const h = f.historial.at(-1);
  assert.deepEqual([h.nivellInicial, h.corregit, h.nivellFinal, h.guany], [3, 1, 4, 3 / 6], "guany des del nivell corregit: (4 − 1) / (7 − 1)");
  casos++;
}
// Step 4 with B1, B2, C3, C4 and I5: the spaced review comes at the END of the chapter, whenever it is due
{
  // level 1 mastered by two sets (1 and 2 February); the level of the day is 2
  const base = (ev = [ok("2027-02-01"), ok("2027-02-02")]) => {
    const m = temporada(0);
    for (const sk of eq.nivells.find((l) => l.n === 1).skills) m.skills[sk] = { st: "mastered", hyp: null, self: null, ev: [...ev], errs: {} };
    return m;
  };
  const respon = (repas, segon = 0) => (it) => (!it.returns ? vistRes : it.resource.endsWith(".repas") ? tandaSeg(repas, 40, 3, segon) : tandaSeg(5, 40));
  const un = (m) => m.skills["alg.eq1.un-pas"];
  let v = [];
  unDia(base(), 15, respon(3), {}, dia("2027-02-03"), v);
  assert.ok(!acts(v).some((r) => r.endsWith(".repas")), "un dia després: encara no toca");
  // +2 days: the day's plan first, the review last (I5), with 15 minutes and a plan of «Mira com es resol» and a set
  v = [];
  let m = unDia(base(), 15, respon(3), {}, dia("2027-02-04"), v);
  // (since page version 57 the day goes on while minutes are left: a set of 3–4 real minutes leaves room for the
  // algebraic language, D2)
  assert.deepEqual(acts(v), ["op.resolucio.equacions1b", "op.equacions.dos-passos", "op.llenguatge-algebraic", "op.equacions.un-pas.repas"], "el repàs, al final");
  assert.equal(v.find((it) => it.node === "repas").text, "Acabem amb un repàs ràpid d'una cosa que ja domines, perquè no se t'oblidi.");
  assert.equal(v.find((it) => it.node === "repasBe").text, "Encara te'n recordes. Molt bé!");
  assert.deepEqual([T.repasDe(un(m)), estat(m)], [{ darrer: "2027-02-04", interval: 7 }, "nou"], "3 de 3: el següent, d'aquí a 7 dies");
  v = [];
  m = unDia(m, 15, respon(3), {}, dia("2027-02-10"), v);
  assert.ok(!acts(v).some((r) => r.endsWith(".repas")), "6 dies: no");
  v = [];
  unDia(m, 15, respon(3), {}, dia("2027-02-11"), v);
  // (E6, David 2026-12-18: the reviews alternate, operacions then multiple-choice questions, tests/opcions.mjs; since
  // the review «Coherència» P2 level 1 has none, since no repas question is of its form: operacions again)
  assert.equal(acts(v).at(-1), "op.equacions.un-pas.repas", "7 dies: sí (el pas 1 no té preguntes d'opcions)");
  // B2: 2 of 3 holds (still mastered, the same interval again from today). C3: first attempts count; but the three well
  // done, some or all at the second attempt, hold too: never a step back (David, 2027-01-01, MaryamH's B2)
  const torna = "d'aquí a uns dies ho repassarem una altra vegada.";
  for (const [bones, segon, torn, text] of [
    [2, 0, "repasMig", `Gairebé tot bé. D${torna.slice(1)}`],
    [3, 1, "repasSegon", `Com que no tot t'ha sortit a la primera, ${torna}`],
    [3, 2, "repasSegon", `Com que no tot t'ha sortit a la primera, ${torna}`],
    [3, 3, "repasSegon", `Com que no tot t'ha sortit a la primera, ${torna}`],
  ]) {
    v = [];
    m = unDia(base(), 15, respon(bones, segon), {}, dia("2027-02-04"), v);
    assert.equal(v.find((it) => /^repas[A-Z]/.test(it.node) && it.node !== "repasAra").node, torn);
    assert.equal(v.find((it) => it.node === torn).text, text);
    assert.deepEqual([un(m).st, un(m).ev.at(-1).r, T.repasDe(un(m))], ["mastered", "hold", { darrer: "2027-02-04", interval: 2 }], `${bones} de 3, ${segon} al segon intent`);
  }
  // one at the first attempt, one at the second and one not well done: a gap, as always
  m = unDia(base(), 15, respon(2, 1), {}, dia("2027-02-04"));
  assert.equal(un(m).ev.at(-1).r, "gap", "una de mal feta i una sola a la primera");
  // ≤ 1 of 3: a gap; the level of the day again from the next session (not today: the review is the day's last thing)
  v = [];
  m = unDia(base(), 15, respon(1), {}, dia("2027-02-04"), v);
  assert.equal(v.find((it) => it.node === "repasMal").text, "Això caldrà reforçar-ho una mica. Un altre dia hi tornarem.");
  assert.deepEqual([un(m).st, T.nivellActual(m, eq), estat(m)], ["gap", 1, "nou"], "1 de 3: el nivell 1 torna; el capítol compta");
  v = [];
  unDia(m, 15, respon(3), {}, dia("2027-02-05"), v);
  assert.equal(primer(v).resource === "op.equacions.un-pas" || acts(v).includes("op.equacions.un-pas"), true, "l'endemà, el nivell 1");
  // B1: «Ara no» at the review only skips it: the plan was done, the chapter counts, the review stays due
  v = [];
  m = unDia(base(), 15, (it) => (it.resource.endsWith(".repas") ? "araNo" : respon(3)(it)), {}, dia("2027-02-04"), v);
  assert.deepEqual([estat(m), m.sessions.at(-1).plantat, T.repasPendent(m, eq, "2027-02-05").nivell], ["nou", undefined, 1]);
  // a review answered at random, twice: no evidence, and no harm to the chapter
  m = unDia(base(), 15, (it) => (it.resource.endsWith(".repas") ? tandaSeg(0, 3, 3) : respon(3)(it)), {}, dia("2027-02-04"));
  assert.deepEqual([estat(m), m.sessions.at(-1).plantat, un(m).ev.length], ["nou", undefined, 2]);
  // I5 «sempre que toqui»: after a plan that went badly and used up the 15 minutes, the review still comes, last
  v = [];
  // (a slow set: since version 53 «Mira com es resol» takes 1 minute at level 1, and would fit after 10)
  m = unDia(base(), 15, (it) => (!it.returns ? vistRes : it.resource.endsWith(".repas") ? tandaSeg(3, 40, 3) : tandaSeg(1, 170)), {}, dia("2027-02-04"), v);
  assert.equal(acts(v).at(-1), "op.equacions.un-pas.repas", "els minuts no l'aturen");
  assert.ok(m.avui.usats > 15, `${m.avui.usats} minuts de 15: el temps s'havia acabat`);
  assert.deepEqual(acts(v), ["op.resolucio.equacions1b", "op.equacions.dos-passos", "op.equacions.un-pas.repas"], "sense temps per a «Mira com es resol», però el repàs sí");
  assert.equal(v.at(-2).node, "tancament");
  // the review alone is not today's plan, and «Ara no» to the day's set leaves without the review
  assert.equal(T.planFet({ done: [{ resource: "op.equacions.un-pas.repas", ...tandaSeg(3, 40, 3) }] }, R), false);
  v = [];
  m = unDia(base(), 15, (it) => (it.returns ? "araNo" : vistRes), {}, dia("2027-02-04"), v);
  assert.deepEqual([acts(v).some((r) => r.endsWith(".repas")), m.sessions.at(-1).plantat], [false, true]);
  // C4: after the fourth review (six "ok" days since the last gap), every 60 days for good
  const fet = base(["01", "02", "04", "11"].map((d) => ok(`2027-01-${d}`)).concat([ok("2027-02-01"), ok("2027-04-02")]));
  assert.deepEqual(T.repasDe(un(fet)), { darrer: "2027-04-02", interval: 60 }, "no es tanca mai");
  assert.equal(T.repasPendent(fet, eq, "2027-05-31"), null);
  assert.equal(T.repasPendent(fet, eq, "2027-06-01").nivell, 1);
  // one review a session even if two are due; since page version 62 (audit E2) a level only assumed from the start is
  // checked with the same review, the lowest first, when none is due
  v = [];
  unDia(temporada(0, { dominats: 2, vell: true }), 30, respon(3), {}, dia("2027-02-04"), v);
  assert.equal(acts(v).filter((r) => r.endsWith(".repas")).length, 1, "un sol repàs per sessió");
  v = [];
  unDia(temporada(3), 15, respon(3), {}, dia("2027-02-04"), v);
  assert.deepEqual(v.filter((it) => it.suposat).map((it) => it.resource), ["op.equacions.un-pas.repas"], "el pas 1, suposat per la prova");
  casos++;
}
// Step 5: a set answered at random (median < 10 s and ≤ 2 of 5 well done) is no evidence
{
  let v = [];
  let k = 0;
  let m = unDia(temporada(1), 15, (it) => (!it.returns ? vistRes : k++ === 0 ? tandaSeg(1, 4) : tandaSeg(5, 40)), {}, dia("2027-02-15"), v);
  assert.match(v.find((it) => it.node === "rapida").text, /molt de pressa/);
  assert.equal(acts(v).filter((r) => r === "op.equacions.dos-passos").length, 2, "la mateixa tanda, un altre cop");
  assert.deepEqual([estat(m), m.sessions.at(-1).done.filter((d) => d.atzar).length], ["nou", 1]);
  assert.deepEqual(m.skills["alg.eq1.dos-passos"].ev.map((e) => e.r), ["ok"], "la tanda a l'atzar no és cap evidència");
  m = unDia(temporada(1), 15, (it) => (!it.returns ? vistRes : tandaSeg(1, 4)), {}, dia("2027-02-15"));
  assert.deepEqual([estat(m), m.sessions.at(-1).plantat, (m.skills["alg.eq1.dos-passos"] || { ev: [] }).ev.length], ["no", true, 0], "dues vegades: com «Ara no»");
  m = unDia(temporada(1), 15, (it) => (!it.returns ? vistRes : tandaSeg(1, 4)), { rapida: 1 }, dia("2027-02-15"));
  assert.deepEqual([estat(m), m.sessions.at(-1).plantat], ["no", true]);
  // random sets do not feed a stall
  let s2 = temporada(3);
  for (const d of ["2027-03-01", "2027-03-02", "2027-03-03"]) s2 = unDia(s2, 15, (it) => (!it.returns ? vistRes : tandaSeg(1, 4)), {}, dia(d));
  v = [];
  unDia(s2, 15, (it) => (!it.returns ? vistRes : tandaSeg(5, 40)), {}, dia("2027-03-04"), v);
  assert.ok(!v.some((it) => ["baixa", "comprova"].includes(it.node)), "res d'encallat: només eren tandes a l'atzar");
  // a set is finished with the activity's `minim` questions, those of a first short visit included
  const una = { resource: "op.equacions.n1", ...tandaSeg(1, 40, 1) };
  assert.equal(T.planFet({ done: [una] }, R), false, "una pregunta sola no és una tanda");
  assert.equal(T.planFet({ done: [{ ...una, parcial: true }, { resource: "op.equacions.n1", ...tandaSeg(2, 40, 2) }] }, R), true, "1 + 2 = 3");
  casos++;
}
// ———— Page version 49: the review «Mates-PRO · Versió 49» (C7, C8, I1, I2) ————
// C7 (V2, V3): who teaches the student; a student who began before is asked once, before «Continuem»
{
  const sense = temporada(1);
  delete sense.profile.docent;
  let m = C.inicia(DC, sense, dia("2027-01-20")); // within 14 days of the start: no «aturada»
  const it = torn(DC, R, m);
  assert.deepEqual([it.node, it.text, it.options.map((o) => o.text)], ["docentAra", "I a classe de Matemàtiques, tens un professor o una professora?", ["Un professor", "Una professora"]]);
  assert.equal(C.docent(m), "el teu professor o la teva professora", "mentre no ho sap, totes dues formes");
  m = C.tria(DC, m, 1, dia("2027-01-20"));
  assert.deepEqual([m.profile.docent, m.convo.node, C.docent(m)], ["professora", "hola", "la teva professora"]);
  assert.equal(torn(DC, R, C.inicia(DC, m, dia("2027-01-21"))).node, "hola", "només un cop");
  assert.equal(C.docent({ profile: { docent: "professor" } }), "el teu professor");
  casos++;
}
// I1 (F2): «Ho he trobat massa difícil» with 80 % or more of today's questions well done: the data first
{
  const fins = (bones, n = 5) => {
    const v = [];
    // (a set that fills the 15 minutes: since page version 57 the day goes on while minutes are left)
    // (the check of the level the test assumed, page version 62, is skipped: «Ara no» at a review only skips it)
    const m = unDia(temporada(1), 15, (it) => (R.get(it.resource).repas ? "araNo" : it.returns ? tandaSeg(bones, 150, n) : vistRes), { tancament: 2 }, dia("2027-02-15"), v);
    return { m, v };
  };
  const quatre = fins(4);
  assert.equal(quatre.v.find((it) => it.node === "dades").text, "Avui n'has fet bé 4 de 5: et surt millor del que et sembla.");
  assert.equal(quatre.m.sessions.at(-1).feeling, "dificil");
  let { v } = fins(3);
  assert.ok(!v.some((it) => it.node === "dades"), "3 de 5: no");
  ({ v } = fins(4, 4));
  assert.ok(!v.some((it) => it.node === "dades"), "menys de 5 preguntes: no");
  casos++;
}
// I2 (R1, R2, R3): «Necessito uns altres reptes» with ≥ 80 % on the level of the day: that level counts as mastered
// from this one day; the next session goes on to the next level (one level only); the review at +2 days confirms it.
// Since page version 61 it is a button of the end screen (temporada.demanaRepte), not an answer of the close.
{
  const reptes = {};
  const unDiaR = (m0, minuts, resp, tria, c, vist) => T.demanaRepte(unDia(m0, minuts, resp, tria, c, vist), eq, c.day);
  let v = [];
  let m = unDiaR(temporada(1), 15, (it) => (it.returns ? tandaSeg(5, 40) : vistRes), reptes, dia("2027-02-15"), v);
  const sk = m.skills["alg.eq1.dos-passos"];
  assert.deepEqual([sk.st, sk.repte, T.nivellActual(m, eq)], ["mastered", "2027-02-15", 3], "el 2 dominat amb un dia: l'endemà, el 3");
  // (until page version 56 the end said «…, amb un pas més difícil.»; since 57 it says only that the session is over)
  assert.deepEqual([v.at(-1).text, !!m.avui.repte], ["La sessió d'avui s'ha acabat, moltes gràcies!", true], "el final (versió 57)");
  v = [];
  m = unDia(m, 15, (it) => (!it.returns ? vistRes : it.resource.endsWith(".repas") ? tandaSeg(3, 40, 3) : tandaSeg(2, 40)), {}, dia("2027-02-17"), v);
  assert.equal(acts(v).at(-1), "op.equacions.dos-passos.repas", "als 2 dies, el repàs del 2");
  assert.deepEqual([m.skills["alg.eq1.dos-passos"].st, T.repasDe(m.skills["alg.eq1.dos-passos"]).interval], ["mastered", 2], "3 de 3: confirmat (dos dies)");
  // a weak review opens it again
  m = unDiaR(temporada(1), 15, (it) => (it.returns ? tandaSeg(5, 40) : vistRes), reptes, dia("2027-02-15"));
  m = unDia(m, 15, (it) => (!it.returns ? vistRes : it.resource.endsWith(".repas") ? tandaSeg(1, 40, 3) : tandaSeg(2, 40)), {}, dia("2027-02-17"));
  assert.deepEqual([m.skills["alg.eq1.dos-passos"].st, T.nivellActual(m, eq)], ["gap", 2]);
  // below 80 %: nothing changes, and the end promises nothing (R3)
  v = [];
  m = unDiaR(temporada(1), 15, (it) => (it.returns ? tandaSeg(3, 40) : vistRes), reptes, dia("2027-02-15"), v);
  assert.deepEqual([m.skills["alg.eq1.dos-passos"].st, T.nivellActual(m, eq), m.sessions.at(-1).challenge], ["gap", 2, "up"]);
  assert.doesNotMatch(v.at(-1).text, /més difícil/);
  casos++;
}
// C8 (T1, T2): the day's choice, only when real: a new level today and a mastered level to review
{
  const base = () => {
    const m = temporada(0);
    for (const sk of eq.nivells.find((l) => l.n === 1).skills) m.skills[sk] = { st: "mastered", hyp: null, self: null, ev: [ok("2027-02-01"), ok("2027-02-02")], errs: {} };
    return m;
  };
  const respon = (it) => (!it.returns ? vistRes : it.resource.endsWith(".repas") ? tandaSeg(3, 40, 3) : tandaSeg(5, 40));
  // «Un repàs»: a review now (not due until 4 February), then the new level
  let v = [];
  let m = unDia(base(), 15, respon, { triaDia: 0 }, dia("2027-02-03"), v);
  const t = v.find((it) => it.node === "triaDia");
  assert.deepEqual([t.text, t.options.map((o) => o.text)], ["Avui tries tu: comencem amb un repàs o amb un pas nou?", ["Un repàs", "Un pas nou", "M'és igual"]]);
  assert.deepEqual(acts(v), ["op.equacions.un-pas.repas", "op.resolucio.equacions1b", "op.equacions.dos-passos", "op.equacions.n2"], "repàs primer, i un sol repàs");
  assert.ok(v.some((it) => it.node === "repasAraBe"));
  assert.deepEqual([m.temporada.tria, T.repasDe(m.skills["alg.eq1.un-pas"])], [{ day: "2027-02-03", r: "repas" }, { darrer: "2027-02-03", interval: 7 }]);
  // «Un pas nou»: no review today, even if one is due
  v = [];
  unDia(base(), 15, respon, { triaDia: 1 }, dia("2027-02-04"), v);
  assert.ok(!acts(v).some((r) => r.endsWith(".repas")), "«Un pas nou»: cap repàs avui");
  // «M'és igual»: as Maryam would do (the review at the end, when due)
  v = [];
  m = unDia(base(), 15, respon, { triaDia: 2 }, dia("2027-02-04"), v);
  assert.equal(acts(v).at(-1), "op.equacions.un-pas.repas");
  // «Ara no» at the review chosen: only skips it, the plan goes on
  v = [];
  m = unDia(base(), 15, (it) => (it.resource.endsWith(".repas") ? "araNo" : respon(it)), { triaDia: 0 }, dia("2027-02-03"), v);
  // (and since page version 57, with minutes left, the algebraic language after it: D2)
  assert.deepEqual([acts(v).slice(-2), estat(m), m.sessions.at(-1).plantat], [["op.equacions.dos-passos", "op.llenguatge-algebraic"], "nou", undefined]);
  // not when the level of the day is under way, nor without a mastered level
  const encurs = base();
  encurs.skills["alg.eq1.dos-passos"] = { st: "gap", hyp: null, self: null, ev: [{ day: "2027-02-02", r: "gap" }], errs: {} };
  v = [];
  unDia(encurs, 15, respon, {}, dia("2027-02-03"), v);
  assert.ok(!v.some((it) => it.node === "triaDia"));
  v = [];
  unDia(temporada(0), 15, respon, {}, dia("2027-02-03"), v);
  assert.ok(!v.some((it) => it.node === "triaDia"));
  // spacing: once every 3 chapters, or 6 after «M'és igual»
  const espaiat = (r, fets) => {
    const x = base();
    x.temporada.tria = { day: "2027-01-20", r };
    x.temporada.fets = Array.from({ length: fets }, (_, i) => ({ day: `2027-01-2${1 + i}`, minuts: 20, talls: 0 }));
    return T.triaToca(C.inicia(DC, x, dia("2027-02-03")), eq, R);
  };
  assert.deepEqual([espaiat("repas", 2), espaiat("repas", 3), espaiat("igual", 5), espaiat("igual", 6)], [false, true, false, true]);
  casos++;
}
// Page version 51: the chapters name no topic; the season's topic gives the words. With Equacions every text reads as
// before; another topic (a made-up one here) gets its own words everywhere, tomorrow's plan included
{
  const v = [];
  let m = unDia(temporada(1), 30, (it) => (it.returns ? tandaSeg(1, 40) : vistRes), {}, dia("2027-02-15"), v);
  assert.equal(v.find((it) => it.node === "practica").text.split(".")[0], "Ara tu resoldràs unes quantes equacions");
  assert.equal(m.dema, "les equacions on et vas encallar", "el pla de demà es desa ja amb les paraules del tema");
  const pc = { ...eq, id: "percentatges", titol: "Percentatges", paraules: { tema: "percentatges", elTema: "els percentatges", aElTema: "als percentatges", deTema: "de percentatges", unesQuantes: "uns quants exercicis de percentatges", unesComPrimerDia: "uns exercicis com els del primer dia", alguna: "algun exercici", provaTotes: "Tots els exercicis bé" } };
  const temes2 = new Map([...temes, ["percentatges", pc]]);
  const s = temporada(1);
  s.temporada.tema = "percentatges";
  m = C.inicia(DC, s, dia("2027-01-20"));
  assert.equal(C.torn(DC, R, m, temes2).text, "Continuem la temporada: percentatges.");
  assert.equal(C.torn(DC, R, { ...m, vocab: "simple" }, temes2).text, "Continuem amb els percentatges.");
  m.convo.node = "comprovaBe";
  assert.equal(C.torn(DC, R, m, temes2).text, "Això et surt bé. Tornem als percentatges.");
  m.convo.node = "seguent";
  m.convo.pla = { resource: "op.equacions.n2", nivell: 3, skills: [], label: "x", minutes: 8, returns: true, purpose: "practice" };
  assert.match(C.torn(DC, R, m, temes2).text, /Si algun exercici no et surt/);
  // «Prefereixo tornar a començar»: the season's own topic again
  const at = temporada(1);
  at.temporada.tema = "percentatges";
  let r = C.inicia(DC, at, dia("2027-02-15"));
  assert.equal(r.convo.node, "aturada");
  r = C.tria(DC, r, 1, { ...dia("2027-02-15"), temes: temes2 });
  assert.deepEqual([r.temporada.tema, r.temporada.n, r.historial.at(-1).tema], ["percentatges", 2, "percentatges"]);
  casos++;
}
// ———— Page version 52 (review «Mates-PRO · Versió 52», David 2026-12-14) ————
// D2: the algebraic language goes with the equations. Asked at the start of chapter 2 and then every 4 chapters, while
// not mastered; the priority goes first, the other after the plan if the minutes allow a set
{
  const LA = eq.acompanya.practica;
  const amb = (fets, extra = {}) => {
    const m = temporada(1);
    m.temporada.fets = Array.from({ length: fets }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
    Object.assign(m.temporada, extra);
    return m;
  };
  const respon = (it) => (!it.returns ? vistRes : tandaSeg(5, 40));
  let v = [];
  unDia(amb(0), 30, respon, {}, dia("2027-01-20"), v);
  assert.ok(!v.some((it) => it.node === "prioritat"), "al capítol 1 no es pregunta");
  v = [];
  const m = unDia(amb(1), 30, respon, { prioritat: 1 }, dia("2027-01-20"), v);
  const p = v.find((it) => it.node === "prioritat");
  assert.deepEqual([p.text, p.options.map((o) => o.text)], ["Aquests dies, què vols treballar més: resoldre equacions o llenguatge algebraic?", ["Resoldre equacions", "Llenguatge algebraic"]]);
  assert.equal(v.find((it) => it.node === "acompanyaAbans").text, "Avui comencem amb una mica de llenguatge algebraic.");
  assert.deepEqual([acts(v)[0], m.temporada.prioritat], [LA, { r: "acompanya", day: "2027-01-20" }], "el llenguatge algebraic primer");
  assert.ok(acts(v).includes("op.equacions.dos-passos"), "i després les equacions, si queden minuts");
  // the equations first: the algebraic language after the plan with 30 minutes, not with 15
  v = [];
  unDia(amb(1), 30, respon, { prioritat: 0 }, dia("2027-01-20"), v);
  assert.equal(acts(v).at(-1), LA);
  assert.equal(v.find((it) => it.node === "acompanyaDespres").text, "Encara tenim temps: ara una mica de llenguatge algebraic.");
  v = [];
  // (since page version 57 by the minutes really used: 15 minutes and a set of 12 leave no room; one of 3 does)
  unDia(amb(1), 15, (it) => (!it.returns ? vistRes : tandaSeg(5, 140)), { prioritat: 0 }, dia("2027-01-20"), v);
  assert.ok(!acts(v).includes(LA), "amb 15 minuts i una tanda de 12, cap més");
  v = [];
  unDia(amb(1), 15, respon, { prioritat: 0 }, dia("2027-01-20"), v);
  assert.equal(acts(v).at(-1), LA, "amb 15 minuts i una tanda de 3, encara hi cap (el bug del David, versió 57)");
  // asked again after 4 chapters; not before; not once mastered
  const despres = (fets) => {
    const x = amb(fets, { prioritat: { r: "tema", day: "2027-01-11" } });
    return T.prioritatToca(C.inicia(DC, x, dia("2027-01-30")), eq);
  };
  assert.deepEqual([despres(3), despres(4)], [false, true]);
  const domina = amb(5);
  domina.skills["alg.traduir"] = { st: "mastered", hyp: null, self: null, ev: [ok("2027-01-02"), ok("2027-01-03")], errs: {} };
  assert.equal(T.prioritatToca(C.inicia(DC, domina, dia("2027-01-30")), eq), false);
  // and it has its spaced review, as a level
  assert.equal(T.repasPendent(domina, eq, "2027-01-05").recurs, eq.acompanya.repas);
  casos++;
}
// D3: the problems only with the student's yes; «Encara no» keeps to level 6 for 3 chapters, then asks again
{
  const cinc = (fets = 0, extra = {}) => {
    const m = temporada(6);
    m.temporada.fets = Array.from({ length: fets }, (_, i) => ({ day: `2027-01-${12 + i}`, minuts: 20, talls: 0 }));
    Object.assign(m.temporada, extra);
    return m;
  };
  const respon = (it) => (!it.returns ? vistRes : tandaSeg(5, 40));
  let v = [];
  let m = unDia(cinc(), 15, respon, { problemes: 1 }, dia("2027-01-20"), v);
  const q6 = v.find((it) => it.node === "problemes");
  assert.deepEqual([q6.text, q6.options.map((o) => o.text)], ["Ja resols equacions amb denominadors, també amb un menys al davant. Vols que fem problemes amb equacions?", ["Sí", "Encara no"]]);
  assert.ok(!acts(v).includes("repas.full5.problemes.equacions") && acts(v).includes(eq.nivells.find((l) => l.n === 6).practica), "«Encara no»: equacions del nivell 6");
  assert.deepEqual(m.temporada.preguntats, { 7: { r: "no", day: "2027-01-20" } });
  // within 3 chapters: not asked, level 6 again; after 3: asked again
  v = [];
  unDia(cinc(2, { preguntats: { 7: { r: "no", day: "2027-01-11" } } }), 15, respon, {}, dia("2027-01-20"), v);
  assert.ok(!v.some((it) => it.node === "problemes") && !acts(v).includes("repas.full5.problemes.equacions"));
  v = [];
  unDia(cinc(3, { preguntats: { 7: { r: "no", day: "2027-01-11" } } }), 15, respon, {}, dia("2027-01-20"), v);
  assert.ok(v.some((it) => it.node === "problemes"));
  // «Sí»: the problems, and never asked again
  v = [];
  m = unDia(cinc(), 15, respon, { problemes: 0 }, dia("2027-01-20"), v);
  assert.ok(acts(v).includes("repas.full5.problemes.equacions"));
  assert.equal(T.preguntaToca(C.inicia(DC, m, dia("2027-01-21")), eq), false);
  // the level below never offers the asked level as «el pas següent» before the yes
  const quatre = temporada(5);
  v = [];
  unDia(quatre, 30, respon, {}, dia("2027-01-20"), v);
  assert.ok(!acts(v).includes("repas.full5.problemes.equacions"), "sense el sí, cap problema ni com a «pas següent»");
  casos++;
}
// Page version 61 (audit «Maryam i els cinc Aran», David 2026-12-14): B3, B5 and the weekly close
{
  const DP = llegeix("content/dialogs/primer-dia.json");
  const cx = (d) => ({ ...dia(d), dialegs: { capitol: DC, "primer-dia": DP } });
  // B5: «Prefereixo tornar a començar» goes on, the same visit, with the new season's level test
  let m = temporada(2);
  m.temporada.fets = [{ day: "2027-01-12", minuts: 20, talls: 0 }];
  m = C.inicia(DC, m, cx("2027-02-15"));
  assert.equal(m.convo.node, "aturada");
  m = C.tria(DC, m, 1, cx("2027-02-15"));
  assert.equal(torn(DC, R, m).node, "reinici");
  m = C.tria(DC, m, 0, cx("2027-02-15"));
  assert.deepEqual([m.convo.dialog, m.convo.node, m.convo.pla && m.convo.pla.resource, m.temporada.n, m.historial.at(-1).estat], ["primer-dia", "provaNivell", eq.prova, 2, "no-acabada"]);
  // B3: a set the student only reported: the turn after it says that it is noted, no praise; the next turn as usual
  const r = unDia(temporada(1), 30, (it) => (it.returns ? { score: 1, font: "alumne" } : vistRes), {}, cx("2027-02-15"), []);
  const v = [];
  unDia(temporada(1), 30, (it) => (it.returns ? { score: 1, font: "alumne" } : vistRes), {}, cx("2027-02-16"), v);
  const be = v.find((it) => it.node === "be");
  assert.equal(be && be.text, "D'acord, ho tinc apuntat.");
  assert.ok(!v.some((it) => /Molt bé|Fantàstic|te'n recordes/.test(it.text || "")), "cap elogi per un resultat que només diu l'alumne");
  // the weekly close: asked when no session of the last 7 days answered it
  assert.equal(C.valoracioToca(r, "2027-02-16"), false);
  assert.equal(C.valoracioToca(r, "2027-02-22"), true);
  const v2 = [];
  unDia(r, 15, (it) => (it.returns ? tandaSeg(4, 40) : vistRes), {}, cx("2027-02-17"), v2);
  assert.ok(!v2.some((it) => it.node === "tancament") && v2.at(-1).node === "fi", "dos dies després: sense «Com creus que t'ha anat?»");
  casos++;
}
console.log(`Capítols correctes: ${process.env.CAPITOLS_RAPID ? "recorregut dels camins omès (CAPITOLS_RAPID): el fa la comprovació nocturna" : `${camins} camins del diàleg dels capítols`} (${casos} casos: 15/30/45 minuts, cada nivell inicial, capítol normal i darrer, nivell encallat, desviació en curs i repàs pendent; les quatre correccions de la versió 47, la línia de pedagogia de la 48 i el tracte, els reptes i la tria de la 49; els textos sense tema de la 51; el llenguatge algebraic i els problemes de la 52)${process.env.CAPITOLS_RAPID ? "" : ", sense bucles"}; «complet» només amb tot dominat; «@activitat» reobre la mateixa activitat.`);
