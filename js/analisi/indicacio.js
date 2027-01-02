/**
 * js/analisi/indicacio.js — what to tell Maryam about each student (David's decision): one instruction, proposed by fixed
 * rules from the one thing of them that matters most, and the others the teacher can choose instead. Every rule is in
 * SITUACIONS, and the page shows that same list under the table. Pure.
 */
import { passaX } from "../engine/equacio.js?v=174";
import { greu, vegades } from "./errades.js?v=174";

/** With fewer exercises, a % («setmana») or «nothing repeats» («recents») would say too much. */
export const POQUES = { setmana: 5, recents: 15 };
/** The % well done of a week where orange, white and green begin; under the first, red. */
export const TALLS_BE = [40, 60, 80];
export const percentatge = ({ preguntes, bones }) => Math.round((100 * bones) / preguntes);

// An instruction is a text: "cap" (Maryam goes on with her plan), "codi" (nothing for her: the teacher asks for the code),
// "parla" (the one fixed message), "exemple:<slip>", "base:<activity>", "pas:<step>" or "reptes".
const primera = (f) => f.encallades[0];
/** A serious slip to act on: not when its example has just been read and it is to be seen whether it helps (efecte.js). */
export const urgent = (e) => greu(e) && e.provat !== null;
/** Only the slips of an equation with a name of their own have an example. */
const teExemple = (e) => !!e.pas && e.tag !== e.pas;
/** The base they lack, if they have not practised it these days; if they have, it is the teacher's turn. */
const baseOParla = (f) => (f.base && !f.base.feta ? `base:${f.base.recurs}` : "parla");
const errada = (f) => ({ text: primera(f).curt, xifra: vegades(primera(f)) });
/**
 * The instruction for a slip (David, B2): its example; if it came back after it, the base; and if it came back after the
 * base too, the teacher. With the example read too few days ago to say, none (`provat`, efecte.js). `sino`: without example.
 */
function perErrada(f, sino) {
  const e = primera(f);
  if (!teExemple(e)) return sino;
  if (e.provat === null) return "cap";
  return { exemple: baseOParla(f), base: "parla" }[e.provat] || `exemple:${e.tag}`;
}

/**
 * «Què passa», the first that holds: { id, color, hiEs, passa, proposa, nom?, regla? }. `passa`: the cell, a text or { text,
 * xifra }; `color`: of the code of colours (taula.js COLORS); `nom` and `regla`: the situation and what is proposed in it, as
 * the teacher reads them under the table. Nothing orange comes before a red, and every red has a proposal.
 */
export const SITUACIONS = [
  {
    id: "sense",
    color: "lila",
    hiEs: (f) => !f.sap,
    passa: (f) => (f.trencat ? "Codi il·legible" : f.enviat ? "Sense codi" : "Codi antic"),
    proposa: () => "codi",
    nom: "Sense codi",
    regla: "Demana-li el codi",
  },
  {
    id: "absent",
    color: "vermell",
    hiEs: (f) => !f.setmana.dies,
    passa: () => "No hi ha entrat",
    proposa: () => "parla",
    nom: "No hi ha entrat",
    regla: "Que parli amb tu",
  },
  {
    id: "ajuda",
    color: "vermell",
    hiEs: (f) => !!f.ajuda,
    passa: () => "Vol una explicació",
    proposa: () => "parla",
    nom: "Vol una explicació",
    regla: "Que parli amb tu",
  },
  {
    id: "atzar",
    color: "vermell",
    hiEs: (f) => f.setmana.atzar > 0,
    passa: () => "A l'atzar",
    proposa: () => "parla",
    nom: "A l'atzar",
    regla: "Que parli amb tu",
  },
  {
    id: "errada",
    color: "vermell",
    hiEs: (f) => !!primera(f) && (urgent(primera(f)) || (f.encallat && primera(f).provat !== null)),
    passa: errada,
    proposa: (f) => perErrada(f, baseOParla(f)),
    nom: "Una errada",
    regla:
      "L'exemple, si la Maryam encara no l'hi ha ensenyat. Si l'ha llegit i l'errada torna, la base. I si continua en vermell, que parli amb tu",
  },
  {
    id: "encallat",
    color: "vermell",
    hiEs: (f) => f.encallat,
    passa: () => "S'encalla",
    proposa: baseOParla,
    nom: "S'encalla",
    regla: "La base que li falta. Si ja l'ha fet aquests dies, que parli amb tu",
  },
  {
    id: "baix",
    color: "vermell",
    hiEs: ({ setmana: s }) => s.preguntes >= POQUES.setmana && percentatge(s) < TALLS_BE[0],
    passa: () => `Menys del ${TALLS_BE[0]} % bé`,
    proposa: baseOParla,
    nom: `Menys del ${TALLS_BE[0]} % bé`,
    regla: "El mateix que si s'encalla",
  },
  {
    id: "salt",
    color: "taronja",
    hiEs: (f) => !!f.salt,
    passa: () => "Salt sobtat",
    proposa: () => "cap",
    nom: "Salt sobtat",
    regla: "Cap. Fes-li la pregunta oral del paper",
  },
  {
    // the same as above, less often or with its example just read: it is watched, and it is never the teacher's turn
    id: "lleu",
    color: "taronja",
    hiEs: (f) => !!primera(f),
    passa: errada,
    proposa: (f) => perErrada(f, baseOParla(f)).replace("parla", "cap"),
  },
  {
    id: "moltBe",
    color: "verd",
    hiEs: (f) => f.moltBe,
    passa: () => "Va molt bé",
    proposa: ({ pas }) => (pas && pas.n < pas.max ? "reptes" : "cap"),
    nom: "Va molt bé",
    regla: "Més difícils, si no és a l'últim pas",
  },
  {
    id: "poques",
    color: "lila",
    hiEs: (f) => f.recents.preguntes < POQUES.recents,
    passa: () => "Poques dades",
    proposa: () => "cap",
    nom: "Poques dades",
    regla: "Cap",
  },
  {
    // most of what went wrong came without a reason, and it is not little
    id: "muts",
    color: "lila",
    hiEs: ({ muts, setmana: s }) => muts && percentatge(s) < TALLS_BE[2],
    passa: () => "No se sap en què",
    proposa: () => "cap",
    nom: "No se sap en què",
    regla: "Cap",
  },
  { id: "res", color: "", hiEs: () => true, passa: () => "—", proposa: () => "cap", nom: "—", regla: "Cap" },
];

/** The student's situation: { id, color, text, xifra?, proposta }. */
export function situacio(f) {
  const s = SITUACIONS.find((x) => x.hiEs(f));
  const passa = s.passa(f);
  return { id: s.id, color: s.color, ...(typeof passa === "string" ? { text: passa } : passa), proposta: s.proposa(f) };
}

/** The base a proposal rests on, in words, or null: why it is to reinforce it, or already the teacher's turn. */
export function motiuBase(f) {
  const { id, proposta } = situacio(f);
  const perLaBase = proposta.startsWith("base") || (proposta === "parla" && !["absent", "ajuda", "atzar"].includes(id));
  return perLaBase && f.base ? `${f.base.nom}, ${f.base.feta ? "ja treballada" : "no treballada aquests dies"}` : null;
}

/** The colour of an instruction: what the teacher has to do in person. */
export const colorDe = (que) => ({ parla: "vermell", codi: "lila" })[que] || "";

/** What Maryam will do with each instruction, as the teacher reads it. */
export const QUE_FARA = [
  ["L'exemple", "Li ensenya l'exemple de la seva errada i, després, una tanda del mateix pas."],
  ["Base", "Comença per una tanda de signes, de parèntesis o de llenguatge algebraic."],
  ["Un pas", "S'hi queda, en salta un o torna enrere."],
  ["Més difícils", "Li dona equacions del pas següent."],
  ["Que parli amb tu", "Li diu: «Has de parlar amb el professor tan aviat com puguis»."],
  ["Cap", "Continua amb el seu pla. Si una errada surt dues vegades, ella sola li n'ensenya l'exemple."],
];

const basesDe = ({ pas }) => (pas && pas.bases) || [];
const FIXES = { cap: "Cap", codi: "Demana-li el codi", parla: "Que parli amb tu", reptes: "Més difícils" };
/**
 * What goes in the class's link (js/io/enllac.js) for this student; null when he has to ask them for the code: Maryam tells
 * them so by herself. «Signe en passar» has two examples: with a number and with an x, as in their last wrong answer.
 */
export function perAlLink(que, f) {
  if (que === "codi") return null;
  const e = que === "exemple:AILLAR_SIGNE" && f.encallades.find((x) => x.tag === "AILLAR_SIGNE");
  return e && e.mostra && passaX(e.mostra) ? `${que}:x` : que;
}

/** An instruction in words. */
export function nomIndicacio(que, f) {
  const [mena, quina] = que.split(":");
  if (mena === "base") return `Base: ${[f.base, ...basesDe(f)].find((b) => b && b.recurs === quina).nom}`;
  if (mena === "exemple") {
    const k = f.encallades.findIndex((e) => e.tag === quina);
    return k ? `L'exemple: ${f.encallades[k].curt.toLowerCase()}` : "L'exemple";
  }
  if (mena === "pas") {
    const mou = Number(quina) - f.pas.n;
    return `Que ${mou > 0 ? "salti" : mou < 0 ? "torni" : "es quedi"} al pas ${quina}`;
  }
  return FIXES[que];
}

/** Every instruction the teacher can give this student, the proposed one apart: { proposta, altres }. */
export function indicacionsDe(f) {
  const { proposta } = situacio(f);
  const { pas } = f;
  const passos = pas && pas.n ? [pas.n, pas.n + 1, pas.n - 1].filter((n) => n >= 1 && n <= pas.max) : [];
  const totes = [
    "cap",
    ...f.encallades.filter(teExemple).map((e) => `exemple:${e.tag}`),
    ...basesDe(f).map((b) => `base:${b.recurs}`),
    ...passos.map((n) => `pas:${n}`),
    ...(passos.length ? ["reptes"] : []),
    "parla",
  ];
  return { proposta, altres: totes.filter((x) => x !== proposta) };
}
