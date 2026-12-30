#!/usr/bin/env node
/**
 * aran.mjs — the Aran-k personas (persones.mjs) walking the REAL Maryam engine of a guia checkout
 * (js/engine/*.js, content/*.json): every turn, plan and rule is the engine's own; only the student is simulated.
 *
 *   node aran.mjs mc [N=200] [seed=1]        Monte Carlo: N students per persona, one school term → JSON on stdout
 *   node aran.mjs traca <Aran-k> [seed=1]    one student, session by session, as the screens she sees → text
 *   node aran.mjs graf [N=200] [seed=1]      edge counts of every persona's walk (for the sub-graph drawings) → JSON
 * GUIA=<path> picks the checkout (default: the repository this file is in). Same seed, same students: compare versions.
 *   PERSONES=Aran-3,Aran-5 node aran.mjs mc 40 11   only those personas (two processes use both cores)
 */
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PERSONES, VEL } from "./persones.mjs";

// the guia checkout: GUIA=<path>, else the repository this file lives in (tools/aran/ → ../../)
const REPO = process.env.GUIA || fileURLToPath(new URL("../../", import.meta.url)).replace(/\/$/, "");
const VERSIO = (await import(pathToFileURL(`${REPO}/js/versio.js`).href)).VERSIO;
const mod = (p) => import(pathToFileURL(`${REPO}/${p}`).href + `?v=${VERSIO}`);
const C = await mod("js/engine/conversation.js");
const T = await mod("js/engine/temporada.js");
const { nouModel } = await mod("js/engine/model.js");
const { lectiu } = await mod("js/engine/exits.js");
const { desplaca, entre, diaSetmana } = await mod("js/engine/dies.js");
const json = (p) => JSON.parse(fs.readFileSync(`${REPO}/${p}`, "utf8"));
const DS = { "primer-dia": json("content/dialogs/primer-dia.json"), capitol: json("content/dialogs/capitol.json") };
const RJ = json("content/resources.json");
const R = new Map(RJ.resources.map((r) => [r.id, r]));
const temes = new Map(json("content/temes.json").temes.map((t) => [t.id, t]));
const EQ = temes.get("equacions");
const CAL = json("content/calendari.json");
const { T: TX } = await mod("js/voice/templates.ca.js");

// ---------------------------------------------------------------------------------------------------- randomness
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let U = mulberry32(1);
const pesa = (pairs) => {
  const tot = pairs.reduce((s, [, w]) => s + w, 0);
  let x = U() * tot;
  for (const [v, w] of pairs) if ((x -= w) < 0) return v;
  return pairs.at(-1)[0];
};

// ------------------------------------------------------------------------------------------ what each activity is
// resource → the item family it practises (repas.full5.primer_grau mixes three)
const FAMILIA = {
  "op.equacions.un-pas": "L1",
  "op.equacions.un-pas.repas": "L1",
  "op.equacions.dos-passos": "L2",
  "op.equacions.dos-passos.repas": "L2",
  "op.equacions.n2": "L3",
  "op.equacions.n2.repas": "L3",
  "op.equacions.n3": "L4",
  "op.equacions.n3.repas": "L4",
  "op.equacions.n4": "L5",
  "op.equacions.n4.repas": "L5",
  // version 97 (E3): a minus before the fraction, the denominators' family; the problems, now a chosen list (E2)
  "op.equacions.n5": "L5",
  "op.equacions.n5.repas": "L5",
  "repas.full5.problemes.equacions": "L6",
  "repas.full5.primer_grau": ["L2", "L3", "L4"],
  "op.enters.n1": "ENT",
  "op.enters.n2": "ENT",
  "op.enters.n3": "ENT",
  "op.enters.n4": "ENT",
  "op.expressions.distributiva": "DIST",
  "op.llenguatge-algebraic": "LLA",
  "op.llenguatge-algebraic.repas": "LLA",
};
// Every other topic (a finished topic is not offered again, so a term walks several): the curve L1..L6 by the place of
// each level in its ladder, as the simulation page does (js/simulacio/alumne.js posicio). Without this, a set of a
// topic the map above does not know would be answered wrong every time (an artefact, not a student who fails).
const { posicio } = await mod("js/simulacio/alumne.js");
const { clauPrimera, diuAlFinal, fesPrimera } = await mod("js/simulacio/primera.js");
const NIVELL_DE = new Map(); // resource → { t, n }: the level of a ladder it practises or explains
for (const t of temes.values())
  for (const l of t.nivells || [])
    for (const id of [l.practica, l.repas, l.calc, ...[].concat(l.resolucio || []), ...Object.values(l.opcions || {})])
      if (id && !NIVELL_DE.has(id)) NIVELL_DE.set(id, { t, n: l.n });
// a level's prerequisite (and the topic's other detours: centesimes, errorsOpcions) practises what comes before it
for (const t of temes.values()) {
  for (const l of t.nivells || [])
    if (l.prerequisit && !NIVELL_DE.has(l.prerequisit)) NIVELL_DE.set(l.prerequisit, { t, n: Math.max(1, l.n - 1) });
  const altres = [
    t.centesimes && t.centesimes.recurs,
    ...Object.values((t.errorsOpcions && t.errorsOpcions.prerequisits) || {}),
  ];
  for (const id of altres) if (id && !NIVELL_DE.has(id)) NIVELL_DE.set(id, { t, n: 1 });
}
const familiaDe = (t, n) => `L${Math.min(6, Math.max(1, Math.round(posicio(t, n))))}`;
const PROVA_DE = new Map([...temes.values()].filter((t) => t.prova).map((t) => [t.prova, t]));
// where a topic starts: its level test or its flexible first activity (js/simulacio/primera.js), never sets
const esMesura = (id) => /\.(prova|primera)$/.test(id || "");
const CONSOLIDA_DE = new Map([...temes.values()].filter((t) => t.consolida).map((t) => [t.consolida.recurs, t]));
function familia(resource) {
  if (FAMILIA[resource]) return FAMILIA[resource];
  const x = NIVELL_DE.get(resource);
  if (x && x.n >= 1) return familiaDe(x.t, x.n);
  const c = CONSOLIDA_DE.get(resource);
  if (c)
    return [c.consolida.desDe - 2, c.consolida.desDe - 1, c.consolida.desDe]
      .filter((n) => n >= 1)
      .map((n) => familiaDe(c, n));
  return null;
}
const exemple = (resource) => {
  if (EXEMPLE[resource]) return EXEMPLE[resource];
  const x = NIVELL_DE.get(resource);
  return x && R.get(resource) && R.get(resource).act === "resolucio" ? [familiaDe(x.t, x.n)] : [];
};

// a worked example («Mira com es resol») → the families it explains
const EXEMPLE = {
  "op.resolucio.equacions1a": ["L1"],
  "op.resolucio.equacions1b": ["L2"],
  "op.resolucio.equacions2": ["L3"],
  "op.resolucio.equacions3": ["L4"],
  "op.resolucio.equacions4": ["L5"],
  "op.resolucio.equacions5": ["L5"],
};
const PREGUNTES = (id) => {
  const u = new URL(R.get(id).url);
  const n = Number(u.searchParams.get("totaloperations"));
  return n > 0 ? n : 5; // repas cannot limit them: Maryam asks for 5
};

// ----------------------------------------------------------------------------------------------- the student
class Alumne {
  constructor(nom) {
    this.nom = nom;
    this.P = PERSONES[nom];
    this.p = { ...this.P.p0 };
    this.f = { ...this.P.p0 }; // the floor forgetting goes back to
    this.dia = null;
    this.avui = new Set(); // families practised today
    this.zones = { sap: 0, util: 0, dificil: 0 }; // practice questions by what the student could do then
    this.zonesProva = { sap: 0, util: 0, dificil: 0 };
    this.fase = "t1";
    this.perFase = {
      t1: { prova: 0, sap: 0, util: 0, dificil: 0 },
      despres: { prova: 0, sap: 0, util: 0, dificil: 0 },
    };
  }
  /** probability of a question well done (first or second attempt, no help) */
  pb(k) {
    const p = this.p[k];
    return p + (1 - p) * 0.5 * p;
  }
  /** the highest level n with every level 1..n well done ≥ 80 % (the «true» level); 0: none */
  nivellReal() {
    let n = 0;
    for (let l = 1; l <= 6; l++) {
      if (this.pb(`L${l}`) < 0.8) break;
      n = l;
    }
    return n;
  }
  passaDies(day) {
    if (this.dia) {
      const d = entre(this.dia, day);
      if (d > 0) for (const k of Object.keys(this.p)) this.p[k] = this.f[k] + (this.p[k] - this.f[k]) * this.P.ret ** d;
    }
    this.dia = day;
  }
  tancaDia() {
    for (const k of this.avui) this.f[k] += this.P.cons * (this.p[k] - this.f[k]);
    this.avui.clear();
  }
  aprèn(k, quant) {
    const abans = this.p[k];
    this.p[k] += quant * (this.P.sostre[k] - this.p[k]);
    this.avui.add(k);
    // a skill below that holds the ones above back (Aran-4: integers)
    for (const [base, dalt] of Object.entries(this.P.depen || {}))
      if (base === k)
        for (const d of dalt) this.p[d] = Math.min(this.P.sostre[d], this.p[d] + 0.3 * (this.p[k] - abans));
  }
  /** one question of family k; `atzar`: answered at random */
  pregunta(k, nivell, atzar = false) {
    const pb0 = this.pb(k);
    this.zones[pb0 >= 0.9 ? "sap" : pb0 >= 0.5 ? "util" : "dificil"]++;
    this.perFase[this.fase][nivell ? "prova" : pb0 >= 0.9 ? "sap" : pb0 >= 0.5 ? "util" : "dificil"]++;
    let encert;
    let intents = 1;
    let segons;
    if (atzar) {
      encert = U() < 0.15;
      if (!encert) {
        intents = 2;
        encert = U() < 0.15;
      }
      segons = 3 + Math.floor(U() * 4);
    } else {
      const p = this.p[k];
      encert = U() < p;
      if (!encert) {
        intents = 2;
        encert = U() < 0.5 * p;
      }
      segons = Math.round(this.P.seg * VEL[k] * (intents === 2 ? 1.6 : 1) * (0.7 + 0.6 * U()));
      this.aprèn(k, this.P.lr);
    }
    return {
      encert,
      intents,
      ajuda: false,
      segons,
      errors: [],
      codis: [],
      bona: encert && intents <= 2,
      ...(nivell ? { nivell } : {}),
    };
  }
}

// --------------------------------------------------------------------------------------------- the session
const ctxDe = (day, ara) => ({ day, ara, temes, R, pausaConversa: RJ.pausaConversa, dialegs: DS });
const esFi = (m) =>
  !!(
    m.convo &&
    DS[m.convo.dialog] &&
    DS[m.convo.dialog].nodes[m.convo.node] &&
    DS[m.convo.dialog].nodes[m.convo.node].type === "end"
  );
const TOKEN = "ABCD2345";

const PRIMERA_DE = new Map([...temes.values()].filter((t) => t.primera).map((t) => [t.primera.recurs, t]));
/** a topic's flexible first activity: the equations' steps are levels 1–6 (6, the denominators' family, as above); one attempt on a page of options */
function fesPrimeraActivitat(al, resource) {
  const t = PRIMERA_DE.get(resource);
  const r = R.get(resource);
  const k = (n) => (t === EQ ? `L${Math.min(n, 5)}` : familiaDe(t, n));
  const pb = (n) => al.pb(k(n));
  const creu = (n) => pb(n) + (al.P.biaix || 0);
  const qui = {
    diu: (n) => (creu(n) >= 0.85 && U() < 0.8 ? "facil" : creu(n) < 0.5 && U() < 0.8 ? "costava" : null),
    despistat: (n) => pb(n) >= 0.85 && U() < 0.5,
    mira: (n) => {
      const mira = !(al.P.noMira && U() < al.P.noMira);
      if (mira) al.aprèn(k(n), al.P.lrEx);
      return { mira, s: mira ? 60 + Math.floor(U() * 90) : 15 };
    },
    final: (n, opcions) => diuAlFinal(creu(n), opcions, U),
    respon(n) {
      const q = al.pregunta(k(n), n);
      return r.tria ? { ...q, encert: (q.encert && q.intents === 1) || U() < 0.25, intents: 1 } : q;
    },
  };
  const cami = fesPrimera(clauPrimera(r), TOKEN, al.paraula, PREGUNTES(resource), qui);
  let s = 0;
  let x = cami.next();
  for (; !x.done; x = cami.next()) s += x.value.s || (x.value.res && x.value.res.segons) || 0;
  al.paraula = x.value.primera.paraula;
  return { font: "web", app: "operacions", ...x.value, durada: s + 20, visible: s + 15, pauses: [] };
}

/** what the activity brings back when the student really does it */
function fesActivitat(al, resource, atzar) {
  if (/\.primera$/.test(resource)) return fesPrimeraActivitat(al, resource);
  const fam = familia(resource);
  // a set the map does not know would be answered wrong every time: a bug of this tool, not a student who fails
  if (!fam && !PROVA_DE.has(resource) && R.get(resource) && R.get(resource).returns)
    throw new Error(`aran.mjs: FAMILIA no sap quina família practica ${resource}`);
  const preguntes = [];
  if (PROVA_DE.has(resource)) {
    // the level test: the steps of the topic's provaEscala (equations: 1..5, 3 a level); the first question not well
    // done has a spare of the same step, the second ends it (operacions prova-reserva.js, version 101); each question
    // returns its step
    const t = PROVA_DE.get(resource);
    const passos = (t.provaEscala && t.provaEscala.passos) || [1, 2, 3, 4, 5];
    const per = (t.provaEscala && t.provaEscala.perPas) || T.PER_NIVELL_PROVA;
    const llista = passos.flatMap((n, i) => Array(Array.isArray(per) ? per[i] : per).fill(n));
    let errades = 0;
    for (let pos = 0; pos < llista.length;) {
      const nivell = llista[pos];
      const k = t === EQ ? `L${nivell}` : familiaDe(t, nivell);
      const pb0 = al.pb(k);
      al.zonesProva[pb0 >= 0.9 ? "sap" : pb0 >= 0.5 ? "util" : "dificil"]++;
      al.zones[pb0 >= 0.9 ? "sap" : pb0 >= 0.5 ? "util" : "dificil"]--;
      const q = al.pregunta(k, nivell, atzar);
      preguntes.push(q);
      if (q.bona) pos++;
      else if (++errades > T.RESERVA_PROVA) break;
    }
  } else {
    const n = PREGUNTES(resource);
    // as operacions does with ?guia= (marcaPregunta): every equation carries its level of Maryam's ladder
    const nv = /^op\.equacions\./.test(resource) ? NIVELL_DE.get(resource) : null;
    const nivell = nv && nv.n >= 1 ? nv.n : null;
    for (let i = 0; i < n; i++) {
      const q = al.pregunta(Array.isArray(fam) ? fam[i % fam.length] : fam, null, atzar);
      if (nivell) q.nivell = nivell;
      preguntes.push(q);
    }
  }
  const s = preguntes.reduce((x, q) => x + q.segons, 0);
  const app = /^op\./.test(resource) ? "operacions" : /^repas\./.test(resource) ? "repas" : undefined;
  return { font: "web", ...(app ? { app } : {}), preguntes, durada: s + 20, visible: s + 15, pauses: [] };
}

/** the option a persona picks at a turn */
function opcio(al, D, it, m, dia) {
  const P = al.P;
  const node = it.node;
  const opts = D.nodes[node].options || [];
  const avg = dia.sets.length ? dia.sets.reduce((s, x) => s + x, 0) / dia.sets.length : 0;
  const amb = (pairs) => Math.min(pesa(pairs), opts.length - 1);
  switch (node) {
    case "temps":
      return [15, 30].indexOf(pesa(P.minuts));
    case "triaTema": {
      // the personas are students of the equations (FAMILIA knows only their activities): a new season is again
      // the equations, never the first topic of the list by chance
      const i = (it.options || []).findIndex((o) => /^Equacions$/.test(o.text));
      return i >= 0 ? i : 0;
    }
    case "triaDia":
      return amb(P.triaDia);
    case "prioritat":
      return amb(P.prioritat);
    case "problemes":
      return amb(P.problemes);
    case "tancament": {
      // three answers; the personas' 4th, «Necessito uns altres reptes», is the end screen's button (reptes, below)
      const parells = P.tanca(avg).filter(([k]) => k < 3);
      return parells.length ? amb(parells) : 0;
    }
    case "docent":
    case "docentAra":
      return al.docent ?? (al.docent = U() < 0.5 ? 0 : 1);
    case "aturada":
      return U() < (P.reinicia ?? (al.nom === "Aran-5" ? 0.4 : 0)) ? 1 : 0;
    case "obert":
    case "pocs":
    case "rapida":
      return U() < P.persisteix ? 0 : 1;
    case "z1":
    case "z2":
    case "z3":
    case "z4":
    case "z5":
      return U() < (P.diuSi ?? 0) ? 0 : 1;
    default:
      return 0;
  }
}

/** Whether the student presses «Necessito uns altres reptes» today: the persona's weight of that close answer. */
function reptes(P, dia) {
  const avg = dia.sets.length ? dia.sets.reduce((s, x) => s + x, 0) / dia.sets.length : 0;
  const parells = P.tanca(avg);
  const tot = parells.reduce((s, [, w]) => s + w, 0);
  const vol = parells.filter(([k]) => k === 3).reduce((s, [, w]) => s + w, 0);
  return tot > 0 && U() < vol / tot;
}

/**
 * One visit of the student on `day`. Returns the session record. The engine is driven exactly as js/app.js does:
 * a conversation left halfway on an earlier day is closed (C.tancaDiaAnterior); a finished one shows «Hola de nou!»
 * and «D'acord, comencem» starts a new session (C.triaDialeg + C.inicia).
 */
function visita(st, day, { unaMes = false } = {}) {
  const al = st.al;
  const P = al.P;
  let m = st.m;
  let ara = st.ara;
  const ctx = () => ctxDe(day, ara);
  const reg = { day, pantalles: [], acts: [], parla: 0, abandona: false, unaMes, tipus: "nova" };
  let parlaSeg = 0;
  const pantalla = (clau, text, extra = {}) => {
    reg.pantalles.push({ clau, text, ...extra });
  };
  const dia = { sets: [] };
  al.passaDies(day);

  // a conversation left halfway (no activity open): closed on its own day, then «Hola de nou!»
  if (m.convo && !esFi(m) && !m.pending) {
    const m2 = C.tancaDiaAnterior(DS, m, ctx());
    if (m2 !== m) {
      reg.tancatAhir = true;
      m = m2;
    }
  }
  if (m.pending) {
    // the activity left open last time: the waiting view of an old session
    reg.tipus = "espera-antiga";
    pantalla("espera", "Quan acabis, prem «Torna a la Maryam» a l'activitat i continuarem.");
    const D = DS[m.convo.dialog];
    if (U() < 0.5) {
      // «No l'he pogut fer»: as «Ara no» → the close of that old session
      m = C.rebutja(D, m, ctx());
      reg.antigaTancada = true;
    } else m = { ...m, pending: null };
  }
  if (!m.convo || esFi(m)) {
    if (m.nSessions > 0 || (m.historial || []).length) {
      const capitol = C.triaDialeg(DS, m, day) === DS.capitol;
      if (!unaMes)
        pantalla(
          "benvinguda",
          TX.holaDeNou +
            (m.dema ? ` L'últim dia vam quedar que la propera sessió treballaríem ${m.dema}.` : "") +
            (capitol ? "" : ` ${TX.aprenent}`)
        );
      parlaSeg += 8;
    }
    m = C.inicia(C.triaDialeg(DS, m, day), m, ctx());
  }
  reg.fase = (m.historial || []).length ? "despres" : "t1";
  al.fase = reg.fase;
  const histAbans = (m.historial || []).length;
  reg.nivellAbans = m.temporada && m.temporada.capitols ? T.nivellActual(m, EQ) : null;
  reg.realAbans = al.nivellReal();

  for (let pas = 0; pas < 200; pas++) {
    if (m.avui) m.avui.rellotge = { visible: Math.round(parlaSeg), pauses: [] };
    const D = DS[m.convo.dialog];
    const it = C.torn(D, R, m, temes);
    const clau = `${D.id}:${it.node}`;
    if (it.t === "end") {
      pantalla(clau, it.text, { t: "end" });
      // the end screen offers «Necessito uns altres reptes» while a season is under way (js/vistes.js repteDe)
      const t = m.temporada;
      if (it.node === "fi" && t && t.capitols && m.avui && !m.avui.repte && !m.avui.repteDemanat && reptes(P, dia)) {
        m = T.demanaRepte(m, EQ, day);
        reg.repte = true;
      }
      break;
    }
    // Aran-5 may close the tab at any screen
    if (P.abandona && U() < P.abandona) {
      reg.abandona = true;
      if (it.t === "activity" && U() < 0.5) {
        pantalla(clau, it.text, { t: "activity", label: it.label });
        m = C.obre(D, R, m, TOKEN); // opened, never back
      }
      break;
    }
    if (it.t === "activity") {
      const r = R.get(it.resource);
      pantalla(clau, it.text, { t: "activity", label: it.label, resource: it.resource });
      parlaSeg += 10;
      m = C.obre(D, R, m, TOKEN);
      let res;
      const act = { resource: it.resource, node: it.node };
      if (r.tornada) {
        // «Mira com es resol»: back with «Torna a la Maryam»
        const mira = !(P.noMira && U() < P.noMira);
        if (mira) for (const k of exemple(it.resource)) al.aprèn(k, P.lrEx);
        const s = mira ? 60 + Math.floor(U() * 90) : 15;
        res = { font: "web", preguntes: [], durada: s, visible: s, pauses: [] };
        act.mirat = mira;
        ara += s * 1000;
      } else if (!r.returns) {
        res = { answer: "fet" };
      } else if (P.autoinforme && U() < P.autoinforme) {
        // the waiting view, at once: «Les he fet totes bé»
        res = { score: 1, font: "alumne" };
        act.autoinforme = true;
        pantalla("espera", "Si ja l'has tancada, digues-me com t'ha anat: «Les he fet totes bé»");
      } else {
        const atzar = !!(P.atzar && U() < P.atzar && !esMesura(it.resource));
        res = fesActivitat(al, it.resource, atzar);
        act.atzar = atzar;
        act.n = res.preguntes.length;
        act.bones = res.preguntes.filter((q) => q.bona).length;
        act.segons = res.preguntes.reduce((s, q) => s + q.segons, 0);
        act.familia = familia(it.resource);
        act.zona = res.preguntes.map(() => null);
        if (!r.repas && !esMesura(it.resource) && act.n) dia.sets.push(act.bones / act.n);
        ara += res.durada * 1000;
      }
      act.nivellPla = m.convo.pla ? m.convo.pla.nivell : null;
      reg.acts.push(act);
      m = C.retorn(D, R, m, res, ctx());
      act.despres = m.convo ? m.convo.node : null;
      continue;
    }
    // a turn of the conversation
    pantalla(clau, it.text, { t: it.t, opcions: it.options.map((o) => o.text) });
    reg.parla++;
    parlaSeg += 6 + it.text.length / 15;
    ara += (6 + it.text.length / 15) * 1000;
    const i = opcio(al, D, it, m, dia);
    pantalla(null, null, { tria: it.options[i] && it.options[i].text });
    m = C.tria(D, m, i, ctx());
  }
  if (m.avui && !reg.abandona) m.avui.rellotge = { visible: Math.round(parlaSeg), pauses: [] };
  reg.capitol = m.avui && m.avui.capitol ? { ...m.avui.capitol } : null;
  reg.minuts = m.avui ? m.avui.minutes : null;
  const s = m.sessions && m.sessions.at(-1);
  reg.minutsActius = s && s.day === day ? s.minutsActius : null;
  reg.temporada = m.temporada
    ? {
        n: m.temporada.n,
        fets: m.temporada.fets.length,
        de: m.temporada.capitols,
        inicial: m.temporada.nivellInicial,
        corregit: m.temporada.corregit ?? null,
      }
    : null;
  reg.nivellDespres = m.temporada && m.temporada.capitols ? T.nivellActual(m, EQ) : null;
  // a season that closed in this visit: which of the levels Maryam announced («Això ja ho saps fer: …») the student
  // could not really do (well done < 80 %)
  for (const h of (m.historial || []).slice(histAbans)) {
    const noves = (h.novetats || []).map((nom) => EQ.nivells.find((l) => l.nom === nom)).filter(Boolean);
    reg.tancades = (reg.tancades || []).concat([
      { estat: h.estat, novetats: noves.length, falses: noves.filter((l) => al.pb(`L${l.n}`) < 0.8).length },
    ]);
  }
  reg.realDespres = al.nivellReal();
  al.tancaDia();
  st.m = m;
  st.ara = ara + 3600e3; // the next visit, at least an hour later
  return reg;
}

// ------------------------------------------------------------------------------------------------- a term
const INICI = "2027-01-11";
const FI = "2027-06-18";

function vies(al) {
  // the days this student comes
  const dies = [];
  let setmanaFora = false;
  for (let d = INICI; d <= FI; d = desplaca(d, 1)) {
    const w = diaSetmana(d);
    if (w === 1) setmanaFora = !!(al.P.setmanaFora && U() < al.P.setmanaFora);
    if (!lectiu(CAL, d) || setmanaFora) continue;
    if (al.P.dies.includes(w) && U() < al.P.assist) dies.push(d);
  }
  return dies;
}

export function alumne(nom, llavor) {
  U = mulberry32(llavor);
  const al = new Alumne(nom);
  const st = { al, m: nouModel(), ara: Date.UTC(2027, 0, 11, 16, 0, 0) };
  const real0 = al.nivellReal();
  const sessions = [];
  const dies = vies(al);
  for (const d of dies) {
    st.ara = Math.max(
      st.ara,
      Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), 16 + Math.floor(U() * 4), Math.floor(U() * 60))
    );
    sessions.push(visita(st, d));
    if (al.P.unaMes && esFi(st.m) && U() < al.P.unaMes) sessions.push(visita(st, d, { unaMes: true }));
  }
  return { nom, llavor, real0, sessions, model: st.m, al };
}

// ------------------------------------------------------------------------------------------------ summaries
const mitjana = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const quantil = (xs, q) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const r1 = (x) => (x === null || x === undefined ? null : Math.round(x * 10) / 10);
const r2 = (x) => (x === null || x === undefined ? null : Math.round(x * 100) / 100);

function resumAlumne(a) {
  const ss = a.sessions;
  const hist = a.model.historial || [];
  const totes = ss.flatMap((s) => s.pantalles.filter((p) => p.clau));
  const compta = (re) => totes.filter((p) => re.test(p.clau)).length;
  const acts = ss.flatMap((s) => s.acts);
  const proves = acts.filter((x) => esMesura(x.resource));
  const sets = acts.filter((x) => x.n && !R.get(x.resource).repas && !esMesura(x.resource) && !x.atzar);
  // the first season
  const t1 =
    hist[0] || (a.model.temporada && a.model.temporada.n === 1 ? { ...a.model.temporada, estat: "en curs" } : null);
  const s1 = ss.filter((s) => s.temporada && s.temporada.n === 1).length + (hist[0] ? 1 : 0); // +1: the closing visit
  const diesT1 = hist[0] ? entre(hist[0].inici, hist[0].fi) : null;
  // praise that rests on nothing measured: «Molt bé! Aquest pas ja et surt.» right after a self-reported return
  let lloaSense = 0;
  let promesaBuida = 0;
  for (const s of ss)
    s.pantalles.forEach((p, i) => {
      if (p.clau === "espera") {
        const seg = s.pantalles.slice(i + 1).find((x) => x.clau);
        if (seg && /:(be|beSeguent|repasBe|desviaBe|baixaBe|comprovaBe|repasAraBe)$/.test(seg.clau)) lloaSense++;
      }
      if (p.clau === "capitol:malament") {
        const seg = s.pantalles.slice(i + 1).find((x) => x.clau && x.t === "activity");
        if (!seg || !/resolucio/.test(seg.resource || "")) promesaBuida++;
      }
    });
  return {
    real0: a.real0,
    realFi: a.al.nivellReal(),
    visites: ss.length,
    dies: new Set(ss.map((s) => s.day)).size,
    abandons: ss.filter((s) => s.abandona).length,
    capitols: hist.reduce((s, h) => s + h.fets, 0) + (a.model.temporada ? a.model.temporada.fets.length : 0),
    temporades: hist.length + (a.model.temporada ? 1 : 0),
    acabades: hist.filter((h) => h.estat === "acabada").length,
    reiniciades: hist.filter((h) => h.estat === "no-acabada").length,
    t1: t1
      ? {
          estat: t1.estat,
          inicial: t1.nivellInicial,
          corregit: t1.corregit ?? null,
          final: t1.nivellFinal ?? null,
          novetats: (t1.novetats || []).length,
          visites: hist[0] ? s1 : null,
          dies: diesT1,
        }
      : null,
    proves: proves.length,
    preguntesProva: proves.reduce((s, x) => s + (x.n || 0), 0),
    sets: sets.length,
    preguntes: sets.reduce((s, x) => s + x.n, 0),
    setsOk: sets.filter((x) => x.bones / x.n >= 0.8).length,
    exemples: acts.filter((x) => exemple(x.resource).length).length,
    repassos: acts.filter((x) => R.get(x.resource).repas).length,
    desvia: compta(/capitol:(comprova|desvia)$/),
    comprovaMal: compta(/capitol:comprovaMal$/),
    baixa: compta(/capitol:baixa$/),
    deixem: compta(/capitol:deixem$/),
    tallsDirector: ss.filter((s) => s.capitol && s.capitol.estat === "tall").length,
    noCompta: ss.filter((s) => s.capitol && s.capitol.estat === "no").length,
    atzar: acts.filter((x) => x.atzar).length,
    rapida: compta(/capitol:rapida$/),
    autoinformes: acts.filter((x) => x.autoinforme).length,
    lloaSense,
    promesaBuida,
    aturades: compta(/capitol:aturada$/),
    // the profile asked again (who teaches the student: a new school year), beyond the first day's
    cursDeNou: compta(/primer-dia:docent$/) - 1,
    acabadaMissatges: compta(/capitol:acabada$/),
    parlaPerVisita: mitjana(ss.map((s) => s.parla)),
    actsPerVisita: mitjana(ss.map((s) => s.acts.length)),
    minutsPerVisita: mitjana(ss.map((s) => s.minutsActius).filter((x) => x !== null)),
    esperaAntiga: ss.filter((s) => s.tipus === "espera-antiga").length,
    // questions by the zone they fell in: what the student already knew, could learn, could not do yet
    nivellMaryam: a.model.temporada && a.model.temporada.capitols ? T.nivellActual(a.model, EQ) - 1 : null,
    zones: { ...a.al.zones },
    perFase: JSON.parse(JSON.stringify(a.al.perFase)),
    zonesProva: { ...a.al.zonesProva },
    visitesT1: ss.filter((s) => s.fase === "t1").length,
    // a whole season in one visit: the level test of chapter 0 and the final test, the same day
    bucle: ss.filter(
      (s) =>
        s.pantalles.some((p) => p.clau === "primer-dia:provaNivell") &&
        s.pantalles.some((p) => p.clau === "capitol:final")
    ).length,
    primerBucle: (() => {
      const i = ss.findIndex(
        (s) =>
          s.pantalles.some((p) => p.clau === "primer-dia:provaNivell") &&
          s.pantalles.some((p) => p.clau === "capitol:final")
      );
      return i < 0 ? null : Math.round((entre(INICI, ss[i].day) / 7) * 10) / 10;
    })(),
    novetatsAnunciades: ss.flatMap((s) => s.tancades || []).reduce((x, t) => x + t.novetats, 0),
    novetatsFalses: ss.flatMap((s) => s.tancades || []).reduce((x, t) => x + t.falses, 0),
    ratxaSenseOk: (() => {
      let r = 0;
      let millor = 0;
      for (const s of ss) {
        const ok = s.acts.some((x) => x.n && !x.atzar && !esMesura(x.resource) && x.bones / x.n >= 0.8);
        r = ok ? 0 : r + 1;
        millor = Math.max(millor, r);
      }
      return millor;
    })(),
    deixemPerVisita: ss.length
      ? ss.filter((s) => s.pantalles.some((p) => p.clau === "capitol:deixem")).length / ss.length
      : null,
  };
}

/** how often each turn and each step between turns appears, per visit, in a phase ("t1": the first season) */
function graf(llista, fase) {
  const nodes = {};
  const arestes = {};
  let visites = 0;
  for (const a of llista)
    for (const s of a.sessions) {
      if (s.fase !== fase) continue;
      visites++;
      const cl = s.pantalles.filter((p) => p.clau).map((p) => p.clau);
      for (const c of new Set(cl)) nodes[c] = (nodes[c] || 0) + 1;
      for (let j = 1; j < cl.length; j++) {
        const k = `${cl[j - 1]}>${cl[j]}`;
        arestes[k] = (arestes[k] || 0) + 1;
      }
    }
  const per = (o) =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round((v / Math.max(1, visites)) * 1000) / 1000]));
  return { visites, nodes: per(nodes), arestes: per(arestes) };
}

function agrega(llista) {
  const num = (f) => llista.map(f).filter((x) => typeof x === "number" && Number.isFinite(x));
  const prop = (f) => llista.filter(f).length / llista.length;
  return {
    n: llista.length,
    real0: mitjana(num((x) => x.real0)),
    realFi: r1(mitjana(num((x) => x.realFi))),
    visites: r1(mitjana(num((x) => x.visites))),
    capitols: r1(mitjana(num((x) => x.capitols))),
    temporades: r1(mitjana(num((x) => x.temporades))),
    acabades: r1(mitjana(num((x) => x.acabades))),
    reiniciades: r1(mitjana(num((x) => x.reiniciades))),
    t1Acabada: r2(prop((x) => x.t1 && x.t1.estat === "acabada")),
    t1Inicial: r1(mitjana(num((x) => x.t1 && x.t1.inicial))),
    t1InicialDist: Object.fromEntries([0, 1, 2, 3, 4, 5].map((k) => [k, r2(prop((x) => x.t1 && x.t1.inicial === k))])),
    t1Corregit: r2(prop((x) => x.t1 && x.t1.corregit !== null)),
    t1Final: r1(mitjana(num((x) => x.t1 && x.t1.final))),
    t1Novetats: r1(mitjana(num((x) => x.t1 && x.t1.novetats))),
    t1SenseNovetats: r2(prop((x) => x.t1 && x.t1.estat === "acabada" && x.t1.novetats === 0)),
    t1Visites: {
      mitjana: r1(mitjana(num((x) => x.t1 && x.t1.visites))),
      p10: quantil(
        num((x) => x.t1 && x.t1.visites),
        0.1
      ),
      p90: quantil(
        num((x) => x.t1 && x.t1.visites),
        0.9
      ),
    },
    t1Dies: {
      mitjana: r1(mitjana(num((x) => x.t1 && x.t1.dies))),
      p10: quantil(
        num((x) => x.t1 && x.t1.dies),
        0.1
      ),
      p90: quantil(
        num((x) => x.t1 && x.t1.dies),
        0.9
      ),
    },
    ...Object.fromEntries(
      [
        "proves",
        "preguntesProva",
        "sets",
        "preguntes",
        "setsOk",
        "exemples",
        "repassos",
        "desvia",
        "comprovaMal",
        "baixa",
        "deixem",
        "tallsDirector",
        "noCompta",
        "atzar",
        "rapida",
        "autoinformes",
        "lloaSense",
        "promesaBuida",
        "aturades",
        "cursDeNou",
        "acabadaMissatges",
        "abandons",
        "esperaAntiga",
      ].map((k) => [k, r1(mitjana(num((x) => x[k])))])
    ),
    parlaPerVisita: r1(mitjana(num((x) => x.parlaPerVisita))),
    actsPerVisita: r1(mitjana(num((x) => x.actsPerVisita))),
    minutsPerVisita: r1(mitjana(num((x) => x.minutsPerVisita))),
    nivellMaryam: r1(mitjana(num((x) => x.nivellMaryam))),
    zones: (() => {
      const t = { sap: 0, util: 0, dificil: 0 };
      for (const x of llista) for (const k of Object.keys(t)) t[k] += x.zones[k];
      const n = t.sap + t.util + t.dificil || 1;
      return Object.fromEntries(Object.entries(t).map(([k, v]) => [k, r2(v / n)]));
    })(),
    preguntesProvaParts: r2(mitjana(num((x) => x.preguntesProva / Math.max(1, x.preguntesProva + x.preguntes)))),
    // where the questions go, pooled over the students: level tests, practice already known, useful, too hard
    preguntesPerFase: Object.fromEntries(
      ["t1", "despres", "tot"].map((f) => {
        const t = { prova: 0, sap: 0, util: 0, dificil: 0 };
        for (const x of llista)
          for (const k of Object.keys(t))
            t[k] += f === "tot" ? x.perFase.t1[k] + x.perFase.despres[k] : x.perFase[f][k];
        const n = t.prova + t.sap + t.util + t.dificil;
        return [
          f,
          {
            n: r1(n / llista.length),
            ...Object.fromEntries(Object.entries(t).map(([k, v]) => [k, n ? r2(v / n) : null])),
          },
        ];
      })
    ),
    visitesT1: r1(mitjana(num((x) => x.visitesT1))),
    bucle: r1(mitjana(num((x) => x.bucle))),
    bucleParts: r2(mitjana(num((x) => x.bucle / Math.max(1, x.visites)))),
    primerBucle: {
      mitjana: r1(mitjana(num((x) => x.primerBucle))),
      p10: quantil(
        num((x) => x.primerBucle),
        0.1
      ),
      p90: quantil(
        num((x) => x.primerBucle),
        0.9
      ),
      cap: r2(prop((x) => x.primerBucle === null)),
    },
    novetatsAnunciades: r1(mitjana(num((x) => x.novetatsAnunciades))),
    novetatsFalses: r1(mitjana(num((x) => x.novetatsFalses))),
    ratxaSenseOk: r1(mitjana(num((x) => x.ratxaSenseOk))),
    deixemPerVisita: r2(mitjana(num((x) => x.deixemPerVisita))),
  };
}

// ---------------------------------------------------------------------------------------------------- modes
const [mode = "mc", a1, a2] = process.argv.slice(2);
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (mode === "mc") {
    const N = Number(a1) || 200;
    const seed = Number(a2) || 1;
    const out = { versio: VERSIO, inici: INICI, fi: FI, N, seed, persones: {} };
    const noms = process.env.PERSONES ? process.env.PERSONES.split(",") : Object.keys(PERSONES);
    out.grafs = {};
    for (const nom of noms) {
      const ls = [];
      const crus = [];
      for (let i = 0; i < N; i++) {
        const a = alumne(nom, seed * 100000 + i);
        ls.push(resumAlumne(a));
        crus.push({
          sessions: a.sessions.map((s) => ({
            fase: s.fase,
            pantalles: s.pantalles.filter((p) => p.clau).map((p) => ({ clau: p.clau })),
          })),
        });
      }
      out.persones[nom] = agrega(ls);
      out.grafs[nom] = { t1: graf(crus, "t1"), despres: graf(crus, "despres") };
    }
    console.log(JSON.stringify(out, null, 1));
  } else if (mode === "traca") {
    const nom = a1 || "Aran-1";
    const a = alumne(nom, Number(a2) || 1);
    console.log(`# ${nom} — ${PERSONES[nom].resum}  (nivell real al principi: ${a.real0})`);
    for (const s of a.sessions) {
      const cap = s.capitol ? ` · capítol ${s.capitol.estat} ${s.capitol.n}/${s.capitol.de}` : "";
      const t = s.temporada
        ? ` · temporada ${s.temporada.n} (inicial ${s.temporada.inicial}${s.temporada.corregit !== null ? ", corregit " + s.temporada.corregit : ""}, ${s.temporada.fets}/${s.temporada.de})`
        : "";
      console.log(
        `\n## ${s.day}${s.unaMes ? " (una altra, el mateix dia)" : ""} · ${s.minuts ?? "?"}' triats · ${r1(s.minutsActius) ?? "?"}' actius${cap}${t} · Maryam: nivell del dia ${s.nivellAbans ?? "-"}→${s.nivellDespres ?? "-"} · real ${s.realAbans}→${s.realDespres}${s.abandona ? " · ABANDONA" : ""}${s.tipus !== "nova" ? " · " + s.tipus : ""}`
      );
      let ai = 0;
      for (const p of s.pantalles) {
        if (p.tria) console.log(`      → «${p.tria}»`);
        else if (p.t === "activity") {
          const x = s.acts[ai++];
          const det = !x
            ? "(no la fa: abandona)"
            : x.autoinforme
              ? "AUTOINFORME «Les he fet totes bé» (no l'ha feta)"
              : x.n
                ? `${x.bones}/${x.n} ben fetes${x.atzar ? " A L'ATZAR" : ""}`
                : x.mirat === false
                  ? "tornada sense mirar"
                  : "vist";
          console.log(`  [${p.clau}] ${p.text.replace(/\\n/g, " ")}  ‹${p.label || p.resource || ""}› ⇒ ${det}`);
        } else if (p.clau)
          console.log(
            `  [${p.clau}] ${String(p.text)
              .replace(/\\n/g, " ")
              .replace(/\\[bum]/g, "")}`
          );
      }
    }
    console.log(
      `\nFinal: nivell real ${a.al.nivellReal()}; temporades ${JSON.stringify((a.model.historial || []).map((h) => [h.n, h.estat, h.nivellInicial, h.nivellFinal, h.fets]))}`
    );
  } else if (mode === "tracajson") {
    // one student's visits as data for the review page: each screen (turn, activity with its result, choice)
    const nom = a1 || "Aran-1";
    const a = alumne(nom, Number(a2) || 1);
    const net = (t) =>
      String(t || "")
        .replace(/\\n/g, " ")
        .replace(/\\[bum]/g, "");
    const visites = a.sessions.map((s) => {
      let ai = 0;
      const passos = [];
      for (const p of s.pantalles) {
        if (p.tria) {
          if (passos.length) passos[passos.length - 1].tria = p.tria;
        } else if (p.t === "activity") {
          const x = s.acts[ai++];
          passos.push({
            clau: p.clau,
            text: net(p.text),
            act: p.label || (x && x.resource) || "",
            res: !x
              ? "abandona"
              : x.autoinforme
                ? "autoinforme"
                : x.n
                  ? `${x.bones}/${x.n}${x.atzar ? " a l'atzar" : ""}`
                  : x.mirat === false
                    ? "sense mirar"
                    : "vist",
          });
        } else if (p.clau) passos.push({ clau: p.clau, text: net(p.text) });
      }
      return {
        dia: s.day,
        unaMes: s.unaMes,
        minuts: s.minuts,
        actius: r1(s.minutsActius),
        capitol: s.capitol,
        temporada: s.temporada,
        nivell: [s.nivellAbans, s.nivellDespres],
        real: [s.realAbans, s.realDespres],
        abandona: s.abandona,
        tipus: s.tipus,
        fase: s.fase,
        passos,
      };
    });
    console.log(JSON.stringify({ nom, llavor: Number(a2) || 1, real0: a.real0, visites }));
  } else if (mode === "graf") {
    const N = Number(a1) || 200;
    const seed = Number(a2) || 1;
    const out = {};
    for (const nom of Object.keys(PERSONES)) {
      const arestes = {};
      const nodes = {};
      for (let i = 0; i < N; i++) {
        const a = alumne(nom, seed * 100000 + i);
        for (const s of a.sessions) {
          const cl = s.pantalles.filter((p) => p.clau).map((p) => p.clau);
          for (const c of new Set(cl)) nodes[c] = (nodes[c] || 0) + 1;
          for (let j = 1; j < cl.length; j++) {
            const k = `${cl[j - 1]}>${cl[j]}`;
            arestes[k] = (arestes[k] || 0) + 1;
          }
        }
      }
      out[nom] = { N, nodes, arestes };
    }
    console.log(JSON.stringify(out));
  }
}
