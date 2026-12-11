/**
 * js/analisi/informe.js — the teacher's analyser, the part without a screen (David, 2026-12-11; decision C1).
 * The teacher pastes the students' rich codes (js/io/codiric.js) in any layout; this module finds them and turns
 * each decoded model into the facts of a report. Pure: no DOM, no storage, no clock (the day comes from outside).
 *
 *   trobaCodis(text)                    → [{ nom, codi }]   one per «TM2.…» found (name: what comes before it)
 *   informe(model, { cal, R, errors, skills, pausaConversa, avui }) → the facts of one student (below)
 *   resumCsv(files)                     → the class summary as CSV text (for a spreadsheet)
 *
 * What the analyser reads is what the student did: Maryam's sessions and every question of the sibling sites.
 * «bona» = at the first or second attempt and without help (retorn.bona, INTENTS_BONA), the same rule as everywhere.
 */
import { tempsActiu } from "../engine/temps.js";
import { exits, lectiu, ratxes, superada } from "../engine/exits.js";

const B64 = /^[A-Za-z0-9_-]+$/;

/**
 * Codes in any layout: «Nom: TM2.…», «Nom<tab>TM2.…», a name alone on the line before, or no name at all; a code
 * broken across lines (an e-mail does that) is joined again: the lines after it made only of code characters.
 */
export function trobaCodis(text) {
  const trobats = [];
  let nomPendent = "";
  let actual = null;
  for (const brut of String(text).split(/\r?\n/)) {
    const linia = brut.trim();
    if (!linia) {
      actual = null;
      continue;
    }
    const i = linia.toUpperCase().indexOf("TM2.");
    if (i >= 0) {
      const davant = linia.slice(0, i).replace(/[\s:;,|=\-–—]+$/, "").trim();
      const resta = linia.slice(i).replace(/\s+/g, "");
      const final = resta.search(/[^A-Za-z0-9_.-]/);
      actual = { nom: davant || nomPendent, codi: final >= 0 ? resta.slice(0, final) : resta };
      trobats.push(actual);
      nomPendent = "";
    } else if (actual && B64.test(linia)) {
      actual.codi += linia;
    } else {
      actual = null;
      nomPendent = linia.replace(/[\s:;,|=\-–—]+$/, "");
    }
  }
  return trobats;
}

const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
const mitjana = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** The facts of one student. */
export function informe(model, { cal, R, errors, skills, pausaConversa = 3, avui } = {}) {
  const sessions = (model.sessions || []).slice();
  if (model.avui && model.avui.fi && !sessions.some((s) => s.inici === model.avui.inici)) sessions.push(model.avui);
  const dies = [...new Set(sessions.map((s) => s.day).filter(Boolean))].sort();
  const primer = dies[0] || null;
  const darrer = dies[dies.length - 1] || null;

  // Regularity: days worked among the school days from the first one to today (or the last one worked)
  let lectius = 0;
  let lectiusFets = 0;
  if (primer) {
    const fins = avui && avui > darrer ? avui : darrer;
    const fets = new Set(dies);
    for (let d = primer, k = 0; d <= fins && k < 800; k++) {
      if (lectiu(cal, d)) {
        lectius++;
        if (fets.has(d)) lectiusFets++;
      }
      d = seguent(d);
    }
  }
  const { ara, record } = ratxes(model, cal, avui);

  // Time: Maryam's page and every sibling activity, each with its scale
  const minutsSessio = sessions.map((s) => {
    let seg = tempsActiu(s.rellotge, pausaConversa);
    for (const d of s.done || [])
      if (Number.isInteger(d.visible)) seg += tempsActiu({ visible: d.visible, pauses: d.pauses }, (R && R.get(d.resource) && R.get(d.resource).pausa) || 3);
    return seg / 60;
  });

  // Questions, by activity, in order; and the errors
  const perAct = new Map();
  const errs = new Map(); // codi → { n, darrera (index in its activity), act, total of that activity }
  let preguntes = 0, encerts = 0, bones = 0, ajudes = 0;
  let semblaFet = 0; // activities the student reported himself (no questions): «font: alumne»
  for (const s of sessions)
    for (const d of s.done || []) {
      if (!Array.isArray(d.preguntes)) {
        semblaFet++;
        continue;
      }
      const clau = d.app && d.act ? `${d.app} · ${d.act}` : d.resource || "?";
      if (!perAct.has(clau)) perAct.set(clau, { clau, preguntes: [], dies: new Set() });
      const a = perAct.get(clau);
      a.dies.add(s.day);
      for (const p of d.preguntes) {
        a.preguntes.push(p);
        preguntes++;
        if (p.encert) encerts++;
        if (p.bona) bones++;
        if (p.ajuda) ajudes++;
        for (const c of p.codis || []) {
          const e = errs.get(c) || { codi: c, n: 0, acts: new Set() };
          e.n++;
          e.acts.add(clau);
          e.darrera = { clau, i: a.preguntes.length - 1 };
          errs.set(c, e);
        }
      }
    }
  const activitats = [...perAct.values()].map((a) => {
    const n = a.preguntes.length;
    const meitat = Math.floor(n / 2);
    const bonesDe = (xs) => xs.filter((p) => p.bona).length;
    return {
      clau: a.clau,
      dies: a.dies.size,
      preguntes: n,
      bones: pct(bonesDe(a.preguntes), n),
      // progress: the second half against the first (only with 6 questions or more: fewer say too little)
      abans: n >= 6 ? pct(bonesDe(a.preguntes.slice(0, meitat)), meitat) : null,
      despres: n >= 6 ? pct(bonesDe(a.preguntes.slice(meitat)), n - meitat) : null,
    };
  });
  activitats.sort((x, y) => y.preguntes - x.preguntes);
  const errors_ = [...errs.values()]
    .map((e) => {
      const act = perAct.get(e.darrera.clau);
      const despres = act.preguntes.length - 1 - e.darrera.i;
      return {
        codi: e.codi,
        nom: (errors && errors[e.codi] && errors[e.codi].nom) || e.codi,
        n: e.n,
        despres, // questions of the same activity since the error last came
        superat: superada(e.n, despres, e.darrera.i + 1), // the same rule as «Superació» (js/engine/exits.js)
      };
    })
    .sort((x, y) => y.n - x.n);

  const destreses = Object.entries(model.skills || {}).map(([id, s]) => {
    const sk = skills && skills.find((k) => k.id === id);
    const ev = s.ev || [];
    return { id, titol: sk ? sk.title : id, estat: s.st, proves: ev.length, ok: ev.filter((e) => e.r === "ok").length, autoinforme: s.self || null };
  });

  const sentiments = {};
  for (const s of sessions) if (s.feeling) sentiments[s.feeling] = (sentiments[s.feeling] || 0) + 1;

  return {
    curs: (model.profile && model.profile.curs) || null,
    sessions: sessions.length,
    dies: dies.length,
    primer,
    darrer,
    regularitat: { lectius, fets: lectiusFets, pct: pct(lectiusFets, lectius), ratxa: ara, record },
    temps: {
      total: Math.round(minutsSessio.reduce((a, b) => a + b, 0)),
      mitjana: minutsSessio.length ? Math.round(mitjana(minutsSessio)) : null,
      triat: mitjana(sessions.map((s) => s.minutes).filter(Number.isFinite)),
    },
    preguntes: { total: preguntes, encert: pct(encerts, preguntes), bones: pct(bones, preguntes), ajuda: pct(ajudes, preguntes), dites: semblaFet },
    activitats,
    errors: errors_,
    destreses,
    calibracio: model.calib && model.calib.total ? { encerta: model.calib.agree, de: model.calib.total } : null,
    sentiments,
    dema: model.dema || null,
    exits: exits(model, { cal, R, errors, pausaConversa, avui }),
  };
}

function seguent(d) {
  // the next day, by calendar arithmetic (as js/engine/exits.js: no Date in pure modules)
  const [y, m, dd] = d.split("-").map(Number);
  const dim = [31, y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  const [ny, nm, nd] = dd < dim ? [y, m, dd + 1] : m < 12 ? [y, m + 1, 1] : [y + 1, 1, 1];
  return `${ny}-${String(nm).padStart(2, "0")}-${String(nd).padStart(2, "0")}`;
}

const csv = (v) => {
  const t = v === null || v === undefined ? "" : String(v);
  return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

/** The class summary as CSV («;» as separator, as a Catalan spreadsheet expects). */
export function resumCsv(files) {
  const cap = ["Alumne", "Curs", "Sessions", "Dies", "Regularitat %", "Dies seguits ara", "Rècord", "Minuts de feina", "Preguntes", "Bé a la primera %", "Ajuda %", "Error més freqüent", "Darrer dia"];
  const linies = files.map(({ nom, inf }) =>
    [nom, inf.curs, inf.sessions, inf.dies, inf.regularitat.pct, inf.regularitat.ratxa, inf.regularitat.record, inf.temps.total, inf.preguntes.total, inf.preguntes.bones, inf.preguntes.ajuda, inf.errors[0] ? inf.errors[0].nom : "", inf.darrer]
      .map(csv)
      .join(";")
  );
  return [cap.join(";"), ...linies].join("\n");
}
