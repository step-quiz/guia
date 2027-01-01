/**
 * js/analisi/errades.js — where a student gets stuck, and out of how many times. Pure: no DOM.
 * In the equations, not only what went wrong: also what came out right, because the code lets every equation be written
 * again (js/analisi/equacions.js). A slip repeats (David's decision) when it came on two different days and the last two
 * times it could have come it was not both times right at the first attempt.
 */
import { entre } from "../engine/dies.js?v=169";
import { superadaEn } from "../engine/exits.js?v=169";
import { equacionsDe, oportunitats, queVaEscriure } from "./equacions.js?v=169";
import { DIES_ON, vocabulari } from "./informe.js?v=169";

/**
 * What one equation says of each slip and step: [tag, { falla, mostra? }]. Right (`falla: false`) only when the whole
 * equation came out and nothing was missed in that step: one left halfway says nothing of the steps never reached. `op`:
 * what it let the student miss, or null when the equation is not known (then only what went wrong is).
 */
function queDiu(p, op, V) {
  const errors = new Set(p.errors || []);
  const diu = [];
  const mostra = (tag) => (p.mostres || []).filter((m) => m.etiqueta === tag).at(-1) || null;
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

const diesAmb = (fets) => new Set(fets.filter((x) => x.falla).map((x) => x.dia)).size;
/** Whether a slip repeats: on two different days, and not right the last two times it could have come. */
export const repeteix = (fets) => diesAmb(fets) >= 2 && fets.slice(-2).some((x) => x.falla);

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
 * What repeats in the last DIES_ON days up to `fins`: [{ tag, pas?, nom, curt, falla, de, dies, exemple }]. The equations first,
 * the more basic slip before (David's decision: the sign before the denominators). `falla` of `de` times, `de` null when it
 * is not known; `exemple`: the newest real answer (equacions.js queVaEscriure).
 */
export function encallades(sessions, ctx, fins) {
  const V = vocabulari(ctx.passos);
  const recents = sessions.filter((s) => s.day && s.day <= fins && entre(s.day, fins) < DIES_ON);
  const equacions = [...historia(recents, ctx)]
    .filter(([, fets]) => repeteix(fets))
    .map(([tag, fets]) => {
      const segurs = fets.filter((x) => x.segura);
      const compta = segurs.some((x) => x.falla) ? segurs : null; // the level tests only say what went wrong
      const m = fets
        .map((x) => x.mostra)
        .filter(Boolean)
        .at(-1);
      return {
        tag,
        pas: V.pasDe[tag] || tag,
        nom: nomDe(tag, V),
        curt: V.curt[tag] || nomDe(tag, V),
        falla: (compta || fets).filter((x) => x.falla).length,
        de: compta ? compta.length : null,
        dies: diesAmb(fets),
        exemple: m ? queVaEscriure(m) : null,
      };
    })
    .sort((a, b) => V.ordre.indexOf(b.pas) - V.ordre.indexOf(a.pas) || b.falla - a.falla);
  return [...equacions, ...altresErrors(recents, ctx)];
}
