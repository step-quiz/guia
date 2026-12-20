/**
 * js/simulacio/alumne.js — a simulated student, one of the five Aran of js/simulacio/persones.js, for simulador.html
 * (js/simulacio/aran.js walks it through Maryam's real engine). Only the student is simulated here: what they can do
 * (a hidden probability per family of exercises), how they learn and forget, which days they come. Pure: chance comes
 * in as `U` (a seeded generator), so the same seed gives the same student.
 *
 * The model is the audit's (tools/aran/aran.mjs), extended from the equations to every topic of content/temes.json
 * without a number per topic (David's decision, 2026-12-16): level n of a topic behaves as the point `posicio(escala,
 * n)` of the persona's curve L1..L6 (the equations' ladder). A family is
 *   "<topic id>:<level>"  a level of a topic's ladder («equacions:3», «percentatges:5»);
 *   "ENT" | "DIST" | "LLA" the persona's own integers, parentheses and algebraic language;
 *   "BASE:<resource>"     any other basic skill (a prerequisite outside every ladder): the integers' curve.
 * p = the probability of a right first attempt; a second attempt succeeds with 0.5·p (two attempts: maxintents=2);
 * «well done» (pb) = right at the first or second attempt.
 */
import { PERSONES, VEL } from "./persones.js?v=128";
import { diaSetmana, entre, numero } from "../engine/dies.js?v=128";

/** A seeded generator of numbers in [0, 1) (mulberry32): the same seed, the same sequence. */
export function atzar(llavor) {
  let a = llavor >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One of `parells` ([value, weight]) at random, by weight. */
export function pesa(U, parells) {
  const tot = parells.reduce((s, [, w]) => s + w, 0);
  let x = U() * tot;
  for (const [v, w] of parells) if ((x -= w) < 0) return v;
  return parells[parells.length - 1][0];
}

/**
 * Where level n of a topic sits on the persona's curve L1..L6: a level that waits for the student's yes (`pregunta`:
 * the word problems) is L6; the others keep their number while the ladder has at most 5 of them (Equacions, Sistemes,
 * the fractions), and are spread evenly over L1..L5 when it has more (Percentatges: 6 → 1, 1.8, 2.6, 3.4, 4.2, 5).
 */
export function posicio(escala, n) {
  const l = escala.nivells.find((x) => x.n === n);
  if (l && l.pregunta) return 6;
  const quants = escala.nivells.filter((x) => x.n >= 1 && !x.pregunta).length;
  if (quants <= 5) return Math.max(1, Math.min(n, 5));
  return 1 + ((n - 1) * 4) / (quants - 1);
}

/** A value of the curve L1..L6 of `taula` at the point x (1–6), between its two neighbours. */
const sobreCorba = (taula, x) => {
  const a = Math.floor(x);
  const b = Math.ceil(x);
  return taula[`L${a}`] + (x - a) * (taula[`L${b}`] - taula[`L${a}`]);
};

/** What a persona brings to a family: { p0, sostre, vel } (start, ceiling, seconds' scale). */
export function perfil(P, familia, temes) {
  const m = /^([^:]+):(\d+)$/.exec(familia);
  const escala = m && m[1] !== "BASE" && temes.get(m[1]);
  if (escala) {
    const x = posicio(escala, Number(m[2]));
    return { p0: sobreCorba(P.p0, x), sostre: sobreCorba(P.sostre, x), vel: sobreCorba(VEL, x) };
  }
  const k = familia in P.p0 ? familia : "ENT";
  return { p0: P.p0[k], sostre: P.sostre[k], vel: VEL[k] };
}

/** A family of the persona's own curve (L1..L6), as the equations' (Aran-4's `depen`: integers lift L1–L3). */
const delCorba = (k) => (/^L\d$/.test(k) ? `equacions:${k.slice(1)}` : k);

export class Alumne {
  /** nom: "Aran-1" … "Aran-5"; temes: content/temes.json as a Map; U: the student's chance. */
  constructor(nom, temes, U) {
    this.nom = nom;
    this.P = PERSONES[nom];
    this.temes = temes;
    this.U = U;
    this.p = {}; // family → probability of a right first attempt now
    this.f = {}; // family → the floor forgetting goes back to
    this.perfils = {};
    this.dia = null;
    this.avui = new Set(); // families practised today
    this.setmana = null; // the Monday of the week the attendance was drawn for
    this.fora = false; // the whole week away (Aran-5)
  }

  perfil(k) {
    return (this.perfils[k] = this.perfils[k] || perfil(this.P, k, this.temes));
  }

  /** The probability of a right first attempt on family k (its start, the first time it is asked). */
  valor(k) {
    if (!(k in this.p)) this.p[k] = this.f[k] = this.perfil(k).p0;
    return this.p[k];
  }

  /** k is known up to v (as if long practised: a floor too). */
  fixa(k, v) {
    this.valor(k);
    this.p[k] = this.f[k] = v;
  }

  /** The probability of a question well done: right at the first or the second attempt. */
  pb(k) {
    const p = this.valor(k);
    return p + (1 - p) * 0.5 * p;
  }

  /** The highest level n of a topic with every level 1..n well done ≥ 80 % (what the student really can do). */
  nivellReal(escala) {
    let n = 0;
    for (const l of escala.nivells) {
      if (l.n < 1) continue;
      if (this.pb(`${escala.id}:${l.n}`) < 0.8) break;
      n = l.n;
    }
    return n;
  }

  /** Calendar days pass: what was learnt fades towards the floor (`ret` a day). */
  passaDies(day) {
    if (this.dia) {
      const d = entre(this.dia, day);
      if (d > 0) for (const k of Object.keys(this.p)) this.p[k] = this.f[k] + (this.p[k] - this.f[k]) * this.P.ret ** d;
    }
    this.dia = day;
  }

  /** The day ends: part of what was gained on each family practised becomes floor (`cons`). */
  tancaDia() {
    for (const k of this.avui) this.f[k] += this.P.cons * (this.p[k] - this.f[k]);
    this.avui.clear();
  }

  /** Learning on family k: `quant` of the way to its ceiling. */
  apren(k, quant) {
    const abans = this.valor(k);
    this.p[k] += quant * (this.perfil(k).sostre - this.p[k]);
    this.avui.add(k);
    for (const [base, dalt] of Object.entries(this.P.depen || {}))
      if (delCorba(base) === k)
        for (const d of dalt.map(delCorba))
          this.p[d] = Math.min(this.perfil(d).sostre, this.valor(d) + 0.3 * (this.p[k] - abans));
  }

  /**
   * One question of family k: { encert, intents, segons }. Two attempts at most; `aLAtzar`: answered at random, to
   * finish (Aran-5), learning nothing. A question answered with care teaches a little (`lr`).
   */
  resposta(k, aLAtzar = false) {
    const U = this.U;
    if (aLAtzar) {
      let encert = U() < 0.15;
      let intents = 1;
      if (!encert) {
        intents = 2;
        encert = U() < 0.15;
      }
      return { encert, intents, segons: 3 + Math.floor(U() * 4) };
    }
    const p = this.valor(k);
    let encert = U() < p;
    let intents = 1;
    if (!encert) {
      intents = 2;
      encert = U() < 0.5 * p;
    }
    const segons = Math.round(this.P.seg * this.perfil(k).vel * (intents === 2 ? 1.6 : 1) * (0.7 + 0.6 * U()));
    this.apren(k, this.P.lr);
    return { encert, intents, segons };
  }

  /**
   * Whether the student comes on school day `day` (in order): their weekdays (`dies`), each with probability
   * `assist`; whole weeks away are drawn on the week's first school day (`setmanaFora`, Aran-5).
   */
  ve(day) {
    const dilluns = numero(day) - ((diaSetmana(day) + 6) % 7);
    if (dilluns !== this.setmana) {
      this.setmana = dilluns;
      this.fora = !!(this.P.setmanaFora && this.U() < this.P.setmanaFora);
    }
    return !this.fora && this.P.dies.includes(diaSetmana(day)) && this.U() < this.P.assist;
  }
}
