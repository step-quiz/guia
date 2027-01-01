/**
 * js/analisi/setmanes.js — a student's work week by week, for the teacher's table: which week to look at, what was done in
 * it, and a sudden jump from one day to the next. Pure. A week goes from Monday to Sunday.
 */
import { esMesura } from "../engine/base.js?v=169";
import { desplaca, diaSetmana } from "../engine/dies.js?v=169";
import { lectiu } from "../engine/exits.js?v=169";
import { minutsSessio } from "../engine/temporada.js?v=169";
import { esOpcions, sessionsDe } from "./informe.js?v=169";

const DIES = ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"];
const MESOS =
  "de gener,de febrer,de març,d'abril,de maig,de juny,de juliol,d'agost,de setembre,d'octubre,de novembre,de desembre".split(
    ","
  );
export const diaCurt = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
/** «divendres 22/01» */
export const nomDia = (d) => `${DIES[diaSetmana(d)]} ${diaCurt(d)}`;

/** The days of work of a memory, each once, the oldest first. */
export const diesDe = (model) => [
  ...new Set(
    sessionsDe(model)
      .map((s) => s.day)
      .filter(Boolean)
      .sort()
  ),
];

const dillunsDe = (dia) => desplaca(dia, -((diaSetmana(dia) + 6) % 7));
const setmana = (dilluns) => ({ des: dilluns, fins: desplaca(dilluns, 6) });
export const abans = ({ des }) => setmana(desplaca(des, -7));
const hiEs = ({ des, fins }, dia) => dia >= des && dia <= fins;

/** The weeks when somebody in the class worked, the oldest first. */
export const setmanesDe = (models) =>
  [...new Set(models.flatMap(diesDe).map(dillunsDe))].sort().map((dilluns) => setmana(dilluns));

/**
 * The week the table opens with: the one of the class's newest work. On a Monday that only two students have worked it
 * would be a table of absences: until Thursday, while fewer than half of last week's are back, last week.
 */
export function setmanaInicial(models, avui) {
  const nova = setmanesDe(models).at(-1);
  if (!nova) return null;
  const quants = (w) => models.filter((m) => diesDe(m).some((d) => hiEs(w, d))).length;
  const comenca = hiEs({ des: nova.des, fins: desplaca(nova.des, 3) }, avui);
  return comenca && 2 * quants(nova) < quants(abans(nova)) ? abans(nova) : nova;
}

/** «Setmana del 18 al 24 de gener», «Setmana de l'1 al 7 de febrer», «Setmana del 29 de març al 4 d'abril». */
export function nomSetmana({ des, fins }) {
  const [a, b] = [des, fins].map((d) => Number(d.slice(8, 10)));
  const mes = (d) => MESOS[Number(d.slice(5, 7)) - 1];
  const l = (n) => n === 1 || n === 11;
  return (
    `Setmana ${l(a) ? "de l'" : "del "}${a}${mes(des) === mes(fins) ? "" : ` ${mes(des)}`} ` +
    `${l(b) ? "a l'" : "al "}${b} ${mes(fins)}`
  );
}

/** The next school day after `dia`. */
export function properLectiu(cal, dia) {
  let d = desplaca(dia, 1);
  for (let k = 0; k < 120 && !lectiu(cal, d); k++) d = desplaca(d, 1);
  return d;
}

const nombres = (ps) => ({ preguntes: ps.length, bones: ps.filter((p) => p.bona).length });

/**
 * The questions of some sessions that count as exercises: not a set answered at random, nor the multiple-choice ones, which
 * are apart from every figure (David's decision).
 */
export const exercicis = (sessions, R) =>
  sessions
    .flatMap((s) => (s.resum ? [] : s.done || []))
    .filter((d) => !d.atzar && !esOpcions(R, d))
    .flatMap((d) => d.preguntes || []);

/** What was done in a week: days, active minutes, exercises, the ones well done, and the sets answered at random. */
export function feina(sessions, w, { R, pausaConversa }) {
  const seves = sessions.filter((s) => s.day && hiEs(w, s.day));
  return {
    dies: new Set(seves.map((s) => s.day)).size,
    minuts: Math.round(seves.reduce((n, s) => n + minutsSessio(s, R, pausaConversa), 0)),
    ...nombres(exercicis(seves, R)),
    atzar: seves.flatMap((s) => (s.resum ? [] : s.done || [])).filter((d) => d.atzar).length,
  };
}

export const SALT = { preguntes: 5, malament: 0.5, be: 0.9, temps: 0.5 };
const mediana = (xs) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
/**
 * A sudden jump in week `w`: one day an activity went badly, and the next time all of it was right and much faster. It is
 * no proof of anything, it says where to look (David's decision). → { abans, ara }, each { dia, preguntes, bones }; or null.
 */
export function salt(sessions, w, R) {
  const per = new Map(); // activity → day → questions
  for (const s of sessions)
    for (const d of s.resum || !s.day ? [] : s.done || []) {
      if (d.atzar || esMesura(d.resource) || esOpcions(R, d) || !(d.preguntes || []).length) continue;
      const dies = per.get(d.resource) || per.set(d.resource, new Map()).get(d.resource);
      dies.set(s.day, (dies.get(s.day) || []).concat(d.preguntes));
    }
  const segons = (ps) => mediana(ps.map((p) => p.segons).filter((x) => x > 0));
  for (const dies of per.values()) {
    const llista = [...dies].sort((a, b) => (a[0] < b[0] ? -1 : 1));
    for (let k = 1; k < llista.length; k++) {
      const [[dia0, ps0], [dia, ps]] = [llista[k - 1], llista[k]];
      const [x, y] = [nombres(ps0), nombres(ps)];
      if (
        hiEs(w, dia) &&
        Math.min(x.preguntes, y.preguntes) >= SALT.preguntes &&
        x.bones <= SALT.malament * x.preguntes &&
        y.bones >= SALT.be * y.preguntes &&
        segons(ps) <= SALT.temps * segons(ps0)
      )
        return { abans: { dia: dia0, ...x }, ara: { dia, ...y } };
    }
  }
  return null;
}
