/**
 * js/analisi/informe.js — the teacher's analyser, the part without a screen.
 * The teacher pastes the students' rich codes (js/io/codiric.js) in any layout; this module finds them and turns
 * each decoded model into the facts of a report. Pure: no DOM, no storage, no clock (the day comes from outside).
 *
 *   trobaCodis(text)                    → [{ nom, codi, trossos, toca }]  one per «TM2.…» found (name: what comes
 *                                         before it; trossos: the lines after it that may be the rest of the code)
 *   resolCodis(trobats, descodifica)    → Promise<[{ nom, codi, r }]>  each code with as many of its trossos as make
 *                                         it readable (r: what descodifica gave); trossos left over may name the next
 *   informe(model, { cal, R, errors, skills, temes, pausaConversa, avui }) → the facts of one student (below)
 *   resumCsv(files)                     → the class summary as CSV text (for a spreadsheet)
 *   detallCsv(files)                    → one line per session of every student (the detailed CSV, step 6)
 *   agrupaAlumnes(trobats, models)      → { alumnes: [{ nom, index, de }], avisos }  the codes of each student (by
 *                                         their history, not their name), each with its most recent code
 *   errorsDeClasse(files, dies = 14)    → [{ codi, nom, alumnes: [noms] }]  each error code of the class in the last
 *                                         `dies` days before the newest session of any code
 *   perADilluns(files)                  → [{ nom, index, motiu, accio, tipus }]  at most PER_A_DILLUNS students who need
 *                                         the teacher this week, most urgent first (D3)
 *
 * The series (ARCHITECTURE §4.1, step 6): the teacher sees the seasons in absolute figures: the level at the
 * start, now (or at the end), the top of the ladder, the normalized gain, the chapters and the effort.
 *
 * What the analyser reads is what the student did: Maryam's sessions and every question of the sibling sites.
 * «bona» («ben feta») = at the first or second attempt and without help (retorn.bona, INTENTS_BONA), the same rule as everywhere.
 */
import { minutsSessio } from "../engine/temps.js?v=125";
import { desplaca } from "../engine/dies.js?v=125";
import { DIES_MAX, exits, lectiu, ratxes, superadaEn } from "../engine/exits.js?v=125";
import { encallat, guany, maxim, nivellConegut, nivellPartida, repasDe } from "../engine/temporada.js?v=125";
import { entre } from "../engine/dies.js?v=125";
import { mateixAlumne } from "../engine/model.js?v=125";

const B64 = /^[A-Za-z0-9_-]+$/;

/**
 * Codes in any layout: «Nom: TM2.…», «Nom<tab>TM2.…», a name alone on the line before, or no name at all; mail
 * quotes («> ») are dropped. An e-mail breaks a long code across lines, and a short name on its own line looks just
 * like a piece of code («Anna⏎TM2.…⏎Biel⏎TM2.…» glued «Biel» to Anna's code). So this only collects,
 * for each code, the lines after it made of code characters (`trossos`, in order; also the words after it on its own
 * line); `resolCodis` decides how many of them belong to it. `toca`: the pieces run up to the next code's line.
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
      const [primer, ...resta] = linia.slice(i).split(/\s+/);
      const codi = primer.match(/^TM2\.[A-Za-z0-9_-]*/i)[0];
      actual = { nom: davant || nomPendent, codi, trossos: [], toca: false };
      trobats.push(actual);
      nomPendent = "";
      // punctuation right after it («…AAA.», «…AAA,») or words that are not code: the code ends on this line
      if (codi.length < primer.length || !resta.every((w) => B64.test(w))) actual = null;
      else actual.trossos.push(...resta);
    } else if (actual && linia.split(/\s+/).every((w) => B64.test(w))) {
      actual.trossos.push(...linia.split(/\s+/));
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
 * How much of what follows a code is the code. zlib is self-delimiting and checksummed: the code reads with exactly
 * the right pieces and with no other number of them (one piece short or one too many fails its check). So the
 * longest readable join wins (from the longest down: e-mail signatures and names come at the end), at most
 * PROVES_MAX tries a code. Pieces left over after a code whose pieces run up to the next code: the last one is the
 * next code's name, if it has none. descodifica(codi) → Promise<{ error } | { model }> (js/io/codiric.js).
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
    if (t.toca && sobren.length && res[k + 1] && !res[k + 1].nom) res[k + 1].nom = sobren[sobren.length - 1];
  }
  return res;
}

const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
const mitjana = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Regularity: days worked among the school days from the first one to today (or the last one worked). */
function regularitat(dies, cal, avui) {
  let lectius = 0;
  let lectiusFets = 0;
  const primer = dies[0];
  if (!primer) return { lectius, lectiusFets };
  const darrer = dies[dies.length - 1];
  const fins = avui && avui > darrer ? avui : darrer;
  const fets = new Set(dies);
  for (let d = primer, k = 0; d <= fins && k < DIES_MAX; k++) {
    if (lectiu(cal, d)) {
      lectius++;
      if (fets.has(d)) lectiusFets++;
    }
    d = desplaca(d, 1);
  }
  return { lectius, lectiusFets };
}

/** The questions, by activity and in order (with their progress), the totals, and the errors (with «superat»).
 * Multiple-choice questions (`opcions` resources, E11) are left out: one attempt among four options is another
 * measure (opcionsDe). */
function preguntesIErrors(sessions, errors, R) {
  const perAct = new Map();
  const errs = new Map(); // codi → { n, darrera (index in its activity), act, total of that activity }
  let preguntes = 0,
    encerts = 0,
    bones = 0,
    ajudes = 0;
  let semblaFet = 0; // activities the student reported himself (no questions): «font: alumne»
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

  return { activitats, errors_, preguntes, encerts, bones, ajudes, semblaFet };
}

const esOpcions = (R, d) => !!(R && R.get && d && d.resource && R.get(d.resource) && R.get(d.resource).opcions);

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
 * The multiple-choice questions of repas (David's review «Encaix de repas», E11, for the pilot): how many, how many
 * right (one attempt: 25 % by guessing), the errors their wrong options diagnose, and whether the day's set went
 * better after them. → null when the student never had one, else
 *   { preguntes, encert (%), escalfaments, repassos, errors: [{ codi, nom, n }],
 *     tandes: { despres: { n, bones }, sense: { n, bones } } }
 * `tandes`: the day's operacions sets (not a review, the level test, a worksheet of repas, at random) of the sessions
 * where questions came before the first set (`despres`: a warm-up, or a review chosen at the start) and of the others
 * (`sense`), % well done. A first look, not a proof: the two groups are not the same days nor the same levels.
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

/**
 * What the student said at the close against what they did that day. The day's
 * questions: those of its sets, not of a set answered at random nor of the level test; a short session keeps only its
 * totals. Sessions without questions neither break nor lengthen a run.
 *   falsa: the days that closed a run of two sessions «M'ha anat bé» with less than 60 % well done
 *   perSota: the days of «Ho he trobat massa difícil» with 80 % or more well done (at least 5 questions)
 */
function calibratge(sessions, temes) {
  const proves = new Set([...((temes && temes.values && temes.values()) || [])].map((t) => t.prova).filter(Boolean));
  const falsa = [],
    perSota = [];
  let abans = false;
  for (const s of sessions) {
    let total, bones;
    if (s.resum) [total, bones] = [s.preguntes || 0, s.bones || 0];
    else {
      const ps = (s.done || []).filter((d) => !d.atzar && !proves.has(d.resource)).flatMap((d) => d.preguntes || []);
      [total, bones] = [ps.length, ps.filter((p) => p.bona).length];
    }
    if (!total) continue;
    const confiat = s.feeling === "be" && bones / total < 0.6;
    if (confiat && abans) falsa.push(s.day);
    abans = confiat;
    if (s.feeling === "dificil" && total >= 5 && bones / total >= 0.8) perSota.push(s.day);
  }
  return { falsa, perSota };
}

/**
 * Where each level of the season under way comes from: «prova» (assumed from the
 * start, never shown), «tandes» (mastered by sets), «repas» (its last confirmation was a spaced review), «repte»
 * (mastered in one day with «Necessito uns altres reptes», not confirmed yet) or «no» (not yet); and the days since
 * the last evidence on it, when more than 30.
 */
export const DIES_SENSE_EVIDENCIA = 30;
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
      } else if (l.n <= partida) origen = "prova";
      return { n: l.n, nom: l.nom || "", origen, dies: dies !== null && dies > DIES_SENSE_EVIDENCIA ? dies : null };
    });
}

/**
 * The class's error codes in the last `dies` days before the newest session of any student: each code
 * by its name, with the students who had it. Codes nobody had are left out.
 */
export function errorsDeClasse(files, errors, dies = 14) {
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
    .map(([codi, alumnes]) => ({ codi, nom: (errors && errors[codi] && errors[codi].nom) || codi, alumnes }))
    .sort((a, b) => b.alumnes.length - a.alumnes.length || a.nom.localeCompare(b.nom));
}

/**
 * The seasons: the closed ones (model.historial) and the one under way, each with the questions and minutes of its
 * days; and which season a session belongs to.
 */
function temporadesDe(model, sessions, minutsDeSessio, temes) {
  // The season a session belongs to: the number it carries, 0 = none; older sessions by their day.
  // By day only, the session of the day one season closes and the next starts counted in both.
  const periodes = (model.historial || []).map((h) => ({ n: h.n, inici: h.inici, fi: h.fi }));
  if (model.temporada) periodes.push({ n: model.temporada.n, inici: model.temporada.inici, fi: null });
  const temporadaDe = (s) => {
    if (Number.isInteger(s.temporada)) return s.temporada > 0 ? s.temporada : null;
    const p = periodes.find((x) => s.day >= x.inici && (!x.fi || s.day <= x.fi));
    return p ? p.n : null;
  };
  const delPeriode = (num) => {
    let n = 0,
      b = 0,
      minuts = 0;
    sessions.forEach((s, k) => {
      if (!s.day || temporadaDe(s) !== num) return;
      minuts += minutsDeSessio[k];
      if (s.resum) {
        n += s.preguntes || 0;
        b += s.bones || 0;
      }
      for (const d of s.done || [])
        for (const p of d.preguntes || []) {
          n++;
          if (p.bona) b++;
        }
    });
    return { preguntes: n, bones: pct(b, n), minuts: Math.round(minuts) };
  };
  const titolTema = (id) => (temes && temes.get && temes.get(id) && temes.get(id).titol) || id;
  const temporades = (model.historial || []).map((h) => ({
    n: h.n,
    tema: titolTema(h.tema),
    estat: h.estat,
    inici: h.inici,
    fi: h.fi,
    capitols: h.capitols,
    fets: h.fets,
    talls: h.talls,
    nivellInicial: h.nivellInicial,
    corregit: Number.isInteger(h.corregit) ? h.corregit : null, // «baixa» corrected the start
    nivell: h.nivellFinal,
    maxim: h.maxim,
    guany: h.guany === null || h.guany === undefined ? null : Math.round(100 * h.guany),
    novetats: h.novetats || [],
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
    // from the corrected start when «baixa» corrected it (David, 2026-12-17), as temporada.tanca
    const g = guany(Number.isInteger(t.corregit) ? t.corregit : t.nivellInicial, ara, max);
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
      corregit: Number.isInteger(t.corregit) ? t.corregit : null,
      nivell: ara,
      maxim: max,
      guany: g === null ? null : Math.round(100 * g),
      novetats: [],
      ...delPeriode(t.n),
    });
  }

  return { temporades, temporadaDe };
}

/**
 * «On s'equivoca» (D1): the raw tags the siblings send in guia mode, which Maryam keeps as they come and never turns
 * into decisions (ARCHITECTURE §7.2): the equations' step that failed (PAS_*) and, clearing denominators, which known
 * slip (DEN_*); the equations of each level of the ladder, and how many well done; repas's hints, options and worked
 * solutions. The last DIES_ON days up to the student's last session. null when the codes carry none of it (sites
 * without these fields, or older codes).
 */
export const DIES_ON = 14;
/**
 * The names of the steps and slips the operacions pages mark (content/errors.json «passos»), flattened: { nomPas,
 * nomErrada, pasDe, ordre } (ordre: the steps in the order a student does them, page after page). Empty without data.
 */
export function vocabulari(passos) {
  const V = { nomPas: {}, nomErrada: {}, pasDe: {}, ordre: [] };
  for (const llista of Object.values((passos && passos.pagines) || {}))
    for (const p of llista || []) {
      if (!p || typeof p.tag !== "string") continue;
      V.nomPas[p.tag] = p.nom;
      V.ordre.push(p.tag);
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
    for (const d of s.done || [])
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

/**
 * The «Ara no» of the last DIES_ON days up to the student's last session (conversation.js rebutja): how many, and to
 * which activities (named by the first part of the resource's label), most first. A closed season's session in short
 * counts without names. null when there is none. The analyser's only: Maryam decides nothing with it.
 */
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

/**
 * «Per comentar a classe» (D2, with the samples of A3): the class's most repeated slips in operacions' equations,
 * by slip, each with how many students made it and one real example, never a name. A slip is a sample's tag: the
 * most specific one the sibling found (a slip of `vocabulari`), else the step's. Window: the last DIES_ON days
 * before the class's newest session, as «Errors de la classe». The analyser's only.
 */
export const PER_COMENTAR = 5;
const nomErrada = (V, t) => V.nomErrada[t] || (V.nomPas[t] ? `s'equivoca en ${V.nomPas[t]}` : null);

/** A student's samples, newest first, each with its day. */
function mostresDe(sessions) {
  const r = [];
  for (const s of sessions) {
    if (s.resum || !s.day) continue;
    for (const d of s.done || [])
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
 * Stuck on one level of the ladder (D3), sooner than `encallat` (4 sessions): ENCALLAT_EQUACIONS equations of the
 * same level, since the student last got ENCALLAT_SEGUIDES of that level well done in a row, without getting them.
 * Only the equations a sibling marked with their level. → { nivell, equacions, pas } (pas: the step that failed most
 * in them, or null) for the highest such level, or null. The analyser's only: Maryam decides nothing with it.
 */
export const ENCALLAT_EQUACIONS = 10;
export const ENCALLAT_SEGUIDES = 3;
export function encallatNivell(sessions, passos) {
  const V = vocabulari(passos);
  const per = new Map(); // level → { seguides, despres: questions since the last run of ENCALLAT_SEGUIDES, errors }
  for (const s of sessions || [])
    for (const d of (s.resum ? [] : s.done) || [])
      for (const p of d.app === "operacions" ? d.preguntes || [] : []) {
        if (!Number.isInteger(p.nivell)) continue;
        const e = per.get(p.nivell) || per.set(p.nivell, { seguides: 0, despres: [] }).get(p.nivell);
        e.despres.push(p);
        e.seguides = p.bona ? e.seguides + 1 : 0;
        if (e.seguides >= ENCALLAT_SEGUIDES) e.despres = [];
      }
  const nivell = [...per.entries()]
    .filter(([, e]) => e.despres.length >= ENCALLAT_EQUACIONS)
    .map(([n]) => n)
    .sort((a, b) => b - a)[0];
  if (nivell === undefined) return null;
  const ps = per.get(nivell).despres;
  const compte = {};
  for (const p of ps) for (const t of p.errors || []) if (V.nomPas[t]) compte[t] = (compte[t] || 0) + 1;
  const pas = Object.entries(compte).sort((a, b) => b[1] - a[1])[0];
  return { nivell, equacions: ps.length, pas: pas ? V.nomPas[pas[0]] : null };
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
      if (!practiques.has(d.resource) || !ps.length || d.atzar || d.font === "alumne" || d.parcial) continue;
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

/**
 * Two days in a row of «Ho deixem per avui» on the same step (review «L'Aran i la coherència tutorial», E1, version 99):
 * the student's last two days with a set of the ladder (a level's `practica` in temes) both worked on the same
 * practice, and on neither day was one of its sets well done (≥ 80 %; sets at random or only reported do not count).
 * That is when Maryam has said «Ho deixem per avui» twice at the same step: the moment for a person (the evidence
 * review's wheel-spinning). → { recurs, nom, dies: [abans, darrer], fetes, bones, error, mostra } | null; `error`: the
 * name of the step or slip that failed most in those sets (errors.json `passos`; else the most frequent of Maryam's
 * codes, by its `alumne` words, «s'equivoca en …»), `mostra`: the newest failed answer in them
 * ({ eq, escrit, bo }), or null. The analyser's only: Maryam decides nothing with it.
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
    mostra: m ? { eq: m.eq, escrit: m.escrit, bo: m.bo } : null,
  };
}

/**
 * The active minutes of the last 7 days (the newest code's day and the 6 before it), against MINUTS_SETMANA: the
 * evidence review's dose (§3.4: about 30–35 minutes a week for practice to tell; E2, version 99).
 */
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
function sessionsDe(model) {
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
    // the last 7 days up to the newest code (or today), against MINUTS_SETMANA (E2)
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
function codisDiesDe(sessions) {
  const codisDies = {};
  for (const s of sessions)
    for (const d of s.done || [])
      for (const p of d.preguntes || [])
        for (const c of p.codis || []) if (!codisDies[c] || codisDies[c] < s.day) codisDies[c] = s.day;
  return codisDies;
}

/** One row a session, for the detail table: a summarised session (`resum`) counts what it kept. */
function detallDe(sessions, minutsDeSessio, R, temporadaDe) {
  return sessions.map((s, k) => {
    const ps = (s.done || []).filter((d) => !esOpcions(R, d)).flatMap((d) => d.preguntes || []); // E11: apart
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

  const { lectius, lectiusFets } = regularitat(dies, cal, avui);
  const { ara, record } = ratxes(model, cal, avui);

  // Time: Maryam's page and every sibling activity, each with its scale
  const minutsDeSessio = sessions.map((s) => minutsSessio(s, R, pausaConversa));

  const { activitats, errors_, preguntes, encerts, bones, ajudes, semblaFet } = preguntesIErrors(sessions, errors, R);
  // audit E4: stuck (the last sessions with sets, none ≥ 80 %), and «tema acabat» (audit B1)
  const tema = (model.temporada && model.temporada.tema) || (model.acabat && model.acabat.tema);
  const escalaT = temes && tema && (temes.get ? temes.get(tema) : null);
  const encalla = encallat(sessions, R, escalaT && escalaT.prova);

  const { temporades, temporadaDe } = temporadesDe(model, sessions, minutsDeSessio, temes);

  return {
    curs: (model.profile && model.profile.curs) || null,
    sessions: sessions.length,
    dies: dies.length,
    primer,
    darrer,
    regularitat: { lectius, fets: lectiusFets, pct: pct(lectiusFets, lectius), ratxa: ara, record },
    temps: tempsDe(sessions, minutsDeSessio, primer, darrer, avui),
    preguntes: {
      total: preguntes,
      encert: pct(encerts, preguntes),
      bones: pct(bones, preguntes),
      ajuda: pct(ajudes, preguntes),
      dites: semblaFet,
    },
    activitats,
    opcions: opcionsDe(sessions, R, errors, escalaT && escalaT.prova),
    errors: errors_,
    destreses: destresesDe(model, skills),
    calibracio: model.calib && model.calib.total ? { encerta: model.calib.agree, de: model.calib.total } : null,
    sentiments: sentimentsDe(sessions),
    calibratge: calibratge(sessions, temes),
    nivells: nivellsAra(model, temes, R, sessions, avui),
    codisDies: codisDiesDe(sessions),
    dema: model.dema || null,
    encallat: encalla,
    encallatNivell: encallatNivell(sessions, passos),
    deixem: deixemDosDies(sessions, R, temes, passos, errors),
    onSEquivoca: onSEquivoca(sessions, darrer, vocabulari(passos)),
    mostres: mostresDe(sessions),
    rebutjades: rebutjadesDe(sessions, darrer, R),
    acabat: model.acabat && model.acabat.tema ? model.acabat : null,
    temporades,
    temporada: temporades.length ? temporades[temporades.length - 1] : null, // the last one: under way, or the last closed
    detall: detallDe(sessions, minutsDeSessio, R, temporadaDe),
    exits: exits(model, { cal, R, errors, pausaConversa, avui }),
  };
}

/**
 * «Per a dilluns» (D3): the students who need the teacher this week, at most PER_A_DILLUNS, most urgent first, each
 * with the reason in a few words and one thing to do. In this order: stuck on a level (encallatNivell), stuck for
 * sessions (encallat), no code for SENSE_CODI days or more before the newest code pasted, the topic finished, and
 * going fast (FA_RAPID: 85 % well done over 20 questions or more in the last two weeks, and a level mastered).
 * One reason per student: the most urgent.
 */
export const PER_A_DILLUNS = 6;
export const SENSE_CODI = 7;
function vaRapid(inf) {
  const t = inf.temporada;
  if (
    !t ||
    !Number.isInteger(t.nivellInicial) ||
    !(t.nivell > (Number.isInteger(t.corregit) ? t.corregit : t.nivellInicial))
  )
    return false;
  const ps = inf.onSEquivoca && inf.onSEquivoca.perNivell;
  const fetes = ps ? ps.reduce((a, n) => a + n.fetes, 0) : 0;
  const bones = ps ? ps.reduce((a, n) => a + n.bones, 0) : 0;
  return fetes >= 20 && bones / fetes >= 0.85;
}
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
    let m = null;
    if (i.encallatNivell) {
      const e = i.encallatNivell;
      m = {
        tipus: "encallat",
        motiu:
          `Encallat al nivell ${e.nivell}: ${e.equacions} equacions sense ${ENCALLAT_SEGUIDES} de bones seguides` +
          (e.pas ? `; falla sobretot a ${e.pas}.` : "."),
        accio: `Feu-ne una junts, pas a pas${e.pas ? `, fixant-vos en ${e.pas}` : ""}.`,
      };
    } else if (i.deixem) {
      const d = i.deixem;
      const mostra = d.mostra
        ? ` Una resposta seva: a ${d.mostra.eq} va escriure x = ${d.mostra.escrit} (és x = ${d.mostra.bo}).`
        : "";
      m = {
        tipus: "encallat",
        motiu:
          `Dos dies seguits amb «Ho deixem per avui» a «${d.nom}»: ${d.bones} de ${d.fetes} ben fetes` +
          (d.error ? `; ${d.error}.` : ".") +
          mostra,
        accio: `Feu-ne una junts, pas a pas${d.error ? "" : ", i mireu on s'encalla"}.`,
      };
    } else if (i.encallat)
      m = {
        tipus: "encallat",
        motiu: "Les darreres sessions, cap tanda amb un 80 % ben fet.",
        accio: "Parla-hi: mireu junts on s'encalla.",
      };
    else if (i.rebutjades && i.rebutjades.n >= NO_PER_A_DILLUNS) {
      const a = i.rebutjades.activitats[0];
      m = {
        tipus: "araNo",
        motiu:
          `Ha dit «Ara no» ${i.rebutjades.n} vegades en dues setmanes` +
          (a && a.n > 1 ? `, sobretot a «${a.nom}».` : "."),
        accio: "Pregunta-li què li costa i mireu-ho junts.",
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
  const ORDRE = { encallat: 0, araNo: 1, absent: 2, acabat: 3, rapid: 4 };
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
};

/**
 * The class summary as CSV («;» as separator, as a Catalan spreadsheet expects). «Curs» only when some student's code
 * says it: the first day does not ask the course (David's decision), and older codes may.
 */
export function resumCsv(files) {
  const ambCurs = files.some(({ inf }) => inf.curs);
  const cap = [
    "Alumne",
    ...(ambCurs ? ["Curs"] : []),
    "Sessions",
    "Dies",
    "Regularitat %",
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
    "Falsa seguretat",
    "Es valora per sota",
    "«Ara no» (14 dies)",
  ];
  const linies = files.map(({ nom, inf }) => {
    const t = inf.temporada || {};
    return [
      nom,
      ...(ambCurs ? [inf.curs] : []),
      inf.sessions,
      inf.dies,
      inf.regularitat.pct,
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
      (inf.calibratge || { falsa: [] }).falsa.length,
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
 * Which codes are the same student. The teacher keeps every chapter's code, so one student may come
 * several times; and two students may come under the same label (two «Marc», or two e-mails that both begin «Aquí
 * tens el meu codi:»). So codes are grouped by their history (model.mateixAlumne: a session start time in common),
 * whatever their labels; only codes with no start times at all (sessions without `inici`, or none yet)
 * fall back to the label, with a notice. Each student's report uses the code with the most recent work: its last
 * session's day, then its number of sessions, and that code's label. Two reports with the same label: the second is
 * «Marc (2)»; a label that came with two different students is said in `avisos`.
 * trobats: [{ nom, codi }]; models: decoded models in the same order (null: a code that cannot be read).
 * → { alumnes: [{ nom, index, de }] (index of the code to use, de = how many codes of this student), avisos: [text] }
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

/**
 * retorn(inf, nom) → a short paragraph of feedback for one student (David, 2026-12-17: the teacher should not have to
 * read between the lines): steadiness, level, questions well done and one thing to do, by fixed rules (no AI). The
 * page shows it editable, with «Copia»; the details stay below. Texts not yet put to David's sentence review.
 */
export function retorn(inf, nom) {
  const f = [];
  const reg = inf.regularitat ? inf.regularitat.pct : null;
  if (reg !== null && reg !== undefined)
    f.push(
      reg >= 80
        ? `${nom} hi treballa amb molta constància (${reg} % dels dies de classe).`
        : reg >= 50
          ? `${nom} hi treballa amb força regularitat (${reg} % dels dies de classe).`
          : `${nom} hi entra poc (${reg} % dels dies de classe).`
    );
  const t = inf.temporada;
  const quiet = t && Number.isInteger(t.guany) && t.guany < 25 && inf.sessions >= 5;
  if (t && Number.isInteger(t.nivell))
    f.push(
      ((t.corregit ?? t.nivellInicial) === t.nivell
        ? `A ${t.tema} es manté al nivell ${t.nivell} (de ${t.maxim})`
        : `A ${t.tema} ha passat del nivell ${t.corregit ?? t.nivellInicial} al ${t.nivell} (de ${t.maxim})`) +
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
  f.push(
    t && t.nivell === t.maxim
      ? "Ja pot passar a un tema nou o a problemes més difícils."
      : quiet
        ? "Proposa-li repassar el seu nivell amb tu i fer sessions curtes cada dia."
        : reg !== null && reg < 50
          ? "Recorda-li que n'hi ha prou amb 15 minuts, tres dies per setmana."
          : "Que continuï així."
  );
  return f.join(" ");
}
