/**
 * js/engine/passos.js — the plan of a chapter (ARCHITECTURE.md §4.1, §5, David's decision): the steps (`PASSOS`) and
 * `planifica`, which picks a step's activity, with the day's minutes, the quiet day and the maintenance visits. Top of
 * the season modules' import graph; temporada.js re-exports its names. Pure; the day comes from outside.
 */
import { entre as dies } from "./dies.js?v=174";
import {
  CALC_VEGADES,
  darrera,
  encaraNo,
  esMesura,
  fet,
  fetAbans,
  fetsAvui,
  fetsTemporada,
  maxim,
  nivellActual,
  nivellPartida,
  noHoVeia,
  vistAlPrincipi,
  tandesAvui,
  totsFets,
} from "./base.js?v=174";
import { capitolDe } from "./tanca.js?v=174";
import {
  desviacio,
  encallat,
  fluixes,
  SESSIONS_FLUIXES,
  TANDES_EMBRANZIDA,
  TANDES_FLUIXES,
} from "./desviacions.js?v=174";
import { notaRepas, plaRepas, repasFetAvui, repasPendent } from "./repas.js?v=174";
import { acompanyant, enPausa, escalfament } from "./reptes.js?v=174";
import { perPracticar } from "./indicacio.js?v=174";

/** The minutes still free today: the ones the student chose, less the ones really used (usats). */
const resten = (model) => ((model.avui && model.avui.minutes) || 15) - ((model.avui && model.avui.usats) || 0);
/** About a set's minutes (the labels say «uns 8 minuts»): the day keeps one for what goes with the topic. */
const MINUTS_TANDA = 8;
/** «Quanta estona…?» already answered today (before «Canviar de tema»), and a set still fits: it is not asked again (David's decision). */
export const minutsDits = (model) => !!(model.avui && model.avui.minutes) && resten(model) >= MINUTS_TANDA;

/**
 * Whether today's minutes still allow another set: by the minutes really used, not by a count of sets (a set announced
 * as 8 minutes and done in 2 must not end the session, David's decision).
 */
export const quedenTandes = (model) => resten(model) > 0;

/**
 * The steps of a chapter ("pla" nodes of content/dialogs/capitol.json), each → a plan or null: resolucio / reveure
 * («Mira com es resol», first time / again), practica, seguent, consolida (the review worksheet, once a season), prova /
 * final (the topic's level test: chapter 0 / the season's end), desvia (a detour's prerequisite), calc, baixa (the level
 * below, once a level a season, when the start may be too high), comprova (the prerequisite, after TANDES_FLUIXES weak
 * sets), embranzida (one step back after TANDES_EMBRANZIDA weak sets), exit (3 mastered questions after a bad last set)
 * and repas (the spaced review that is due, at the end, never limited by the minutes: David's decision). The order at the
 * start of a chapter is the dialog's.
 */
// What each step of the chapters' plan offers (a table, one function per step). Each gets
// { model, t, escala, n, nivell, tanda, pla } and gives a plan, or null (nothing to offer at this step).
/** «Tema acabat» (David's decision): every level mastered; each visit is maintenance: the due review and the problems. */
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
  resolucio: ({ model, t, n, nivell, pla, esRepetit }) => {
    // the level repeated at the season's start (repeteixDarrer) was passed in the test: no «Mira com es resol»
    if (!nivell || !nivell.resolucio || esRepetit) return null;
    // the first time the level is the day's level, even if «el pas següent» tried it, unless the flexible first activity
    // has already explained it (not when the student still did not see it: its `mirats`) or saw it come out, with no set
    // of it since (every step came out, and the problems wait for a yes); several boards: one a day
    const ps = pissarres(nivell);
    const jaTreballat = treballat(model, nivell);
    const vista =
      ((t.zero && t.zero.mirats) || []).includes(n) ||
      (!jaTreballat && ["surt", "recuperat"].includes(vistAlPrincipi(t, n)));
    const r = (!vista && ps.find((id) => !fet(model, id))) || (promesa(model, nivell) ? ps[0] : null);
    if (!r) return null;
    const com = jaTreballat ? { tornat: true } : noHoVeia(t, n) ? { noHoVeia: true } : {};
    return { ...pla(r, n, nivell.skills), ...com };
  },
  // after a set that went badly: the first worked example of the level not seen yet, else its first one
  reveure: ({ model, n, nivell, pla }) => {
    const ps = nivell ? pissarres(nivell) : [];
    return ps.length ? pla(ps.find((id) => !fet(model, id)) || ps[0], n, nivell.skills) : null;
  },
  practica: ({ model, n, nivell, tanda, pla, esRepetit }) => {
    if (!nivell || !nivell.practica || (esRepetit && prouDUnaTanda(model, nivell)) || !tanda()) return null;
    return pla(nivell.practica, n, nivell.skills);
  },
  seguent: ({ model, t, escala, n, tanda, pla, R }) => {
    // after a level worked again below the start (base.forat): the step the student had reached, not the next one up
    const l2 = escala.nivells.find(
      (l) => l.n === (n <= nivellPartida(t) ? Math.max(n + 1, nivellActual(model, escala)) : n + 1)
    );
    if (!l2 || enPausa(t, escala, l2.n)) return null; // not the level that waits for a yes
    // a student whose last SESSIONS_FLUIXES sessions had no good set: the day of the first «Molt bé!» ends on it, not
    // on a step not worked yet (David's decision)
    if (encallat(model.sessions, R, escala.prova, SESSIONS_FLUIXES)) return null;
    const p = l2.practica && tanda() ? pla(l2.practica, l2.n, l2.skills) : null;
    const abans = totsFets(model).filter(
      (d) => d.resource === l2.practica && d.tast && (d.preguntes || []).length && d.day < model.avui.day
    );
    const torna = abans.length ? (ben(abans.at(-1)) ? "be" : "mal") : null; // tried another day: its text says so
    return p && { ...p, tast: true, ...(torna ? { torna } : {}) };
  },
  // the skill that goes with the ladder (`acompanya`): first when it is the student's priority,
  // after the day's plan (if the minutes allow a set) when it is not; once a day; not once mastered
  acompanyaAbans: ({ model, t, escala, tanda, pla }) =>
    t.prioritat && t.prioritat.r === "acompanya" ? acompanyant(model, escala, tanda, pla) : null,
  acompanyaDespres: ({ model, t, escala, tanda, pla }) =>
    !t.prioritat || t.prioritat.r !== "acompanya" ? acompanyant(model, escala, tanda, pla) : null,
  // chapter 0: the topic's flexible first activity (`primera`) or its level test: where to start (no skills: it measures,
  // as the final test does)
  prova: ({ escala, pla }) => {
    const id = escala.primera ? escala.primera.recurs : escala.prova;
    return id ? pla(id, 0, []) : null;
  },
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
    // `suposat`: the check of a level the level test only assumed: always operacions
    if (!r) return null;
    return r.suposat ? { ...pla(r.recurs, r.nivell, r.skills), suposat: true } : plaRepas(model, escala, r, pla, R);
  },
  // «Un repàs» at the day's choice: a review now, at the start, even if none is due yet
  repasAra: ({ model, t, escala, pla, R }) => {
    if (repasFetAvui(model, R)) return null;
    const r = repasPendent(model, escala, (model.avui && model.avui.day) || t.inici, true);
    return r ? plaRepas(model, escala, r, pla, R) : null;
  },
  // the warm-up (escalfament): 2 multiple-choice questions of a mastered level before the day's plan, now and then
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
  // two days of weak sets on the level (TANDES_EMBRANZIDA): a short set of the level below, once a level a season
  // (David's decision); not during a detour nor after «baixa»; its evidence is a review's
  embranzida: ({ model, t, n, nivell, escala, tanda, pla }) => {
    const sota = escala.nivells.find((l) => l.n === n - 1);
    if (!nivell || !sota || sota.n < 1 || !tanda() || desviacio(model) || (t.baixats || []).includes(sota.n))
      return null;
    const recurs = sota.repas || sota.practica;
    if (!recurs) return null;
    const d = t.desviacio && t.desviacio.nivell === n ? t.desviacio.des : "";
    if (fluixes(model, nivell, d) < TANDES_EMBRANZIDA) return null;
    if (fetsTemporada(model).some((x) => x.embranzida === n)) return null;
    return { ...pla(recurs, sota.n, sota.skills), embranzida: n };
  },
  // a calc worksheet of a level mastered (`calc` in temes.json, percentatges, David's decision): the lowest one not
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
  // the day's last set went badly: three questions of a mastered step, so the session ends on a success; it measures
  // nothing (no skills), once a day
  exit: ({ model, escala, n, pla, R }) => {
    const done = fetsAvui(model);
    const ambNota = done.filter((d) => Array.isArray(d.preguntes) && d.preguntes.length && !d.atzar);
    const ultima = ambNota[ambNota.length - 1];
    if (!ultima || esMesura(ultima.resource)) return null;
    // a review is judged as when it came back (conversation.ajuntaPreguntes)
    const r = R.get(ultima.resource);
    const ps = ultima.preguntes;
    const nota = r && r.repas ? notaRepas(ps) : ps.filter((p) => p.bona).length / ps.length;
    if (nota >= 0.8 - 1e-9) return null;
    if (done.some((d) => d.exit)) return null;
    const mestre = (l) =>
      l.skills.length && l.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered");
    const avui = new Set(done.map((d) => d.resource));
    const ls = escala.nivells.filter((l) => l.n >= 1 && l.n < n && l.repas && R.get(l.repas) && mestre(l));
    const l = ls.reverse().find((x) => !avui.has(x.repas)) || ls[0];
    return l ? { ...pla(l.repas, l.n, []), exit: true } : null;
  },
  // what the teacher's instruction asks to practise: a base, or the activity where the slip of the example came
  indicacio: ({ model, escala, pla, R }) => {
    const x = perPracticar(model, escala);
    const p = x && R.get(x.recurs) && pla(x.recurs, x.nivell);
    return p && { ...p, ...(x.nom ? { nom: x.nom } : {}) };
  },
  desvia: ({ model, tanda, pla }) => {
    const d = desviacio(model);
    const p = d && tanda() ? pla(d.recurs, d.nivell, d.skills) : null;
    return p && { ...p, nom: d.nom };
  },
};

/**
 * `repeteixDarrer`: chapter 1 practises the level the test placed, so the season starts with a success, unless the test
 * left no doubt about it (`segurALaProva`) and the step above can be taken (David's decision). After a flexible first activity,
 * only when every step came out and the ladder has none above them: it ends with a success, and what it saw is not asked
 * again. → the level to repeat, or 0.
 */
export function repetit(model, escala, n0) {
  const t = model.temporada;
  const p = nivellPartida(t);
  // a start the teacher's link gave is where the teacher wants it, and a finished topic taken up again (`torna`) starts
  // at the step to work: no level is repeated below it
  if (!escala.repeteixDarrer || t.perEncarrec || t.torna || p < 1 || n0 !== p + 1) return 0;
  const vistos = t.zero && t.zero.passos;
  if (vistos && Math.min(n0 - 1, vistos.length) < maxim(escala)) return 0;
  const c = capitolDe(t, (model.avui && model.avui.day) || t.inici);
  if (!c || c.n !== 1) return 0;
  const l = escala.nivells.find((x) => x.n === p);
  // the whole of chapter 1's day works on it, as on any chapter's level: its set, then «el pas següent» (p + 1)
  if (!l || !l.practica || fetAbans(model, l.practica)) return 0;
  const damunt = escala.nivells.find((x) => x.n === p + 1);
  if (damunt && damunt.practica && !enPausa(t, escala, damunt.n) && segurALaProva(model, p)) return 0;
  return p;
}

/** Whether the season's level tests leave no doubt about level `p`: ≥ 2 of its questions, all well done at the first attempt. */
function segurALaProva(model, p) {
  const qs = fetsTemporada(model)
    .filter((d) => esMesura(d.resource) && !d.atzar)
    .flatMap((d) => d.preguntes || [])
    .filter((q) => q.nivell === p);
  return qs.length >= 2 && qs.every((q) => q.bona && q.intents === 1);
}

/** A repeated level the first day left no doubt about takes one set: once today's went well, no «una altra tanda». */
function prouDUnaTanda(model, nivell) {
  const d = ((model.avui && model.avui.done) || []).filter((x) => x.resource === nivell.practica && x.preguntes).pop();
  if (!d || !d.preguntes.length) return false;
  const be = d.preguntes.filter((q) => q.bona).length / d.preguntes.length >= 0.8 - 1e-9;
  return be && (segurALaProva(model, nivell.n) || vistAlPrincipi(model.temporada, nivell.n) === "surt");
}

const ben = (d) => d.preguntes.filter((p) => p.bona).length / d.preguntes.length >= 0.8 - 1e-9;
/** A set of the level itself: not a taste of the next step, nor one at random or left halfway. */
const seva = (nivell) => (d) =>
  (d.resource === nivell.practica || d.resource === nivell.repas) &&
  Array.isArray(d.preguntes) &&
  d.preguntes.length > 0 &&
  !d.tast &&
  !d.atzar &&
  !d.parcial;
/** Whether the student has already worked on the level (its board is no «pas nou»). */
const treballat = (model, nivell) => totsFets(model).some(seva(nivell));
/** «A la propera sessió ho tornarem a mirar pas a pas» (dialog node `deixem`): the last day's sets of the level all went
 * badly, so this one opens with its worked example, once. */
function promesa(model, nivell) {
  const dia = model.avui && model.avui.day;
  if (!dia || fetsAvui(model).some((d) => pissarres(nivell).includes(d.resource) || seva(nivell)(d))) return false;
  const abans = (model.sessions || []).filter((s) => s.day && s.day < dia);
  const darrer = abans.length ? abans.at(-1).day : null;
  const ds = abans
    .filter((s) => s.day === darrer)
    .flatMap((s) => (s.done || []).filter((d) => d.resource === nivell.practica && seva(nivell)(d)));
  return ds.length > 0 && !ds.some(ben);
}

/** The newest set in `done` against the previous one of the same activity, when it did better. → { abans, ara, total, totalAbans } | null */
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
    !esMesura(d.resource) &&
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

/** A level's worked examples («Mira com es resol»): `resolucio` is one resource id or a list of them. */
export const pissarres = (nivell) =>
  !nivell || !nivell.resolucio ? [] : Array.isArray(nivell.resolucio) ? nivell.resolucio : [nivell.resolucio];

/**
 * A quiet day (David's decision): «Ho he trobat massa difícil» at most DIES_TRANQUIL days ago. The session keeps to the
 * day's level and the review: no next step, no worksheets, no warm-up.
 */
export const DIES_TRANQUIL = 14;
const TREU_TRANQUIL = new Set(["seguent", "consolida", "calc", "escalfa"]);
export function diaTranquil(model) {
  const dia = model.avui && model.avui.day;
  const s = [...(model.sessions || [])].reverse().find((x) => x && x.feeling);
  if (!(dia && s && s.day && s.feeling === "dificil" && dies(s.day, dia) <= DIES_TRANQUIL)) return false;
  // the quiet days end with the first later session (today's included) with a set well done (David's decision): the weekly close
  // comes every 7 days, so «massa difícil» every week would otherwise keep a student quiet for ever
  return ![...(model.sessions || []), model.avui].some((x) => x && x.day > s.day && (x.done || []).some(benFeta));
}

/** A set that shows a day went well: ≥ 3 questions, ≥ 80 % right; not a review, a level test, a set done at random
 * nor the exit set that ends a weak day. */
export const benFeta = (d) =>
  Array.isArray(d.preguntes) &&
  d.preguntes.length >= 3 &&
  !d.atzar &&
  !d.exit &&
  !esMesura(d.resource) &&
  !/\.repas$|^repas\.q\./.test(d.resource || "") &&
  d.preguntes.filter((p) => p.bona).length / d.preguntes.length >= 0.8 - 1e-9;

export function planifica(model, pas, escala, R) {
  const t = model.temporada;
  // the maintenance visits of «tema acabat» have no season
  if ((!t && !MANTENIMENT.has(pas)) || !escala || !R) return null;
  if (!Object.hasOwn(PASSOS, pas)) throw new Error(`temporada: pas desconegut ${pas}`);
  if (TREU_TRANQUIL.has(pas) && diaTranquil(model)) return null;
  // a level that waits for the student's yes («Encara no» to its `pregunta`): the level below meanwhile
  const n0 = nivellActual(model, escala);
  const rep = t ? repetit(model, escala, n0) : 0;
  // the session's level of the day (conversation.ves keeps it at its first set): a set that has just mastered it does
  // not move the next step or the second set one level further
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
    esRepetit: !!rep,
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

/** When what goes with the ladder comes after the plan, the day's last set is kept for it (David's decision). */
function reserva(model, t, escala, pas, R, nivell) {
  const a = escala.acompanya;
  const feta = (id) => ((model.avui && model.avui.done) || []).some((d) => d.resource === id);
  // only the ladder's further sets: the next step, the review sheet, a second set of the level (never its first)
  if (!a || !["seguent", "consolida", "practica"].includes(pas)) return false;
  if (pas === "practica" && !(nivell && nivell.practica && feta(nivell.practica))) return false;
  if (t.prioritat && t.prioritat.r === "acompanya") return false;
  if (a.skills.every((s) => model.skills[s] && model.skills[s].st === "mastered")) return false;
  if (feta(a.practica)) return false;
  // the last set that fits today (by the minutes left) is kept for it, if it fits itself
  const r = R.get(a.practica);
  return tandesAvui(model, R) >= 1 && resten(model) < 2 * MINUTS_TANDA && (!r || resten(model) >= r.minutes);
}
