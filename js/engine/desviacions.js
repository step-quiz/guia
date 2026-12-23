/**
 * js/engine/desviacions.js — the stalled level and the detours (ARCHITECTURE.md §4.1, David's decision). Imports only
 * model.js and base.js; temporada.js re-exports its names. Pure.
 */
import { copia } from "./model.js?v=154";
import { deLaTemporada, nivellPartida, totsFets } from "./base.js?v=154";

/**
 * A stalled level (TANDES_FLUIXES sets below 80 % in a row) checks its prerequisite (comprova); below 80 % a detour starts:
 * the prerequisite's sets until it is mastered or DIES_DESVIACIO days of it have passed (days, not chapters, so a
 * student never stays in it for ever), then the level again (David's decision).
 */
export const TANDES_FLUIXES = 3;
export const DIES_DESVIACIO = 3;
/** Two days with «Ho deixem per avui» on a level (two weak sets each): one step back, «embranzida». */
export const TANDES_EMBRANZIDA = 4;

/** How many sets in a row, the latest ones, went below 80 % on a level (gap evidence at the end of each skill's). */
export function fluixes(model, nivell, desDe = "") {
  // a level with no skills has no sets to count (Math.min() of nothing would be Infinity: «stalled» at once)
  if (!(nivell.skills || []).length) return 0;
  return Math.min(
    ...nivell.skills.map((s) => {
      const ev = (model.skills[s] && model.skills[s].ev) || [];
      let k = 0;
      for (let i = ev.length - 1; i >= 0 && ev[i].r === "gap" && (!desDe || ev[i].day > desDe); i--) k++;
      return k;
    })
  );
}

/**
 * The detour under way: { nivell, recurs, skills, nom, des } while its prerequisite is not mastered and it has been
 * practised on fewer than DIES_DESVIACIO days after the day it started (evidence on its skills); else null.
 */
export function desviacio(model) {
  const t = model.temporada;
  const d = t && t.desviacio;
  if (!d) return null;
  if (d.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return null;
  const practicats = new Set(
    d.skills.flatMap((s) =>
      ((model.skills[s] && model.skills[s].ev) || []).filter((e) => e.day > d.des).map((e) => e.day)
    )
  );
  return practicats.size >= DIES_DESVIACIO ? null : d;
}

/**
 * The prerequisite's set of «comprova» has come back: below 80 % (`desvia`) a detour starts; either way, the level is
 * checked for this season. `pla` is the plan that came back (model.convo.pla).
 */
export function comprovat(model, pla, desvia, day) {
  const m = copia(model);
  const t = m.temporada;
  t.comprovats = [...(t.comprovats || []), pla.nivell];
  if (desvia)
    t.desviacio = { nivell: pla.nivell, recurs: pla.resource, skills: pla.skills, nom: pla.nom || "", des: day };
  return m;
}

/**
 * A topic's quick detour (`centesimes`): a set with the ÷100 code at least `minim` times starts the detour to its
 * micro-activity at once; once a season, never during another detour nor from a detour, test or review set.
 */
export function centesimes(model, escala, R, codes, nivell, day) {
  const t = model.temporada;
  const c = escala && escala.centesimes;
  if (!t || !c || t.centesimes || desviacio(model) || ((codes || {})[c.codi] || 0) < c.minim) return model;
  const r0 = R && R.get(c.recurs);
  if (!r0) return model;
  // the level's own prerequisite when it works on the same skill (Percentatges: the hundredths inside a calculation for steps 1–2, the factor of a price for the variations), else the topic's resource
  const l = escala.nivells.find((x) => x.n === nivell);
  const propi = l && l.prerequisit && R.get(l.prerequisit);
  const recurs = propi && r0.skills.every((s) => propi.skills.includes(s)) ? l.prerequisit : c.recurs;
  const r = R.get(recurs);
  const m = copia(model);
  m.temporada.centesimes = day;
  m.temporada.desviacio = {
    nivell,
    recurs,
    skills: r.skills,
    nom: (escala.prerequisits || {})[recurs] || "",
    des: day,
  };
  return m;
}

/**
 * «baixa» came back: below 80 % the test placed the student too high, so the start goes down (`corregit`); the test's
 * own figure stays, and the gain is measured from it (David's decision).
 */
export function baixat(model, pla, baixa) {
  const m = copia(model);
  const t = m.temporada;
  t.baixats = [...(t.baixats || []), pla.nivell];
  if (baixa && nivellPartida(t) >= pla.nivell) t.corregit = pla.nivell - 1;
  return m;
}

/** `errorsOpcions`: the same code in `minim` multiple-choice questions this season starts its prerequisite's detour, once a code. */
export function errorOpcions(model, escala, R, nivell, day) {
  const t = model.temporada;
  const c = escala && escala.errorsOpcions;
  if (!t || !c || !R || desviacio(model)) return model;
  const vistos = {};
  for (const d of totsFets(model)) {
    const r = R.get(d.resource);
    if (!r || !r.opcions || !d.day || !deLaTemporada(d, t) || !Array.isArray(d.preguntes)) continue;
    for (const p of d.preguntes) for (const k of new Set(p.codis || [])) vistos[k] = (vistos[k] || 0) + 1;
  }
  const fets = t.errorsOpcions || [];
  for (const [codi, recurs] of Object.entries(c.prerequisits || {})) {
    const r = R.get(recurs);
    if ((vistos[codi] || 0) < c.minim || fets.includes(codi) || !r) continue;
    if (r.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) continue;
    const m = copia(model);
    m.temporada.errorsOpcions = [...fets, codi];
    m.temporada.desviacio = {
      nivell,
      recurs,
      skills: r.skills,
      nom: (escala.prerequisits || {})[recurs] || "",
      des: day,
      codi,
    };
    return m;
  }
  return model;
}

/** A student stuck (David's decision): the last SESSIONS_ENCALLAT sessions with sets, none ≥ 80 %; the teacher is told. */
export const SESSIONS_ENCALLAT = 4;
/** The last sessions without a good set that keep «el pas següent» away. */
export const SESSIONS_FLUIXES = 2;
export function encallat(sessions, R, prova, quantes = SESSIONS_ENCALLAT) {
  const tanda = (d) => {
    const r = R && R.get && R.get(d.resource);
    return (
      Array.isArray(d.preguntes) &&
      d.preguntes.length &&
      !d.atzar &&
      d.resource !== prova &&
      !/\.prova$/.test(d.resource || "") && // never a level test, also once its season is closed
      r &&
      r.returns &&
      !r.repas
    );
  };
  const amb = (sessions || []).filter((s) => !s.resum && (s.done || []).some(tanda));
  if (amb.length < quantes) return false;
  return amb
    .slice(-quantes)
    .every(
      (s) =>
        !(s.done || []).some((d) => tanda(d) && d.preguntes.filter((p) => p.bona).length / d.preguntes.length >= 0.8)
    );
}
