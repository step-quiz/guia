/**
 * js/simulacio/primera.js — a simulated student at the flexible first activity of a topic (step-quiz.net, ?primera=1), by
 * its own rules (vendor/operacions/js/primera/): what comes next depends on each answer and on what the student says of
 * each exercise. For js/simulacio/aran.js and tools/aran/aran.mjs. Pure.
 */
import { fet, inicial, mateixa, resum } from "../../vendor/operacions/js/primera/regles.js";
import { repartidor } from "../../vendor/operacions/js/primera/torns.js";
import * as Enters from "../../vendor/operacions/js/enters/primera-families.js";
import * as Equacions from "../../vendor/operacions/js/equacions/primera-families.js";
import * as SegonGrau from "../../vendor/operacions/js/equacions-segon-grau/primera-families.js";
import * as Percentatges from "../../vendor/operacions/js/percentatges/primera-families.js";

/**
 * By the sibling's activity (`act`): its exercises (`F`: FAMILIES, and the ladder's PASSOS), the first step that can be left
 * half solved, and what its page calls an exercise.
 */
const TEMES = {
  equacions: { F: Equacions, mitgesDes: 2, nom: "Equació" },
  percentatges: { F: Percentatges, mitgesDes: 1, nom: "Problema" },
  enters: { F: Enters, mitgesDes: 1, nom: "Operació" },
  "equacions-segon-grau": { F: SegonGrau, mitgesDes: 1, nom: "Equació" },
};
export const nomExercici = (act) => TEMES[act].nom;

const r2 = (v) => Math.round(v * 100) / 100;

/**
 * What a student says at the end of a worked example: `creu`, how likely they think they are to do one now; `opcions`,
 * the page's buttons (the first one: they see it).
 */
export function diuAlFinal(creu, opcions, U) {
  const u = U();
  if (creu < 0.5 && u < 0.6) return u < 0.15 && opcions.includes("altra") ? "altra" : "encaraNo";
  return u > 0.9 && opcions.includes("res") ? "res" : opcions[0];
}

/**
 * `act`, the activity; `maxim`, the most exercises its address allows (totaloperations); `al`, the student at step n: { diu(n) → "facil" | "costava" | null, before an exercise;
 * despistat(n) → whether the failure was a slip, asked before the worked example teaches; mira(n) → { mira, s }, at a
 * worked example; final(n, opcions) → what they say at its end; respon(n) → { encert, intents, segons } }. Yields each
 * moment, { que: "diu" | "mira" | "exercici", ara: { familia, pas }, … }, an exercise with its number on the page (`n`);
 * returns { preguntes, primera }, as the page sends them. A half-solved exercise is as hard as the steps left to do (after «Encara no ho veig clar», those of the
 * step before), and is no question.
 */
export function* fesPrimera(act, tk, paraula, maxim, al) {
  const { F, mitgesDes } = TEMES[act];
  const reparteix = repartidor(tk, F.FAMILIES.length);
  let estat = inicial(paraula || undefined, { passos: F.PASSOS, mitgesDes, maxim });
  let ara = reparteix(estat.mostra);
  const preguntes = [];
  const passa = (f) => {
    estat = fet(estat, f);
    if (estat.mostra.tipus !== "fi" && !mateixa(estat.mostra)) ara = reparteix(estat.mostra);
  };
  while (estat.mostra.tipus !== "fi") {
    const m = estat.mostra;
    if (m.tipus === "pissarra") {
      const despistat = m.opcions.includes("despistat") && al.despistat(m.pas);
      yield { que: "mira", ara, ...al.mira(m.pas) };
      const vist = despistat ? "despistat" : al.final(m.pas, m.opcions);
      yield { que: "diu", ara, diu: vist };
      passa({ vist });
      continue;
    }
    const diu = m.com && al.diu(m.pas);
    if (diu) {
      yield { que: "diu", ara, diu };
      passa({ diu });
      if (!mateixa(estat.mostra)) continue; // believed, or a worked example comes first
    }
    const mitges = m.tipus === "mitges";
    const res = al.respon(!mitges ? m.pas : m.ajuda ? Math.max(1, m.pas - 1) : Math.min(m.meus, m.pas));
    const dita = estat.mostra.segur ? "facil" : estat.mostra.dubta || m.com === "seva" ? "costava" : null;
    const id = `f${ara.familia}.${ara.pas}`;
    if (!mitges)
      preguntes.push({ ajuda: false, errors: [], ...res, nivell: m.pas, id, ...(dita ? { diu: dita } : {}) });
    yield { que: "exercici", ara, res, mitges, n: estat.n };
    passa({ r: res.encert ? res.intents : 0 });
  }
  const { a, b, ...comptes } = estat.confianca;
  return { preguntes, primera: { ...resum(estat), paraula: { a: r2(a), b: r2(b), ...comptes } } };
}
