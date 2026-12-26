/**
 * js/engine/base.js — a topic's levels, the start of a season and what has been done in it (ARCHITECTURE.md §4.1).
 * The leaf of the season modules (imports only model.js); temporada.js re-exports its public names. Pure.
 */
import { copia } from "./model.js?v=160";

export const DURADES = [6, 9, 12];

/**
 * The highest level n whose skills of levels 1..n are all mastered (0: none). With `desDe` (the season's start), the levels
 * up to it count as known, since they are never practised.
 */
export function nivellConegut(model, escala, desDe = 0) {
  let n = desDe;
  for (const nivell of escala.nivells) {
    if (nivell.n <= desDe) continue;
    const totes = nivell.skills.every((id) => model.skills[id] && model.skills[id].st === "mastered");
    if (!totes) break;
    n = nivell.n;
  }
  return n;
}

export const maxim = (escala) => Math.max(...escala.nivells.map((l) => l.n));

/** What measures where a topic starts, by its id: the level test («….prova») and the flexible first activity («….primera»). */
export const esMesura = (id) => /\.(prova|primera)$/.test(id || "");

export function comenca(model, tema, day) {
  const m = copia(model);
  m.temporada = {
    // never a number already used: a paused season taken up again leaves the history out of order
    n: Math.max(0, ...(m.historial || []).map((h) => h.n)) + 1,
    tema,
    inici: day,
    // chapter 0: { day } once the level test is done; { day, passos, mirats, explicacions } after a flexible first activity
    zero: null,
    capitols: null, // 6 | 9 | 12, chosen after chapter 0
    nivellInicial: null,
    nivellFinal: null,
    maxim: null,
    fets: [], // the chapters: [{ day, minuts, talls }] (talls: director's cuts that day)
  };
  return m;
}

/** The steps the student already did before any explanation: the first ones in a row that came out, or that they said. */
const sabia = (passos) => {
  const i = passos.findIndex((p) => p !== "surt" && p !== "diu");
  return i < 0 ? passos.length : i;
};

/**
 * The start of the season. `primera` (io/retorn.js): the flexible first activity teaches on its way, so the teacher's
 * figure is what came out before any explanation (David's decision) and Maryam starts from `partida`, the step before
 * the one to work on.
 */
export function fixaInicial(model, nivell, escala, day, primera = null) {
  const m = copia(model);
  const t = m.temporada;
  const conegut = nivellConegut(model, escala);
  t.zero = { day };
  t.maxim = maxim(escala);
  t.nivellInicial = Math.max(primera ? sabia(primera.passos) : nivell, conegut);
  if (primera) {
    t.partida = Math.max(nivell, conegut);
    const { passos, mirats, explicacions } = primera;
    Object.assign(t.zero, { passos, mirats }, explicacions.length ? { explicacions } : {});
  }
  return m;
}

/** What the flexible first activity saw of level `n` («surt», «recuperat», «diu»…); undefined without one. */
export const vistAlPrincipi = (t, n) => (t && t.zero && t.zero.passos ? t.zero.passos[n - 1] : undefined);

/** Whether level `n` is where it left the student, and the last they said of its explanation was «Encara no ho veig clar». */
export function noHoVeia(t, n) {
  const dits = ((t && t.zero && t.zero.explicacions) || []).filter((x) => x.pas === n);
  return vistAlPrincipi(t, n) === "treball" && dits.length > 0 && dits.at(-1).diu === "encaraNo";
}

/** Questions per level of the level test (operacions js/equacions/prova-nivell.js PER_NIVELL): fewer say too little. */
export const PER_NIVELL_PROVA = 3; // David's decision: 3 a level, 15 in all

/**
 * The second chance (David's decision): a question not well done is followed by a spare of the same level, and the test
 * stops at the second one not well done; a test has its levels' questions + RESERVA_PROVA.
 */
export const RESERVA_PROVA = 1;

/**
 * The level the test reached: every level from 1, PER_NIVELL_PROVA questions each, or a topic's `provaEscala` ({ passos,
 * perPas }): only those levels, and an untested level passes with the next tested one (David's decision).
 * «No recordo res» (David's decision): a skipped question (`norecorda`) is no mistake and says nothing. When two skips
 * end the test is the activity's business (operacions js/prova-reserva.js): the questions it went on with all count.
 */
export function nivellDeProva(preguntes, provaEscala) {
  const per = new Map();
  let errades = 0;
  for (const p of preguntes || []) {
    if (!Number.isInteger(p.nivell) || p.norecorda) continue;
    if (!p.bona && ++errades > RESERVA_PROVA) break;
    if (!per.has(p.nivell)) per.set(p.nivell, []);
    if (p.bona) per.get(p.nivell).push(p);
  }
  const passos = provaEscala && Array.isArray(provaEscala.passos) ? provaEscala.passos : null;
  // perPas: one number for every level tested, or one per level (Percentatges: 2 for steps 2 and 3, David's decision)
  const quants = (i) =>
    !passos
      ? PER_NIVELL_PROVA
      : Array.isArray(provaEscala.perPas)
        ? provaEscala.perPas[i] || 1
        : provaEscala.perPas || 1;
  let n = 0;
  // a level passes with perPas of its questions well done (the spare among them)
  for (let i = 0; passos ? i < passos.length : per.has(i + 1); i++) {
    const l = passos ? passos[i] : i + 1;
    if ((per.get(l) || []).length < quants(i)) break;
    n = l;
  }
  return n;
}

export function recomana(nivell, max) {
  const falten = max - nivell;
  if (falten <= 0) return null;
  return falten <= 2 ? 6 : falten <= 4 ? 9 : 12;
}

export function durada(model, n) {
  if (!DURADES.includes(n)) throw new Error(`temporada: ${n} capítols no és una durada`);
  const m = copia(model);
  m.temporada.capitols = n;
  return m;
}

/** An activity really done: «No ho he pogut veure» (answer "no") is not one. */
export const feta = (d) => d && d.answer !== "no";

/**
 * The start Maryam works from: `corregit` when «baixa» showed the first one too high, else `partida` (a flexible first
 * activity), else the test's `nivellInicial`. Apart from `nivellInicial`, the teacher's figure, which is never lost.
 */
export function nivellPartida(t) {
  return (t && [t.corregit, t.partida, t.nivellInicial].find(Number.isInteger)) || 0;
}

/** The level the gain counts from: the teacher's figure, or the corrected start (after a flexible first activity, the lower of them). */
export function nivellGuany(t) {
  if (!Number.isInteger(t.corregit)) return t.nivellInicial;
  return Number.isInteger(t.partida) ? Math.min(t.nivellInicial, t.corregit) : t.corregit;
}

/**
 * A level taken as known (≤ `des`) whose last set or review went badly: it alone is worked again, the levels above stay
 * (David's decision). It closes with its next good set. → the lowest such level, or 0.
 */
export function forat(model, escala, des) {
  const l = escala.nivells.find(
    (x) => x.n >= 1 && x.n <= des && x.skills.length && x.skills.every((s) => darrera(model, s) === "gap")
  );
  return l ? l.n : 0;
}

/** The step the teacher's link sent a season under way to (mouAlPas), until a set of it goes well from that day on; or 0. */
function pasDelDocent(model, escala) {
  const e = model.temporada && model.temporada.enllac;
  const l = e && escala.nivells.find((x) => x.n === e.nivell);
  if (!l) return 0;
  const be = (s) => ((model.skills[s] && model.skills[s].ev) || []).some((x) => x.r === "ok" && x.day >= e.day);
  return l.skills.every(be) ? 0 : l.n;
}

/** The teacher's link, opened with the season already past its level test: it goes on at step `n` (David's decision). */
export function mouAlPas(model, n, day) {
  const m = copia(model);
  Object.assign(m.temporada, { corregit: n - 1, enllac: { nivell: n, day }, perEncarrec: true, desviacio: null });
  if (m.avui) delete m.avui.nivellDia;
  return m;
}

export function nivellActual(model, escala) {
  const des = nivellPartida(model.temporada);
  const docent = pasDelDocent(model, escala);
  if (docent) return docent;
  return forat(model, escala, des) || Math.max(nivellConegut(model, escala), nivellConegut(model, escala, des)) + 1;
}

/** The start of the topic's season under way, or of its latest one: the levels taken as known without practising them. */
function partidaDelTema(model, escala) {
  const t = model.temporada;
  if (t && t.tema === escala.id && t.zero) return nivellPartida(t);
  return nivellPartida((model.historial || []).filter((h) => h.tema === escala.id).at(-1));
}

/** The highest level known: the ones mastered by sets, on top of those the topic's last level test took as known. */
export const nivellSabut = (model, escala) =>
  Math.max(nivellConegut(model, escala), nivellConegut(model, escala, partidaDelTema(model, escala)));

/** The highest level of topic `escala` the student is known to have reached, in any season (a topic's `requereix` asks it). */
export function nivellAssolit(model, escala) {
  if (!escala) return 0;
  const nivells = [nivellConegut(model, escala)];
  const t = model.temporada;
  if (t && t.tema === escala.id && t.zero) nivells.push(nivellConegut(model, escala, nivellPartida(t)));
  for (const h of model.historial || [])
    if (h.tema === escala.id) nivells.push(nivellPartida(h), Number.isInteger(h.nivellFinal) ? h.nivellFinal : 0);
  return Math.max(...nivells);
}

/**
 * Whether a finished session (or a done item of `totsFets`) belongs to season t: by the season number it carries; older
 * ones, without it, by day. The day alone mixes up the two seasons of the day one closes and the next starts.
 */
export const deLaTemporada = (s, t) =>
  Number.isInteger(s.temporada) ? s.temporada === t.n : s.day >= t.inici && (!t.fi || s.day <= t.fi);

/** Whether an activity done today is the season's: «Canviar de tema» marks (`temporada`) those done before it. */
export const delTemaAra = (model) => (d) =>
  !Number.isInteger(d.temporada) || !model.temporada || d.temporada === model.temporada.n;

/** Today's activities of the season under way. */
export const fetsAvui = (model) => ((model.avui && model.avui.done) || []).filter(delTemaAra(model));

/** What was done in the finished sessions of the season under way (in every one with no season), oldest first, with its day. */
const fetsAbans = (model) =>
  (model.sessions || []).flatMap((s) =>
    (s.done || [])
      .map((d) => ({ ...d, day: s.day, temporada: d.temporada ?? s.temporada }))
      .filter((d) => !model.temporada || deLaTemporada(d, model.temporada))
  );

/** Everything done in the season under way, today's session included while it lasts. */
export const fetsTemporada = (model) => fetsAbans(model).concat(model.avui && !model.avui.fi ? fetsAvui(model) : []);

/** Whether a resource was done in this season, today included. */
export function fet(model, resource) {
  // «No ho he pogut veure» does not count as seen
  return fetsTemporada(model).some((d) => d.resource === resource && feta(d));
}

/** How many times this season the student answered «Encara no» to a resource that does not return. */
export function encaraNo(model, resource) {
  return fetsTemporada(model).filter((d) => d.resource === resource && d.answer === "no").length;
}

/** A calc worksheet is offered at most this many times a season (then dropped, David's decision). */
export const CALC_VEGADES = 2;

/** Whether a resource was done in this season before today (today's session left out). */
export function fetAbans(model, resource) {
  const avui = model.avui && model.avui.day;
  return fetsAbans(model).some((d) => d.day !== avui && d.resource === resource && feta(d));
}

/** Today's sets (resources that return); a visit with too few questions (`parcial`) joins the next one. */
export function tandesAvui(model, R) {
  // neither a spaced review (`repas`: it comes on top, at the end) nor a set answered at random (`atzar`) is one
  // since `desDe`: the sets after the first day's handover to the chapters
  const fets = ((model.avui && model.avui.done) || []).slice((model.avui && model.avui.desDe) || 0);
  return fets
    .filter(delTemaAra(model))
    .filter(
      (d) => !d.parcial && !d.atzar && R && R.get(d.resource) && R.get(d.resource).returns && !R.get(d.resource).repas
    ).length;
}

/** The last evidence on a skill ("ok" | "hold" | "learn" | "gap"), or null. */
export const darrera = (model, s) => {
  const ev = (model.skills[s] && model.skills[s].ev) || [];
  return ev.length ? ev[ev.length - 1].r : null;
};

/** Every activity done, the earlier sessions' and today's, oldest first. */
export const totsFets = (model) =>
  (model.sessions || [])
    .concat(model.avui ? [model.avui] : [])
    .flatMap((s) => (s.done || []).map((d) => ({ ...d, day: s.day, temporada: d.temporada ?? s.temporada })));

/** Today's questions of sets: not those answered at random nor the level test's. → { bones, total } */
export function fetAvui(model) {
  const ps = ((model.avui && model.avui.done) || [])
    .filter((d) => Array.isArray(d.preguntes) && !d.atzar && !esMesura(d.resource))
    .flatMap((d) => d.preguntes);
  return { bones: ps.filter((p) => p.bona).length, total: ps.length };
}

export function novetats(t, escala, model) {
  if (!t || !escala || !Number.isInteger(t.nivellFinal)) return [];
  const des = nivellPartida(t); // the levels the student really gained: from the corrected start, if «baixa» corrected it
  // only levels shown by sets (mastered), never by the final test alone (David's decision): a lucky test of
  // two or three equations a level announced «Això ja ho saps fer: …» what a weak student could not do
  const mostrat = (l) => !model || l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
  return escala.nivells.filter((l) => l.n > des && l.n <= t.nivellFinal && l.nom && mostrat(l)).map((l) => l.nom);
}

/** Evidence of a level ≥ 1 already: a new season skips the level test and starts from what the sets showed. */
export function jaSap(model, escala) {
  return (
    !!escala &&
    escala.nivells.some(
      (l) => l.n >= 1 && l.skills.some((s) => ((model.skills[s] && model.skills[s].ev) || []).some((e) => e.r === "ok"))
    )
  );
}

/** Every level of the topic known (problems included): «tema acabat». Not while one of them has to be worked again. */
export const totDominat = (model, escala) =>
  !!escala && nivellSabut(model, escala) >= maxim(escala) && !forat(model, escala, partidaDelTema(model, escala));
