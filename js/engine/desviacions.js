/**
 * js/engine/desviacions.js — the stalled level and the detours (ARCHITECTURE.md §4.1; David's decisions). How many weak
 * sets a level has in a row (`fluixes`), the detour to a prerequisite under way (`desviacio`) and the ways it starts
 * (`comprovat`, `centesimes`, `errorOpcions`), the level below checked (`baixat`) and the student stuck (`encallat`).
 * Imports only model.js and base.js; temporada.js re-exports every public name, so the rest of the code keeps taking
 * them from there.
 * Pure: no DOM, no storage, no clock; the day comes from outside ("YYYY-MM-DD").
 */
import { copia } from "./model.js?v=107";
import { nivellPartida, totsFets } from "./base.js?v=107";

/**
 * Pedagogy step 2 (David's decision): when a level stalls, Maryam goes down to the skill below it.
 * The sets of the equations at step-quiz.net only tag equation errors (never integer ones), so the signal is the level
 * stalling, not an error code: TANDES_FLUIXES sets below 80 % in a row on it. Then one set of its prerequisite
 * (comprova); below 80 % a detour starts (desviacio): the next sets are the prerequisite's, until it is mastered (80 %
 * on two days, §5.1) or it has been practised on DIES_DESVIACIO days after the one the detour started (days, not
 * chapters: a student whose sessions do not count as chapters must not stay in the detour for ever), and then the
 * level again.
 */
export const TANDES_FLUIXES = 3;
export const DIES_DESVIACIO = 3;
/** Two days with «Ho deixem per avui» on a level (two weak sets each): one step back, «embranzida» (A4). */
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
 * A topic's quick detour (`centesimes` in temes.json; percentatges, David's decision): a set that brings the topic's
 * ÷100 code (`codi`) at least `minim` times starts a detour to its micro-activity (`recurs`) at once, without waiting
 * for TANDES_FLUIXES weak sets; the same detour as «comprova»'s (desviacio, DIES_DESVIACIO days). Once a season, never
 * while another detour is under way, never from a set of the detour itself, the level test or a review.
 * `codes`: the set's codes ({ CODE: times }); `nivell`: the level of the set's plan. The model as it was if not.
 */
export function centesimes(model, escala, R, codes, nivell, day) {
  const t = model.temporada;
  const c = escala && escala.centesimes;
  if (!t || !c || t.centesimes || desviacio(model) || ((codes || {})[c.codi] || 0) < c.minim) return model;
  const r0 = R && R.get(c.recurs);
  if (!r0) return model;
  // the level's own prerequisite when it works on the same skill (Percentatges: the hundredths inside a calculation
  // for steps 1–2, the factor of a price for the variations; review «Coherència», M4), else the topic's resource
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
 * The set of «baixa» (the level below a stalled one, known only from the start) has come back: below 80 % (`baixa`) the
 * test had placed the student too high, so the start Maryam works from goes down to just under that level (`corregit`,
 * nivellPartida) and the chapters work on it; either way it is checked for this season. The test's own figure
 * (nivellInicial) stays as it was: the teacher sees both («prova 3, corregit 2») and the gain is measured from the
 * test (David's decision).
 */
export function baixat(model, pla, baixa) {
  const m = copia(model);
  const t = m.temporada;
  t.baixats = [...(t.baixats || []), pla.nivell];
  if (baixa && nivellPartida(t) >= pla.nivell) t.corregit = pla.nivell - 1;
  return m;
}

/**
 * The error detector of the questions (E8; a topic's `errorsOpcions` { minim, prerequisits: { CODE: resource } }):
 * the same Maryam code in at least `minim` multiple-choice questions this season starts the detour to its
 * prerequisite at once, as `centesimes` does: once a code a season, never while another detour is under way, never
 * when the prerequisite is mastered already. The model as it was if not.
 */
export function errorOpcions(model, escala, R, nivell, day) {
  const t = model.temporada;
  const c = escala && escala.errorsOpcions;
  if (!t || !c || !R || desviacio(model)) return model;
  const vistos = {};
  for (const d of totsFets(model)) {
    const r = R.get(d.resource);
    if (!r || !r.opcions || !d.day || d.day < t.inici || !Array.isArray(d.preguntes)) continue;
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

/**
 * A student stuck (audit E4, David's decision): the last SESSIONS_ENCALLAT sessions with sets of questions, none of
 * them ≥ 80 % (sets of the chapters: not a review, not the level test, not answered at random). Sessions kept in
 * short (closed seasons) carry no detail and are left out. The teacher sees it in the analyser; the student is told to
 * show it to their teacher.
 */
export const SESSIONS_ENCALLAT = 4;
/** The last sessions without a good set that keep «el pas següent» away (A3, review «L'Aran i la coherència tutorial»). */
export const SESSIONS_FLUIXES = 2;
export function encallat(sessions, R, prova, quantes = SESSIONS_ENCALLAT) {
  const tanda = (d) => {
    const r = R && R.get && R.get(d.resource);
    return (
      Array.isArray(d.preguntes) && d.preguntes.length && !d.atzar && d.resource !== prova && r && r.returns && !r.repas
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
