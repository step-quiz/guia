/**
 * js/simulacio/enunciats.js — the statement of each exercise a simulated student does at step-quiz.net (David's decision), made by step-quiz.net's own generators: the copies in vendor/operacions/
 * (scripts/operacions.mjs; never edited here). Each activity is generated as its page does with the parameters of its
 * address in content/resources.json (?nivell=, ?formes=, ?tipus=, ?metode=, ?prova=nivell…), and in guia mode (Maryam
 * opens it with ?guia=). Only the wording of a statement as plain text is ours (the pages draw it with HTML or KaTeX).
 * The repas worksheets and calc have no statement here (their items live in other repositories).
 *
 *   nouEstat()                              → what one visit of an activity remembers (questions already asked)
 *   enunciat(r, i, n, estat, U)             → { text, mates, solucio?, nivell?, nivellEq? } | null   question i of n
 *   exemple(r, U)                           → { text, mates, solucio? } | null   the example of «Mira com es resol»
 *   posicio(preguntes)                      → i      the position of a level test's next question (the spare repeats it)
 *   continua(r, preguntes)                  → bool   a level test goes on after these questions (the page's own rule)
 *   enunciatPrimera(act, { familia, pas })  → (act: primera.js clauPrimera) an exercise of the flexible first activity (js/simulacio/primera.js)
 * `U`: the chance to use (step-quiz.net's generators call Math.random: it is lent to them while they run).
 * nivell: the level the page sends with the question to Maryam (level tests; every equation of a set); nivellEq: the
 * equation's level on Maryam's ladder (what the student really faced, for js/simulacio/aran.js).
 */
import { MathEngine } from "../../vendor/operacions/js/equacions/math-engine.js";
import { Renderer } from "../../vendor/operacions/js/equacions/renderer.js";
import { Resolucio as ResolucioEQ } from "../../vendor/operacions/js/equacions/resolucio.js";
import * as ProvaEQ from "../../vendor/operacions/js/equacions/prova-nivell.js";
import * as FamiliesEQ from "../../vendor/operacions/js/equacions/primera-families.js";
import { PREGUNTA_NIVELL, generateExpression } from "../../vendor/operacions/js/enters/math-engine.js";
import * as FamiliesEN from "../../vendor/operacions/js/enters/primera-families.js";
import { generaPreguntaEA, tipusEA } from "../../vendor/operacions/js/expressions-algebraiques/math-engine.js";
import { QuestionBank } from "../../vendor/operacions/js/llenguatge-algebraic/question-bank.js";
import { computeMCD, computeMCM, generatePair } from "../../vendor/operacions/js/mcd-mcm/math-engine.js";
import { primeFactorization } from "../../vendor/operacions/js/factoritzar/math-engine.js";
import { Resolucio as ResolucioFR } from "../../vendor/operacions/js/fraccions/resolucio.js";
import * as ProvaFR from "../../vendor/operacions/js/fraccions/prova-nivell.js";
import { generaPreguntaFD } from "../../vendor/operacions/js/fraccio-decimal-percentatge/math-engine.js";
import { generaPreguntaPE, tipusPE } from "../../vendor/operacions/js/percentatges/math-engine.js";
import { ResolucioPE } from "../../vendor/operacions/js/percentatges/resolucio.js";
import * as ProvaPE from "../../vendor/operacions/js/percentatges/prova-nivell.js";
import * as FamiliesPE from "../../vendor/operacions/js/percentatges/primera-families.js";
import { genRepte1, genRepte2 } from "../../vendor/operacions/js/sistemes-equacions/math-engine.js";
import { ResolucioSE } from "../../vendor/operacions/js/sistemes-equacions/resolucio.js";
import * as ProvaSE from "../../vendor/operacions/js/sistemes-equacions/prova-nivell.js";
import { nivellProgressiu } from "../../vendor/operacions/js/utils.js";
import * as Prova from "../../vendor/operacions/js/prova-nivell.js";
import * as Reserva from "../../vendor/operacions/js/prova-reserva.js";
import {
  genRepte1 as potRepte1,
  genRepte2 as potRepte2,
  genRepte3 as potRepte3,
} from "../../vendor/operacions/js/potencies/math-engine.js";
import {
  generaRepte4 as potRepte4,
  generaRepte5 as potRepte5,
} from "../../vendor/operacions/js/potencies/reptes-nous.js";
import { PROBLEMS as PROBLEMES_TR, problemaDeNivell } from "../../vendor/operacions/js/triangle-rectangle/problemes.js";
import { equacioRC, generaPreguntaRC, tipusRC } from "../../vendor/operacions/js/recta/math-engine.js";
import {
  TIPUS_MARYAM_SG,
  generaEquacioSG,
  resolEquacioSG,
} from "../../vendor/operacions/js/equacions-segon-grau/math-engine.js";
import * as FamiliesSG from "../../vendor/operacions/js/equacions-segon-grau/primera-families.js";
import * as FamiliesSE from "../../vendor/operacions/js/sistemes-equacions/primera-families.js";
import * as FamiliesFR from "../../vendor/operacions/js/fraccions/primera-families.js";
import * as FamiliesFP from "../../vendor/operacions/js/fraccions/primera-families-producte.js";
import * as FamiliesPT from "../../vendor/operacions/js/potencies/primera-families.js";
import * as FamiliesTR from "../../vendor/operacions/js/triangle-rectangle/primera-families.js";
import * as FamiliesRC from "../../vendor/operacions/js/recta/primera-families.js";
import { nivellDe as nivellPrimera } from "./primera.js?v=165";

/** step-quiz.net's generators use Math.random: `U` is lent to them while `fer` runs (the same seed, the same text). */
function ambAtzar(U, fer) {
  const abans = Math.random;
  Math.random = U;
  try {
    return fer();
  } finally {
    Math.random = abans;
  }
}

const MENYS = "\u2212";
const signe = (s) => String(s).replace(/-/g, MENYS);
const param = (r, k) => new URL(r.url).searchParams.get(k);

/** An equation of step-quiz.net as the page shows it: «b = ax» forms the other way round. */
function textEquacio(eq) {
  const [e, d] = eq.swapInitial ? [eq.dispRight, eq.dispLeft] : [eq.dispLeft, eq.dispRight];
  return `${Renderer.textTerms(e)} = ${Renderer.textTerms(d)}`;
}

/** An expression of integers as enters.html shows it: a negative number in brackets except the first. */
function textEnters(tokens) {
  return tokens
    .map((t, i) =>
      t.type === "op" ? ` ${t.val === "-" ? MENYS : t.val} ` : t.val < 0 && i > 0 ? `(${signe(t.val)})` : signe(t.val)
    )
    .join("");
}
/** Its value, by the order of operations (products and quotients first). */
function valorEnters(tokens) {
  const nums = [tokens[0].val];
  const ops = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i].val;
    const b = tokens[i + 1].val;
    if (op === "·") nums.push(nums.pop() * b);
    else if (op === ":") nums.push(nums.pop() / b);
    else {
      ops.push(op);
      nums.push(b);
    }
  }
  return ops.reduce((s, op, i) => (op === "+" ? s + nums[i + 1] : s - nums[i + 1]), nums[0]);
}

/** a·x + b·y = c as sistemes-equacions.html writes it (eqTex), with a real minus sign. */
function equacioSistema(a, b, c) {
  let s = a === 0 ? "" : a === 1 ? "x" : a === -1 ? `${MENYS}x` : `${signe(a)}x`;
  if (b !== 0) {
    const y = `${Math.abs(b) === 1 ? "" : Math.abs(b)}y`;
    s = s === "" ? (b < 0 ? MENYS : "") + y : `${s} ${b < 0 ? MENYS : "+"} ${y}`;
  }
  return `${s || "0"} = ${signe(c)}`;
}
const textSistema = (p) => `${equacioSistema(p.a1, p.b1, p.c1)} ; ${equacioSistema(p.a2, p.b2, p.c2)}`;
const solucioSistema = (p) => `x = ${signe(p.x0)}, y = ${signe(p.y0)}`;

const fraccio = (f) => `${f.n}/${f.d}`;
const textFraccions = (ex) => `${fraccio(ex.a)} ${ex.op === "-" ? MENYS : ex.op} ${fraccio(ex.b)}`;
function solucioFraccions(ex) {
  const r = ResolucioFR.resultat(ex);
  return r.d === 1 ? signe(r.n) : `${signe(r.n)}/${r.d}`;
}

/** The plain text of a little TeX (fdp's line, llenguatge's answers): fractions, decimal commas, percent signs. */
const deTex = (s) =>
  String(s)
    .replace(/\\d?frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\{,\}/g, ",")
    .replace(/\\,\\%/g, " %")
    .replace(/\\%/g, "%")
    .replace(/\\,/g, " ")
    .replace(/<[^>]*>/g, "");

export const nouEstat = () => ({ usades: [], sistemes: new Set() });

/** The level test of an activity (?prova=nivell): its own rule of when it stops. */
const esProva = (r) => param(r, "prova") === "nivell";

// The generic level test (operacions js/prova-nivell.js: ?escala=&per=): the pages that use it, with their levels
const NIVELLS_PAGINA = {
  potencies: [1, 2, 3, 4, 5],
  "triangle-rectangle": [1, 2, 3],
  recta: [1, 2, 3, 4],
  "equacions-segon-grau": [1, 2, 3, 4],
  enters: [1, 2, 3, 4, 5],
};
const escalaProva = (r) =>
  NIVELLS_PAGINA[r.act] ? Prova.escalaDe(new URL(r.url).searchParams, NIVELLS_PAGINA[r.act]) : null;

const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = (n) => [...String(n)].map((c) => SUP[c] || c).join("");
/** A question of potencies.html as plain text (reptes 4 and 5 bring their own). */
function textPotencia(p) {
  if (p.text) return p.text;
  if (p.type === "prod") return `${p.base}${sup(p.m)} · ${p.base}${sup(p.n)}`;
  if (p.type === "quot") return `${p.base}${sup(p.m)} : ${p.base}${sup(p.n)}`;
  if (p.type === "powpow") return `(${p.base}${sup(p.m)})${sup(p.n)}`;
  if (p.type === "baseneg") return p.hasParen ? `(${MENYS}${p.base})${sup(p.exp)}` : `${MENYS}${p.base}${sup(p.exp)}`;
  if (p.dir === "to_sci") return `${p.displayVal} en notació científica`;
  return `${p.mantissaStr} · 10${sup(p.exp)} sense notació científica`;
}
const POTENCIES = { 1: potRepte1, 2: potRepte2, 3: potRepte3, 4: potRepte4, 5: potRepte5 };
/** A triangle of triangle-rectangle.html as plain text (a the hypotenuse, b and c the legs). */
function textTriangle(p) {
  const dades = ["a", "b", "c"]
    .filter((k) => p.given[k] !== undefined)
    .map((k) => `${k} = ${p.given[k]}`)
    .join(", ");
  return `${dades}; ${p.find} = ?`;
}

/** The statement of each kind of activity: (r, i, n, estat, prova) → { text, mates, solucio?, nivell?, nivellEq? }. */
function enunciatEquacions(r, i, n, estat, prova) {
  const eq = MathEngine.generateEquation(i, {
    nivell: Number(param(r, "nivell")) || 0,
    leftToRight: false,
    totalOperations: n,
    prova,
    formes: param(r, "formes"),
    pur: !prova && i % 2 === 0, // guia mode: the 1st, 3rd and 5th equation of the set's own level
    graduada: !prova, // and a set of 5 opens with two simple ones
    curtes: !!estat.curtes, // or has only those (aran.js)
  });
  const nivellEq = MathEngine.nivellEscala(eq);
  return {
    text: textEquacio(eq),
    mates: true,
    solucio: `x = ${signe(eq.xSol)}`,
    nivell: prova ? ProvaEQ.nivellDe(i) : nivellEq,
    nivellEq,
  };
}

function enunciatEnters(r, i, n, estat, prova) {
  const e = prova && escalaProva(r);
  const nivell = e ? Prova.nivellDe(e, i) : Number(param(r, "nivell")) || 0;
  let t;
  for (let k = 0; k < 30; k++) {
    t = generateExpression(nivell ? PREGUNTA_NIVELL[nivell] : i);
    if (!nivell || !estat.usades.includes(textEnters(t))) break; // a set of one kind never repeats an expression
  }
  if (nivell) estat.usades.push(textEnters(t));
  return {
    text: textEnters(t),
    mates: true,
    solucio: signe(valorEnters(t)),
    ...(e ? { nivell: Prova.passDe(e, i) } : {}),
  };
}

function enunciatExpressionsAlgebraiques(r, i, n) {
  const nivell = nivellProgressiu(Number(param(r, "nivell")) || 0, i, n);
  const q = generaPreguntaEA(tipusEA(param(r, "tipus") || "", i, n), nivell, param(r, "lletres") === "2");
  return { text: q.text, mates: true };
}

function enunciatLlenguatgeAlgebraic(r, i, n, estat) {
  const q = QuestionBank.pick(estat.usades);
  estat.usades.push(q.index);
  return { text: deTex(q.question.text), mates: false, solucio: signe(deTex(q.question.answer)) };
}

function enunciatMcdMcm(r, i) {
  const [a, b] = generatePair(i);
  const [fa, fb] = [primeFactorization(a), primeFactorization(b)];
  return {
    text: `m.c.d. i m.c.m. de ${a} i ${b}`,
    mates: true,
    solucio: `m.c.d. = ${computeMCD(fa, fb)}, m.c.m. = ${computeMCM(fa, fb)}`,
  };
}

function enunciatFraccions(r, i, n, estat, prova) {
  // the activity's own generator is inside its page (fraccions.js); «Mira com es resol» has the same, pure
  // (js/fraccions/resolucio.js exercici: «com l'activitat»): 1–3 sums and differences, 4 products and quotients
  const tipus = (param(r, "tipus") || "suma").toLowerCase();
  const nivell = prova ? ProvaFR.nivellDe(tipus, i) : Number(param(r, "nivell")) || 3;
  const ex = ResolucioFR.exercici(tipus === "producte" ? 4 : nivell);
  return {
    text: textFraccions(ex),
    mates: true,
    solucio: solucioFraccions(ex),
    ...(prova ? { nivell } : {}),
  };
}

function enunciatFraccioDecimalPercentatge(r, i, n) {
  const nivell = nivellProgressiu(Number(param(r, "nivell")) || 0, i, n);
  const q = generaPreguntaFD(nivell, param(r, "modalitat") === "b" ? "b" : "a");
  const pas = q.passos[0];
  return {
    text: `${deTex(pas.enunciat)} ${q.donada === "dibuix" ? `(un dibuix de ${q.valor[0]}/${q.valor[1]})` : deTex(q.text)}`,
    mates: false,
    solucio: deTex(pas.linia),
  };
}

function enunciatPercentatges(r, i, n, estat, prova) {
  // as the page does with guia=: the level test's sign of each step, a set's ?signe= (increases or decreases
  // only) and only the final amount (never decreases in a set of increases)
  if (prova) {
    const q = generaPreguntaPE(ProvaPE.tipusDe(i), ProvaPE.NIVELL, {
      signe: ProvaPE.signeDe(i),
      dosCamins: true,
      resultatPrimer: true,
    });
    return { text: q.enunciat, mates: false, nivell: ProvaPE.pasDe(i) };
  }
  const nivell = nivellProgressiu(Number(param(r, "nivell")) || 0, i, n);
  const tipus = tipusPE(param(r, "tipus") || "", nivell);
  const signeR = Number(param(r, "signe")) || 0;
  // (and, as the page with guia=: the first question of a variation asks the factor, the third of the increases and of the price before is VAT's)
  const q = generaPreguntaPE(tipus, nivell, {
    unaXifra: i === Math.min(1, n - 1),
    signe: signeR,
    dosCamins: i !== 0,
    iva: i === 2 && ((tipus === "variacio" && signeR === 1) || tipus === "inversPreu"),
    formes: param(r, "formes"),
    resultatPrimer: true, // the percentage of a quantity: the result first, then the decimal
  });
  return { text: q.enunciat, mates: false };
}

/** A system of the page's own generator for the question i (the level test's, a method's or a type's). */
function generaSistema(r, i, prova) {
  if (prova) {
    const x = ProvaSE.repteDe(i);
    return x.repte === 1 ? genRepte1(i) : genRepte2(i, { tipus: x.tipus });
  }
  if (param(r, "metode") === "substitucio") return genRepte1(i);
  return genRepte2(i, (param(r, "tipus") || "") === "multiplica" ? { tipus: "multiply" } : undefined);
}

function enunciatSistemesEquacions(r, i, n, estat, prova) {
  // the page never repeats a system in a session (usedProblems)
  let p;
  for (let k = 0; k < 30; k++) {
    p = generaSistema(r, i, prova);
    if (!estat.sistemes.has(textSistema(p))) break;
  }
  estat.sistemes.add(textSistema(p));
  return {
    text: textSistema(p),
    mates: true,
    solucio: solucioSistema(p),
    ...(prova ? { nivell: ProvaSE.nivellDe(i) } : {}),
  };
}

function enunciatPotencies(r, i, n, estat, prova) {
  const e = prova && escalaProva(r);
  const repte = e ? Prova.nivellDe(e, i) : Number(param(r, "repte")) || 1;
  let p;
  for (let k = 0; k < 30; k++) {
    p = POTENCIES[repte](e ? Prova.dinsDelNivell(e, i) : i); // as the page: each level of the test starts anew
    if (!estat.usades.includes(textPotencia(p))) break;
  }
  estat.usades.push(textPotencia(p));
  return { text: textPotencia(p), mates: true, ...(e ? { nivell: Prova.passDe(e, i) } : {}) };
}

function enunciatTriangleRectangle(r, i, n, estat, prova) {
  const e = prova && escalaProva(r);
  const nivell = e ? Prova.nivellDe(e, i) : Number(param(r, "nivell")) || 0;
  if (!estat.triangles) estat.triangles = new Set();
  const p = nivell
    ? problemaDeNivell(nivell, estat.triangles)
    : PROBLEMES_TR[Math.floor(Math.random() * PROBLEMES_TR.length)];
  return {
    text: textTriangle(p),
    mates: true,
    solucio: `${p.find} = ${p.answer}`,
    ...(e ? { nivell: Prova.passDe(e, i) } : {}),
  };
}

/** recta.html with guia=: slopes up to halves to read or to draw; through two points, whole or never whole. */
const GRAONS_RECTA = { 1: "llegir", 2: "dibuixar", 3: "dosPunts", 4: "dosPunts" };
function enunciatRecta(r, i, n, estat, prova) {
  const e = prova && escalaProva(r);
  const grao = e && Prova.nivellDe(e, i);
  const k = e ? Prova.dinsDelNivell(e, i) : 0;
  const tipus = e ? GRAONS_RECTA[grao] : tipusRC(param(r, "tipus") || "", i, n);
  const nivell = e ? { 3: 1, 4: 2 + k }[grao] || 1 + k : nivellProgressiu(Number(param(r, "nivell")) || 0, i, n);
  const dosPunts = tipus === "dosPunts";
  const q = generaPreguntaRC(tipus, dosPunts ? nivell : Math.min(nivell, 2), { fraccionari: dosPunts && nivell > 1 });
  const [m, ord] = resolRecta(q);
  return {
    text: signe(q.text),
    mates: false,
    solucio: signe(equacioRC(m, ord, false)),
    ...(e ? { nivell: Prova.passDe(e, i) } : {}),
  };
}
/** The slope and the intercept of a question of recta.html, read from its steps. */
function resolRecta(q) {
  const s = Object.assign({}, ...q.passos.map((p) => p.solucio));
  if (q.tipus === "dibuixar") return s.p.recta;
  const enter = (v) => (Array.isArray(v) && v[1] === 1 ? v[0] : v);
  return [enter(s.m), enter(s.n)];
}

/** equacions-segon-grau.html with guia=: never beyond its level 2. */
const GRAONS_SG = { 1: "senseB", 2: "senseC", 3: "completa", 4: "ordenar" };
function enunciatEquacionsSegonGrau(r, i, n, estat, prova) {
  const e = prova && escalaProva(r);
  const tipus = e ? [GRAONS_SG[Prova.nivellDe(e, i)]] : TIPUS_MARYAM_SG[param(r, "tipus") || ""];
  const nivell = e ? 1 + Prova.dinsDelNivell(e, i) : nivellProgressiu(Number(param(r, "nivell")) || 0, i, n);
  const eq = generaEquacioSG(tipus[Math.floor(Math.random() * tipus.length)], Math.min(nivell, 2));
  return { ...textSegonGrau(eq), ...(e ? { nivell: Prova.passDe(e, i) } : {}) };
}
function textSegonGrau(eq) {
  const sols = resolEquacioSG(eq).map(([p, q]) => signe(q === 1 ? p : `${p}/${q}`));
  return { text: signe(eq.text), mates: true, solucio: sols.length ? `x = ${sols.join(", x = ")}` : "cap solució" };
}

/** The statement of each activity of step-quiz.net by its `act`; repas and calc have none here. */
const ENUNCIATS = {
  equacions: enunciatEquacions,
  enters: enunciatEnters,
  "expressions-algebraiques": enunciatExpressionsAlgebraiques,
  "llenguatge-algebraic": enunciatLlenguatgeAlgebraic,
  "mcd-mcm": enunciatMcdMcm,
  fraccions: enunciatFraccions,
  "fraccio-decimal-percentatge": enunciatFraccioDecimalPercentatge,
  percentatges: enunciatPercentatges,
  "sistemes-equacions": enunciatSistemesEquacions,
  potencies: enunciatPotencies,
  "triangle-rectangle": enunciatTriangleRectangle,
  recta: enunciatRecta,
  "equacions-segon-grau": enunciatEquacionsSegonGrau,
};

/** The flexible first activity (?primera=1): what comes next depends on the student, so it is not asked by position. */
const esPrimera = (r) => param(r, "primera") === "1";
const PRIMERES = {
  equacions(familia, pas) {
    const eq = FamiliesEQ.equacio(familia, pas);
    return { text: textEquacio(eq), mates: true, solucio: `x = ${signe(eq.xSol)}` };
  },
  percentatges(familia, pas) {
    const q = FamiliesPE.problema(familia, pas);
    return { text: q.enunciat, solucio: q.solucio };
  },
  enters(familia, pas) {
    const t = FamiliesEN.operacio(familia, pas);
    return { text: textEnters(t), mates: true, solucio: signe(valorEnters(t)) };
  },
  "equacions-segon-grau": (familia, pas) => textSegonGrau(FamiliesSG.equacio(familia, pas)),
  "sistemes-equacions"(familia, pas) {
    const p = FamiliesSE.sistema(familia, pas);
    return { text: textSistema(p), mates: true, solucio: solucioSistema(p) };
  },
  "fraccions-suma": (familia, pas) => primeraFraccions(FamiliesFR.operacio(familia, pas)),
  "fraccions-producte": (familia, pas) => primeraFraccions(FamiliesFP.operacio(familia, pas)),
  potencies: (familia, pas) => ({
    text: textPotencia(FamiliesPT.exercici(familia, pas).p),
    mates: true,
    solucio: FamiliesPT.solucio(familia, pas),
  }),
  "triangle-rectangle"(familia, pas) {
    const p = FamiliesTR.problema(familia, pas);
    return { text: textTriangle(p), mates: true, solucio: `${p.find} = ${p.answer}` };
  },
  recta(familia, pas) {
    const q = FamiliesRC.pregunta(familia, pas);
    const dades = q.textCurt ? `: ${q.textCurt}` : ""; // the page draws it on the grid
    return { text: signe(q.enunciat.replace(/\.$/, "") + dades), mates: false, solucio: signe(q.solucio) };
  },
};
const primeraFraccions = (ex) => ({ text: textFraccions(ex), mates: true, solucio: solucioFraccions(ex) });
export function enunciatPrimera(act, { familia, pas }) {
  const nivell = nivellPrimera(act, pas);
  return { ...PRIMERES[act](familia, pas), nivell, nivellEq: nivell };
}

export function enunciat(r, i, n, estat, U) {
  if (esPrimera(r)) return null;
  return ambAtzar(U, () => {
    const prova = esProva(r);
    return Object.hasOwn(ENUNCIATS, r.act) ? ENUNCIATS[r.act](r, i, n, estat, prova) : null; // repas, calc: no statement here
  });
}

export function exemple(r, U) {
  if (r.act !== "resolucio") return null;
  return ambAtzar(U, () => {
    const nivell = Number(param(r, "nivell")) || 1;
    switch (param(r, "activitat")) {
      case "equacions": {
        const eq = ResolucioEQ.exercici(nivell, { formes: param(r, "formes"), neta: r.neta ? "1" : null });
        return { text: textEquacio(eq), mates: true, solucio: `x = ${signe(eq.xSol)}` };
      }
      case "fraccions": {
        const ex = ResolucioFR.exercici(nivell);
        return { text: textFraccions(ex), mates: true, solucio: solucioFraccions(ex) };
      }
      case "percentatges":
        return { text: ResolucioPE.exercici(nivell).enunciat, mates: false };
      case "sistemes-equacions": {
        const p = ResolucioSE.exercici(nivell);
        return { text: textSistema(p), mates: true, solucio: solucioSistema(p) };
      }
      default:
        return null;
    }
  });
}

/**
 * The position on the scale of a level test's next question: the questions well done so far (operacions
 * js/prova-reserva.js; the spare after a question not well done repeats the position). enunciat(r, posicio(…)) asks it.
 */
export const posicio = (preguntes) => Reserva.posicio(preguntes);

/** Whether a level test goes on after `preguntes` ({ encert, intents, ajuda }, in order): the page's own rule. */
export function continua(r, preguntes) {
  if (r.act === "equacions") return ProvaEQ.continua(preguntes);
  if (r.act === "percentatges") return ProvaPE.continua(preguntes);
  if (r.act === "sistemes-equacions") return ProvaSE.continua(preguntes);
  if (r.act === "fraccions") return ProvaFR.continua((param(r, "tipus") || "suma").toLowerCase(), preguntes);
  const e = escalaProva(r);
  if (e) return Prova.continua(e, preguntes);
  return true;
}
