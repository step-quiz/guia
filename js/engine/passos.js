/**
 * js/engine/passos.js — the plan of a chapter (ARCHITECTURE.md §4.1, §5; David's decisions). The table of steps
 * (`PASSOS`: what each step of content/dialogs/capitol.json offers) and `planifica`, which picks the activity of a step;
 * with them the minutes of the day (`quedenTandes`), the quiet day (`diaTranquil`), the maintenance visits
 * (`MANTENIMENT`), the level the first chapter repeats (`repetit`), a set that did better (`millora`) and a level's
 * worked examples (`pissarres`). The top of the dependency graph of the season's modules: it imports dies.js, base.js,
 * tanca.js, desviacions.js, repas.js and reptes.js; temporada.js re-exports every public name, so the rest of the code
 * keeps taking them from there.
 * Pure: no DOM, no storage, no clock; the day comes from outside ("YYYY-MM-DD").
 */
import { entre } from "./dies.js?v=134";
import {
  CALC_VEGADES,
  darrera,
  encaraNo,
  fet,
  fetAbans,
  maxim,
  nivellActual,
  nivellPartida,
  tandesAvui,
} from "./base.js?v=134";
import { capitolDe } from "./tanca.js?v=134";
import {
  desviacio,
  encallat,
  fluixes,
  SESSIONS_FLUIXES,
  TANDES_EMBRANZIDA,
  TANDES_FLUIXES,
} from "./desviacions.js?v=134";
import { plaRepas, repasFetAvui, repasPendent } from "./repas.js?v=134";
import { acompanyant, enPausa, escalfament } from "./reptes.js?v=134";

// Days between two "YYYY-MM-DD", by the civil calendar (dies.js: the engine never uses the clock's objects).
const dies = entre;
/** The minutes still free today: the ones the student chose, less the ones really used (usats). */
const resten = (model) => ((model.avui && model.avui.minutes) || 15) - ((model.avui && model.avui.usats) || 0);
/** About a set's minutes (the labels say «uns 8 minuts»): the day keeps one for what goes with the topic. */
const MINUTS_TANDA = 8;

/**
 * Whether today's minutes still allow another set of questions: by the minutes really used, not by a number of sets
 * per minutes chosen (David's decision: with 15 minutes, a set announced as 8 and done in 2 must not end the session): while there are minutes left the plan goes on, and an activity that does not fit is not started (§5.2,
 * conversation.js noFits).
 */
export const quedenTandes = (model) => resten(model) > 0;

/**
 * The steps of a chapter (content/dialogs/capitol.json, nodes of type "pla"):
 *   resolucio  «Mira com es resol» of the level, the first time the level is the level of the day (not seen yet)
 *   reveure    «Mira com es resol» of the level, again (after a set that went badly)
 *   practica   a set of the level
 *   seguent    a set of the next level (after a set that went well)
 *   consolida  the topic's review worksheet, once a season, from level `desDe` on, in sessions of `minuts`
 *   prova      the level test of the topic (`prova`) at chapter 0, before any chapter: where the season starts
 *              (content/dialogs/primer-dia.json; no skills: it measures the level, `zero`)
 *   final      the level test of the topic (`prova`) in the season's last chapter, or once every level is mastered:
 *              the end of the season (step 5)
 *   desvia     a set of the prerequisite while a detour is under way (desviacio)
 *   calc       a calc worksheet of a level mastered this season (`calc`), after the day's plan, before the review
 *   baixa      a set of the level just below, when the level stalls and the one below is known only from the start
 *              (≤ nivellPartida, never shown by a set): the test may have placed the student too high; once a level a
 *              season (temporada.baixats); before comprova
 *   comprova   a set of the level's prerequisite (`prerequisit` in temes.json), when the level stalls: its last
 *              TANDES_FLUIXES sets went below 80 %; once a level a season (temporada.comprovats)
 *   embranzida one step back for momentum: TANDES_EMBRANZIDA weak sets in a row on the level, a short set of the
 *              level below; once a level a season (a done entry marks it, `embranzida: n`); after comprova (A4)
 *   exit       3 questions of a mastered step when the day's last set went badly, before the close (A3 + E2)
 *   repas      the spaced review of a mastered level that is due (repasPendent), at the END of the chapter, after the
 *              day's plan, at most one a session; neither the day's sets nor the minutes chosen limit it (David:
 *              «sempre que toqui»): it is 3 equations, not one of the day's sets
 * Sets of questions are limited by the minutes chosen today: one per 15 minutes. A plan of comprova or desvia
 * carries `nom`: the prerequisite's words for the student ({prerequisit}). The order of the steps at the start of a
 * chapter is the dialog's: final → desvia → baixa → comprova → embranzida → resolucio (content/dialogs/capitol.json).
 */
// What each step of the chapters' plan offers (a table, one function per step). Each gets
// { model, t, escala, n, nivell, tanda, pla } and gives a plan, or null (nothing to offer at this step).
/**
 * «Tema acabat» (audit B1, David's decision): every level mastered, no new season opens by itself; each visit is
 * maintenance (content/dialogs/manteniment.json): the spaced review that is due, and the problems worksheet if it was
 * not done in the last DIES_PROBLEMES days; nothing due → the visit ends at once.
 */
export const MANTENIMENT = new Set(["mRepas", "mProblemes"]);
export const DIES_PROBLEMES = 7;
const PASSOS = {
  mRepas: ({ model, escala, pla, R }) => {
    if (repasFetAvui(model, R)) return null;
    const r = repasPendent(model, escala, model.avui && model.avui.day);
    return r ? plaRepas(model, escala, r, pla, R) : null;
  },
  mProblemes: ({ model, escala, pla }) => {
    const l = escala.nivells.find((x) => x.n === maxim(escala));
    const dia = model.avui && model.avui.day;
    if (!l || !l.practica || !dia) return null;
    const fets = (model.sessions || []).concat(model.avui ? [model.avui] : []);
    if (
      fets.some(
        (s) => s.day && dies(s.day, dia) < DIES_PROBLEMES && (s.done || []).some((d) => d.resource === l.practica)
      )
    )
      return null;
    return pla(l.practica, l.n, l.skills);
  },
  resolucio: ({ model, n, nivell, pla, repetit }) => {
    // the level repeated at the season's start (repeteixDarrer) was passed in the test: no «Mira com es resol»
    if (!nivell || !nivell.resolucio || repetit) return null;
    // shown the first time the level is the level of the day, even if «el pas següent» already tried it: the
    // condition is «this worked example not seen this season», not «no evidence yet» (review «Coherència», R1). A
    // level may list several (Potències' step 1: product, quotient, power of a power; R2): the first one not seen yet,
    // one a day
    const r = pissarres(nivell).find((id) => !fet(model, id));
    return r ? pla(r, n, nivell.skills) : null;
  },
  // after a set that went badly: the first worked example of the level not seen yet, else its first one
  reveure: ({ model, n, nivell, pla }) => {
    const ps = nivell ? pissarres(nivell) : [];
    return ps.length ? pla(ps.find((id) => !fet(model, id)) || ps[0], n, nivell.skills) : null;
  },
  practica: ({ model, escala, n, nivell, tanda, pla, repetit }) => {
    if (!nivell || !nivell.practica || (repetit && prouDUnaTanda(model, escala, nivell)) || !tanda()) return null;
    return pla(nivell.practica, n, nivell.skills);
  },
  seguent: ({ model, t, escala, n, tanda, pla, R }) => {
    const l2 = escala.nivells.find((l) => l.n === n + 1);
    if (!l2 || enPausa(t, escala, l2.n)) return null; // not the level that waits for a yes
    // a student whose last SESSIONS_FLUIXES sessions had no good set: the day of the first «Molt bé!» ends on it, not
    // on a step not worked yet (review «L'Aran i la coherència tutorial», A3, David 2026-12-19)
    if (encallat(model.sessions, R, escala.prova, SESSIONS_FLUIXES)) return null;
    return l2.practica && tanda() ? pla(l2.practica, n + 1, l2.skills) : null;
  },
  // the skill that goes with the ladder (`acompanya`): first when it is the student's priority,
  // after the day's plan (if the minutes allow a set) when it is not; once a day; not once mastered
  acompanyaAbans: ({ model, t, escala, tanda, pla }) =>
    t.prioritat && t.prioritat.r === "acompanya" ? acompanyant(model, escala, tanda, pla) : null,
  acompanyaDespres: ({ model, t, escala, tanda, pla }) =>
    !t.prioritat || t.prioritat.r !== "acompanya" ? acompanyant(model, escala, tanda, pla) : null,
  // chapter 0: the topic's level test, its starting level (no skills: it measures, as the final test does)
  prova: ({ escala, pla }) => (escala.prova ? pla(escala.prova, 0, []) : null),
  // the season's last chapter, or every level already mastered: the level test again, once
  final: ({ model, t, escala, n, pla }) => {
    const c = capitolDe(t, (model.avui && model.avui.day) || t.inici);
    const darrer = t.capitols && c && c.n >= t.capitols && t.fets.length >= t.capitols - 1;
    if (t.provaFinal || !escala.prova || !(darrer || n > maxim(escala))) return null;
    // no skills: the test measures the level (nivellFinal), as in chapter 0, and is no set of the levels: were its
    // overall score to become ok/gap on all five levels' skills (conversation.efectesDe), a test of 3/4 (level 1
    // passed, level 2 failed) would wipe the mastery of levels 3 and 4 just before the final level is set.
    return pla(escala.prova, n, []);
  },
  consolida: ({ model, escala, n, tanda, pla }) => {
    const c = escala.consolida;
    if (!c || n < c.desDe || ((model.avui && model.avui.minutes) || 0) < c.minuts || fet(model, c.recurs) || !tanda())
      return null;
    return pla(c.recurs, n);
  },
  repas: ({ model, t, escala, pla, R }) => {
    const dia = (model.avui && model.avui.day) || t.inici;
    if (repasFetAvui(model, R)) return null;
    if (t.tria && t.tria.day === dia && t.tria.r === "nou") return null; // «Un pas nou»: no review today
    const r = repasPendent(model, escala, dia);
    // `suposat`: the check of a level the level test only assumed (audit E2): always operacions
    if (!r) return null;
    return r.suposat ? { ...pla(r.recurs, r.nivell, r.skills), suposat: true } : plaRepas(model, escala, r, pla, R);
  },
  // «Un repàs» at the day's choice: a review now, at the start, even if none is due yet
  repasAra: ({ model, t, escala, pla, R }) => {
    if (repasFetAvui(model, R)) return null;
    const r = repasPendent(model, escala, (model.avui && model.avui.day) || t.inici, true);
    return r ? plaRepas(model, escala, r, pla, R) : null;
  },
  // the warm-up (escalfament, E5): 2 multiple-choice questions of a mastered level before the day's plan, now and then
  escalfa: (args) => {
    const { model, t, escala, pla, R } = args;
    // not before the season's last level test: that chapter is the test
    if (PASSOS.final(args)) return null;
    const e = escalfament(model, escala, R, (model.avui && model.avui.day) || t.inici);
    return e ? { ...pla(e.recurs, e.nivell, []), escalfa: true } : null;
  },
  baixa: ({ model, t, escala, n, nivell, tanda, pla }) => {
    // the level stalls and the one below was only assumed from the start: check that one first
    const sota = escala.nivells.find((l) => l.n === n - 1);
    if (!nivell || !sota || sota.n < 1 || sota.n > nivellPartida(t) || !sota.practica || !tanda()) return null;
    if (desviacio(model) || (t.baixats || []).includes(sota.n) || fluixes(model, nivell) < TANDES_FLUIXES) return null;
    if (sota.skills.some((s) => ((model.skills[s] && model.skills[s].ev) || []).some((e) => e.r === "ok"))) return null;
    return pla(sota.practica, sota.n, sota.skills);
  },
  comprova: ({ model, t, escala, n, nivell, tanda, pla, R }) => {
    // the level stalls: check the skill below it, unless a detour is under way, the level was checked this season,
    // or the prerequisite's last set went well already
    if (!nivell || !nivell.prerequisit || !tanda() || desviacio(model) || (t.comprovats || []).includes(n)) return null;
    if (fluixes(model, nivell) < TANDES_FLUIXES) return null;
    const r = R.get(nivell.prerequisit);
    if (!r || r.skills.every((s) => darrera(model, s) === "ok")) return null;
    const p = pla(nivell.prerequisit, n, r.skills);
    return p && { ...p, nom: (escala.prerequisits || {})[nivell.prerequisit] || "" };
  },
  // two days with «Ho deixem per avui» on the level (TANDES_EMBRANZIDA weak sets in a row): one step back, a short
  // set of the level below (its `repas`, 3 questions, else its practice) «per agafar embranzida», once a level a
  // season (review «L'Aran i la coherència tutorial», A4, David 2026-12-19). Not during a detour, not when «baixa»
  // already went to that level this season; after a detour from this level, only the sets since it began count. Its
  // evidence is a review's (conversation: 3 of 3 ok, 2 of 3 hold, less gap: the step below is the level of the day)
  embranzida: ({ model, t, n, nivell, escala, tanda, pla }) => {
    const sota = escala.nivells.find((l) => l.n === n - 1);
    if (!nivell || !sota || sota.n < 1 || !tanda() || desviacio(model) || (t.baixats || []).includes(sota.n))
      return null;
    const recurs = sota.repas || sota.practica;
    if (!recurs) return null;
    const d = t.desviacio && t.desviacio.nivell === n ? t.desviacio.des : "";
    if (fluixes(model, nivell, d) < TANDES_EMBRANZIDA) return null;
    const fets = [...(model.sessions || []).filter((s) => s.temporada === t.n), model.avui || {}];
    if (fets.some((s) => (s.done || []).some((x) => x.embranzida === n))) return null;
    return { ...pla(recurs, sota.n, sota.skills), embranzida: n };
  },
  // a calc worksheet of a level mastered (`calc` in temes.json; percentatges, David's decision): the lowest one not
  // done yet, so that they come in the steps' order, at most one a session. calc returns nothing: Maryam asks whether it was done, and after
  // «Encara no» it is offered once more (CALC_VEGADES), then dropped. Not a set: it needs no `tanda`.
  calc: ({ model, escala, n, pla, R }) => {
    if (((model.avui && model.avui.done) || []).some((d) => R.get(d.resource) && R.get(d.resource).role === "calc"))
      return null;
    const mestre = (l) => l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
    const ls = escala.nivells.filter(
      (l) => l.calc && l.n < n && mestre(l) && !fet(model, l.calc) && encaraNo(model, l.calc) < CALC_VEGADES
    );
    return ls.length ? pla(ls[0].calc, ls[0].n, []) : null;
  },
  // the day's last set went badly: three questions of a step already mastered, before «Com t'ha anat?», so the
  // session ends on something the student can do (review «L'Aran i la coherència tutorial», A3 and E2). The highest
  // mastered step below the level of the day with a review set (`repas`, 3 questions); no skills: it ends the day, it
  // measures nothing (a weak one must not take a mastered step away). Not after a good set, not twice a day.
  exit: ({ model, escala, n, pla, R }) => {
    const done = (model.avui && model.avui.done) || [];
    const ambNota = done.filter((d) => Array.isArray(d.preguntes) && d.preguntes.length && !d.atzar);
    const darrera = ambNota[ambNota.length - 1];
    if (!darrera || darrera.resource === escala.prova) return null;
    if (darrera.preguntes.filter((p) => p.bona).length / darrera.preguntes.length >= 0.8 - 1e-9) return null;
    if (done.some((d) => d.exit)) return null;
    const mestre = (l) =>
      l.skills.length && l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
    const avui = new Set(done.map((d) => d.resource));
    const ls = escala.nivells.filter((l) => l.n >= 1 && l.n < n && l.repas && R.get(l.repas) && mestre(l));
    const l = ls.reverse().find((x) => !avui.has(x.repas)) || ls[0];
    return l ? { ...pla(l.repas, l.n, []), exit: true } : null;
  },
  desvia: ({ model, tanda, pla }) => {
    const d = desviacio(model);
    const p = d && tanda() ? pla(d.recurs, d.nivell, d.skills) : null;
    return p && { ...p, nom: d.nom };
  },
};

/**
 * A topic with `repeteixDarrer` (temes.json; every topic since version 98, review «L'Aran i la coherència tutorial» A1;
 * Percentatges' alone before): the season's first chapter starts by practising the level the test placed
 * (nivellPartida), not the one above it, so the student begins with a success. Only in chapter 1, and only while that
 * level was not practised on an earlier day of the season; then the usual rule (the level above every mastered one).
 * Not when the test left no doubt about that level (`segurALaProva`) and there is a level above to go to: asking it
 * again would only repeat the test (David's decision). With none above (the last step, or one that waits for a yes) it
 * is repeated, but in one set (`PASSOS.practica`). → the level to repeat, or 0.
 */
export function repetit(model, escala, n0) {
  const t = model.temporada;
  const p = nivellPartida(t);
  if (!escala.repeteixDarrer || p < 1 || n0 !== p + 1) return 0;
  const c = capitolDe(t, (model.avui && model.avui.day) || t.inici);
  if (!c || c.n !== 1) return 0;
  const l = escala.nivells.find((x) => x.n === p);
  // the whole of chapter 1's day works on it, as on any chapter's level: its set, then «el pas següent» (p + 1)
  if (!l || !l.practica || fetAbans(model, l.practica)) return 0;
  const damunt = escala.nivells.find((x) => x.n === p + 1);
  if (damunt && damunt.practica && !enPausa(t, escala, damunt.n) && segurALaProva(model, escala, p)) return 0;
  return p;
}

/**
 * Whether the season's level tests leave no doubt about level `p`: at least two of its questions, every one of them well
 * done at the first attempt (so no spare either). One question (Percentatges' steps 4 and 6) is too little to skip the
 * repetition (David's decision), and so is a test whose questions the model no longer has.
 */
function segurALaProva(model, escala, p) {
  const des = model.temporada.inici;
  const fets = (model.sessions || []).filter((s) => s.day >= des).flatMap((s) => s.done || []);
  if (model.avui && !model.avui.fi) fets.push(...(model.avui.done || []));
  const qs = fets
    .filter((d) => d.resource === escala.prova && !d.atzar)
    .flatMap((d) => d.preguntes || [])
    .filter((q) => q.nivell === p);
  return qs.length >= 2 && qs.every((q) => q.bona && q.intents === 1);
}

/**
 * A repeated level the test left no doubt about (so there was none above to go to, `repetit`) takes one set: once
 * today's went well, no «una altra tanda» of it. A weak one may still be done again («repeteix»).
 */
function prouDUnaTanda(model, escala, nivell) {
  const d = ((model.avui && model.avui.done) || []).filter((x) => x.resource === nivell.practica && x.preguntes).pop();
  if (!d || !d.preguntes.length) return false;
  const be = d.preguntes.filter((q) => q.bona).length / d.preguntes.length >= 0.8 - 1e-9;
  return be && segurALaProva(model, escala, nivell.n);
}

/**
 * A2 (review «L'Aran i la coherència tutorial», version 99): the newest set with questions in `done` (one session's
 * activities, in order) against the one before it of the same activity (earlier in `done`, else in `sessions`, newest
 * first): its questions well done, when it did better. Sets at random, only reported, not finished, a level test and
 * the exit set do not count. → { abans, ara, total, totalAbans } | null
 */
export function millora(done, sessions, R, prova) {
  const compta = (d) =>
    d &&
    Array.isArray(d.preguntes) &&
    d.preguntes.length &&
    !d.atzar &&
    !d.parcial &&
    !d.exit &&
    d.font !== "alumne" &&
    d.resource !== prova &&
    R &&
    R.get(d.resource) &&
    R.get(d.resource).returns;
  const ds = (done || []).filter(compta);
  const ara = ds[ds.length - 1];
  if (!ara) return null;
  const abans =
    ds
      .slice(0, -1)
      .reverse()
      .find((d) => d.resource === ara.resource) ||
    (sessions || [])
      .slice()
      .reverse()
      .flatMap((s) => (s.done || []).filter(compta).reverse())
      .find((d) => d.resource === ara.resource);
  if (!abans) return null;
  const b = (d) => d.preguntes.filter((p) => p.bona).length;
  if (b(ara) / ara.preguntes.length <= b(abans) / abans.preguntes.length + 1e-9) return null;
  return { abans: b(abans), ara: b(ara), total: ara.preguntes.length, totalAbans: abans.preguntes.length };
}

/** A level's worked examples («Mira com es resol»): `resolucio` is one resource id or a list of them (R2). */
export const pissarres = (nivell) =>
  !nivell || !nivell.resolucio ? [] : Array.isArray(nivell.resolucio) ? nivell.resolucio : [nivell.resolucio];

/**
 * A quiet day (David's decision, review «Coherència», S2): the student's latest answer to «Com t'ha anat?» was «Ho he
 * trobat massa difícil», at most DIES_TRANQUIL days ago. Then a session keeps to two steps, the level of the day and
 * the review at the end: no «el pas següent» (the new step comes the next day, with its worked example), no review
 * worksheet, no calc worksheet and no warm-up. The analyser's «Es valora per sota» is the same answer with 80 % well done.
 */
export const DIES_TRANQUIL = 14;
const TREU_TRANQUIL = new Set(["seguent", "consolida", "calc", "escalfa"]);
export function diaTranquil(model) {
  const dia = model.avui && model.avui.day;
  const s = [...(model.sessions || [])].reverse().find((x) => x && x.feeling);
  return !!(dia && s && s.day && s.feeling === "dificil" && dies(s.day, dia) <= DIES_TRANQUIL);
}

export function planifica(model, pas, escala, R) {
  const t = model.temporada;
  // the maintenance visits of «tema acabat» (audit B1) have no season
  if ((!t && !MANTENIMENT.has(pas)) || !escala || !R) return null;
  if (!Object.hasOwn(PASSOS, pas)) throw new Error(`temporada: pas desconegut ${pas}`);
  if (TREU_TRANQUIL.has(pas) && diaTranquil(model)) return null;
  // a level that waits for the student's yes («Encara no» to its `pregunta`): the level below meanwhile
  const n0 = nivellActual(model, escala);
  const rep = t ? repetit(model, escala, n0) : 0;
  // the session's level of the day (conversation.ves keeps it at its first set): a set that has just mastered it does
  // not move the next step or the second set one level further (review «Coherència», S1)
  const dia = model.avui && Number.isInteger(model.avui.nivellDia) ? model.avui.nivellDia : null;
  const n =
    dia && (pas === "seguent" || pas === "practica") ? dia : rep ? rep : t && enPausa(t, escala, n0) ? n0 - 1 : n0;
  const pla = (id, nv, skills) => {
    const r = R.get(id);
    if (!r) return null;
    return {
      resource: id,
      nivell: nv,
      skills: skills || r.skills,
      ...(r.opcions ? { opcions: true } : {}),
      label: r.label || null, // the level test has none: its card says only «D'acord»
      minutes: r.minutes,
      returns: !!r.returns,
      purpose: r.returns ? "practice" : "explain",
    };
  };
  return PASSOS[pas]({
    model,
    t,
    escala,
    n,
    repetit: !!rep,
    nivell: escala.nivells.find((l) => l.n === n),
    tanda: () =>
      quedenTandes(model, R) &&
      !reserva(
        model,
        t,
        escala,
        pas,
        R,
        escala.nivells.find((l) => l.n === n)
      ),
    pla,
    R,
  });
}

/**
 * David's «si li queden minuts, fa una tanda de l'altra»: when what goes with the ladder comes after the plan (it is not
 * the priority), the day's last set is kept for it; the ladder's further sets (the next step, the review sheet, a
 * second set) do not take it.
 */
function reserva(model, t, escala, pas, R, nivell) {
  const a = escala.acompanya;
  const feta = (id) => ((model.avui && model.avui.done) || []).some((d) => d.resource === id);
  // only the ladder's further sets: the next step, the review sheet, a second set of the level (never its first)
  if (!a || !["seguent", "consolida", "practica"].includes(pas)) return false;
  if (pas === "practica" && !(nivell && nivell.practica && feta(nivell.practica))) return false;
  if (t.prioritat && t.prioritat.r === "acompanya") return false;
  if (a.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return false;
  if (feta(a.practica)) return false;
  // the last set that fits today (by the minutes left) is kept for it
  return tandesAvui(model, R) >= 1 && resten(model) < 2 * MINUTS_TANDA;
}
