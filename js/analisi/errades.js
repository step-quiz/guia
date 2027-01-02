/**
 * js/analisi/errades.js — where a student gets stuck, and out of how many times. Pure: no DOM.
 * In the equations, not only what went wrong: also what came out right, because the code lets every equation be written
 * again (js/analisi/equacions.js). A slip repeats (David's decision) when it came on two different days and it is not yet
 * right at the first attempt several times in a row; now and then is not a slip that repeats.
 */
import { entre } from "../engine/dies.js?v=174";
import { superadaEn } from "../engine/exits.js?v=174";
import { RESTA, esResta } from "../engine/equacio.js?v=174";
import { equacionsDe, oportunitats, queVaEscriure } from "./equacions.js?v=174";
import { DIES_ON, vocabulari } from "./informe.js?v=174";

/**
 * What one equation says of each slip and step: [tag, { falla, mostra? }]. Right (`falla: false`) only when the whole
 * equation came out and nothing was missed in that step: one left halfway says nothing of the steps never reached. `op`:
 * what it let the student miss, or null when the equation is not known (then only what went wrong is).
 */
function queDiu(p, op, V) {
  const errors = new Set(p.errors || []);
  const resta = (p.mostres || []).filter(esResta).at(-1);
  if (resta) errors.add(RESTA);
  const diu = [];
  const mostra = (tag) => (tag === RESTA ? resta : (p.mostres || []).filter((m) => m.etiqueta === tag).at(-1) || null);
  const neta = (tag) => op && op.has(tag) && p.encert;
  for (const tag of Object.keys(V.nomErrada))
    if (errors.has(tag)) diu.push([tag, { falla: true, mostra: mostra(tag) }]);
    else if (neta(tag) && !errors.has(V.pasDe[tag])) diu.push([tag, { falla: false }]);
  for (const pas of V.ordre) {
    // a step missed in a way that has no name; the ones with a name are told above
    const ambNom = Object.keys(V.nomErrada).some((t) => V.pasDe[t] === pas && errors.has(t));
    if (errors.has(pas)) {
      if (!ambNom) diu.push([pas, { falla: true, mostra: mostra(pas) }]);
    } else if (neta(pas)) diu.push([pas, { falla: false }]);
  }
  return diu;
}

/** The activities of some sessions, with their resource and their day; nothing of a set answered at random. */
const tandes = (sessions, R) =>
  sessions.flatMap((s) =>
    (s.resum || !s.day ? [] : s.done || [])
      .filter((d) => !d.atzar && (d.preguntes || []).length && R.get(d.resource))
      .map((d) => ({ d, r: R.get(d.resource), dia: s.day }))
  );

/**
 * The equations: tag → what happened with it, question after question, the oldest first: [{ dia, falla, segura, mostra? }].
 * `segura`: of a set whose equations are all known, so that the times it came out right are there too.
 */
export function historia(sessions, { R, passos }) {
  const V = vocabulari(passos);
  const per = new Map();
  for (const { d, r, dia } of tandes(sessions, R)) {
    if (r.act !== "equacions") continue;
    const eqs = equacionsDe(d, R);
    for (const [k, p] of d.preguntes.entries())
      for (const [tag, x] of queDiu(p, eqs && oportunitats(eqs[k]), V)) {
        if (!per.has(tag)) per.set(tag, []);
        per.get(tag).push({ dia, segura: !!eqs, ...x });
      }
  }
  return per;
}

/**
 * Overcome: right at the first attempt the last SEGUIDES times; two would take for overcome, 1 time out of 4, what is still
 * failed half of the times. MINIM: made less than this part of the times it could come, it says nothing. MEITAT: from here
 * on, serious: red in the teacher's table.
 */
export const SEGUIDES = 3;
export const MINIM = 0.2;
const MEITAT = 0.5;
export const greu = ({ falla, de }) => !!de && falla >= 2 && falla / de >= MEITAT;
/** «7/8», or «7×» when the times it could come are not known. */
export const vegades = ({ falla, de }) => (de ? `${falla}/${de}` : `${falla}×`);

/** How many times a slip came and, when it is known, out of how many: { falla, de }, `de` null when it is not. */
export function compta(fets) {
  const segurs = fets.filter((x) => x.segura);
  const bons = segurs.some((x) => x.falla) || segurs.length === fets.length ? segurs : null; // the level tests only say what went wrong
  return { falla: (bons || fets).filter((x) => x.falla).length, de: bons ? bons.length : null };
}

const diesAmb = (fets) => new Set(fets.filter((x) => x.falla).map((x) => x.dia)).size;
/**
 * Whether a slip repeats: on two different days, more than now and then, and not overcome yet. In the week that ends on
 * `fins`, a serious one is not overcome whatever came last.
 */
export function repeteix(fets, fins = null) {
  const { falla, de } = compta(fets);
  return diesAmb(fets) >= 2 && !superada(fets, fins) && (!de || falla / de >= MINIM);
}
/** Overcome: right the last SEGUIDES times, and not a serious one in the week that ends on `fins`. */
export function superada(fets, fins = null) {
  const ara = fins ? compta(fets.filter((x) => entre(x.dia, fins) < 7)) : null;
  return !fets.slice(-SEGUIDES).some((x) => x.falla) && !(ara && greu(ara));
}

/** The errors with a name of the other activities (content/errors.json), on two different days and not overcome. */
function altresErrors(sessions, { R, errors }) {
  const per = new Map(); // activity → its questions, each with its day
  for (const { d, r, dia } of tandes(sessions, R))
    if (r.act !== "equacions" && !r.opcions) {
      const clau = `${r.app}:${r.act}`;
      per.set(clau, (per.get(clau) || []).concat(d.preguntes.map((p) => ({ ...p, dia }))));
    }
  const llista = new Map();
  for (const ps of per.values())
    for (const codi of new Set(ps.flatMap((p) => p.codis || []))) {
      const seves = ps.filter((p) => (p.codis || []).includes(codi));
      const dies = new Set(seves.map((p) => p.dia)).size;
      if (dies < 2 || codi === "GEN_ALTRE" || !errors[codi] || superadaEn(ps, codi).superada) continue;
      llista.set(codi, {
        tag: codi,
        nom: errors[codi].nom,
        curt: errors[codi].nom,
        falla: seves.length,
        de: null,
        dies,
        exemple: null,
      });
    }
  return [...llista.values()].sort((a, b) => b.falla - a.falla);
}

/** A slip in words, without the step around it: «en treure denominadors, no multiplica tots els termes». */
function nomDe(tag, V) {
  const nom = V.nomErrada[tag];
  if (!nom) return `s'equivoca en ${V.nomPas[tag]}`;
  // (the names of the other steps already say where)
  return V.pasDe[tag] === "PAS_DENOMINADOR" ? `en ${V.nomPas.PAS_DENOMINADOR}, ${nom}` : nom;
}

/**
 * What repeats in the last DIES_ON days up to `fins`: [{ tag, pas?, nom, curt, falla, de, dies, mostra, exemple }]. The
 * equations first, and in them what is serious; then the more basic slip before (David's decision: the sign before the
 * denominators). `mostra`: the newest wrong answer as the code keeps it; `exemple`: the same, as an equation (queVaEscriure).
 */
export function encallades(sessions, ctx, fins) {
  const V = vocabulari(ctx.passos);
  const recents = sessions.filter((s) => s.day && s.day <= fins && entre(s.day, fins) < DIES_ON);
  const equacions = [...historia(recents, ctx)]
    .filter(([, fets]) => repeteix(fets, fins))
    .map(([tag, fets]) => {
      const m = fets
        .map((x) => x.mostra)
        .filter(Boolean)
        .at(-1);
      return {
        tag,
        pas: V.pasDe[tag] || tag,
        nom: nomDe(tag, V),
        curt: V.curt[tag] || nomDe(tag, V),
        ...compta(fets),
        dies: diesAmb(fets),
        mostra: m || null,
        exemple: m ? queVaEscriure(m) : null,
      };
    })
    .sort((a, b) => greu(b) - greu(a) || V.ordre.indexOf(b.pas) - V.ordre.indexOf(a.pas) || b.falla - a.falla);
  return [...equacions, ...altresErrors(recents, ctx)];
}
