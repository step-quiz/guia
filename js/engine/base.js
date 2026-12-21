/**
 * js/engine/base.js — the levels of a topic, the start of a season and the queries on what has been done in it
 * (ARCHITECTURE.md §4.1). The leaf of the season engine: it imports nothing but model.js, and every other module of the
 * season (tanca, desviacions, repas, reptes, passos) builds on it. temporada.js re-exports its public names, so the rest
 * of the code keeps taking every season helper from there; the names exported here that temporada.js does not
 * re-export (`feta`, `fet`, `fetAbans`, `encaraNo`, `darrera`, `totsFets`, `tandesAvui`) are for the engine's own modules.
 * Pure: no DOM, no storage, no clock; the day comes from outside ("YYYY-MM-DD").
 */
import { copia } from "./model.js?v=137";

export const DURADES = [6, 9, 12];

/**
 * The highest level n such that every skill of levels 1..n is mastered (0: none). With `desDe`, the levels up to it
 * count as known (the season's starting level: the level test placed the student there, and those levels are never
 * practised), so the result is `desDe` plus the levels above it mastered one after another. Without it, a student who
 * started at level ≥ 1 never got past the level just above the start (levels 1..start are never mastered). The level of
 * a chapter is «the first level above the starting level and every mastered level».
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

export function comenca(model, tema, day) {
  const m = copia(model);
  const anteriors = m.historial || [];
  m.temporada = {
    n: anteriors.length ? anteriors[anteriors.length - 1].n + 1 : 1,
    tema,
    inici: day,
    zero: null, // chapter 0: { day } once the level test is done
    capitols: null, // 6 | 9 | 12, chosen after chapter 0
    nivellInicial: null,
    nivellFinal: null,
    maxim: null,
    fets: [], // the chapters: [{ day, minuts, talls }] (talls: director's cuts that day)
  };
  return m;
}

export function fixaInicial(model, nivell, escala, day) {
  const m = copia(model);
  const t = m.temporada;
  t.zero = { day };
  t.maxim = maxim(escala);
  t.nivellInicial = Math.max(nivell, nivellConegut(model, escala));
  return m;
}

/** Questions per level of the level test (operacions js/equacions/prova-nivell.js PER_NIVELL): fewer say too little. */
export const PER_NIVELL_PROVA = 3; // David's decision: 3 a level, 15 in all

/**
 * The second chance (every topic, David's decision): a question not well done does not stop
 * the test; the next one is a spare of the same level (operacions js/prova-reserva.js), and the test stops at the
 * second one not well done. So a level passes with its questions WELL DONE (the spare among them), and the test's
 * size is its levels' questions + RESERVA_PROVA (temes.json's tests open with `totaloperations` = that).
 */
export const RESERVA_PROVA = 1;

/**
 * The level the test reached. By default (the equations' test) it tests every level from 1, PER_NIVELL_PROVA
 * questions each. A topic may say otherwise with `provaEscala: { passos, perPas }` (temes.json): only those levels
 * are tested, `perPas` questions each, and a level left untested counts as passed once the next tested one passes
 * (percentatges: steps 2, 3, 5, 6, one problem each, so passing 3 places at 3 and passing 5 also gives 4, David's decision).
 * A level passes with perPas questions well done; questions after the (RESERVA_PROVA + 1)th not well done are not
 * read (the sibling stops there).
 */
export function nivellDeProva(preguntes, provaEscala) {
  const per = new Map();
  let errades = 0;
  for (const p of preguntes || []) {
    if (!Number.isInteger(p.nivell)) continue;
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
 * The start Maryam works from: the level test's figure
 * (`nivellInicial`, which the teacher sees and the gain is measured from), unless a set of «baixa» showed it too high:
 * then the corrected one (`corregit`). Two fields, not one: were «baixa» to overwrite nivellInicial, the test's figure
 * would be lost and the gain would grow.
 */
export function nivellPartida(t) {
  if (!t) return 0;
  return Number.isInteger(t.corregit) ? t.corregit : t.nivellInicial || 0;
}

export function nivellActual(model, escala) {
  return Math.max(nivellConegut(model, escala), nivellConegut(model, escala, nivellPartida(model.temporada))) + 1;
}

/**
 * The highest level of topic `escala` that Maryam knows the student reached, whichever season it was in: its levels
 * mastered by sets (from level 1), the start of a season of it (its level test, or the start «baixa» corrected) and
 * the levels mastered above it, and the level a closed season of it reached at its end. 0 if none. A topic's
 * `requereix` (content/temes.json: Sistemes once the equations with parentheses, Equacions level 4) asks it.
 */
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

/** The finished sessions of the season under way (every one with no season). */
const sessionsDeLaTemporada = (model) =>
  (model.sessions || []).filter((s) => !model.temporada || deLaTemporada(s, model.temporada));

/** Whether a resource was done in this season, today included. */
export function fet(model, resource) {
  const totes = sessionsDeLaTemporada(model).flatMap((s) => s.done || []);
  if (model.avui && !model.avui.fi) totes.push(...(model.avui.done || []));
  // «No ho he pogut veure» does not count as seen
  for (let i = totes.length - 1; i >= 0; i--) if (!feta(totes[i])) totes.splice(i, 1);
  return totes.some((d) => d.resource === resource);
}

/** How many times this season the student answered «Encara no» to a resource that does not return. */
export function encaraNo(model, resource) {
  const totes = sessionsDeLaTemporada(model).flatMap((s) => s.done || []);
  if (model.avui && !model.avui.fi) totes.push(...(model.avui.done || []));
  return totes.filter((d) => d.resource === resource && d.answer === "no").length;
}

/** A calc worksheet is offered at most this many times a season (then dropped, David's decision). */
export const CALC_VEGADES = 2;

/** Whether a resource was done in this season before today (today's session left out). */
export function fetAbans(model, resource) {
  const avui = model.avui && model.avui.day;
  return sessionsDeLaTemporada(model)
    .filter((s) => s.day !== avui)
    .some((s) => (s.done || []).some((d) => d.resource === resource && feta(d)));
}

/**
 * The sets of questions done today (resources that return): 15 minutes → 1, 30 → 2, 45 → 3. A visit that brought
 * too few questions (`parcial`: «Amb tan pocs exercicis…») is not a set: its questions join the next visit.
 */
export function tandesAvui(model, R) {
  // neither a spaced review (`repas`: it comes on top, at the end) nor a set answered at random (`atzar`) is one
  // since `desDe`: the sets after the first day's handover to the chapters
  const fets = ((model.avui && model.avui.done) || []).slice((model.avui && model.avui.desDe) || 0);
  return fets.filter(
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
    .flatMap((s) => (s.done || []).map((d) => ({ ...d, day: s.day, temporada: s.temporada })));

/**
 * The questions of today's sets: every question that came back today, but not those of a set
 * answered at random, nor the level test's (they measure, they are not practice). → { bones, total }
 */
export function fetAvui(model, escala) {
  const prova = escala && escala.prova;
  const ps = ((model.avui && model.avui.done) || [])
    .filter((d) => Array.isArray(d.preguntes) && !d.atzar && d.resource !== prova)
    .flatMap((d) => d.preguntes);
  return { bones: ps.filter((p) => p.bona).length, total: ps.length };
}

export function novetats(t, escala, model) {
  if (!t || !escala || !Number.isInteger(t.nivellFinal)) return [];
  const des = nivellPartida(t); // the levels the student really gained: from the corrected start, if «baixa» corrected it
  // only levels shown by sets (mastered), never by the final test alone (David's decision): a lucky test of
  // two or three equations a level announced «Ara ja resols …» what a weak student could not do
  const mostrat = (l) => !model || l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
  return escala.nivells.filter((l) => l.n > des && l.n <= t.nivellFinal && l.nom && mostrat(l)).map((l) => l.nom);
}

/**
 * Evidence of the topic's levels already: a skill of a level ≥ 1 with an «ok». Then a new season does not
 * take the level test again: it starts from what the sets showed (nivellConegut).
 */
export function jaSap(model, escala) {
  return (
    !!escala &&
    escala.nivells.some(
      (l) => l.n >= 1 && l.skills.some((s) => ((model.skills[s] && model.skills[s].ev) || []).some((e) => e.r === "ok"))
    )
  );
}

/** Every level of the topic mastered (problems included): «tema acabat». */
export const totDominat = (model, escala) => !!escala && nivellConegut(model, escala) >= maxim(escala);
