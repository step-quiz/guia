/**
 * js/simulacio/persones.js — the Aran-k student personas (David's decision; Aran-6 only for the tools), as data the simulators read: the
 * audit's (tools/aran/aran.mjs, through tools/aran/persones.mjs, which re-exports this file) and simulador.html's
 * (js/simulacio/alumne.js). One place for both.
 *
 * Every number here is INVENTED (no real student data yet): the simulator is valid for structural findings (which
 * turns of the dialogs each persona walks, loops, dead ends, how many sessions a season takes, what Maryam says and
 * whether it is true) and for comparing engine versions on the same personas and seeds. It is not evidence that a
 * real student learns.
 *
 * Hidden state per item family k (L1..L6 = the ladder of the equations in content/temes.json; ENT integers, DIST
 * parentheses, LLA algebraic language): p[k] = probability of a right first attempt. A second attempt succeeds with 0.5·p.
 * The other topics use the same curve L1..L6 by the place of each level in their ladder (js/simulacio/alumne.js
 * posicio): no number here is per topic.
 * `nom` and `descripcio`: what the simulation page says of each one (the teacher's words, not a student's).
 *   sostre  ceiling p tends to with practice       lr    learning per question answered with care
 *   lrEx    learning per worked example seen       ret   retention per calendar day (towards the floor f)
 *   cons    how much of a day's gain becomes floor (consolidation)
 *   seg     seconds per level-1 question (scaled by VEL)
 * Behaviour: dies (weekdays it may come: 1 = Monday), assist (probability of coming on such a day), minuts (15/30
 * weights), choices at the turns of the chapters, biaix (how far above or below the truth the student thinks they are
 * when they say «Això em surt fàcilment» or «Això recordo que em costava»; 0 when absent), and for Aran-5 the ways of
 * not doing the work.
 */
export const KEYS = ["L1", "L2", "L3", "L4", "L5", "L6", "ENT", "DIST", "LLA"];
export const VEL = { L1: 1, L2: 1.3, L3: 1.8, L4: 2.2, L5: 2.8, L6: 6, ENT: 0.8, DIST: 1.5, LLA: 1.6 };

const tots = (v, extra = {}) => ({ ...Object.fromEntries(KEYS.map((k) => [k, v])), ...extra });

export const PERSONES = {
  "Aran-1": {
    nom: "Ho sap tot",
    descripcio: "Se'n recorda perfectament; potser li calen problemes.",
    resum: "Se'n recorda perfectament de les equacions; potser li calen problemes.",
    p0: { L1: 0.98, L2: 0.97, L3: 0.95, L4: 0.94, L5: 0.9, L6: 0.6, ENT: 0.98, DIST: 0.95, LLA: 0.8 },
    sostre: tots(0.98, { L6: 0.93, LLA: 0.95 }),
    lr: 0.08,
    lrEx: 0.05,
    ret: 0.999,
    cons: 0.5,
    seg: 12,
    dies: [1, 3, 5],
    assist: 0.9,
    minuts: [
      [15, 0.6],
      [30, 0.4],
    ],
    triaDia: [[1, 1]], // «Un pas nou»
    prioritat: [[0, 1]],
    problemes: [[0, 1]], // «Sí»
    persisteix: 0.9,
    unaMes: 0,
    // the close: «Necessito uns altres reptes» when everything went well
    tanca: (avg) =>
      avg >= 0.8
        ? [
            [3, 0.5],
            [0, 0.5],
          ]
        : [[1, 1]],
  },
  "Aran-2": {
    nom: "Ho ha oblidat",
    descripcio: "Ho ha oblidat, però ho sabia fer: es posa al dia de pressa.",
    resum: "Ho ha oblidat, però ho sabia fer: es posa al dia de pressa.",
    p0: { L1: 0.85, L2: 0.7, L3: 0.5, L4: 0.4, L5: 0.3, L6: 0.3, ENT: 0.85, DIST: 0.6, LLA: 0.6 },
    sostre: tots(0.95, { L6: 0.85 }),
    lr: 0.15, // «savings»: what was once known comes back fast
    lrEx: 0.35,
    ret: 0.995,
    cons: 0.5,
    seg: 18,
    dies: [1, 3, 5],
    assist: 0.85,
    minuts: [
      [15, 0.5],
      [30, 0.5],
    ],
    triaDia: [
      [1, 0.6],
      [2, 0.4],
    ],
    prioritat: [[0, 1]],
    problemes: [[0, 1]],
    persisteix: 0.8,
    unaMes: 0,
    tanca: (avg) =>
      avg >= 0.8
        ? [
            [0, 0.7],
            [3, 0.3],
          ]
        : [[1, 1]],
  },
  "Aran-3": {
    nom: "Insegur i treballador",
    descripcio: "Insegur, però ho va estudiar i és molt treballador.",
    resum: "Insegur amb la manipulació algebraica, però ho va estudiar i és molt treballador.",
    p0: { L1: 0.85, L2: 0.7, L3: 0.55, L4: 0.45, L5: 0.35, L6: 0.3, ENT: 0.8, DIST: 0.55, LLA: 0.55 },
    sostre: tots(0.92, { L6: 0.8 }),
    lr: 0.05,
    lrEx: 0.12,
    ret: 0.993,
    cons: 0.35,
    seg: 30,
    dies: [1, 2, 3, 4, 5],
    assist: 0.95,
    minuts: [[30, 1]],
    triaDia: [[0, 1]], // «Un repàs»: insecure
    biaix: -0.35,
    prioritat: [[0, 1]],
    problemes: [
      [0, 0.7],
      [1, 0.3],
    ],
    persisteix: 1,
    unaMes: 0.3, // «Vull fer la següent sessió, avui»
    // underconfident: even after a good day, «m'he bloquejat» or «massa difícil»
    tanca: (avg) =>
      avg >= 0.8
        ? [
            [1, 0.6],
            [2, 0.4],
          ]
        : [[2, 1]],
  },
  "Aran-4": {
    nom: "Poca base",
    descripcio: "Poca base: s'equivoca una i altra vegada i li costa consolidar.",
    resum: "Poca base manipulativa: s'equivoca una i altra vegada i li costa consolidar.",
    p0: { L1: 0.45, L2: 0.3, L3: 0.15, L4: 0.1, L5: 0.05, L6: 0.05, ENT: 0.5, DIST: 0.25, LLA: 0.3 },
    sostre: { L1: 0.85, L2: 0.75, L3: 0.6, L4: 0.45, L5: 0.3, L6: 0.25, ENT: 0.85, DIST: 0.6, LLA: 0.6 },
    lr: 0.025,
    lrEx: 0.04,
    ret: 0.97,
    cons: 0.12,
    seg: 40,
    dies: [1, 3, 5],
    assist: 0.85,
    minuts: [
      [15, 0.7],
      [30, 0.3],
    ],
    triaDia: [
      [0, 0.5],
      [2, 0.5],
    ],
    prioritat: [[0, 1]],
    problemes: [[1, 1]],
    persisteix: 0.7,
    unaMes: 0,
    tanca: (avg) =>
      avg >= 0.8
        ? [[0, 1]]
        : avg >= 0.5
          ? [[1, 1]]
          : [
              [2, 0.7],
              [1, 0.3],
            ],
    // integers really hold the equations back
    depen: { ENT: ["L1", "L2", "L3"] },
  },
  "Aran-5": {
    nom: "Inconstant",
    descripcio: "Inconstant, poc complidor, poc seriós.",
    resum: "Inconstant, poc complidor, poc seriós.",
    p0: { L1: 0.75, L2: 0.55, L3: 0.35, L4: 0.25, L5: 0.15, L6: 0.15, ENT: 0.7, DIST: 0.4, LLA: 0.45 },
    sostre: tots(0.85, { L5: 0.7, L6: 0.6 }),
    lr: 0.04,
    lrEx: 0.03,
    ret: 0.985,
    cons: 0.15,
    seg: 15,
    dies: [1, 2, 3, 4, 5],
    assist: 0.3, // and whole weeks away (setmanaFora)
    setmanaFora: 0.35,
    minuts: [[15, 1]],
    triaDia: [[2, 1]],
    prioritat: [
      [0, 0.5],
      [1, 0.5],
    ],
    problemes: [
      [0, 0.5],
      [1, 0.5],
    ],
    persisteix: 0.2,
    unaMes: 0,
    tanca: () => [[0, 1]], // «M'ha anat bé, la veritat», always: the fastest click
    // the ways of not doing the work
    biaix: 0.35,
    atzar: 0.25, // a set answered at random, to finish
    autoinforme: 0.15, // «Les he fet totes bé» in the waiting view, without doing it
    diuSi: 0.7, // at the self-check ladder of the level test (z1–z5): «Sí, la sé resoldre»
    noMira: 0.5, // «Mira com es resol»: back without looking
    abandona: 0.035, // per screen: closes the tab and goes
    reinicia: 0.4, // after 14 days without a chapter: «Prefereixo tornar a començar» (aran.mjs had it built in)
  },
  // David's question: difficulties and insecurity, but committed: works every day and sends the code every Friday
  "Aran-6": {
    nom: "Constant i insegur",
    eines: true, // only for tools/aran and the tests: simulador.html keeps its five
    descripcio: "Poca base i insegur, però treballa cada dia i envia el codi cada divendres.",
    resum: "Poca base, insegur, però constant: treballa cada dia i envia el codi cada divendres.",
    p0: { L1: 0.45, L2: 0.3, L3: 0.15, L4: 0.1, L5: 0.05, L6: 0.05, ENT: 0.5, DIST: 0.25, LLA: 0.3 },
    sostre: { L1: 0.85, L2: 0.75, L3: 0.6, L4: 0.45, L5: 0.3, L6: 0.25, ENT: 0.85, DIST: 0.6, LLA: 0.6 },
    lr: 0.025,
    lrEx: 0.04,
    ret: 0.97,
    cons: 0.12,
    seg: 40,
    dies: [1, 2, 3, 4, 5],
    assist: 0.95,
    minuts: [[30, 1]],
    triaDia: [[0, 1]], // «Un repàs»
    biaix: -0.35,
    prioritat: [[0, 1]],
    problemes: [[1, 1]], // «Encara no»
    persisteix: 1,
    unaMes: 0,
    noMira: 0,
    // insecure: even after a good day, «m'he bloquejat» or «massa difícil»; never asks for other challenges
    tanca: (avg) =>
      avg >= 0.8
        ? [
            [1, 0.6],
            [2, 0.4],
          ]
        : [[2, 1]],
    depen: { ENT: ["L1", "L2", "L3"] },
  },
};
