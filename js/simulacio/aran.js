/**
 * js/simulacio/aran.js — one simulated student (js/simulacio/alumne.js) walking Maryam's REAL engine day after day, as
 * the frames simulador.html shows. Only the student is simulated: screens (js/vistes.js), steps (conversation.js),
 * returns (js/io/retorn.js) and statements (js/simulacio/enunciats.js) are Maryam's own. Pure: no DOM, no clock, chance
 * from the seed. A frame: { t: pantalla | web | exercici | abandona | absent | fi | acabada, estat, … }.
 */
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import * as C from "../engine/conversation.js?v=173";
import { aplica, nouModel } from "../engine/model.js?v=173";
import { capitolDe, demanaRepte, maxim, minutsSessio, nivellActual } from "../engine/temporada.js?v=173";
import { lectiu } from "../engine/exits.js?v=173";
import { beDesDelForat } from "../engine/mastery.js?v=173";
import { desplaca } from "../engine/dies.js?v=173";
import { ANAT, prepara, vista } from "../vistes.js?v=173";
import { accepta, escriu, llegeix, tradueix } from "../io/retorn.js?v=173";
import { Alumne, SIGNE, atzar, pesa } from "./alumne.js?v=173";
import * as E from "./enunciats.js?v=173";
import { clauPrimera, diuAlFinal, fesPrimera, nivellDe, nomExercici } from "./primera.js?v=173";

/** The term simulated: from the second term's first day to the end of the school year. */
export const INICI = "2027-01-11";
export const FI = "2027-06-18";
/** Where Maryam is served (the siblings' addresses on the cards are the real ones). */
const HOST = "guia.step-quiz.net";
/** repas cannot limit its questions: Maryam asks for 5 («fes-ne 5»). */
const PER_FULL = 5;
const PASSOS_MAX = 400;

/** The school days from INICI to FI (exits.lectiu: holidays are not days). */
export function diesDelCurs(cal) {
  const dies = [];
  for (let d = INICI; d <= FI; d = desplaca(d, 1)) if (lectiu(cal, d)) dies.push(d);
  return dies;
}

/** The review worksheets (a topic's `consolida`) mix levels: which ones, question after question. */
const BARREJA = {
  "repas.full5.primer_grau": ["equacions:2", "equacions:3", "equacions:4"],
  "repas.full6.factor": ["percentatges:3", "percentatges:5", "percentatges:6"],
  "repas.full5.sistemes": ["sistemes:1", "sistemes:2"],
};
/** The prerequisites the persona has a curve of its own for (persones.js ENT, DIST, LLA). */
const PROPIA = {
  "op.enters.n1": "ENT",
  "op.enters.n2": "ENT",
  "op.enters.n3": "ENT",
  "op.enters.n4": "ENT",
  "op.expressions.distributiva": "DIST",
  "op.llenguatge-algebraic": "LLA",
  "op.llenguatge-algebraic.repas": "LLA",
};

/** A token as Maryam makes them (8 of 0-9A-Z), from the student's chance. */
const fesToken = (U) =>
  Array.from({ length: 8 }, () => "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(U() * 36)]).join("");

export function creaAran(nom, temaId, llavor, K) {
  const escala = K.temes.get(temaId);
  if (!escala) throw new Error(`simulació: tema desconegut ${temaId}`);
  const U = atzar(llavor); // the student's choices and answers
  const al = new Alumne(nom, K.temes, U);
  const c = {
    nom,
    P: al.P,
    al,
    U,
    UE: atzar(llavor ^ 0x5bd1e995), // the statements' own chance: they never change the student's path
    K,
    escala,
    m: { ...nouModel(), vocab: "simple" }, // the pilot's words, the ones every student reads
    ara: Date.UTC(2027, 0, 11, 16, 0, 0),
    acabat: false,
    tk: null,
    rel: { inici: null, s: 0 }, // the conversation's own visible seconds in this session
    celebrat: null,
    copiat: null,
    recordat: null,
    autoinforme: false,
    avui: { sets: [], bones: 0, total: 0 },
  };
  c.docent = U() < 0.5 ? 0 : 1;
  // a topic that asks for another first (Sistemes: Equacions up to level 4, David's decision): the student already has
  // it — mastered in Maryam's memory (two days of evidence, last December) and known up to the persona's ceiling
  const req = escala.requereix && K.temes.get(escala.requereix.tema);
  if (req) {
    for (const l of req.nivells.filter((x) => x.n >= 1 && x.n <= escala.requereix.nivell)) {
      for (const day of ["2026-12-01", "2026-12-03"])
        c.m = aplica(c.m, { ev: Object.fromEntries(l.skills.map((s) => [s, "ok"])) }, { day });
      const k = `${req.id}:${l.n}`;
      al.fixa(k, al.perfil(k).sostre);
    }
  }
  c.dia = (day) => dia(c, day);
  return c;
}

// ---------------------------------------------------------------------------------------------------- the engine
const ctxDe = (c, day) => ({
  day,
  ara: c.ara,
  temes: c.K.temes,
  R: c.K.R,
  pausaConversa: c.K.pausaConversa,
  dialegs: c.K.DS,
});
const eDe = (c, day) => ({
  DS: c.K.DS,
  R: c.K.R,
  temes: c.K.temes,
  ctx: ctxDe(c, day),
  avui: day,
  ara: c.ara,
  host: HOST,
  prova: false,
  enrere: false,
  celebrat: c.celebrat,
  testimoni: () => (c.tk = c.tk || fesToken(c.UE)),
  copiat: c.copiat,
  recordat: c.recordat,
});
const dialeg = (c) => c.K.DS[c.m.convo.dialog];
/** A new session today (js/app.js nova). */
const nova = (c, day) => C.inicia(C.triaDialeg(c.K.DS, c.m, day), c.m, ctxDe(c, day));

/** The conversation's own clock, kept in today's session before every step (js/app.js anotaTemps). */
function anota(c) {
  const a = c.m.avui;
  if (!a || a.fi) return;
  if (c.rel.inici !== a.inici) c.rel = { inici: a.inici, s: 0 };
  a.rellotge = { visible: Math.round(c.rel.s), pauses: [] };
}
/** Time passes on Maryam's page (reading a screen, choosing). */
function llegit(c, segons) {
  c.rel.s += segons;
  c.ara += Math.round(segons * 1000);
}
const textDe = (v) => String(v.text || "").length;

// --------------------------------------------------------------------------------------------------- the state
function estat(c, day) {
  const { m, escala } = c;
  const t = m.temporada;
  const h = (m.historial || []).at(-1);
  const cap = t ? capitolDe(t, day) : null;
  let nivellMaryam = null;
  if (t && t.zero) nivellMaryam = Math.min(maxim(escala), nivellActual(m, escala) - 1);
  else if (!t && h && h.tema === escala.id) nivellMaryam = Number.isInteger(h.nivellFinal) ? h.nivellFinal : null;
  const a = m.avui && m.avui.day === day ? m.avui : null;
  return {
    dia: day,
    ara: c.ara,
    temporada: t ? t.n : h ? h.n : null,
    capitol: cap,
    zero: !!(t && t.zero),
    acabat: c.acabat,
    nivellInicial: t ? t.nivellInicial : null,
    nivellMaryam,
    nivellReal: c.al.nivellReal(escala),
    maxim: maxim(escala),
    minuts: a ? Math.round(minutsSessio(a, c.K.R, c.K.pausaConversa)) : null,
    bones: c.avui.bones,
    total: c.avui.total,
  };
}
const fr = (c, day, f) => ({ ...f, estat: estat(c, day) });

// ------------------------------------------------------------------------------------------------- the choices
/** The option a persona picks at a turn (on today's dialogs). */
function opcio(c, it) {
  const { P, U } = c;
  const n = it.options.length;
  const amb = (parells) => Math.min(pesa(U, parells), n - 1);
  const avg = c.avui.sets.length ? c.avui.sets.reduce((s, x) => s + x, 0) / c.avui.sets.length : 0;
  switch (it.node) {
    case "triaTema": {
      const i = it.options.findIndex((o) => o.text === c.escala.titol);
      if (i < 0) throw new Error(`simulació: «${c.escala.titol}» no és entre els temes oferts`);
      return i;
    }
    case "docent":
    case "docentAra":
      return Math.min(c.docent, n - 1);
    case "temps":
      return [15, 30].indexOf(pesa(U, P.minuts));
    case "triaDia":
      return amb(P.triaDia);
    case "prioritat":
      return amb(P.prioritat);
    case "problemes":
      return amb(P.problemes);
    case "tancament": {
      // the weekly close: «M'ha anat bé», «…m'he bloquejat…», «Ho he trobat massa difícil»; the personas' 4th answer,
      // «Necessito uns altres reptes», is the end screen's button now (reptes, below)
      const parells = P.tanca(avg).filter(([i]) => i < 3);
      return parells.length ? amb(parells) : 0;
    }
    case "aturada":
      return U() < (P.reinicia || 0) ? 1 : 0;
    case "obert":
    case "pocs":
    case "rapida":
      return U() < P.persisteix ? 0 : 1;
    default:
      return 0;
  }
}
/** Whether the student presses «Necessito uns altres reptes» today: the persona's weight of that close answer. */
function reptes(c) {
  const avg = c.avui.sets.length ? c.avui.sets.reduce((s, x) => s + x, 0) / c.avui.sets.length : 0;
  const parells = c.P.tanca(avg);
  const tot = parells.reduce((s, [, w]) => s + w, 0);
  const vol = parells.filter(([i]) => i === 3).reduce((s, [, w]) => s + w, 0);
  return tot > 0 && c.U() < vol / tot;
}

// ---------------------------------------------------------------------------------------------- the activities
/** The family of exercises a question belongs to (alumne.js): its level on the ladder, or the prerequisite's own. */
function familia(c, r, a, i, en) {
  const tema = c.escala;
  if (en && Number.isInteger(en.nivellEq)) return `equacions:${en.nivellEq}`; // what the equation really is
  if (en && Number.isInteger(en.nivell) && r.id === tema.prova) return `${tema.id}:${en.nivell}`;
  for (const t of [tema, ...c.K.temes.values()]) {
    const l = t.nivells.find(
      (x) =>
        x.n >= 1 &&
        (x.practica === r.id || x.repas === r.id || (x.opcions && [x.opcions.repas, x.opcions.escalfa].includes(r.id)))
    );
    if (l) return `${t.id}:${l.n}`;
  }
  if (tema.acompanya && [tema.acompanya.practica, tema.acompanya.repas].includes(r.id)) return "LLA";
  if (BARREJA[r.id]) return BARREJA[r.id][i % BARREJA[r.id].length];
  if (PROPIA[r.id]) return PROPIA[r.id];
  return `BASE:${r.id}`;
}

const esPrimera = (r) => /\.primera$/.test(r.id);

/** The sibling's tab, as the page draws it. */
function actDe(c, r, a) {
  const prova = r.id === c.escala.prova;
  // repas/preguntes.html (multiple choice): n= of its ids
  const u = new URL(r.url).searchParams;
  const n = r.opcions ? Number(u.get("n")) : Number(u.get("totaloperations")) || (r.app === "repas" ? PER_FULL : 0);
  return {
    app: r.app,
    host: new URL(r.url).host,
    resource: r.id,
    titol: prova ? "Prova de nivell" : esPrimera(r) ? "Primera activitat" : a.label ? a.label.split(" · ")[0] : r.id,
    prova,
    n,
    nivell: Number.isInteger(a.nivell) && a.nivell > 0 ? a.nivell : null,
    ...(r.opcions || r.tria ? { unIntent: true } : {}),
    ...(esPrimera(r) ? { nom: nomExercici(clauPrimera(r)), unaAltra: c.escala.primera.paraules.unaAltra } : {}),
  };
}

/** «Torna a la Maryam»: the result goes back as the sibling sends it, and Maryam reads it as from the address. */
function torna(c, D, day, r, tk, dades) {
  const ret = llegeix(escriu(r.app, { tk, act: r.act, pauses: [], ...dades }));
  if (!ret || ret.error) throw new Error(`simulació: el retorn de ${r.id} no es llegeix (${ret && ret.error})`);
  const v = accepta(c.m, { node: c.m.convo.node, resource: r.id }, c.K.R, ret);
  if (!v.ok) throw new Error(`simulació: la Maryam no accepta el retorn de ${r.id} (${v.motiu})`);
  c.m = C.retorn(D, c.K.R, c.m, tradueix(ret, c.K.idx), ctxDe(c, day));
}

/** The error tags of repas's wrong options the simulated students choose (content/errors.json maps some of them). */
const ETIQUETES_OPCIONS = ["SIGNE_FINAL", "MENYS_PARENTESI", "ARITMETICA_PAS_INTERMEDI", "TERME_OBLIDAT_OPERACIO"];

/** The ÷100 slips of a percentages problem done wrong (the tags step-quiz.net sends; errors.json PCT_CENTESIMES). */
const CENTESIMES = ["SENSE_100", "DECIMAL_5", "PER_100", "COMA"];

/** Whether step-quiz.net asks for the sign before the value: every operation with integers, and a power of a negative base (level 2). */
const demanaSigne = (r, nivell) =>
  r.app === "operacions" && (r.act === "enters" || (r.act === "potencies" && nivell === 2));

/** An answer where the sign comes first: missed, they are told it and do the value, but the exercise does not count as well done. */
const ambSigne = (c, res) =>
  (res.encert && res.intents === 1) || c.U() >= SIGNE ? res : { ...res, encert: false, signe: true };

/** The activity open now (C.obre done): the student does it, frame by frame, and it comes back to Maryam. */
function* fesla(c, D, day, tk) {
  const a = C.activitat(D, c.m);
  const r = c.K.R.get(a.resource);
  const act = actDe(c, r, a);
  yield fr(c, day, { t: "web", fase: "obre", act });
  if (r.tornada) return yield* miraExemple(c, D, day, tk, r, a, act);
  if (esPrimera(r)) return yield* primeraActivitat(c, D, day, tk, r, act);
  const atzarTanda = !!(c.P.atzar && c.U() < c.P.atzar && !act.prova);
  const preguntes = [];
  const estatAct = { ...E.nouEstat(), curtes: !!r.curtes && !beDesDelForat(c.m, r.skills) };
  const total = act.n || PER_FULL;
  for (let i = 0; i < total; i++) {
    // a level test asks the question of its position (the questions well done so far: the spare repeats it)
    const en = E.enunciat(r, act.prova ? E.posicio(preguntes) : i, total, estatAct, c.UE);
    let res = c.al.resposta(familia(c, r, a, i, en), atzarTanda);
    if (demanaSigne(r, (en && en.nivell) || Number(new URL(r.url).searchParams.get("repte")))) res = ambSigne(c, res);
    const p = respostaDe(c, r, i, en, res);
    preguntes.push(p);
    const bona = p.encert && p.intents <= 2;
    const atura = act.prova && !E.continua(r, preguntes);
    yield fr(c, day, {
      t: "exercici",
      act,
      k: i + 1,
      n: total,
      enunciat: en,
      nivell: p.nivell || null,
      res: act.unIntent ? { ...res, encert: p.encert, intents: 1, segons: p.segons } : res, // as it reaches Maryam
      bona,
      atzar: atzarTanda,
      atura,
    });
    if (atura) break;
  }
  // who simulates may write the results before they go back (scripts/classe-inventada.mjs: the slips of each student)
  if (c.K.tanda) c.K.tanda(c, r, tk, preguntes);
  const bones = tancaTanda(c, D, day, tk, r, act, preguntes);
  yield fr(c, day, { t: "web", fase: "torna", act, bones, n: preguntes.length });
}

/** The student watches a worked example of `nivell` (or comes back without looking). → { mira, s: seconds } */
function mirada(c, nivell) {
  const { P, U, al } = c;
  const mira = !(P.noMira && U() < P.noMira);
  if (mira && Number.isInteger(nivell) && nivell > 0) al.apren(`${c.escala.id}:${nivell}`, P.lrEx);
  return { mira, s: mira ? 60 + Math.floor(U() * 90) : 15 };
}

/** How likely the student thinks they are to do an equation (persones.js `biaix`). */
const creuDe = (c, k) => c.al.pb(k) + (c.P.biaix || 0);

/** What the student says before an equation, or null. */
function diuDe(c, k) {
  const creu = creuDe(c, k);
  if (creu >= 0.85) return c.U() < 0.8 ? "facil" : null;
  return creu < 0.5 && c.U() < 0.8 ? "costava" : null;
}

/** The flexible first activity (js/simulacio/primera.js), frame by frame. */
function* primeraActivitat(c, D, day, tk, r, act) {
  const { U, al } = c;
  const familia = (n) => `${c.escala.id}:${n}`;
  const clau = clauPrimera(r);
  const cami = fesPrimera(clau, tk, c.m.paraula, act.n, {
    diu: (n) => diuDe(c, familia(n)),
    despistat: (n) => al.pb(familia(n)) >= 0.85 && U() < 0.5,
    mira: (n) => mirada(c, n),
    final: (n, opcions) => diuAlFinal(creuDe(c, familia(n)), opcions, U),
    respon(n) {
      const res = al.resposta(familia(n));
      if (r.tria) triaDePagina(c, res, res);
      return demanaSigne(r, n) ? ambSigne(c, res) : res;
    },
  });
  let segons = 0;
  let x = cami.next();
  for (; !x.done; x = cami.next()) {
    const { que, ara, diu, mira, s, res, mitges, n } = x.value;
    const enunciat = E.enunciatPrimera(clau, ara);
    segons += (s || 0) + ((res && res.segons) || 0);
    if (que === "diu") yield fr(c, day, { t: "web", fase: "diu", act, enunciat, diu });
    else if (que === "mira") yield fr(c, day, { t: "web", fase: "exemple", act, enunciat, mirat: mira, segons: s });
    else
      yield fr(c, day, {
        t: "exercici",
        act,
        k: n,
        enunciat,
        nivell: nivellDe(clau, ara.pas),
        res,
        bona: res.encert,
        mitges,
      });
  }
  c.ara += (segons + 20) * 1000;
  torna(c, D, day, r, tk, { durada: segons + 20, visible: segons + 15, ...x.value });
  yield fr(c, day, { t: "web", fase: "torna", act, bones: null, n: 0 });
}

/** «Mira com es resol»: one worked example, «Torna a la Maryam» at its last step. */
function* miraExemple(c, D, day, tk, r, a, act) {
  const { mira, s } = mirada(c, a.nivell);
  c.ara += s * 1000;
  yield fr(c, day, { t: "web", fase: "exemple", act, enunciat: E.exemple(r, c.UE), mirat: mira, segons: s });
  torna(c, D, day, r, tk, { durada: s, visible: s, preguntes: [] });
  yield fr(c, day, { t: "web", fase: "torna", act, bones: null, n: 0 });
}

/** The answer the student sends for question `i`: the multiple-choice pages and the question's level change it. */
function respostaDe(c, r, i, en, res) {
  const { P, U } = c;
  const p = { encert: res.encert, intents: res.intents, ajuda: false, segons: res.segons };
  if (r.opcions) opcioMultiple(c, r, i, res, p);
  if (r.tria) triaDePagina(c, res, p);
  // the level of the question goes with it where step-quiz.net sends it: the level tests, every equation of a set
  if (en && Number.isInteger(en.nivell)) p.nivell = en.nivell;
  if (r.act === "percentatges" && !res.encert && U() > P.p0.ENT) p.errors = [CENTESIMES[Math.floor(U() * 4)]];
  return p;
}

/** Multiple choice: one attempt, the four options in view; not known at the first try, a guess (1 in 4); a wrong option brings its error tag; quicker than writing the steps. */
function opcioMultiple(c, r, i, res, p) {
  const { U } = c;
  p.encert = (res.encert && res.intents === 1) || U() < 0.25;
  p.intents = 1;
  p.segons = Math.max(5, Math.round(res.segons / 3));
  p.id = (new URL(r.url).searchParams.get("ids") || "").split(",")[i] || undefined;
  if (!p.encert) p.errors = [ETIQUETES_OPCIONS[Math.floor(U() * ETIQUETES_OPCIONS.length)]];
}

/** An operacions page of multiple-choice questions (triangle-rectangle.html, `tria`): one attempt as well, and a guess when not known; its sets count as any set. */
function triaDePagina(c, res, p) {
  p.encert = (res.encert && res.intents === 1) || c.U() < 0.25;
  p.intents = 1;
  p.segons = Math.max(5, Math.round(res.segons / 2));
}

/** The set is over: its time, today's count (not for a level test; a review is not a set of the day) and its return to Maryam. → the questions well done */
function tancaTanda(c, D, day, tk, r, act, preguntes) {
  const s = preguntes.reduce((x, q) => x + q.segons, 0);
  c.ara += (s + 20) * 1000;
  const bones = preguntes.filter((q) => q.encert && q.intents <= 2).length;
  if (!act.prova) {
    c.avui.bones += bones;
    c.avui.total += preguntes.length;
    if (!r.repas) c.avui.sets.push(bones / preguntes.length);
  }
  torna(c, D, day, r, tk, { durada: s + 20, visible: s + 15, preguntes });
  return bones;
}

// ------------------------------------------------------------------------------------------------- one visit
/** The season of the simulation's topic has ended (step 5: the final test, then «Temporada acabada!»). */
const acabada = (c) => (c.m.historial || []).some((h) => h.tema === c.escala.id && h.estat === "acabada");

/** The waiting view (an activity open): what the student does with it. */
function* espera(c, v, day) {
  const { K, U } = c;
  const D = dialeg(c);
  const r = K.R.get(C.activitat(D, c.m).resource);
  if (!r.returns && !r.tornada) {
    // calc's «Ho has fet?»: the dialog's own answers (results' `sim`)
    const res = D.nodes[c.m.convo.node].results;
    const i = Math.max(
      0,
      res.findIndex((x) => x.when.answer === (c.calcFet ? "fet" : "no"))
    );
    yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "anat", i }] });
    c.m = C.retorn(D, K.R, c.m, { answer: res[i].when.answer }, ctxDe(c, day));
  } else if (c.autoinforme && v.opcions.length) {
    c.autoinforme = false;
    yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "anat", i: 0 }] });
    c.m = C.retorn(D, K.R, c.m, ANAT[0].res, ctxDe(c, day));
  } else if (c.autoinforme) {
    c.ara += 60000; // «Com t'ha anat?» only 3 minutes after the opening: the student waits for it
  } else if (!v.opcions.length || U() < 0.5) {
    // an activity left open on an earlier visit: «Torna a obrir l'activitat», and this time it is done
    yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "reobre" }] });
    c.m.pending.obert = c.ara;
    yield* fesla(c, D, day, c.m.pending.token);
  } else {
    // «No l'he pogut fer» (= «Ara no»)
    yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "anat", i: ANAT.findIndex((a) => a.decline) }] });
    c.m = C.rebutja(D, c.m, ctxDe(c, day));
  }
}

/**
 * The end screen: «Copia el codi» when Maryam reminds it, «Necessito uns altres reptes», «Vull fer una mica més» (not once the season has ended: the simulation stops there, David's decision). → { unaMes }
 */
function* final(c, v, day, unaMes) {
  const { P, U } = c;
  if (v.festa) c.celebrat = v.festa;
  const fet = acabada(c);
  const prem = [];
  if (v.recorda) {
    prem.push({ acc: "copia" });
    c.copiat = c.ara;
  }
  const repte = v.repte === "pot" && reptes(c);
  if (repte) prem.push({ acc: "repte" });
  const mes = !fet && !unaMes && !repte && P.unaMes && U() < P.unaMes;
  if (mes) prem.push({ acc: "unaMes" });
  yield fr(c, day, { t: "pantalla", v, prem });
  if (!repte) return { unaMes: mes };
  c.m = demanaRepte(c.m, c.escala, day);
  const v2 = vista(c.m, eDe(c, day));
  const mes2 = !unaMes && P.unaMes && U() < P.unaMes;
  yield fr(c, day, { t: "pantalla", v: v2, prem: mes2 ? [{ acc: "unaMes" }] : [] });
  return { unaMes: mes2 };
}

/** «D'acord» on an activity's card: it opens, and the student does it (or, Aran-5, closes it, or calc). */
function* activitat(c, v, day) {
  const { K, P, U } = c;
  const D = dialeg(c);
  yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "obre" }] });
  llegit(c, 6 + textDe(v) / 15);
  const tk = c.tk;
  c.tk = null;
  c.m = C.obre(D, K.R, c.m, tk);
  c.m.pending.obert = c.ara;
  const a = C.activitat(D, c.m);
  const r = K.R.get(a.resource);
  if (!r.returns && !r.tornada) {
    // calc: no result comes back; the waiting view asks «Ho has fet?»
    c.calcFet = U() < P.persisteix;
    c.ara += (c.calcFet ? 300 + Math.floor(U() * 300) : 30) * 1000;
    yield fr(c, day, { t: "web", fase: "calc", act: actDe(c, r, a), fet: c.calcFet });
  } else if (r.returns && !v.sensAraNo && P.autoinforme && U() < P.autoinforme) {
    // Aran-5: closes it without doing it, and later says «Les he fet totes bé»
    c.autoinforme = true;
    yield fr(c, day, { t: "web", fase: "tanca", act: actDe(c, r, a) });
    c.ara += 180000;
  } else yield* fesla(c, D, day, tk);
}

/** Aran-5 closes Maryam's tab; at an activity's card, half the time after opening it (the next visit finds it open). */
function* abandona(c, v, day) {
  if (v.tipus === "activitat" && c.U() < 0.5) {
    yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "obre" }] });
    c.m = C.obre(dialeg(c), c.K.R, c.m, c.tk);
    c.m.pending.obert = c.ara;
    c.tk = null;
    const a = C.activitat(dialeg(c), c.m);
    yield fr(c, day, { t: "web", fase: "tanca", act: actDe(c, c.K.R.get(a.resource), a) });
  }
  yield fr(c, day, { t: "abandona" });
}

/** One visit on `day`, until the end screen or the tab closed. → { unaMes } | { abandona } */
function* visita(c, day, unaMes) {
  const { K, P, U } = c;
  if (unaMes) c.m = nova(c, day);
  else c.m = prepara(c.m, eDe(c, day)).model;
  for (let pas = 0; pas < PASSOS_MAX; pas++) {
    anota(c);
    c.tk = null; // the token of the card on screen, made by the view (as js/app.js: one per drawing)
    const v = vista(c.m, eDe(c, day));
    if (v.recorda && !(c.recordat && c.recordat.sessio === v.recorda.sessio))
      c.recordat = {
        des: v.recorda.des,
        sessio: v.recorda.sessio,
        darrer: c.ara,
        k: c.recordat && c.recordat.des === v.recorda.des ? c.recordat.k + 1 : 1,
      };
    // the tab was closed on the season's last screen: it ended by itself since, and nothing else is simulated
    if (acabada(c) && v.tipus !== "final") return {};
    // Aran-5 may close the tab at any turn or card
    if ((v.tipus === "torn" || v.tipus === "activitat") && P.abandona && U() < P.abandona) {
      yield* abandona(c, v, day);
      return { abandona: true };
    }
    switch (v.tipus) {
      case "benvinguda":
        yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "comencem" }] });
        llegit(c, 8);
        c.m = nova(c, day);
        break;
      case "torn": {
        const D = dialeg(c);
        const it = C.torn(D, K.R, c.m, K.temes);
        const i = opcio(c, it);
        yield fr(c, day, { t: "pantalla", v, prem: [{ acc: "tria", i }] });
        llegit(c, 6 + textDe(v) / 15);
        c.m = C.tria(D, c.m, i, ctxDe(c, day));
        break;
      }
      case "activitat":
        yield* activitat(c, v, day);
        break;
      case "espera":
        yield* espera(c, v, day);
        break;
      case "final":
        return yield* final(c, v, day, unaMes);
      default:
        throw new Error(`simulació: vista inesperada ${v.tipus}`);
    }
  }
  throw new Error(`simulació: ${c.nom} no acaba la sessió del ${day}`);
}

/** A school day of the simulation: absent, or one visit (two with «Vull fer una mica més»), then its end. */
function* dia(c, day) {
  if (c.acabat) return;
  if (!c.al.ve(day)) {
    yield fr(c, day, { t: "absent" });
    return;
  }
  c.al.passaDies(day);
  c.avui = { sets: [], bones: 0, total: 0 };
  // the visit starts between 16 h and 20 h (UTC is the simulation's own clock: it is never read anywhere else)
  const [y, mo, d] = day.split("-").map(Number);
  c.ara = Math.max(c.ara, Date.UTC(y, mo - 1, d, 16 + Math.floor(c.U() * 4), Math.floor(c.U() * 60)));
  let unaMes = false;
  for (let s = 0; s < 2; s++) {
    const r = yield* visita(c, day, unaMes);
    if (!r.unaMes || acabada(c)) break; // its season is what is simulated
    unaMes = true;
  }
  c.al.tancaDia();
  c.ara += 3600e3;
  c.acabat = acabada(c);
  yield fr(c, day, { t: c.acabat ? "acabada" : "fi" });
}
