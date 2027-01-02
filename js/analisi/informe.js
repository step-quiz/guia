/**
 * js/analisi/informe.js — the teacher's analyser without its screen: finds the rich codes pasted in any layout
 * (js/io/codiric.js) and turns each decoded model into the facts of a report, the class summary and «Per a dilluns».
 * The teacher sees absolute figures (levels, gain, chapters, effort). «bona» is retorn.bona, the same rule as everywhere.
 * Pure: the day comes from outside.
 */
import { minutsSessio } from "../engine/temps.js?v=174";
import { desplaca } from "../engine/dies.js?v=174";
import { DIES_MAX, exits, lectiu, ratxes, superadaEn } from "../engine/exits.js?v=174";
import {
  deLaTemporada,
  encallat,
  esMesura,
  guany,
  maxim,
  nivellConegut,
  nivellGuany,
  nivellSabut,
  nivellPartida,
  repasDe,
  vistAlPrincipi,
} from "../engine/temporada.js?v=174";
import { entre } from "../engine/dies.js?v=174";
import { mateixAlumne } from "../engine/model.js?v=174";
import { estat } from "../engine/mastery.js?v=174";

const B64 = /^[A-Za-z0-9_-]+$/;

/**
 * Codes in any layout («Nom: TM2.…», a name on the line before, mail quotes). E-mail breaks long codes across lines, so
 * this only collects the code-like lines after each code (`trossos`); resolCodis decides how many belong to it.
 */
export function trobaCodis(text) {
  const trobats = [];
  let nomPendent = "";
  let actual = null;
  for (const brut of String(text).split(/\r?\n/)) {
    const linia = brut.replace(/^[\s>]+/, "").trim();
    if (!linia) {
      actual = null;
      continue;
    }
    const i = linia.toUpperCase().indexOf("TM2.");
    if (i >= 0) {
      if (actual) actual.toca = true;
      const davant = netejaNom(linia.slice(0, i));
      // the name in the next cell of a spreadsheet («code⇥name», «code;name»)
      const cella = linia.slice(i).match(/^TM2\.[A-Za-z0-9_-]*"?\s*[\t;,]\s*(.+)$/i);
      const darrere = (cella && netejaNom(cella[1])) || "";
      const [primer, ...resta] = linia.slice(i).split(/\s+/);
      const codi = primer.match(/^TM2\.[A-Za-z0-9_-]*/i)[0];
      actual = { nom: davant || darrere || nomPendent, codi, trossos: [], linies: [], toca: false, propies: 0 };
      trobats.push(actual);
      nomPendent = "";
      // punctuation right after it («…AAA.», «…AAA,») or words that are not code: the code ends on this line
      if (codi.length < primer.length || darrere || !resta.every((w) => B64.test(w))) {
        if (!actual.nom) actual.nom = netejaNom(resta.join(" "));
        actual = null;
      } else {
        actual.trossos.push(...resta);
        actual.linies.push(...resta.map(() => 0));
        actual.propies = resta.length; // on the code's own line: pieces of it, or its name
      }
    } else if (actual && linia.split(/\s+/).every((w) => B64.test(w))) {
      const ws = linia.split(/\s+/);
      const k = (actual.linies.at(-1) || 0) + 1; // which line each piece came on (resolCodis: a name's whole line)
      actual.trossos.push(...ws);
      actual.linies.push(...ws.map(() => k));
    } else {
      actual = null;
      nomPendent = netejaNom(linia);
    }
  }
  return trobats;
}
const netejaNom = (t) => {
  const s = t.replace(/[\s:;,|=\-–—"]+$/, "").trim();
  // a row of a spreadsheet (a Google Form's CSV, cells copied with tabs): the last cell before the code is the name
  const cel = s
    .split(/\t|"\s*[,;]\s*"?/)
    .map((x) => x.replace(/^"|"$/g, "").trim())
    .filter(Boolean);
  return cel.length > 1 ? cel[cel.length - 1] : s.replace(/^"/, "");
};

/**
 * How much of what follows a code is the code: zlib is checksummed, so only the right pieces read; the longest readable
 * join wins (at most PROVES_MAX tries). A piece left over before the next code is that code's name.
 */
const PROVES_MAX = 300;
export async function resolCodis(trobats, descodifica) {
  const res = trobats.map((t) => ({ nom: t.nom, codi: t.codi, r: null }));
  for (const [k, t] of trobats.entries()) {
    const n = t.trossos.length;
    let sobren = [];
    for (let usats = n; usats >= Math.max(0, n - PROVES_MAX + 1); usats--) {
      const codi = t.codi + t.trossos.slice(0, usats).join("");
      const r = await descodifica(codi);
      if (!res[k].r || !r.error) Object.assign(res[k], { codi, r });
      if (!r.error) {
        sobren = t.trossos.slice(usats);
        break;
      }
    }
    if (res[k].r && res[k].r.error && n) res[k].codi = t.codi + t.trossos.join(""); // unreadable: shown whole
    // what is left of the code's own line is its name; what is left before the next code, the next one's
    const seves = sobren.splice(0, Math.max(0, t.propies - (n - sobren.length)));
    if (seves.length && !res[k].nom) res[k].nom = seves.join(" ");
    if (t.toca && sobren.length && res[k + 1] && !res[k + 1].nom)
      res[k + 1].nom = sobren.filter((_, i) => t.linies[n - sobren.length + i] === t.linies[n - 1]).join(" ");
  }
  return res;
}

const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
const mitjana = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/**
 * Regularity: the days worked a week, whatever day it is (weekends count), in the weeks of class (5 school days; at least
 * one) from the first day to today, or the last one worked. `pct`: against DIES_PER_SETMANA, the days Maryam asks for.
 */
export const DIES_PER_SETMANA = 3;
function regularitat(dies, cal, avui) {
  let lectius = 0;
  const primer = dies[0];
  if (!primer) return { dies: 0, setmanes: 0, perSetmana: null, pct: null };
  const darrer = dies[dies.length - 1];
  const fins = avui && avui > darrer ? avui : darrer;
  for (let d = primer, k = 0; d <= fins && k < DIES_MAX; k++) {
    if (lectiu(cal, d)) lectius++;
    d = desplaca(d, 1);
  }
  const setmanes = Math.max(1, lectius / 5);
  const v = dies.length / setmanes;
  return {
    dies: dies.length,
    setmanes: Math.round(setmanes * 10) / 10,
    perSetmana: Math.round(v * 10) / 10,
    pct: Math.min(100, Math.round((100 * v) / DIES_PER_SETMANA)),
  };
}

/** The questions, by activity and in order (with their progress), the totals, and the errors (with «superat»).
 * Multiple-choice questions (`opcions` resources) are left out: one attempt among four options is another
 * measure (opcionsDe). */
function preguntesIErrors(sessions, errors, R, V) {
  const perAct = new Map();
  const errs = new Map(); // codi → { n, darrera (index in its activity), act, total of that activity }
  let preguntes = 0,
    encerts = 0,
    bones = 0,
    ajudes = 0;
  let semblaFet = 0; // activities the student reported himself (no questions): «font: alumne»
  let mirades = 0; // boards and worksheets that send no questions, looked at
  for (const s of sessions)
    if (s.resum) {
      preguntes += s.preguntes || 0;
      bones += s.bones || 0;
      encerts += s.encerts || 0;
      ajudes += s.ajudes || 0;
    }
  for (const s of sessions)
    for (const d of s.done || []) {
      if (esOpcions(R, d)) continue;
      if (!Array.isArray(d.preguntes)) {
        if (d.font === "alumne") semblaFet++;
        else if (d.answer !== "no") mirades++;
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
        // Maryam's own codes, and the steps the siblings say failed
        for (const c of [...(p.codis || []), ...(p.errors || []).filter((x) => V.nomPas[x])]) {
          const e = errs.get(c) || { codi: c, n: 0 };
          e.n++;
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
      // in the activity where it last came: overcome elsewhere and just made again here is not overcome
      const act = perAct.get(e.darrera.clau);
      const sup = superadaEn(act.preguntes, e.codi);
      const despres = sup.despres === null ? act.preguntes.length - 1 - e.darrera.i : sup.despres;
      return {
        codi: e.codi,
        nom: nomError(errors, V, e.codi),
        n: e.n,
        despres, // questions of the same activity since the error last came
        superat: sup.superada, // the same rule as «Superació»
      };
    })
    .sort((x, y) => y.n - x.n);

  return { activitats, errors_, preguntes, encerts, bones, ajudes, semblaFet, mirades };
}

/** An error's name for the teacher: Maryam's code, or a step of the equations that failed. */
const nomError = (errors, V, c) =>
  (errors && errors[c] && errors[c].nom) || (V.nomPas[c] ? `Falla en ${V.nomPas[c]}` : c);

export const esOpcions = (R, d) => !!(R && R.get && d && d.resource && R.get(d.resource) && R.get(d.resource).opcions);

/** A closed season's session in short (codiric.resumSessio): its own figures for these questions. */
function recullResumOpcions(acc, s) {
  if (s.opcions) {
    acc.preguntes += s.opcions;
    acc.encerts += s.opcionsBe || 0;
    acc.escalfaments += s.opcionsEscalfa || 0;
    acc.repassos += s.opcionsRepas || 0;
    for (const [c, n] of Object.entries(s.opcionsCodis || {})) acc.errs.set(c, (acc.errs.get(c) || 0) + n);
  }
  if (s.op) (s.opcionsAbans ? acc.resDespres : acc.resSense).push(s.op);
}

/** The questions of one multiple-choice activity: how many, how many right, which errors. */
function recullPreguntesOpcions(acc, R, d) {
  if (R.get(d.resource).escalfa) acc.escalfaments++;
  else acc.repassos++;
  for (const p of d.preguntes || []) {
    acc.preguntes++;
    if (p.encert) acc.encerts++;
    for (const c of p.codis || []) acc.errs.set(c, (acc.errs.get(c) || 0) + 1);
  }
}

/** Whether `d` is one of the day's operacions sets: not a review, the level test, a worksheet of repas, at random. */
function esTandaDelDia(R, d, prova) {
  const r = R && R.get && R.get(d.resource);
  return !!(
    Array.isArray(d.preguntes) &&
    d.preguntes.length &&
    r &&
    r.returns &&
    !r.repas &&
    r.app === "operacions" &&
    !d.atzar &&
    d.resource !== prova
  );
}

/** One session's activities: the questions, and the sets by whether questions came before the day's first set. */
function recullSessioOpcions(acc, s, R, prova) {
  let vistes = false,
    abans = null; // were there questions before the day's first set
  for (const d of s.done || []) {
    if (esOpcions(R, d)) {
      vistes = true;
      recullPreguntesOpcions(acc, R, d);
      continue;
    }
    if (!esTandaDelDia(R, d, prova)) continue;
    if (abans === null) abans = vistes;
    (abans ? acc.despres : acc.sense).push(...d.preguntes);
  }
}

/** Sets in the groups: how many questions (closed seasons' sessions included) and the % well done. */
function resumTandes(xs, rs) {
  const n = xs.length + rs.reduce((a, [k]) => a + k, 0);
  return { n, bones: pct(xs.filter((p) => p.bona).length + rs.reduce((a, [, b]) => a + b, 0), n) };
}

/**
 * The multiple-choice questions of repas (David's decision): how many, how many right, the errors their options diagnose,
 * and the day's sets with questions before them (`despres`) against the others (`sense`): a first look, not a proof.
 */
function opcionsDe(sessions, R, errors, prova) {
  const acc = {
    preguntes: 0,
    encerts: 0,
    escalfaments: 0,
    repassos: 0,
    errs: new Map(),
    despres: [],
    sense: [],
    resDespres: [],
    resSense: [], // [questions, well done] of closed seasons' sessions
  };
  for (const s of sessions) {
    if (s.resum) recullResumOpcions(acc, s);
    else recullSessioOpcions(acc, s, R, prova);
  }
  if (!acc.preguntes) return null;
  return {
    preguntes: acc.preguntes,
    encert: pct(acc.encerts, acc.preguntes),
    escalfaments: acc.escalfaments,
    repassos: acc.repassos,
    errors: [...acc.errs]
      .map(([codi, n]) => ({ codi, nom: (errors && errors[codi] && errors[codi].nom) || codi, n }))
      .sort((x, y) => y.n - x.n),
    tandes: { despres: resumTandes(acc.despres, acc.resDespres), sense: resumTandes(acc.sense, acc.resSense) },
  };
}

/** The days the student said «Ho he trobat massa difícil» with 80 % or more well done (at least 5 questions). */
function calibratge(sessions) {
  const perSota = [];
  for (const s of sessions) {
    let total, bones;
    if (s.resum) [total, bones] = [s.preguntes || 0, s.bones || 0];
    else {
      const ps = (s.done || []).filter((d) => !d.atzar && !esMesura(d.resource)).flatMap((d) => d.preguntes || []);
      [total, bones] = [ps.length, ps.filter((p) => p.bona).length];
    }
    if (s.feeling === "dificil" && total >= 5 && bones / total >= 0.8) perSota.push(s.day);
  }
  return { perSota };
}

/** A level's name without the marks of its maths (`\\m…\\m`), for a plain text. */
export const netNom = (nom) => (nom || "").replace(/\\m/g, "");

/** Where each level of the season comes from: tandes, repas, repte, enllac, prova, what the flexible first activity saw
 * (surt, recuperat, diu) or no; and the days since its last evidence (> 30). */
const DIES_SENSE_EVIDENCIA = 30;
function nivellsAra(model, temes, R, sessions, avui) {
  const t = model.temporada;
  const escala = t && temes && temes.get && temes.get(t.tema);
  if (!escala || !Number.isInteger(t.nivellInicial)) return [];
  const partida = nivellPartida(t);
  const repassos = new Map(); // day → resources of that day
  for (const s of sessions)
    for (const d of s.done || []) (repassos.get(s.day) || repassos.set(s.day, new Set()).get(s.day)).add(d.resource);
  return escala.nivells
    .filter((l) => l.n >= 1)
    .map((l) => {
      const sk = l.skills.map((id) => model.skills[id] || { ev: [] });
      const evs = sk.flatMap((s) => s.ev || []);
      const darrer =
        evs
          .map((e) => e.day)
          .sort()
          .at(-1) || null;
      const dies = darrer && avui ? entre(darrer, avui) : null;
      let origen = "no";
      if (sk.every((s) => s.st === "mastered")) {
        const confirmat = sk
          .map((s) => (repasDe(s) || {}).darrer)
          .sort()
          .at(-1);
        const okDies = new Set(evs.filter((e) => e.r === "ok").map((e) => e.day));
        if (sk.some((s) => s.repte) && okDies.size < 2 && !evs.some((e) => e.r === "hold")) origen = "repte";
        else if (confirmat && l.repas && (repassos.get(confirmat) || new Set()).has(l.repas)) origen = "repas";
        else origen = "tandes";
      } else if (l.n <= partida) origen = t.perEncarrec ? "enllac" : vistAlPrincipi(t, l.n) || "prova";
      return { n: l.n, nom: netNom(l.nom), origen, dies: dies !== null && dies > DIES_SENSE_EVIDENCIA ? dies : null };
    });
}

/** What the student said at the end of each worked example of a flexible first activity, in order, season after season. */
function explicacionsDe(model, temes) {
  const t = model.temporada;
  return [...(model.historial || []), ...(t && t.zero ? [{ tema: t.tema, explicacions: t.zero.explicacions }] : [])]
    .filter((h) => h.explicacions)
    .flatMap((h) => {
      const escala = temes && temes.get && temes.get(h.tema);
      return h.explicacions.map(({ pas, diu }) => {
        const l = escala && escala.nivells.find((x) => x.n === pas);
        // «una altra» or «un altre», as the button said it
        const unaAltra = diu === "altra" && escala && escala.primera && escala.primera.paraules.unaAltra;
        return {
          tema: (escala && escala.titol) || h.tema,
          nivell: pas,
          nom: netNom(l && l.nom),
          diu,
          ...(unaAltra ? { unaAltra } : {}),
        };
      });
    });
}

/**
 * The class at those worked examples, by step: how many students, how many ended seeing it, how many wanted another one,
 * and who ended on «Encara no ho veig clar». A slip says nothing of the explanation: it does not count.
 */
export function explicacionsDeClasse(files) {
  const per = new Map();
  for (const f of files)
    for (const { tema, nivell, nom, diu } of (f.inf.explicacions || []).filter((x) => x.diu !== "despistat")) {
      const k = `${tema}:${nivell}`;
      const e = per.get(k) || per.set(k, { tema, nivell, nom, qui: new Map() }).get(k);
      e.qui.set(f, (e.qui.get(f) || []).concat(diu));
    }
  return [...per.values()]
    .map(({ qui, ...e }) => {
      const son = (be) => [...qui].filter(([, dits]) => be(dits)).map(([f]) => f.nom);
      return {
        ...e,
        alumnes: qui.size,
        clar: son((d) => ["clar", "recordo"].includes(d.at(-1))).length,
        altra: son((d) => d.includes("altra")).length,
        encaraNo: son((d) => d.at(-1) === "encaraNo"),
      };
    })
    .sort((a, b) => a.tema.localeCompare(b.tema) || a.nivell - b.nivell);
}

/** The class's error codes in the last `dies` days before the newest session, each with its students. */
export function errorsDeClasse(files, errors, passos, dies = 14) {
  const V = vocabulari(passos);
  const darrer = files
    .map((f) => f.inf.darrer)
    .filter(Boolean)
    .sort()
    .at(-1);
  if (!darrer) return [];
  const per = new Map();
  for (const f of files)
    for (const [codi, dia] of Object.entries(f.inf.codisDies || {}))
      if (entre(dia, darrer) < dies) (per.get(codi) || per.set(codi, []).get(codi)).push(f.nom);
  return [...per.entries()]
    .map(([codi, alumnes]) => ({ codi, nom: nomError(errors, V, codi), alumnes }))
    .sort((a, b) => b.alumnes.length - a.alumnes.length || a.nom.localeCompare(b.nom));
}

/** The seasons (closed and under way) with the questions and minutes of their days. */
function temporadesDe(model, sessions, minutsDeSessio, temes, R) {
  const periodes = (model.historial || []).map((h) => ({ n: h.n, inici: h.inici, fi: h.fi }));
  if (model.temporada) periodes.push({ n: model.temporada.n, inici: model.temporada.inici, fi: null });
  const temporadaDe = (s) => {
    if (Number.isInteger(s.temporada)) return s.temporada > 0 ? s.temporada : null;
    const p = periodes.find((x) => deLaTemporada(s, x));
    return p ? p.n : null;
  };
  const delPeriode = (num) => {
    let n = 0,
      b = 0,
      saltades = 0, // «No recordo res» at the level test (David's decision)
      minuts = 0;
    sessions.forEach((s, k) => {
      if (!s.day) return;
      const seva = temporadaDe(s);
      if (seva === num) minuts += minutsDeSessio[k];
      if (s.resum && seva === num) {
        n += s.preguntes || 0;
        b += s.bones || 0;
      }
      for (const d of s.done || [])
        // what was done before «Canviar de tema» carries its own season; the multiple-choice questions have their own table
        if (!esOpcions(R, d) && (Number.isInteger(d.temporada) ? d.temporada : seva) === num)
          for (const p of d.preguntes || []) {
            n++;
            if (p.bona) b++;
            if (p.norecorda) saltades++;
          }
    });
    return { preguntes: n, bones: pct(b, n), minuts: Math.round(minuts), ...(saltades ? { saltades } : {}) };
  };
  const titolTema = (id) => (temes && temes.get && temes.get(id) && temes.get(id).titol) || id;
  const temporades = (model.historial || []).map((h) => ({
    n: h.n,
    tema: titolTema(h.tema),
    estat: h.pausa ? "en-pausa" : h.estat,
    inici: h.inici,
    fi: h.fi,
    capitols: h.capitols,
    fets: h.fets,
    talls: h.talls,
    nivellInicial: h.nivellInicial,
    ...(Number.isInteger(h.partida) ? { partida: h.partida } : {}), // where a flexible first activity made it start
    corregit: Number.isInteger(h.corregit) ? h.corregit : null, // «baixa» corrected the start
    nivell: h.nivellFinal,
    maxim: h.maxim,
    guany: h.guany === null || h.guany === undefined ? null : Math.round(100 * h.guany),
    novetats: h.novetats || [],
    ...(h.encarrec ? { encarrec: true } : {}), // the start came from the teacher's link
    ...delPeriode(h.n),
  }));
  const t = model.temporada;
  if (t) {
    const escala = temes && temes.get && temes.get(t.tema);
    const ara =
      escala && Number.isInteger(t.nivellInicial)
        ? // the start Maryam works from and the levels above it mastered one after another, as nivellActual
          Math.max(nivellConegut(model, escala), nivellConegut(model, escala, nivellPartida(t)))
        : t.nivellInicial;
    const max = t.maxim || (escala ? maxim(escala) : null);
    const g = guany(nivellGuany(t), ara, max); // as temporada.tanca
    temporades.push({
      n: t.n,
      tema: titolTema(t.tema),
      estat: "en-marxa",
      inici: t.inici,
      fi: null,
      capitols: t.capitols,
      fets: t.fets.length,
      talls: t.fets.reduce((s, c) => s + (c.talls || 0), 0),
      nivellInicial: t.nivellInicial,
      ...(Number.isInteger(t.partida) ? { partida: t.partida } : {}),
      corregit: Number.isInteger(t.corregit) ? t.corregit : null,
      nivell: ara,
      maxim: max,
      guany: g === null ? null : Math.round(100 * g),
      novetats: [],
      ...(t.perEncarrec ? { encarrec: true } : {}),
      ...delPeriode(t.n),
    });
  }

  return { temporades, temporadaDe };
}

/**
 * «On s'equivoca»: the raw tags the siblings send (equations' failed step PAS_*, slips DEN_*, repas's hints and options),
 * kept as they come and never turned into decisions (§7.2), over the last DIES_ON days. null without them.
 */
export const DIES_ON = 14;
/** The step and slip names of content/errors.json «passos», flattened: { nomPas, nomErrada, curt, pasDe, ordre }. */
export function vocabulari(passos) {
  const V = { nomPas: {}, nomErrada: {}, curt: {}, pasDe: {}, ordre: [] };
  for (const llista of Object.values((passos && passos.pagines) || {}))
    for (const p of llista || []) {
      if (!p || typeof p.tag !== "string") continue;
      V.nomPas[p.tag] = p.nom;
      V.ordre.push(p.tag);
      Object.assign(V.curt, p.curts);
      for (const [t, nom] of Object.entries(p.errades || {})) [V.nomErrada[t], V.pasDe[t]] = [nom, p.tag];
    }
  return V;
}
/** The level a question belongs to, counted only for operacions (the sets mark each equation in guia mode). */
function recullNivell(acc, d, p) {
  if (d.app !== "operacions" || !Number.isInteger(p.nivell)) return;
  const n =
    acc.nivells.get(p.nivell) || acc.nivells.set(p.nivell, { nivell: p.nivell, fetes: 0, bones: 0 }).get(p.nivell);
  n.fetes++;
  if (p.bona) n.bones++;
}

/** repas's questions, with the hints, options and worked solutions they used. */
function recullRepas(acc, d, p) {
  if (d.app !== "repas") return;
  const repas = acc.repas;
  repas.preguntes++;
  if (p.pistes) [repas.pistes, repas.ambPistes] = [repas.pistes + p.pistes, repas.ambPistes + 1];
  if (p.opcions) repas.opcions++;
  if (p.resolucio) repas.resolucio++;
  if (p.pistes || p.opcions || p.resolucio) acc.hiHa = true;
}

/** What the questions of the last DIES_ON days up to `darrer` say: steps, slips, levels and repas's hints. */
function recullOnSEquivoca(sessions, darrer, V) {
  const acc = {
    pas: {},
    den: {},
    nivells: new Map(),
    repas: { preguntes: 0, pistes: 0, ambPistes: 0, opcions: 0, resolucio: 0 },
    hiHa: false,
  };
  for (const s of sessions) {
    if (s.resum || !s.day || entre(s.day, darrer) >= DIES_ON) continue;
    // (nothing of a set answered at random)
    for (const d of (s.done || []).filter((x) => !x.atzar))
      for (const p of d.preguntes || []) {
        for (const t of p.errors || []) {
          if (V.nomPas[t]) acc.pas[t] = (acc.pas[t] || 0) + 1;
          if (V.nomErrada[t]) acc.den[t] = (acc.den[t] || 0) + 1;
        }
        recullNivell(acc, d, p);
        recullRepas(acc, d, p);
      }
  }
  return acc;
}

/** The tags counted, most first, with their names. */
const llistaDeTags = (o, noms) =>
  Object.entries(o)
    .map(([tag, n]) => ({ tag, nom: noms[tag], n }))
    .sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom));

/** Each slip under the step it belongs to, in the steps' order: «En treure parèntesis: suma el número de fora… 2». */
function erradesPerPas(den, V) {
  return V.ordre
    .map((tag) => ({
      pas: tag,
      nomPas: V.nomPas[tag],
      llista: llistaDeTags(Object.fromEntries(Object.entries(den).filter(([t]) => V.pasDe[t] === tag)), V.nomErrada),
    }))
    .filter((g) => g.llista.length);
}

function onSEquivoca(sessions, darrer, V) {
  if (!darrer) return null;
  const acc = recullOnSEquivoca(sessions, darrer, V);
  const passos = llistaDeTags(acc.pas, V.nomPas);
  const errades = erradesPerPas(acc.den, V);
  // a level counted only when the sets mark each equation (operacions in guia mode): the level test's questions too
  const perNivell = [...acc.nivells.values()].sort((a, b) => a.nivell - b.nivell);
  if (!passos.length && !errades.length && !perNivell.length && !acc.hiHa) return null;
  return { dies: DIES_ON, passos, errades, perNivell, repas: acc.hiHa ? acc.repas : null };
}

/** The «Ara no» of the last DIES_ON days, by activity, most first; null when none. The analyser's only. */
export const NO_PER_A_DILLUNS = 3; // this many «Ara no» in DIES_ON days brings the student to «Per a dilluns»
function rebutjadesDe(sessions, darrer, R) {
  if (!darrer) return null;
  const per = new Map();
  let n = 0;
  for (const s of sessions) {
    if (!s.day || entre(s.day, darrer) >= DIES_ON) continue;
    if (s.resum) {
      n += Number.isInteger(s.rebutjades) ? s.rebutjades : 0;
      continue;
    }
    for (const id of s.rebutjades || []) {
      const r = R && R.get && R.get(id);
      const nom = r && r.label ? r.label.split(" · ")[0] : id;
      per.set(nom, (per.get(nom) || 0) + 1);
      n++;
    }
  }
  if (!n) return null;
  const activitats = [...per.entries()]
    .map(([nom, v]) => ({ nom, n: v }))
    .sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom));
  return { dies: DIES_ON, n, activitats };
}

/** «Per comentar a classe»: the class's most repeated slips, each with how many students and one real example, no names. */
export const PER_COMENTAR = 5;
const nomErrada = (V, t) => V.nomErrada[t] || (V.nomPas[t] ? `s'equivoca en ${V.nomPas[t]}` : null);

/** A student's samples, newest first, each with its day. */
function mostresDe(sessions) {
  const r = [];
  for (const s of sessions) {
    if (s.resum || !s.day) continue;
    for (const d of (s.done || []).filter((x) => !x.atzar))
      for (const p of d.preguntes || []) for (const m of p.mostres || []) r.push({ ...m, dia: s.day });
  }
  return r.sort((a, b) => (a.dia < b.dia ? 1 : a.dia > b.dia ? -1 : 0));
}

export function perComentar(files, passos) {
  const V = vocabulari(passos);
  const darrer = files
    .map((f) => f.inf.darrer)
    .filter(Boolean)
    .sort()
    .at(-1);
  if (!darrer) return [];
  const per = new Map();
  for (const f of files)
    for (const m of f.inf.mostres || []) {
      const nom = nomErrada(V, m.etiqueta);
      if (!nom || entre(m.dia, darrer) >= DIES_ON) continue;
      const g =
        per.get(m.etiqueta) ||
        per.set(m.etiqueta, { etiqueta: m.etiqueta, nom, alumnes: new Set(), vegades: 0, exemple: m }).get(m.etiqueta);
      g.alumnes.add(f.nom);
      g.vegades++;
    }
  return [...per.values()]
    .map((g) => ({
      etiqueta: g.etiqueta,
      nom: g.nom,
      alumnes: g.alumnes.size,
      vegades: g.vegades,
      exemple: { eq: g.exemple.eq, escrit: g.exemple.escrit, bo: g.exemple.bo },
    }))
    .sort((a, b) => b.alumnes - a.alumnes || b.vegades - a.vegades || a.nom.localeCompare(b.nom))
    .slice(0, PER_COMENTAR);
}

/**
 * Stuck on a level, sooner than `encallat`: ENCALLAT_EQUACIONS equations of the same level without ENCALLAT_SEGUIDES
 * in a row well done, on at least ENCALLAT_DIES different days (one bad day is not being stuck), and never a level the
 * student already knows (`coneguts`: mastered by sets, or below the test's level; David's decision). → { nivell,
 * equacions, pas } for the highest such level, or null. The analyser's only.
 */
export const ENCALLAT_EQUACIONS = 10;
export const ENCALLAT_SEGUIDES = 3;
const ENCALLAT_DIES = 2;
export function encallatNivell(sessions, passos, coneguts = new Set()) {
  const V = vocabulari(passos);
  const per = new Map(); // level → { seguides, despres: questions since the last run of ENCALLAT_SEGUIDES, dies }
  for (const s of sessions || [])
    for (const d of (s.resum ? [] : s.done) || [])
      // (not «el pas següent», a step not worked yet, nor a set at random)
      for (const p of d.app === "operacions" && !d.tast && !d.atzar ? d.preguntes || [] : []) {
        if (!Number.isInteger(p.nivell)) continue;
        const e = per.get(p.nivell) || per.set(p.nivell, { seguides: 0, despres: [], dies: new Set() }).get(p.nivell);
        e.despres.push(p);
        e.dies.add(s.day);
        e.seguides = p.bona ? e.seguides + 1 : 0;
        if (e.seguides >= ENCALLAT_SEGUIDES) {
          e.despres = [];
          e.dies = new Set();
        }
      }
  const nivell = [...per.entries()]
    .filter(([n, e]) => e.despres.length >= ENCALLAT_EQUACIONS && e.dies.size >= ENCALLAT_DIES && !coneguts.has(n))
    .map(([n]) => n)
    .sort((a, b) => b - a)[0];
  if (nivell === undefined) return null;
  const ps = per.get(nivell).despres;
  const compte = {};
  for (const p of ps) for (const t of p.errors || []) if (V.nomPas[t]) compte[t] = (compte[t] || 0) + 1;
  const pas = Object.entries(compte).sort((a, b) => b[1] - a[1])[0];
  return { nivell, equacions: ps.length, pas: pas ? V.nomPas[pas[0]] : null };
}

/**
 * «Per reconèixer» (David's decision): the last 7 days up to `fins`, constant (RECONEIX_DIES different days, or
 * RECONEIX_MINUTS active minutes) and better: a level of the ladder newly mastered by sets in those days, or a practice
 * whose questions went RECONEIX_MILLORA points better than the 7 days before (RECONEIX_PREGUNTES questions each).
 * → { dies, minuts, nivell: { n, nom } | null, millora: name | null } or null.
 */
const RECONEIX_DIES = 4;
const RECONEIX_MINUTS = 90;
const RECONEIX_MILLORA = 0.2;
const RECONEIX_PREGUNTES = 5;
function reconeixerDe(model, sessions, minutsDeSessio, escala, R, fins) {
  if (!fins) return null;
  const des = desplaca(fins, -6);
  const abans = desplaca(fins, -13);
  const dies = new Set();
  let minuts = 0;
  sessions.forEach((s, k) => {
    if (s.day && s.day >= des && s.day <= fins) {
      dies.add(s.day);
      minuts += minutsDeSessio[k] || 0;
    }
  });
  minuts = Math.round(minuts);
  if (dies.size < RECONEIX_DIES && minuts < RECONEIX_MINUTS) return null;
  // a level newly mastered by sets: every skill mastered now, not all of them with the evidence before `des`
  let nivell = null;
  const calib = model.calib || { total: 0, agree: 0 };
  const mestre = (id, fins_) => {
    const s = model.skills && model.skills[id];
    if (!s || !Array.isArray(s.ev)) return false;
    return estat(fins_ ? { ...s, ev: s.ev.filter((e) => e.day < fins_) } : s, calib) === "mastered";
  };
  for (const l of (escala && escala.nivells) || [])
    if (l.n >= 1 && l.skills.length && l.skills.every((id) => mestre(id)) && !l.skills.every((id) => mestre(id, des)))
      nivell = { n: l.n, nom: netNom(l.nom) };
  // or a practice that went clearly better than the week before
  let millora = null;
  if (!nivell) {
    const per = new Map(); // resource → { ara: [b, n], abans: [b, n] }
    for (const s of sessions)
      for (const d of (s.resum ? [] : s.done) || []) {
        if (!s.day || s.day < abans || s.day > fins || d.atzar || !Array.isArray(d.preguntes)) continue;
        const e = per.get(d.resource) || per.set(d.resource, { ara: [0, 0], abans: [0, 0] }).get(d.resource);
        const c = s.day >= des ? e.ara : e.abans;
        for (const p of d.preguntes) {
          c[1]++;
          if (p.bona) c[0]++;
        }
      }
    let millor = 0;
    for (const [res, e] of per) {
      if (e.ara[1] < RECONEIX_PREGUNTES || e.abans[1] < RECONEIX_PREGUNTES) continue;
      const guany = e.ara[0] / e.ara[1] - e.abans[0] / e.abans[1];
      if (guany >= RECONEIX_MILLORA - 1e-9 && guany > millor) {
        millor = guany;
        millora = ((R && R.get && R.get(res) && R.get(res).label) || res).split(" · ")[0];
      }
    }
  }
  return nivell || millora ? { dies: dies.size, minuts, nivell, millora } : null;
}

const ambReconeixer = (r) => (r ? { reconeixer: r } : {});

/** The teacher's link the student opened, as the teacher reads it; nothing when there is none. */
function encarrecDe(model, temes) {
  const e = model.encarrec;
  if (!e || typeof e !== "object" || typeof e.tema !== "string") return {};
  const t = temes && temes.get && temes.get(e.tema);
  const maxim_ = t ? maxim(t) : null;
  return {
    encarrec: {
      tema: (t && t.titol) || e.tema,
      nivell: Number.isInteger(e.nivell) ? e.nivell : null,
      ...(t && t.primera ? { primera: true } : {}), // its topic starts with the flexible first activity
      missatge: typeof e.missatge === "string" ? e.missatge : null,
      dia: e.dia || null,
      // its topic's sessions are over: the level reached, which may be far from the whole topic
      lliure: e.lliure === true,
      ...(e.lliure === true && t ? { assolit: Math.min(nivellSabut(model, t), maxim_), maxim: maxim_ } : {}),
    },
  };
}

/** Who to tell «I have seen your work» this week: at most PER_RECONEIXER, the most days first. Pure. */
const PER_RECONEIXER = 3;
export function perReconeixer(files) {
  return files
    .map((f, index) => ({ f, index, r: f.inf && f.inf.reconeixer }))
    .filter((x) => x.r)
    .sort((a, b) => b.r.dies - a.r.dies || b.r.minuts - a.r.minuts)
    .slice(0, PER_RECONEIXER)
    .map(({ f, index, r }) => ({
      nom: f.nom,
      index,
      motiu:
        `Aquesta setmana ha treballat ${r.dies} ${r.dies === 1 ? "dia" : "dies"} (${r.minuts} minuts)` +
        (r.nivell
          ? ` i ja domina el pas ${r.nivell.n}${r.nivell.nom ? ` («${r.nivell.nom}»)` : ""}.`
          : ` i li surt millor «${r.millora}».`),
      accio: "Digues-li que has vist la seva feina.",
    }));
}

/** The levels of the current topic's ladder the student knows: every skill mastered, or at most the test's level. */
function nivellsConeguts(model, escala) {
  if (!escala || !escala.nivells) return new Set();
  const t = model.temporada && model.temporada.tema === escala.id ? model.temporada : null;
  // with no season under way, what the topic's last one took as known
  const partida = t ? nivellPartida(t) : nivellSabut(model, escala);
  const mestre = (id) => model.skills && model.skills[id] && model.skills[id].st === "mastered";
  return new Set(
    escala.nivells
      .filter((l) => l.n >= 1 && (l.n <= partida || (l.skills.length && l.skills.every(mestre))))
      .map((l) => l.n)
  );
}

/** The practice of each level of the ladder (a level's `practica` in temes). */
function practiquesDe(temes) {
  const practiques = new Map(); // a level's practice → its level's name for the teacher
  for (const t of (temes && temes.values ? [...temes.values()] : temes) || [])
    for (const l of t.nivells || []) if (l.practica && l.n >= 1) practiques.set(l.practica, true);
  return practiques;
}

/** The sets of the ladder's practices by day and resource: day → Map(resource → [questions of each set]). */
function tandesPerDia(sessions, practiques) {
  const dies = new Map();
  for (const s of sessions || []) {
    if (s.resum || !s.day) continue;
    for (const d of s.done || []) {
      const ps = d.preguntes || [];
      if (!practiques.has(d.resource) || !ps.length || d.atzar || d.tast || d.font === "alumne" || d.parcial) continue;
      const dia = dies.get(s.day) || dies.set(s.day, new Map()).get(s.day);
      const r = dia.get(d.resource) || dia.set(d.resource, []).get(d.resource);
      r.push(ps);
    }
  }
  return dies;
}

/** The practice where no set of the last day was well done (≥ 80 %) and none of the day before either. */
function practicaEnFracas(dies, abans, darrer) {
  const fluixos = (dia) =>
    [...dies.get(dia).entries()].filter(([, sets]) =>
      sets.every((ps) => ps.filter((p) => p.bona).length / ps.length < 0.8 - 1e-9)
    );
  const ara = fluixos(darrer);
  const ahir = new Set(fluixos(abans).map(([r]) => r));
  return ara.find(([r]) => ahir.has(r));
}

/** What failed most in those questions: a step or slip of the siblings, else Maryam's own code in the student's words. */
function errorMesFrequent(preguntes, passos, errors) {
  const V = vocabulari(passos);
  const compte = {};
  for (const p of preguntes) for (const t of p.errors || []) if (nomErrada(V, t)) compte[t] = (compte[t] || 0) + 1;
  const top = Object.entries(compte).sort((a, b) => b[1] - a[1])[0];
  // no step named by the sibling: Maryam's own codes (content/errors.json), in the student's words
  const codis = {};
  for (const p of preguntes) for (const c of p.codis || []) if (errors && errors[c]) codis[c] = (codis[c] || 0) + 1;
  const codi = Object.entries(codis).sort((a, b) => b[1] - a[1])[0];
  if (top) return nomErrada(V, top[0]);
  return codi ? `s'equivoca en ${errors[codi[0]].alumne || errors[codi[0]].nom}` : null;
}

/** The step of an equation a sample's box belongs to, by name («treure parèntesis»); null when it says none. */
function nomDelPas(passos, etiqueta) {
  const V = vocabulari(passos);
  return V.nomPas[etiqueta] || V.nomPas[V.pasDe[etiqueta]] || null;
}

/**
 * The last two days with sets, no set ≥ 80 % of the same practice on either: the moment for a person.
 * → { recurs, nom, dies, fetes, bones, error, mostra } | null. The analyser's only.
 */
export function deixemDosDies(sessions, R, temes, passos, errors) {
  const dies = tandesPerDia(sessions, practiquesDe(temes));
  const ordre = [...dies.keys()].sort();
  if (ordre.length < 2) return null;
  const [abans, darrer] = ordre.slice(-2);
  const hit = practicaEnFracas(dies, abans, darrer);
  if (!hit) return null;
  const recurs = hit[0];
  const preguntes = [abans, darrer].flatMap((dia) => dies.get(dia).get(recurs).flat());
  const error = errorMesFrequent(preguntes, passos, errors);
  const mostres = preguntes.flatMap((p) => p.mostres || []);
  const m = mostres[mostres.length - 1];
  const r = R && R.get(recurs);
  return {
    recurs,
    nom: r && r.label ? r.label.split(" · ")[0] : recurs,
    dies: [abans, darrer],
    fetes: preguntes.length,
    bones: preguntes.filter((p) => p.bona).length,
    error,
    mostra: m ? { eq: m.eq, pas: nomDelPas(passos, m.etiqueta), escrit: m.escrit, bo: m.bo } : null,
  };
}

/** The active minutes of the last 7 days against MINUTS_SETMANA (about 30–35 minutes a week for practice to tell). */
export const MINUTS_SETMANA = 35;
function minutsSetmana(sessions, minutsDeSessio, darrer) {
  if (!darrer) return null;
  let m = 0;
  sessions.forEach((s, k) => {
    if (s.day && entre(s.day, darrer) < 7 && s.day <= darrer) m += minutsDeSessio[k];
  });
  return Math.round(m);
}

/** The student's sessions, with today's if it is over and not in the list yet. */
export function sessionsDe(model) {
  const sessions = (model.sessions || []).slice();
  if (model.avui && model.avui.fi && !sessions.some((s) => s.inici === model.avui.inici)) sessions.push(model.avui);
  return sessions;
}

/** Time: the total, a week's average, the last 7 days against MINUTS_SETMANA, a session's average and what was chosen. */
function tempsDe(sessions, minutsDeSessio, primer, darrer, avui) {
  const total = minutsDeSessio.reduce((a, b) => a + b, 0);
  // minutes a week, from the first day to the last one (or today): a week at least, so a first day is not ×7
  const fins = avui && darrer && avui > darrer ? avui : darrer;
  const setmanes = primer && fins ? Math.max(1, (entre(primer, fins) + 1) / 7) : null;
  return {
    total: Math.round(total),
    perSetmana: setmanes ? Math.round(total / setmanes) : null,
    // the last 7 days up to the newest code (or today), against MINUTS_SETMANA
    setmana: minutsSetmana(sessions, minutsDeSessio, fins),
    mitjana: minutsDeSessio.length ? Math.round(mitjana(minutsDeSessio)) : null,
    triat: mitjana(sessions.map((s) => s.minutes).filter(Number.isFinite)),
  };
}

/** The skills of the model with their evidence, as the teacher reads them. */
function destresesDe(model, skills) {
  return Object.entries(model.skills || {}).map(([id, s]) => {
    const sk = skills && skills.find((k) => k.id === id);
    const ev = s.ev || [];
    return {
      id,
      titol: sk ? sk.title : id,
      estat: s.st,
      proves: ev.length,
      ok: ev.filter((e) => e.r === "ok").length,
      autoinforme: s.self || null,
    };
  });
}

/** How many sessions ended with each feeling. */
function sentimentsDe(sessions) {
  const sentiments = {};
  for (const s of sessions) if (s.feeling) sentiments[s.feeling] = (sentiments[s.feeling] || 0) + 1;
  return sentiments;
}

/** The last day each error code came (the class table of the last two weeks). */
function codisDiesDe(sessions, V) {
  const codisDies = {};
  for (const s of sessions)
    for (const d of s.done || [])
      for (const p of d.preguntes || [])
        for (const c of [...(p.codis || []), ...(p.errors || []).filter((x) => V.nomPas[x])])
          if (!codisDies[c] || codisDies[c] < s.day) codisDies[c] = s.day;
  return codisDies;
}

/** One row a session, for the detail table: a summarised session (`resum`) counts what it kept. */
function detallDe(sessions, minutsDeSessio, R, temporadaDe) {
  return sessions.map((s, k) => {
    const ps = (s.done || []).filter((d) => !esOpcions(R, d)).flatMap((d) => d.preguntes || []); // apart
    const np = s.resum ? s.preguntes || 0 : ps.length;
    const nb = s.resum ? s.bones || 0 : ps.filter((p) => p.bona).length;
    return {
      dia: s.day,
      triats: s.minutes || null,
      minuts: Math.round(minutsDeSessio[k]),
      activitats: s.resum ? s.activitats || 0 : (s.done || []).length,
      preguntes: np,
      bones: pct(nb, np),
      sentiment: s.feeling || null,
      capitol: s.capitol || null,
      temporada: temporadaDe(s),
      atzar: s.resum ? s.atzar || 0 : (s.done || []).filter((d) => d.atzar).length, // sets answered at random
      // activities the student only said how they went, without a result from the site
      informats: s.resum ? s.informats || 0 : (s.done || []).filter((d) => d.font === "alumne").length,
    };
  });
}

/** The facts of one student. */
export function informe(model, { cal, R, errors, passos, skills, temes, pausaConversa = 3, avui } = {}) {
  const sessions = sessionsDe(model);
  const dies = [...new Set(sessions.map((s) => s.day).filter(Boolean))].sort();
  const primer = dies[0] || null;
  const darrer = dies[dies.length - 1] || null;

  const reg = regularitat(dies, cal, avui);
  const { ara, record } = ratxes(model, cal, avui);

  // Time: Maryam's page and every sibling activity, each with its scale
  const minutsDeSessio = sessions.map((s) => minutsSessio(s, R, pausaConversa));

  const V = vocabulari(passos);
  const { activitats, errors_, preguntes, encerts, bones, ajudes, semblaFet, mirades } = preguntesIErrors(
    sessions,
    errors,
    R,
    V
  );
  // Stuck (the last sessions with sets, none ≥ 80 %), and «tema acabat»
  const tema =
    (model.temporada && model.temporada.tema) ||
    (model.acabat && model.acabat.tema) ||
    ((model.historial || []).at(-1) || {}).tema;
  const escalaT = temes && tema && (temes.get ? temes.get(tema) : null);
  const encalla = encallat(sessions, R, escalaT && escalaT.prova);

  const { temporades, temporadaDe } = temporadesDe(model, sessions, minutsDeSessio, temes, R);
  const explicacions = explicacionsDe(model, temes);

  return {
    curs: (model.profile && model.profile.curs) || null,
    sessions: sessions.length,
    dies: dies.length,
    primer,
    darrer,
    regularitat: { ...reg, ratxa: ara, record },
    temps: tempsDe(sessions, minutsDeSessio, primer, darrer, avui),
    preguntes: {
      total: preguntes,
      encert: pct(encerts, preguntes),
      bones: pct(bones, preguntes),
      ajuda: pct(ajudes, preguntes),
      dites: semblaFet,
      mirades,
    },
    activitats,
    opcions: opcionsDe(sessions, R, errors, escalaT && escalaT.prova),
    errors: errors_,
    destreses: destresesDe(model, skills),
    calibracio: model.calib && model.calib.total ? { encerta: model.calib.agree, de: model.calib.total } : null,
    // the student's word, checked: how many times it came out, at the first attempt or at the second
    ...(model.paraula && model.paraula.dites ? { paraula: model.paraula } : {}),
    ...(explicacions.length ? { explicacions } : {}),
    sentiments: sentimentsDe(sessions),
    calibratge: calibratge(sessions),
    nivells: nivellsAra(model, temes, R, sessions, avui),
    codisDies: codisDiesDe(sessions, V),
    dema: model.dema || null,
    encallat: encalla,
    encallatNivell: encallatNivell(sessions, passos, nivellsConeguts(model, escalaT)),
    ...ambReconeixer(
      reconeixerDe(model, sessions, minutsDeSessio, escalaT, R, avui && darrer && avui > darrer ? avui : darrer)
    ),
    deixem: deixemDosDies(sessions, R, temes, passos, errors),
    onSEquivoca: onSEquivoca(sessions, darrer, V),
    mostres: mostresDe(sessions),
    rebutjades: rebutjadesDe(sessions, darrer, R),
    acabat: model.acabat && model.acabat.tema ? model.acabat : null,
    ...encarrecDe(model, temes),
    temporades,
    temporada: temporades.length ? temporades[temporades.length - 1] : null, // the last one: under way, or the last closed
    detall: detallDe(sessions, minutsDeSessio, R, temporadaDe),
    exits: exits(model, { cal, R, errors, pausaConversa, avui }),
  };
}

/**
 * «Per a dilluns»: at most PER_A_DILLUNS students who need the teacher this week, most urgent first, one reason each: they
 * want something explained in class (`ara.ajuda`, of the table: taula.js), stuck on a level, stuck for sessions, no code for
 * SENSE_CODI days, topic finished, going fast (FA_RAPID).
 */
const PER_A_DILLUNS = 6;
const SENSE_CODI = 7;
function vaRapid(inf) {
  const t = inf.temporada;
  if (!t || !Number.isInteger(t.nivellInicial) || !(t.nivell > nivellGuany(t))) return false;
  const ps = inf.onSEquivoca && inf.onSEquivoca.perNivell;
  const fetes = ps ? ps.reduce((a, n) => a + n.fetes, 0) : 0;
  const bones = ps ? ps.reduce((a, n) => a + n.bones, 0) : 0;
  return fetes >= 20 && bones / fetes >= 0.85;
}
const diaCurt = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
export function perADilluns(files) {
  const nou = files
    .map((f) => f.inf.darrer)
    .filter(Boolean)
    .sort()
    .at(-1);
  const llista = [];
  files.forEach((f, index) => {
    const i = f.inf;
    const enrere = nou && i.darrer ? entre(i.darrer, nou) : 0;
    const ajuda = f.ara && f.ara.ajuda;
    let m = null;
    if (ajuda) m = { tipus: "ajuda", motiu: `Vol que li expliquis: ${ajuda.que}.`, accio: "Explica-l'hi a classe." };
    else if (i.encallatNivell) {
      const e = i.encallatNivell;
      m = {
        tipus: "encallat",
        motiu:
          `Encallat al nivell ${e.nivell}: ${e.equacions} equacions sense ${ENCALLAT_SEGUIDES} de bones seguides` +
          (e.pas ? `; falla sobretot a ${e.pas}.` : "."),
        accio: `Feu-ne una, pas a pas${e.pas ? `, fixant-vos en ${e.pas}` : ""}.`,
      };
    } else if (i.deixem) {
      const d = i.deixem;
      const mostra = d.mostra
        ? ` Una resposta seva: a ${d.mostra.eq}, ${d.mostra.pas ? `en ${d.mostra.pas} ` : ""}va escriure ${d.mostra.escrit} (era ${d.mostra.bo}).`
        : "";
      m = {
        tipus: "encallat",
        motiu:
          `Les dues últimes vegades (${d.dies.map(diaCurt).join(" i ")}), cap tanda de «${d.nom}» li ha sortit bé: ${d.bones} de ${d.fetes} ben fetes` +
          (d.error ? `; ${d.error}.` : ".") +
          mostra,
        accio: `Feu-ne una, pas a pas${d.error ? "" : ", i mireu on s'encalla"}.`,
      };
    } else if (i.encallat)
      m = {
        tipus: "encallat",
        motiu: "Les darreres sessions, cap tanda amb un 80 % ben fet.",
        accio: "Parla-hi: mireu on s'encalla.",
      };
    else if (i.rebutjades && i.rebutjades.n >= NO_PER_A_DILLUNS) {
      const a = i.rebutjades.activitats[0];
      m = {
        tipus: "araNo",
        motiu:
          `Ha dit «No l'he pogut fer» ${i.rebutjades.n} vegades en dues setmanes` +
          (a && a.n > 1 ? `, sobretot a «${a.nom}».` : "."),
        accio: "Pregunta-li què li costa i mireu-ho.",
      };
    } else if (enrere >= SENSE_CODI)
      m = {
        tipus: "absent",
        motiu: `El seu codi és de fa ${enrere} dies.`,
        accio: "Pregunta-li si hi ha entrat i demana-li el codi nou.",
      };
    else if (i.acabat)
      m = { tipus: "acabat", motiu: "Ha acabat el tema.", accio: "Proposa-li un tema nou o un repte." };
    else if (vaRapid(i))
      m = {
        tipus: "rapid",
        motiu: "Va ràpid i encerta: un 85 % o més ben fet i ja ha pujat de nivell.",
        accio: "Dona-li l'enhorabona i proposa-li reptes.",
      };
    if (m) llista.push({ nom: f.nom, index, ...m });
  });
  const ORDRE = { ajuda: 0, encallat: 1, araNo: 2, absent: 3, acabat: 4, rapid: 5 };
  return llista.sort((a, b) => ORDRE[a.tipus] - ORDRE[b.tipus]).slice(0, PER_A_DILLUNS);
}

// A cell a spreadsheet would read as a formula (= + - @, or a tab/CR first) gets a leading apostrophe: a code can be
// written by hand, and «=HYPERLINK(…)» in a topic must stay text. Numbers are left as they are.
const csv = (v) => {
  let t = v === null || v === undefined ? "" : String(v);
  if (typeof v !== "number" && /^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export const NOMS_ESTAT_TEMPORADA = {
  "en-marxa": "en marxa",
  acabada: "acabada",
  "no-acabada": "no acabada",
  "curs-nou": "tancada pel curs nou",
  "canvi-tema": "tancada per canvi de tema",
  "en-pausa": "en pausa (ha canviat de tema)",
};

/** The class summary as CSV («;», as a Catalan spreadsheet expects); «Curs» only when some code says it. */
export function resumCsv(files) {
  const ambCurs = files.some(({ inf }) => inf.curs);
  const cap = [
    "Alumne",
    ...(ambCurs ? ["Curs"] : []),
    "Sessions",
    "Dies",
    "Dies per setmana",
    "Dies seguits ara",
    "Rècord",
    "Minuts de feina",
    "Preguntes",
    "Ben fetes %",
    "Ajuda %",
    "Error més freqüent",
    "Darrer dia",
    "Temporada",
    "Tema",
    "Estat",
    "Capítols fets",
    "Capítols triats",
    "Nivell inicial",
    "Nivell corregit",
    "Nivell ara",
    "Nivell màxim",
    "Guany %",
    "Es valora per sota",
    "«No l'he pogut fer» (14 dies)",
  ];
  const linies = files.map(({ nom, inf }) => {
    const t = inf.temporada || {};
    return [
      nom,
      ...(ambCurs ? [inf.curs] : []),
      inf.sessions,
      inf.dies,
      inf.regularitat.perSetmana,
      inf.regularitat.ratxa,
      inf.regularitat.record,
      inf.temps.total,
      inf.preguntes.total,
      inf.preguntes.bones,
      inf.preguntes.ajuda,
      inf.errors[0] ? inf.errors[0].nom : "",
      inf.darrer,
      t.n,
      t.tema,
      NOMS_ESTAT_TEMPORADA[t.estat] || t.estat,
      t.fets,
      t.capitols,
      t.nivellInicial,
      t.corregit,
      t.nivell,
      t.maxim,
      t.guany,
      (inf.calibratge || { perSota: [] }).perSota.length,
      inf.rebutjades ? inf.rebutjades.n : 0,
    ]
      .map(csv)
      .join(";");
  });
  return [cap.join(";"), ...linies].join("\n");
}

const NOMS_CAPITOL = { nou: "capítol", tall: "director's cut", no: "no compta" };

/** One line per session of every student: what a spreadsheet keeps for good. */
export function detallCsv(files) {
  const cap = [
    "Alumne",
    "Dia",
    "Temporada",
    "Capítol",
    "Sessió",
    "Minuts triats",
    "Minuts de feina",
    "Activitats",
    "Preguntes",
    "Ben fetes %",
    "Com se sentia",
    "Tandes a l'atzar",
    "Només dit per l'alumne",
  ];
  const linies = [];
  for (const { nom, inf } of files)
    for (const d of inf.detall)
      linies.push(
        [
          nom,
          d.dia,
          d.temporada,
          d.capitol ? d.capitol.n : "",
          d.capitol ? NOMS_CAPITOL[d.capitol.estat] || d.capitol.estat : "",
          d.triats,
          d.minuts,
          d.activitats,
          d.preguntes,
          d.bones,
          d.sentiment,
          d.atzar,
          d.informats,
        ]
          .map(csv)
          .join(";")
      );
  return [cap.join(";"), ...linies].join("\n");
}

/**
 * Which codes are the same student: grouped by their history (model.mateixAlumne), not their label; codes with no
 * session start fall back to the label, with a notice. Each student uses the code with the most recent work.
 * → { alumnes: [{ nom, index, de }], avisos }
 */
export function agrupaAlumnes(trobats, models) {
  const pare = models.map((_, k) => k);
  const arrel = (k) => (pare[k] === k ? k : (pare[k] = arrel(pare[k])));
  const llegits = models.map((_, k) => k).filter((k) => models[k]);
  let perNom = 0;
  for (const [x, a] of llegits.entries())
    for (const b of llegits.slice(x + 1)) {
      const mateix = mateixAlumne(models[a], models[b]);
      const perEtiqueta = mateix === null && trobats[a].nom && trobats[a].nom === trobats[b].nom;
      if ((mateix || perEtiqueta) && arrel(a) !== arrel(b)) {
        pare[arrel(b)] = arrel(a);
        if (perEtiqueta) perNom++;
      }
    }
  const clau = (k) => {
    const ss = models[k].sessions || [];
    return [(ss[ss.length - 1] || {}).day || "", models[k].nSessions || 0];
  };
  const grups = new Map();
  for (const k of llegits) {
    const g = grups.get(arrel(k)) || { index: k, de: 0, etiquetes: [] };
    if (trobats[k].nom) g.etiquetes.push(trobats[k].nom);
    const [a, b] = [clau(k), clau(g.index)];
    if (a[0] > b[0] || (a[0] === b[0] && a[1] >= b[1])) g.index = k;
    g.de++;
    grups.set(arrel(k), g);
  }
  const alumnes = [...grups.values()].sort((a, b) => a.index - b.index);
  // a label that came with codes of two different students: say so (the reports are told apart by their history)
  const perEtiqueta = new Map();
  for (const k of llegits)
    if (trobats[k].nom) perEtiqueta.set(trobats[k].nom, (perEtiqueta.get(trobats[k].nom) || new Set()).add(arrel(k)));
  const avisos = [...perEtiqueta]
    .filter(([, gs]) => gs.size > 1)
    .map(
      ([nom, gs]) =>
        `L'etiqueta «${nom}» és de ${gs.size} alumnes diferents (ho diu el seu historial): comprova de qui és cada informe.`
    );
  const vistos = new Map();
  for (const g of alumnes) {
    // the label of the code used; if it has none, the label of another code of the same student
    const base = trobats[g.index].nom || g.etiquetes[0] || "";
    delete g.etiquetes;
    g.nom = base || `Alumne ${g.index + 1}`;
    if (!base) continue;
    const n = (vistos.get(base) || 0) + 1;
    vistos.set(base, n);
    if (n > 1) g.nom = `${base} (${n})`;
  }
  if (perNom)
    avisos.push(
      "Alguns codis sense historial s'han ajuntat només pel nom: no he pogut comprovar que siguin del mateix alumne."
    );
  return { alumnes, avisos };
}

/** retorn(inf, nom) → a short feedback paragraph for one student, by fixed rules (David's decision); editable on the page. */
export function retorn(inf, nom) {
  const f = [];
  const reg = inf.regularitat ? inf.regularitat.pct : null;
  if (reg !== null && reg !== undefined) {
    const v = inf.regularitat.perSetmana;
    const dies = `${String(v).replace(".", ",")} ${v === 1 ? "dia" : "dies"} per setmana`;
    f.push(
      reg >= 80
        ? `${nom} hi treballa amb molta constància (${dies}).`
        : reg >= 50
          ? `${nom} hi treballa amb força regularitat (${dies}).`
          : `${nom} hi entra poc (${dies}).`
    );
  }
  const t = inf.temporada;
  const quiet = t && Number.isInteger(t.guany) && t.guany < 25 && t.fets >= 5; // the season's own sessions
  if (t && Number.isInteger(t.nivell))
    f.push(
      (nivellGuany(t) === t.nivell
        ? `A ${t.tema} es manté al nivell ${t.nivell} (de ${t.maxim})`
        : `A ${t.tema} ha passat del nivell ${nivellGuany(t)} al ${t.nivell} (de ${t.maxim})`) +
        (t.estat === "acabada" ? " i ha acabat la temporada" : "") +
        (quiet ? ", però gairebé no avança." : ".")
    );
  const b = inf.preguntes && inf.preguntes.bones;
  if (Number.isInteger(b))
    f.push(
      b >= 80
        ? `Fa bé la gran majoria de preguntes (${b} %).`
        : b >= 60
          ? `Encerta el ${b} % de les preguntes.`
          : `Només fa bé el ${b} % de les preguntes: li costa.`
    );
  const encallat_ = inf.encallatNivell || inf.deixem || inf.encallat || (Number.isInteger(b) && b < 60);
  f.push(
    t && t.nivell === t.maxim
      ? "Ja pot passar a un tema nou o a problemes més difícils."
      : quiet
        ? "Proposa-li repassar el seu nivell amb tu i fer sessions curtes cada dia."
        : encallat_
          ? "Li convé que ho mireu una estona."
          : reg !== null && reg < 50
            ? "Recorda-li que n'hi ha prou amb 15 minuts, tres dies per setmana."
            : "Que continuï així."
  );
  return f.join(" ");
}
