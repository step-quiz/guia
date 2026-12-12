/**
 * js/analisi/informe.js — the teacher's analyser, the part without a screen (David, 2026-12-11; decision C1).
 * The teacher pastes the students' rich codes (js/io/codiric.js) in any layout; this module finds them and turns
 * each decoded model into the facts of a report. Pure: no DOM, no storage, no clock (the day comes from outside).
 *
 *   trobaCodis(text)                    → [{ nom, codi }]   one per «TM2.…» found (name: what comes before it)
 *   informe(model, { cal, R, errors, skills, temes, pausaConversa, avui }) → the facts of one student (below)
 *   resumCsv(files)                     → the class summary as CSV text (for a spreadsheet)
 *   detallCsv(files)                    → one line per session of every student (the detailed CSV, step 6)
 *   darrerCodi(trobats, models)         → for each name, the code with the most recent work (when a teacher pastes
 *                                         several codes of the same student: «Copia el darrer codi», C2)
 *
 * The series (ARCHITECTURE §4.1, step 6): the teacher sees the seasons in absolute figures (B1): the level at the
 * start, now (or at the end), the top of the ladder, the normalized gain (B3), the chapters and the effort.
 *
 * What the analyser reads is what the student did: Maryam's sessions and every question of the sibling sites.
 * «bona» («ben feta») = at the first or second attempt and without help (retorn.bona, INTENTS_BONA), the same rule as everywhere.
 */
import { tempsActiu } from "../engine/temps.js?v=39";
import { exits, lectiu, ratxes, superadaEn } from "../engine/exits.js?v=39";
import { guany, maxim, nivellConegut } from "../engine/temporada.js?v=39";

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
export function informe(model, { cal, R, errors, skills, temes, pausaConversa = 3, avui } = {}) {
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
    if (s.resum) return s.minutsActius || 0; // a session of a closed season, in short (C3)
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
  for (const s of sessions) if (s.resum) { preguntes += s.preguntes || 0; bones += s.bones || 0; encerts += s.encerts || 0; ajudes += s.ajudes || 0; }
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
        // overcome in some activity, counted within that activity: the same rule and inputs as «Superació»
        superat: [...e.acts].some((clau) => superadaEn(perAct.get(clau).preguntes, e.codi).superada),
      };
    })
    .sort((x, y) => y.n - x.n);

  const destreses = Object.entries(model.skills || {}).map(([id, s]) => {
    const sk = skills && skills.find((k) => k.id === id);
    const ev = s.ev || [];
    return { id, titol: sk ? sk.title : id, estat: s.st, proves: ev.length, ok: ev.filter((e) => e.r === "ok").length, autoinforme: s.self || null };
  });

  // The seasons: the closed ones (model.historial) and the one under way, each with the questions of its days
  // The season a session belongs to: the number it carries (page version 38), 0 = none; older sessions by their day.
  // By day only, the session of the day one season closes and the next starts counted in both (audit v38 B7).
  const periodes = (model.historial || []).map((h) => ({ n: h.n, inici: h.inici, fi: h.fi }));
  if (model.temporada) periodes.push({ n: model.temporada.n, inici: model.temporada.inici, fi: null });
  const temporadaDe = (s) => {
    if (Number.isInteger(s.temporada)) return s.temporada > 0 ? s.temporada : null;
    const p = periodes.find((x) => s.day >= x.inici && (!x.fi || s.day <= x.fi));
    return p ? p.n : null;
  };
  const delPeriode = (num) => {
    let n = 0, b = 0, minuts = 0;
    sessions.forEach((s, k) => {
      if (!s.day || temporadaDe(s) !== num) return;
      minuts += minutsSessio[k];
      if (s.resum) { n += s.preguntes || 0; b += s.bones || 0; }
      for (const d of s.done || []) for (const p of d.preguntes || []) { n++; if (p.bona) b++; }
    });
    return { preguntes: n, bones: pct(b, n), minuts: Math.round(minuts) };
  };
  const titolTema = (id) => (temes && temes.get && temes.get(id) && temes.get(id).titol) || id;
  const temporades = (model.historial || []).map((h) => ({
    n: h.n, tema: titolTema(h.tema), estat: h.estat, inici: h.inici, fi: h.fi, capitols: h.capitols, fets: h.fets, talls: h.talls,
    nivellInicial: h.nivellInicial, nivell: h.nivellFinal, maxim: h.maxim, guany: h.guany === null || h.guany === undefined ? null : Math.round(100 * h.guany),
    novetats: h.novetats || [], ...delPeriode(h.n),
  }));
  const t = model.temporada;
  if (t) {
    const escala = temes && temes.get && temes.get(t.tema);
    const ara = escala && Number.isInteger(t.nivellInicial) ? Math.max(t.nivellInicial, nivellConegut(model, escala)) : t.nivellInicial;
    const max = t.maxim || (escala ? maxim(escala) : null);
    const g = guany(t.nivellInicial, ara, max);
    temporades.push({
      n: t.n, tema: titolTema(t.tema), estat: "en-marxa", inici: t.inici, fi: null, capitols: t.capitols, fets: t.fets.length,
      talls: t.fets.reduce((s, c) => s + (c.talls || 0), 0), nivellInicial: t.nivellInicial, nivell: ara, maxim: max,
      guany: g === null ? null : Math.round(100 * g), novetats: [], ...delPeriode(t.n),
    });
  }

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
    temporades,
    temporada: temporades.length ? temporades[temporades.length - 1] : null, // the last one: under way, or the last closed
    detall: sessions.map((s, k) => {
      const ps = (s.done || []).flatMap((d) => d.preguntes || []);
      const np = s.resum ? s.preguntes || 0 : ps.length;
      const nb = s.resum ? s.bones || 0 : ps.filter((p) => p.bona).length;
      return {
        dia: s.day, triats: s.minutes || null, minuts: Math.round(minutsSessio[k]), activitats: s.resum ? s.activitats || 0 : (s.done || []).length,
        preguntes: np, bones: pct(nb, np), sentiment: s.feeling || null,
        capitol: s.capitol || null, temporada: temporadaDe(s),
      };
    }),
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

// A cell a spreadsheet would read as a formula (= + - @, or a tab/CR first) gets a leading apostrophe: a code can be
// written by hand, and «=HYPERLINK(…)» in a topic must stay text (audit S1). Numbers are left as they are.
const csv = (v) => {
  let t = v === null || v === undefined ? "" : String(v);
  if (typeof v !== "number" && /^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export const NOMS_ESTAT_TEMPORADA = { "en-marxa": "en marxa", acabada: "acabada", "no-acabada": "no acabada", "curs-nou": "tancada pel curs nou" };

/** The class summary as CSV («;» as separator, as a Catalan spreadsheet expects). */
export function resumCsv(files) {
  const cap = ["Alumne", "Curs", "Sessions", "Dies", "Regularitat %", "Dies seguits ara", "Rècord", "Minuts de feina", "Preguntes", "Ben fetes %", "Ajuda %", "Error més freqüent", "Darrer dia",
    "Temporada", "Tema", "Estat", "Capítols fets", "Capítols triats", "Nivell inicial", "Nivell ara", "Nivell màxim", "Guany %"];
  const linies = files.map(({ nom, inf }) => {
    const t = inf.temporada || {};
    return [nom, inf.curs, inf.sessions, inf.dies, inf.regularitat.pct, inf.regularitat.ratxa, inf.regularitat.record, inf.temps.total, inf.preguntes.total, inf.preguntes.bones, inf.preguntes.ajuda, inf.errors[0] ? inf.errors[0].nom : "", inf.darrer,
      t.n, t.tema, NOMS_ESTAT_TEMPORADA[t.estat] || t.estat, t.fets, t.capitols, t.nivellInicial, t.nivell, t.maxim, t.guany]
      .map(csv)
      .join(";");
  });
  return [cap.join(";"), ...linies].join("\n");
}

const NOMS_CAPITOL = { nou: "capítol", tall: "director's cut", no: "no compta" };

/** One line per session of every student: what a spreadsheet keeps for good (C3). */
export function detallCsv(files) {
  const cap = ["Alumne", "Dia", "Temporada", "Capítol", "Sessió", "Minuts triats", "Minuts de feina", "Activitats", "Preguntes", "Ben fetes %", "Com se sentia"];
  const linies = [];
  for (const { nom, inf } of files)
    for (const d of inf.detall)
      linies.push([nom, d.dia, d.temporada, d.capitol ? d.capitol.n : "", d.capitol ? NOMS_CAPITOL[d.capitol.estat] || d.capitol.estat : "", d.triats, d.minuts, d.activitats, d.preguntes, d.bones, d.sentiment].map(csv).join(";"));
  return [cap.join(";"), ...linies].join("\n");
}

/**
 * Several codes of the same student (the teacher keeps every chapter's code, C2): the one with the most recent work,
 * by its last session's day, then by the number of sessions. trobats: [{ nom, codi }]; models: the decoded models
 * in the same order (null for a code that cannot be read). → Map nom → { codi, index, de } (de: codes of that name)
 */
export function darrerCodi(trobats, models) {
  const per = new Map();
  trobats.forEach((t, k) => {
    const m = models[k];
    if (!m || !t.nom) return;
    const ss = m.sessions || [];
    const clau = [(ss[ss.length - 1] || {}).day || "", m.nSessions || 0];
    const ja = per.get(t.nom);
    const millor = !ja || clau[0] > ja.clau[0] || (clau[0] === ja.clau[0] && clau[1] >= ja.clau[1]);
    per.set(t.nom, { ...(millor ? { codi: t.codi, index: k, clau } : ja), de: ((ja && ja.de) || 0) + 1 });
  });
  return per;
}
