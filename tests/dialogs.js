// Checks every conversation graph in content/dialogs/*.json (schema: ARCHITECTURE.md §3.5).
// Run by tests/run-all.js. Exits with code 1 and a list of problems if anything is wrong.
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const skills = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "skills.json"), "utf8")).skills.map((s) => [s.id, s]));
const codes = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "errors.json"), "utf8")).errors));
const temes = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "temes.json"), "utf8")).temes.map((t) => t.id));
const resources = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8")).resources.map((r) => [r.id, r]));

const TYPES = new Set(["say", "choose", "self", "activity", "pla", "end"]);
// a "pla" node (the chapters, page version 32): the plan of js/engine/temporada.js chooses its activity (also chapter 0's
// level test, pas "prova": the season's topic's own)
const PASSOS = new Set(["prova", "resolucio", "reveure", "practica", "seguent", "consolida", "final", "comprova", "desvia", "baixa", "repas", "repasAra", "acompanyaAbans", "acompanyaDespres", "mRepas", "mProblemes", "calc", "escalfa", "exit", "embranzida", "indicacio"]);
const SENSE_TORNADA = new Set(["resolucio", "reveure", "calc"]); // «Mira com es resol» and calc: no return, the student says fet/no
const PURPOSES = new Set(["check", "practice", "review", "explain"]);
const REPORTS = new Set(["domino", "oblidat", "no_entes", "mai"]);
const FEELINGS = new Set(["be", "encallat", "dificil", "facil"]);
// The rules a node may carry in `regles` (A2): name → the exits it can leave by (conversation.js REGLES: a rule returns null,
// the turn stays, or the name of one of these). `sortides` of an entry must hold exactly those exits, each a node.
const reglaPla = (n) => (n.regles || []).find((r) => r.regla === "pla");
const pasDe = (n) => (reglaPla(n) ? reglaPla(n).args.pas : undefined);
const REGLES = new Map([["valoracio", [["sino"], []]], ["tria", [["sino"], []]], ["prioritat", [["sino"], []]], ["pregunta", [["sino"], []]], ["altreTema", [["sino"], []]], ["indicacio", [["sino"], []]], ["exemple", [["toca"], []]], ["jaSap", [["jaSap"], []]], ["minuts", [["dits"], []]], ["segueix", [["sino"], []]], ["pla", [["buit"], ["tandes", "araNo"]]]]);
const MARK = /\\(?![nbum])/; // the only marks allowed in texts are \n, \b, \u and \m

// The vocabulary of a node: the keys each node `type` may carry (A3, OPTIMIZATION.md). A key outside its type's list fails,
// naming the node, so the vocabulary never grows by accident; adding a key is a deliberate act that also adds its row to
// the «Node keys» table of ARCHITECTURE.md §3.5 (checked at the end of this file). Only node keys are frozen here: the keys
// of an option, a result or `defaults` are not. A type with no node in today's dialogs (self, activity) lists the keys that
// the schema (§3.5) and the checks below already give it.
const TEXT_KEYS = ["type", "text", "simple", "valora"]; // every node: its words (plain vocabulary), and whether it judges a result
const VARIANTS = ["dominat", "alumne", "senseNovetats", "simpleSenseNovetats", "millora", "ultima", "despresProva"]; // other wordings of `text`, chosen by conversation.diu
const NODE_KEYS = {
  say: [...TEXT_KEYS, ...VARIANTS, "options", "saltaSiUna", "regles"],
  choose: [...TEXT_KEYS, ...VARIANTS, "options", "saltaSiUna", "temes", "regles"],
  self: [...TEXT_KEYS, ...VARIANTS, "options", "skill"],
  activity: [...TEXT_KEYS, ...VARIANTS, "activity", "results", "araNo", "sensAraNo"],
  pla: [...TEXT_KEYS, ...VARIANTS, "results", "sensAraNo", "regles", "tornat", "noHoVeia", "tornaBe", "tornaMal"],
  end: [...TEXT_KEYS],
};
const VOCABULARI = [...new Set(Object.values(NODE_KEYS).flat())];

// Prerequisite closure: every skill a dialog may touch is one of its top skills or lies below them.
function closure(top) {
  const out = new Set(), st = [...top];
  while (st.length) {
    const id = st.pop();
    if (out.has(id) || !skills.has(id)) continue;
    out.add(id);
    st.push(...skills.get(id).prereq);
  }
  return out;
}

const summary = [];
const errors = [];
const dir = path.join(ROOT, "content", "dialogs");
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const fail = (m) => errors.push(`${file}: ${m}`);
  let D;
  try { D = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")); } catch (e) { fail(`not valid JSON (${e.message})`); continue; }
  if (D.id + ".json" !== file) fail(`id «${D.id}» does not match the file name`);
  const N = D.nodes || {};
  if (!N[D.start]) fail(`start node «${D.start}» does not exist`);
  if (!Array.isArray(D.skills) || !D.skills.length) fail("needs a non-empty list of top skills");
  for (const s of D.skills || []) if (!skills.has(s)) fail(`unknown top skill ${s}`);
  const allowed = closure(D.skills || []);
  const dec = D.defaults && D.defaults.decline;
  if (!dec || !N[dec.to]) fail("defaults.decline.to must name an existing node");

  const text = (where, t) => {
    if (typeof t !== "string" || !t.trim()) return fail(`${where}: empty text`);
    if (MARK.test(t)) fail(`${where}: unknown mark (only \\n, \\b, \\u, \\m)`);
    for (const m of ["\\b", "\\u", "\\m"]) if (t.split(m).length % 2 === 0) fail(`${where}: unpaired ${m}`);
  };
  const skill = (where, s) => {
    if (!skills.has(s)) fail(`${where}: unknown skill ${s}`);
    else if (!allowed.has(s)) fail(`${where}: skill ${s} is outside the dialog's skill graph (not below ${D.skills.join(", ")})`);
  };
  const effects = (where, e) => {
    if (e === undefined) return;
    for (const [k, v] of Object.entries(e)) {
      if (k === "hyp") for (const [s, h] of Object.entries(v)) { skill(where, s); if (h !== "suspect" && h !== "claims") fail(`${where}: bad hypothesis ${h}`); }
      else if (k === "ev") for (const [s, x] of Object.entries(v)) {
        skill(where, s);
        const [st, code] = x.split(":");
        if (!["ok", "learn", "gap"].includes(st)) fail(`${where}: bad evidence ${x}`);
        if (st === "gap" && !codes.has(code)) fail(`${where}: unknown error code ${code}`);
      }
      else if (k === "tomorrow") text(where + " tomorrow", v);
      else if (k === "explica") { if (v !== true) fail(`${where}: explica must be true`); } // the student wants the teacher to explain it in class
      else if (k === "exemple") { if (v !== "llegit") fail(`${where}: exemple must be llegit`); } // the example of a slip, read (js/engine/exemple.js)
      else if (k === "indicacio") { if (v !== "feta") fail(`${where}: indicacio must be feta`); } // the teacher's instruction, done (js/engine/indicacio.js)
      else if (k === "sessionMinutes") { if (![15, 30, 45].includes(v)) fail(`${where}: sessionMinutes must be 15, 30 or 45`); }
      else if (k === "profile") { for (const p of Object.keys(v)) if (!["curs", "calc", "itinerari", "docent"].includes(p)) fail(`${where}: unknown profile field ${p}`); }
      else if (k === "temporada") {
        // the series (ARCHITECTURE §4.1): one of { comenca: topic }, { zero: level }, { durada: 6 | 9 | 12 }, { repren: true }
        const ks = Object.keys(v);
        if (ks.length !== 1) fail(`${where}: a temporada effect does one thing`);
        // "@tema" (page version 51): the season's own topic again
        else if (ks[0] === "comenca") { if (v.comenca !== "@tema" && !temes.has(v.comenca)) fail(`${where}: unknown topic ${v.comenca} (content/temes.json)`); }
        else if (ks[0] === "zero") { if (!(Number.isInteger(v.zero) && v.zero >= 0) && v.zero !== "prova") fail(`${where}: zero must be a level, or «prova» (the level test's)`); }
        else if (ks[0] === "durada") { if (![6, 9, 12].includes(v.durada)) fail(`${where}: durada must be 6, 9 or 12`); }
        else if (ks[0] === "repren") { if (v.repren !== true) fail(`${where}: repren must be true`); }
        else if (ks[0] === "final") { if (v.final !== "prova") fail(`${where}: final must be «prova» (the final test's level)`); }
        // page version 48: the set of the level below a stalled one, or of its prerequisite, came back
        else if (ks[0] === "prioritat") { if (!["tema", "acompanya"].includes(v.prioritat)) fail(`${where}: prioritat must be tema or acompanya (D2)`); }
        else if (ks[0] === "pregunta") { if (!["si", "no"].includes(v.pregunta)) fail(`${where}: pregunta must be si or no (D3)`); }
        else if (ks[0] === "tria") { if (!["repas", "nou", "igual"].includes(v.tria)) fail(`${where}: tria must be repas, nou or igual (C8)`); }
        else if (ks[0] === "baixa") { if (typeof v.baixa !== "boolean") fail(`${where}: baixa must be true or false`); }
        else if (ks[0] === "comprova") { if (!["desvia", "be"].includes(v.comprova)) fail(`${where}: comprova must be «desvia» or «be»`); }
        // page version 62 (audit B1): a maintenance visit found a level no longer mastered: «tema acabat» is over
        else if (ks[0] === "acabat") { if (v.acabat !== false) fail(`${where}: acabat can only be false`); }
        else fail(`${where}: unknown temporada effect ${ks[0]}`);
      }
      else if (k === "challenge") { if (v !== "up") fail(`${where}: challenge must be "up"`); }
      else if (k === "feeling") { if (!FEELINGS.has(v)) fail(`${where}: unknown feeling ${v}`); }
      else fail(`${where}: unknown effect ${k}`);
    }
  };

  if (dec) text("defaults.decline.tomorrow", dec.tomorrow);
  const nm = D.defaults && D.defaults.noMatch;
  if (!nm || !N[nm.to]) fail("defaults.noMatch.to must name an existing node (where a return that matches no result goes)");
  else text("defaults.noMatch.tomorrow", nm.tomorrow);
  // the spaced review (pas "repas", page version 48) may stand where the close is: the time does not limit it, so it
  // never sends the talk back to a plan, provided its own «buit» is no plan either
  // (page version 52: also what goes with the ladder after the plan, `acompanyaDespres`, and the calc worksheet after it, whose «buit» leads to the review;
  // version 98: the review's «buit» leads to `exit`, the three questions that end a weak day on a success, A3)
  const final = (to, k = 0) =>
    k < 4 && N[to] && N[to].type === "pla" && ["repas", "acompanyaDespres", "calc", "exit"].includes(pasDe(N[to])) && N[reglaPla(N[to]).sortides.buit] &&
    (N[reglaPla(N[to]).sortides.buit].type !== "pla" || final(reglaPla(N[to]).sortides.buit, k + 1));
  const nt = D.defaults && D.defaults.noTime;
  if (!nt || !N[nt.to] || N[nt.to].type === "activity" || (N[nt.to].type === "pla" && !final(nt.to))) fail("defaults.noTime.to must name an existing node that is not an activity (where an activity that does not fit in the time goes)");
  else text("defaults.noTime.tomorrow", nt.tomorrow);
  const pc = D.defaults && D.defaults.pocs;
  if (!pc || !N[pc.to] || ["activity", "pla"].includes(N[pc.to].type)) fail("defaults.pocs.to must name an existing node that is not an activity (where a return with too few questions goes)");
  text("defaults.tomorrow", (D.defaults || {}).tomorrow);
  text("defaults.challengeUp", (D.defaults || {}).challengeUp);
  const ra0 = D.defaults && D.defaults.rapida; // where a set answered at random goes (page version 48)
  if (ra0 && (!N[ra0.to] || ["activity", "pla"].includes(N[ra0.to].type))) fail("defaults.rapida.to must name an existing node that is not an activity");
  const extra = [dec && dec.to, nm && nm.to, nt && nt.to, pc && pc.to, ra0 && ra0.to].filter(Boolean);
  const out = (n) =>
    (n.type === "activity" ? (n.results || []).map((r) => r.to).concat(extra)
    : n.type === "pla" ? (n.results || []).map((r) => r.to).concat(extra)
    : (n.options || []).flatMap((o) => (o.dialeg ? [] : o.siBe ? [o.to, o.siBe.to] : [o.to])))
    .concat((n.regles || []).flatMap((r) => Object.values(r.sortides || {})), n.araNo ? [n.araNo] : [], n.temes ? [n.temes.to] : [])
    .filter((t) => t !== "@activitat");
  for (const [id, n] of Object.entries(N)) {
    if (!TYPES.has(n.type)) { fail(`${id}: unknown type ${n.type}`); continue; }
    for (const k of Object.keys(n)) if (!NODE_KEYS[n.type].includes(k)) fail(`${id}: «${k}» is not a key of a ${n.type} node (allowed: ${NODE_KEYS[n.type].join(", ")}); a new key goes into NODE_KEYS and the «Node keys» table of ARCHITECTURE.md §3.5`);
    // the rules of a turn (`regles`, in order, each `{ regla, sortides }` with the exits that rule can leave by): any node
    if ("regles" in n) {
      const r0 = n.regles;
      if (!Array.isArray(r0) || !r0.length || !["say", "choose", "pla"].includes(n.type)) fail(`${id}: «regles» is a non-empty list, on a say, choose or pla node`);
      else r0.forEach((r, i) => {
        const q = `${id} regles[${i}]`;
        for (const k of Object.keys(r)) if (![ "regla", "args", "sortides"].includes(k)) fail(`${q}: «${k}» is not a key of a rule (regla, args, sortides)`);
        const ex = REGLES.get(r.regla);
        const [req, opc] = ex || [[], []];
        const ks = r.sortides && typeof r.sortides === "object" ? Object.keys(r.sortides) : [];
        if (!ex) fail(`${q}: «regla» is ${[...REGLES.keys()].join(", ")}`);
        else if (!ks.length || !req.every((k) => ks.includes(k)) || !ks.every((k) => req.includes(k) || opc.includes(k)) || !Object.values(r.sortides).every((t) => N[t] && t !== id))
          fail(`${q}: «sortides» holds the exits of ${r.regla} (${req.join(", ")}; optional: ${opc.join(", ") || "none"}), each naming another node`);
        // `segueix` (a turn that promises what comes next): the steps of the plan it announces and the answer that keeps it
        if (r.regla === "segueix") {
          const a = r.args || {};
          const o = (n.options || [])[a.opcio || 0];
          if (!Array.isArray(a.passos) || !a.passos.length || !a.passos.every((p) => PASSOS.has(p))) fail(`${q}: «args.passos» lists steps of the plan`);
          if (a.opcio !== undefined && !Number.isInteger(a.opcio)) fail(`${q}: «args.opcio» is the index of an answer`);
          if (!o || o.to === "@activitat" || o.dialeg || !N[o.to]) fail(`${q}: «segueix» needs an answer (args.opcio) to a node of this dialog`);
          if (!["say", "choose"].includes(n.type)) fail(`${q}: «segueix» is for a turn that says or asks`);
        } else if (r.regla === "pla") {
          // the chapters' plan: the step it asks for; «tandes» (optional) is where to go when only today's sets are used up
          if (!r.args || !PASSOS.has(r.args.pas)) fail(`${q}: «args.pas» is a step of the plan`);
          if (n.type !== "pla") fail(`${q}: the rule «pla» is for a pla node`);
          const t = r.sortides && r.sortides.tandes;
          if (t && N[t] && N[t].type === "pla" && !final(t)) fail(`${q}: «tandes» must name an existing node that is not a pla (or the spaced review)`);
        } else if (r.regla === "indicacio") {
          // the teacher's instruction (js/engine/indicacio.js): the kind this turn is for
          if (!r.args || !["parla", "pas", "reptes", "exemple", "base"].includes(r.args.mena)) fail(`${q}: «args.mena» is a kind of instruction`);
        } else if (r.regla === "exemple") {
          // the example of a slip that came twice (js/engine/exemple.js): its turn, and where to go on once it is read
          if (!r.args || !N[r.args.despres]) fail(`${q}: «args.despres» names a node`);
          const t = N[(r.sortides || {}).toca] || {};
          if (!/\{exemple\}/.test(t.text || "") || !(t.options || []).every((o) => (o.effects || {}).exemple === "llegit")) fail(`${q}: «toca» names the turn with the {exemple}, read in every answer`);
        } else if (r.args !== undefined) fail(`${q}: «args» is only for rules that take them (segueix, pla, indicacio, exemple)`);
      });
    }
    text(id, n.text);
    if ("simple" in n) text(id + " simple", n.simple); // the text in the plain vocabulary (§4.1)
    // the end of a season (step 5): {novetats} = the levels gained; with none, senseNovetats (never a failure, B4)
    for (const k of ["senseNovetats", "simpleSenseNovetats"]) if (k in n) { text(`${id} ${k}`, n[k]); if (n[k].includes("{novetats}")) fail(`${id} ${k}: no {novetats} there`); }
    if (/\{novetats\}/.test(n.text) && !("senseNovetats" in n)) fail(`${id}: {novetats} needs «senseNovetats» (the words when there is nothing new)`);
    if (n.type === "end") { if (n.options || n.results) fail(`${id}: an end node has no way out`); continue; }
    if (n.type === "pla") {
      if ((n.regles || []).filter((r) => r.regla === "pla").length !== 1) fail(`${id}: a pla node carries the rule «pla» once, in regles`);
      if (n.activity || n.options) fail(`${id}: a pla node has results only; the plan chooses the activity`);
      if (!Array.isArray(n.results) || !n.results.length) fail(`${id}: a pla node needs results`);
      (n.results || []).forEach((r, i) => {
        const w = r.when || {}, where = `${id} result ${i + 1}`;
        if (SENSE_TORNADA.has(pasDe(n))) { if (w.answer !== "fet" && w.answer !== "no") fail(`${where}: «Mira com es resol» branches on answer fet/no`); }
        else if (pasDe(n) === "prova") {
          // chapter 0's level test: its return gives the starting level, { temporada: { zero: "prova" } }
          if (!("nivell" in w)) fail(`${where}: the level test branches on nivell`);
          if (!(r.effects && r.effects.temporada && r.effects.temporada.zero === "prova")) fail(`${where}: the level test sets { temporada: { zero: "prova" } }`);
        } else if (pasDe(n) === "final") {
          // the season's final test (step 5): the level test's return, or the student's report
          if (!("nivell" in w) && w.font !== "alumne") fail(`${where}: the final test branches on nivell (or font: alumne)`);
          if (!(r.effects && r.effects.temporada && r.effects.temporada.final === "prova")) fail(`${where}: the final test sets { temporada: { final: "prova" } }`);
        } else {
          if ("answer" in w || "code" in w || "nivell" in w) fail(`${where}: a set of the plan branches on score (and font)`);
          if ("score" in w && !(w.score.min >= 0 && w.score.min <= 1)) fail(`${where}: score.min must be in [0, 1]`);
        }
        text(where + " sim", r.sim);
        effects(where, r.effects);
      });
      continue;
    }
    if (n.type === "activity") {
      const a = n.activity || {};
      const res = resources.get(a.resource) || {};
      if (!resources.has(a.resource)) fail(`${id}: unknown resource ${a.resource} (content/resources.json)`);
      for (const k of ["app", "url", "returns"]) if (k in a) fail(`${id}: «${k}» belongs to the resource, not to the dialog`);
      if (!PURPOSES.has(a.purpose)) fail(`${id}: unknown purpose ${a.purpose}`);
      if (!(a.minutes > 0 && a.minutes <= 20)) fail(`${id}: minutes must be between 1 and 20`);
      // What Maryam announces must match: «uns N minuts» in the label = minutes.
      // (the level test of chapter 0 says no length at all since page version 52, and has no label since 54: David)
      const m = /uns (\d+) minuts/.exec(a.label || "");
      if (n.sensAraNo && a.purpose === "check") { if ("label" in a) fail(`${id}: the level test's card has no label (page version 54)`); }
      else if ((text(id + " label", a.label), !m || +m[1] !== a.minutes)) fail(`${id}: the label must say «uns ${a.minutes} minuts»`);
      // A result can only speak about the resource's skills or their prerequisites.
      const reach = closure(res.skills || []);
      for (const r of n.results || []) for (const s of Object.keys((r.effects || {}).ev || {}))
        if (!reach.has(s)) fail(`${id}: evidence on ${s}, but ${a.resource} works on ${(res.skills || []).join(", ")}`);
      if (!Array.isArray(n.results) || !n.results.length) fail(`${id}: an activity needs results`);
      (n.results || []).forEach((r, i) => {
        const w = r.when || {}, where = `${id} result ${i + 1}`;
        if (res.returns) {
          if ("answer" in w) fail(`${where}: «answer» is only for activities that do not return`);
          if ("code" in w && !codes.has(w.code)) fail(`${where}: unknown error code ${w.code}`);
          if ("score" in w && !(w.score.min >= 0 && w.score.min <= 1)) fail(`${where}: score.min must be in [0, 1]`);
          if ("font" in w && w.font !== "alumne") fail(`${where}: font can only be «alumne» (the student said how it went)`);
          if ("nivell" in w && !(Number.isInteger(w.nivell.min) && w.nivell.min >= 0)) fail(`${where}: nivell.min must be a level`);
          if ((r.effects || {}).temporada && r.effects.temporada.zero === "prova" && !("nivell" in w)) fail(`${where}: «zero: prova» needs a level test result (when.nivell)`);
          // { score: { min: 0 } } takes every return that has come this far: nothing after it could ever match.
          if ("score" in w && w.score.min === 0 && i < n.results.length - 1) fail(`${where}: «score min 0» takes every return; the results after it are never reached`);
        } else if (w.answer !== "fet" && w.answer !== "no") fail(`${where}: a non-returning activity branches on answer fet/no`);
        text(where + " sim", r.sim);
        effects(where, r.effects);
      });
      if (n.options) fail(`${id}: an activity has results, not options`);
    } else {
      const o = n.options || [];
      const [lo, hi] = n.type === "say" ? [1, 1] : [2, 5];
      // `temes`: the answers are the topics of content/temes.json, one each (conversation.opcions)
      if (n.temes) {
        if (n.type !== "choose" || "options" in n || !N[n.temes.to]) fail(`${id}: «temes» is on a choose node with no options of its own, and «temes.to» names a node`);
      } else if (o.length < lo || o.length > hi) fail(`${id}: a ${n.type} node has ${lo === hi ? lo : lo + "–" + hi} options, not ${o.length}`);
      if (n.type === "self") {
        skill(id, n.skill);
        if (o.some((x) => !REPORTS.has(x.report))) fail(`${id}: every self-report option needs report domino/oblidat/no_entes/mai`);
      }
      // an answer that today's questions contradict (`siBe`: { to, min, preguntes }): see the options below
      // A2 (version 99): {millora} goes with the node's own `millora` sentence, and that sentence with {millora}
      const ambMillora = typeof n.text === "string" && n.text.includes("{millora}");
      if (ambMillora !== (typeof n.millora === "string") || (n.millora !== undefined && typeof n.millora !== "string"))
        fail(`${id}: «{millora}» in its text and a «millora» sentence go together`);
      if (typeof n.millora === "string" && !["{abans}", "{ara}", "{total}"].every((k) => n.millora.includes(k))) fail(`${id}: «millora» says {abans}, {ara} and {total}`);
      o.forEach((x, i) => {
        // `dialeg` (page version 52): the talk goes on at node `to` of another dialog, the same session
        if (x.dialeg) {
          const altre = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "dialogs", `${x.dialeg}.json`), "utf8"));
          if (!altre.nodes[x.to] || !["choose", "activity", "pla"].includes(altre.nodes[x.to].type)) fail(`${id} option ${i + 1}: «dialeg» ${x.dialeg} has no choose, activity or pla node ${x.to}`);
        }
        if (x.siBe && (!N[x.siBe.to] || !(x.siBe.min > 0 && x.siBe.min <= 1) || !Number.isInteger(x.siBe.preguntes))) fail(`${id} option ${i + 1}: «siBe» needs to, min (0–1] and preguntes`);
        text(`${id} option ${i + 1}`, x.text);
        if ("simple" in x) text(`${id} option ${i + 1} simple`, x.simple);
        effects(`${id} option ${i + 1}`, x.effects);
      });
      if (o.some((x) => x.to === "@activitat") && !((nm && nm.to === id) || (pc && pc.to === id) || (ra0 && ra0.to === id)))
        fail(`${id}: «@activitat» (back to the activity just returned) only fits in defaults.noMatch.to, defaults.pocs.to or defaults.rapida.to`);
    }
    for (const t of out(n)) if (!N[t]) fail(`${id} → ${t}: no such node`);
  }

  // Every node is reachable from the start, and from every node some end can be reached.
  // the starts of a returning student (§4.1): a season under way, or its chapter 0 left halfway
  // and (page version 30) a season of an earlier school year, or one stopped for 14 days (A6)
  for (const k of ["startSeason", "startChapter", "startStopped", "startNewYear", "startNoSeason", "startDocent", "startTema"]) if (k in D && !N[D[k]]) fail(`${k} must name an existing node`);
  const starts = [D.start, D.startSeason, D.startChapter, D.startStopped, D.startNewYear, D.startNoSeason, D.startDocent, D.startTema].filter((x) => x && N[x]);
  const seen = new Set(starts), st = [...starts];
  while (st.length) for (const t of out(N[st.pop()] || {})) if (N[t] && !seen.has(t)) { seen.add(t); st.push(t); }
  for (const id of Object.keys(N)) if (!seen.has(id)) fail(`${id}: unreachable from ${D.start}`);
  // an end, or a hand-over to another dialog (`dialeg`: chapter 1 at once after the level test, page version 55)
  const ends = new Set(Object.keys(N).filter((k) => N[k].type === "end" || (N[k].options || []).some((o) => o.dialeg)));
  let grew = true;
  while (grew) { grew = false; for (const [id, n] of Object.entries(N)) if (!ends.has(id) && out(n).some((t) => ends.has(t))) { ends.add(id); grew = true; } }
  for (const id of Object.keys(N)) if (!ends.has(id)) fail(`${id}: no path to an end`);
  // review «Bombolles i acusaments» A3 (version 83): every turn an activity's result leads to says whether it judges
  // that result (`valora`), so that the acknowledgement (js/voice/acusament.js) never says it twice
  for (const n of Object.values(N))
    for (const r of n.results || [])
      if (typeof r.to === "string" && N[r.to] && typeof N[r.to].valora !== "boolean")
        fail(`${r.to}: a result leads here, so it needs "valora": true or false (js/voice/acusament.js)`);
  summary.push(`${D.id} (${Object.keys(N).length} torns)`);
}

// The dialogs say no topic by name (page version 51 for the chapters, 69 for all): every {placeholder} is one the
// engine fills, and a topic's words come from its `paraules` (conversation.PARAULES_TEMA; tests/temes.js checks that
// every topic gives them all). So a new topic is only data.
{
  const PARAULES = ["tema", "elTema", "aElTema", "deTema", "unesQuantes", "unesComPrimerDia", "alguna", "provaTotes", "provaIntro", "prioritatPregunta", "prioritatTema", "prioritatAltre"];
  const ALTRES = ["capitols", "temporada", "docent", "Docent", "meuDocent", "exemple", "pasDemanat", "bones", "total", "prerequisit", "novetats", "dema", "acompanyaNom", "preguntaNivell", "millora", "abans", "ara", "unaAltra"]; // millora: A2, version 99 (a node's `millora`, with {abans} {ara} {total})
  const tots = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "temes.json"), "utf8")).temes;
  const noms = tots.flatMap((t) => [t.titol, t.paraules && t.paraules.tema].filter(Boolean));
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const cru = fs.readFileSync(path.join(dir, file), "utf8");
    for (const [, k] of cru.matchAll(/\{(\w+)\}/g)) if (!PARAULES.includes(k) && !ALTRES.includes(k)) errors.push(`${file}: unknown placeholder {${k}}`);
    // a word of a topic's own, in a text the student sees
    for (const nom of noms) if (cru.toLowerCase().includes(nom.toLowerCase())) errors.push(`${file}: names the topic «${nom}»; use the topic's words ({tema}, {elTema}…)`);
  }
}

// «Quin tema vols millorar?» (primer-dia startTema) offers the topics of content/temes.json
// (`temes`), and goes on to chapter 0's level test, a plan step (pas "prova"), where chapter 0 left halfway goes too.
{
  const D = JSON.parse(fs.readFileSync(path.join(dir, "primer-dia.json"), "utf8"));
  const N = D.nodes, tt = N[D.startTema];
  if (!tt || tt.type !== "choose" || !tt.temes) errors.push("primer-dia: startTema must name a choose node with «temes» («Quin tema vols millorar?»)");
  else {
    const z = N[tt.temes.to];
    if (!z || z.type !== "pla" || pasDe(z) !== "prova") errors.push(`primer-dia: the topic's choice must go on to its level test (a pla node, pas "prova"), not ${tt.temes.to}`);
    if (D.startSeason !== tt.temes.to) errors.push(`primer-dia: chapter 0 left halfway (startSeason) must go to the level test ${tt.temes.to}`);
  }
}

// Every key a node may carry is documented: ARCHITECTURE §3.5 (docs/architecture/content-model.md) has a «Node keys» table where each one stands alone in
// backticks (an inline code span equal to the key, outside the fenced schema block).
{
  const arq = fs.readFileSync(path.join(ROOT, "docs", "architecture", "content-model.md"), "utf8");
  const ini = arq.search(/^### 3\.5 /m);
  if (ini < 0) errors.push("docs/architecture/content-model.md: the section «### 3.5» (the conversation graph) is not there; if it moved, retarget this check");
  else {
    const resta = arq.slice(arq.indexOf("\n", ini) + 1); // after the heading line, so that the next heading is the next section's
    const fi = resta.search(/^#{2,3} /m);
    const prosa = (fi < 0 ? resta : resta.slice(0, fi)).replace(/^```[\s\S]*?^```/gm, "");
    const codi = new Set([...prosa.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]));
    for (const k of VOCABULARI) if (!codi.has(k)) errors.push(`ARCHITECTURE §3.5 (docs/architecture/content-model.md): the node key «${k}» is allowed by tests/dialogs.js but has no row in the «Node keys» table`);
  }
}

// David: never the generic masculine («la mirarem junts»), neither to the student nor to the teacher.
for (const f of [...fs.readdirSync(dir).map((x) => `content/dialogs/${x}`), "content/temes.json", "content/errors.json", "js/voice/templates.ca.js", "js/analisi/informe.js", "js/analisi/pagina.js", "index.html", "analitzador.html"])
  for (const m of fs.readFileSync(path.join(ROOT, f), "utf8").matchAll(/.{0,40}\b(junts|plegats)\b.{0,20}/gi)) errors.push(`${f}: generic masculine: «${m[0].trim()}»`);

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exit(1);
}
console.log(`Converses correctes: ${summary.join(", ")}; totes dins del graf de destreses; vocabulari de nodes: ${VOCABULARI.length} claus, totes documentades.`);
