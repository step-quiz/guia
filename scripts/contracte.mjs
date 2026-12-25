/**
 * scripts/contracte.mjs — the contract with the sibling sites as test vectors (ARCHITECTURE.md §7.5).
 *
 * operacions (js/guia-pur.js, js/equacions/prova-nivell.js, js/confianca.js) and repas (js/guia.js) keep their own copies of
 * the clock, the token check, the return address, the level test's rule and the trust in the student's word as the
 * address carries it. Each site tests its copy, so nothing said they agree: these vectors do. The inputs are written here; every expected value is computed with guia's own code.
 *
 *   node scripts/contracte.mjs     writes tests/contracte-guia.json
 *
 * tests/contracte.js fails when the file is not what guia's code gives now. operacions and repas keep a verbatim
 * copy of it (their tests/contracte-guia.json) and run it against their own code. Change the contract here first,
 * regenerate, then copy the file to both siblings.
 *
 * Steps of a clock vector: ["toca", t] an interaction; ["visible", t, bool]; ["toques", t, pas, n] n interactions at
 * t, t + pas, …; ["foto", t, expected] the record up to t. Times in ms; the clock is created with
 * creaRellotge(inici, visible).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const carrega = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
export const FITXER = path.join(ROOT, "tests", "contracte-guia.json");

const s = (x) => Math.round(x * 1000);
const T0 = 1765700000000; // a real Date.now(), so that large numbers are tried too

const RELLOTGES = [
  {
    nom: "toca, s'amaga i torna",
    inici: 0,
    visible: true,
    passos: [
      ["toca", s(30)],
      ["toca", s(130)],
      ["visible", s(200), false],
      ["foto", s(500)],
      ["visible", s(800), true],
      ["foto", s(900)],
      ["toca", s(910)],
      ["toca", s(950)],
      ["foto", s(960)],
    ],
  },
  {
    nom: "s'obre amagada: no compta fins que es veu",
    inici: T0,
    visible: false,
    passos: [
      ["toca", T0 + s(50)],
      ["foto", T0 + s(100)],
      ["visible", T0 + s(100), true],
      ["foto", T0 + s(130)],
      ["foto", T0 + s(161)],
    ],
  },
  {
    nom: "arrodoniment: 59,4 s no és una pausa; 59,5 s sí, de 60",
    inici: 0,
    visible: true,
    passos: [
      ["toca", s(59.4)],
      ["toca", s(59.4 + 59.5)],
      ["foto", s(120)],
    ],
  },
  {
    nom: "la pausa en curs surt a la foto, i s'apunta quan s'acaba",
    inici: T0,
    visible: true,
    passos: [
      ["foto", T0 + s(70)],
      ["toca", T0 + s(80)],
      ["foto", T0 + s(81)],
    ],
  },
  {
    nom: "amagar-la acaba la pausa; el temps amagat no compta",
    inici: 0,
    visible: true,
    passos: [
      ["visible", s(90), false],
      ["visible", s(1000), true],
      ["foto", s(1050)],
      ["toca", s(1120)],
      ["foto", s(1121)],
    ],
  },
  {
    nom: "repetir visible o amagada no fa res; tocar-la amagada tampoc",
    inici: 0,
    visible: true,
    passos: [
      ["visible", s(10), true],
      ["visible", s(20), false],
      ["visible", s(25), false],
      ["toca", s(100)],
      ["visible", s(200), true],
      ["foto", s(230)],
    ],
  },
  {
    nom: "com a molt 1000 pauses, també a la foto",
    inici: 0,
    visible: true,
    passos: [
      ["toques", s(61), s(61), 1002],
      ["foto", s(61 * 1002 + 70)],
    ],
  },
];

const pregunta = (encert, intents, extra = {}) => ({ encert, intents, ...extra });
const RETORNS = [
  {
    nom: "una prova de nivell amb una pregunta saltada («No recordo res»)",
    dades: {
      tk: "ABCD2345",
      act: "equacions",
      durada: 120,
      visible: 110,
      pauses: [],
      preguntes: [
        pregunta(false, 1, { ajuda: false, segons: 12, errors: [], norecorda: true, nivell: 1 }),
        pregunta(true, 1, { ajuda: false, segons: 30, errors: [], nivell: 1 }),
      ],
    },
  },
  {
    nom: "una tanda d'operacions, amb errors, ajuda i text no ASCII",
    dades: {
      tk: "ABCD2345",
      act: "equacions",
      durada: 431,
      visible: 402,
      pauses: [75],
      preguntes: [
        pregunta(true, 1, { ajuda: false, segons: 40, errors: [] }),
        pregunta(true, 2, { ajuda: false, segons: 95, errors: ["AILLAR_SIGNE"] }),
        pregunta(false, 3, { ajuda: true, segons: 140, errors: ["AILLAR_SIGNE", "DIVIDIR_SIGNE"], id: "q-3.b" }),
      ],
      nota: "àé− 力 𝑥",
    },
  },
  {
    nom: "un bloc de repas: sense segons, amb pista",
    dades: {
      tk: "0123Z0ZZ",
      act: "full5.primer_grau",
      durada: 1260,
      visible: 1100,
      pauses: [64, 300],
      preguntes: [
        pregunta(true, 2, { ajuda: false, errors: ["SIGNE_SUMA"], id: "f5-b2-03" }),
        pregunta(true, 1, { ajuda: true, id: "f5-b2-04" }),
        pregunta(false, 2, { ajuda: false, errors: ["JERARQUIA", "JERARQUIA"], id: "f5-b2-05" }),
      ],
    },
  },
  {
    nom: "la prova de nivell: cada pregunta porta el seu nivell",
    dades: {
      tk: "Q8RZ1MXT",
      act: "equacions",
      durada: 300,
      visible: 290,
      pauses: [],
      preguntes: [
        pregunta(true, 1, { ajuda: false, segons: 30, nivell: 1 }),
        pregunta(true, 2, { ajuda: false, segons: 41, nivell: 1 }),
        pregunta(false, 2, { ajuda: false, segons: 80, errors: ["AILLAR_SIGNE"], nivell: 2 }),
      ],
    },
  },
  {
    nom: "una tanda d'equacions: el nivell de l'escala i el pas que falla a cada pregunta",
    dades: {
      tk: "K7PX3M2Q",
      act: "equacions",
      durada: 380,
      visible: 371,
      pauses: [],
      preguntes: [
        pregunta(true, 1, { ajuda: false, segons: 52, nivell: 4 }),
        pregunta(true, 2, { ajuda: false, segons: 71, errors: ["PAS_PARENTESI"], nivell: 2 }),
        pregunta(false, 2, {
          ajuda: false,
          segons: 98,
          errors: ["PAS_PARENTESI", "PAS_TRANSPOSAR", "AILLAR_SIGNE"],
          nivell: 4,
        }),
        pregunta(false, 2, { ajuda: false, segons: 120, errors: ["PAS_DENOMINADOR", "DEN_UN_TERME"], nivell: 5 }),
      ],
    },
  },
  {
    nom: "exemples d'errades per a l'analitzador: l'equació, l'etiqueta, el valor escrit i el bo",
    dades: {
      tk: "M3QX7K2P",
      act: "equacions",
      durada: 240,
      visible: 236,
      pauses: [],
      preguntes: [
        pregunta(false, 2, {
          ajuda: false,
          segons: 110,
          errors: ["PAS_PARENTESI", "PARENTESI_SUMA"],
          nivell: 3,
          mostres: [
            { eq: "3(x − 2) = x + 4", etiqueta: "PARENTESI_SUMA", escrit: 1, bo: -6 },
            { eq: "3(x − 2) = x + 4", etiqueta: "PAS_PARENTESI", escrit: -2, bo: -6 },
          ],
        }),
        pregunta(true, 1, { ajuda: false, segons: 40, nivell: 2 }),
      ],
    },
  },
  {
    nom: "un bloc de repas per a l'analitzador: pistes, opcions i resolució",
    dades: {
      tk: "P2W8M4RZ",
      act: "full5.primer_grau",
      durada: 900,
      visible: 860,
      pauses: [],
      preguntes: [
        pregunta(true, 1, { ajuda: true, pistes: 2, opcions: true, id: "f5-b2-06" }),
        pregunta(false, 3, { ajuda: false, resolucio: true, id: "f5-b2-07" }),
        pregunta(true, 1, { ajuda: false, id: "f5-b2-08" }),
      ],
    },
  },
  {
    nom: "la primera activitat flexible: el que en diu l'alumne, i el resum",
    dades: {
      tk: "F1RST234",
      act: "equacions",
      durada: 420,
      visible: 405,
      pauses: [],
      preguntes: [
        pregunta(true, 1, { ajuda: false, segons: 30, errors: [], nivell: 1, id: "f3.1" }),
        pregunta(true, 1, { ajuda: false, segons: 41, errors: [], nivell: 2, id: "f3.2", diu: "facil" }),
        pregunta(false, 2, { ajuda: false, segons: 120, errors: ["PAS_PARENTESI"], nivell: 4, id: "f3.4" }),
        pregunta(true, 2, {
          ajuda: false,
          segons: 95,
          errors: ["PAS_PARENTESI"],
          nivell: 4,
          id: "f0.4",
          diu: "costava",
        }),
      ],
      primera: {
        lloc: 4,
        passos: ["surt", "surt", "diu", "treball", "nose", "nose"],
        mirats: [],
        explicacions: [
          { pas: 4, diu: "altra" },
          { pas: 4, diu: "encaraNo" },
        ],
        paraula: { a: 3, b: 1, dites: 1, certes: 1, mitges: 0 },
      },
    },
  },
  {
    nom: "una resolució vista: cap pregunta",
    dades: { tk: "ZZZZ9999", act: "resolucio", durada: 61, visible: 58, pauses: [], preguntes: [] },
  },
  {
    nom: "els límits: 1000 pauses, 100 preguntes, 20 intents, un dia",
    dades: {
      tk: "ABCD2345",
      act: "enters",
      durada: 86400,
      visible: 86400,
      pauses: Array(1000).fill(60),
      preguntes: Array.from({ length: 100 }, (_, i) => pregunta(i % 2 === 0, i % 2 ? 1 : 20, { segons: 86400 })),
    },
  },
];

// what Maryam never takes (the whole return is rejected): written down for the siblings' authors
const bo = RETORNS[0].dades;
const { primera: PRIMERA } = RETORNS.find((r) => r.dades.primera).dades;
const REBUTJATS = [
  ["1001 pauses", { ...bo, pauses: Array(1001).fill(60) }],
  ["més d'un dia", { ...bo, durada: 86401 }],
  ["un temps amb decimals", { ...bo, visible: 401.5 }],
  ["un testimoni en minúscules", { ...bo, tk: "abcd2345" }],
  ["una activitat amb espais", { ...bo, act: "full 5" }],
  ["0 intents", { ...bo, preguntes: [pregunta(true, 0)] }],
  ["21 intents", { ...bo, preguntes: [pregunta(false, 21)] }],
  ["una etiqueta en minúscules", { ...bo, preguntes: [pregunta(false, 1, { errors: ["signe"] })] }],
  ["el nivell 10", { ...bo, preguntes: [pregunta(true, 1, { nivell: 10 })] }],
  ["21 pistes", { ...bo, preguntes: [pregunta(true, 1, { pistes: 21 })] }],
  ["opcions que no és sí o no", { ...bo, preguntes: [pregunta(true, 1, { opcions: 1 })] }],
  [
    "3 exemples en una pregunta",
    {
      ...bo,
      preguntes: [
        pregunta(false, 1, { mostres: Array(3).fill({ eq: "x = 2", etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }) }),
      ],
    },
  ],
  [
    "un exemple amb un camp de més",
    {
      ...bo,
      preguntes: [
        pregunta(false, 1, { mostres: [{ eq: "x = 2", etiqueta: "PAS_AILLAR", escrit: 1, bo: 2, nom: "x" }] }),
      ],
    },
  ],
  [
    "un exemple amb HTML",
    {
      ...bo,
      preguntes: [pregunta(false, 1, { mostres: [{ eq: "<b>x</b> = 2", etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }] })],
    },
  ],
  ["101 preguntes", { ...bo, preguntes: Array(101).fill(pregunta(true, 1)) }],
  ["una frase que no és cap de les dues", { ...bo, preguntes: [pregunta(true, 1, { diu: "regular" })] }],
  ["la primera activitat, amb un lloc que no existeix", { ...bo, primera: { ...PRIMERA, lloc: 8 } }],
  ["la primera activitat, sense la confiança", { ...bo, primera: { ...PRIMERA, paraula: undefined } }],
];

// the trust in the student's word: Maryam's address carries it (js/io/launch.js), the activity goes on from it
const PARAULES = [
  { a: 2, b: 1, dites: 0, certes: 0, mitges: 0 },
  { a: 4.71, b: 1.5, dites: 4, certes: 3, mitges: 1 },
  { a: 11.99, b: 1, dites: 120, certes: 120, mitges: 0 },
];

const BONA = [
  pregunta(true, 1),
  pregunta(true, 2, { ajuda: false }),
  pregunta(true, 3),
  pregunta(true, 1, { ajuda: true }),
  pregunta(false, 1),
  pregunta(false, 2, { ajuda: false }),
];

// the level test's questions as operacions sends them: in order, question i of level ⌊i / PER_NIVELL⌋ + 1
const PROVES = [
  ["tot ben fet", Array(10).fill(pregunta(true, 1))],
  ["la primera, malament", [pregunta(false, 2)]],
  ["al segon intent, ben feta", Array(4).fill(pregunta(true, 2))],
  ["al tercer intent, no", [pregunta(true, 3)]],
  ["el nivell 3, la segona amb ajuda", [...Array(5).fill(pregunta(true, 1)), pregunta(true, 1, { ajuda: true })]],
  ["el nivell 2, a mitges", Array(3).fill(pregunta(true, 1))],
  // the second chance (David, 2026-12-19): the first not well done has a spare of the same level; the second ends it
  [
    "una errada i la de reserva ben feta",
    [
      pregunta(true, 1),
      pregunta(false, 2),
      ...Array(5).fill(pregunta(true, 1)),
      pregunta(false, 2),
      pregunta(false, 2),
    ],
  ],
  ["dues errades seguides", [pregunta(true, 1), pregunta(false, 2), pregunta(true, 3)]],
  ["tot ben fet amb una reserva", [pregunta(false, 2), ...Array(15).fill(pregunta(true, 1))]],
  // «No recordo res» (David, 2026-12-22): a skipped question is no mistake and repeats its position; a second one at
  // the same position ends the test
  ["una saltada i la següent ben feta", [pregunta(false, 1, { norecorda: true }), ...Array(4).fill(pregunta(true, 1))]],
  [
    "dues saltades al mateix nivell",
    [
      pregunta(true, 1),
      pregunta(false, 1, { norecorda: true }),
      pregunta(false, 1, { norecorda: true }),
      pregunta(true, 1),
    ],
  ],
  [
    "una saltada i una errada no l'aturen",
    [pregunta(false, 1, { norecorda: true }), pregunta(false, 2), ...Array(3).fill(pregunta(true, 1))],
  ],
  [
    "saltades a nivells diferents",
    [
      pregunta(false, 1, { norecorda: true }),
      ...Array(3).fill(pregunta(true, 1)),
      pregunta(false, 1, { norecorda: true }),
      ...Array(3).fill(pregunta(true, 1)),
    ],
  ],
];

// Where a sibling served on `host` sends its result (js/webs.js): the GitHub copy to Maryam's GitHub copy, every
// other host (its own, a stranger's, a local server) to guia.step-quiz.net
const ESTRANYS = ["exemple.github.io", "localhost"];
const destiDe = (desti) => ({ desti: desti + "/", origen: new URL(desti).origin });
const mirallDe = ({ WEBS, GUIA, MIRALL }) => [
  { host: MIRALL, ...destiDe(GUIA.mirall) },
  ...WEBS.filter((w) => w.retorna).map((w) => ({ host: new URL(w.origen).hostname, ...destiDe(GUIA.origen) })),
  ...ESTRANYS.map((host) => ({ host, ...destiDe(GUIA.origen) })),
];

export async function genera() {
  const { creaRellotge, PAUSA_MIN, PAUSES_MAX } = await carrega("js/io/rellotge.js");
  const T = await carrega("js/io/retorn.js");
  const { nivellDeProva, PER_NIVELL_PROVA, RESERVA_PROVA } = await carrega("js/engine/temporada.js");
  const { token, adreca } = await carrega("js/io/launch.js");
  const webs = await carrega("js/webs.js");
  const R = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8")).resources;
  const prova = new URL(R.find((r) => r.id === "op.equacions.prova").url).searchParams;
  const preguntesProva = Number(prova.get("totaloperations"));
  if (Number(prova.get("maxintents")) !== T.INTENTS_BONA)
    throw new Error("op.equacions.prova: maxintents ≠ INTENTS_BONA");

  const rellotges = RELLOTGES.map(({ nom, inici, visible, passos }) => {
    const r = creaRellotge(inici, visible);
    const fets = passos.map(([op, t, ...a]) => {
      if (op === "toca") r.toca(t);
      else if (op === "visible") r.visible(t, a[0]);
      else if (op === "toques") for (let k = 0; k < a[1]; k++) r.toca(t + k * a[0]);
      else if (op === "foto") return [op, t, r.foto(t)];
      return [op, t, ...a];
    });
    return { nom, inici, visible, passos: fets };
  });

  const retorns = RETORNS.map(({ nom, dades }) => {
    const b64 = T.escriu("operacions", dades).split(".").pop();
    const { app, ...lectura } = T.llegeix(`#r1.operacions.${b64}`);
    if (lectura.error || app !== "operacions") throw new Error(`${nom}: Maryam does not read it`);
    return { nom, dades, base64url: b64, lectura };
  });
  const rebutjats = REBUTJATS.map(([nom, dades]) => {
    const l = T.llegeix(T.escriu("operacions", dades));
    if (!l.error) throw new Error(`${nom}: Maryam reads it`);
    return { nom, base64url: T.escriu("operacions", dades).split(".").pop(), error: l.error };
  });

  const primera = R.find((r) => r.id === "op.equacions.primera");
  const paraules = PARAULES.map((paraula) => {
    const text = new URL(adreca(primera, "ABCD2345", "", paraula)).searchParams.get("paraula");
    return { text, paraula };
  });

  const testimoni = token((n) => Uint8Array.from({ length: n }, (_, i) => i * 37 + 11));
  return {
    nota:
      "Generated by scripts/contracte.mjs in step-quiz/guia from guia's own code (ARCHITECTURE.md §7.5). " +
      "operacions and repas keep a verbatim copy in tests/contracte-guia.json: never edit it there.",
    constants: {
      PAUSA_MIN,
      PAUSES_MAX,
      INTENTS_BONA: T.INTENTS_BONA,
      PROVA_PREGUNTES: preguntesProva,
      PROVA_PER_NIVELL: PER_NIVELL_PROVA,
      PROVA_NIVELLS: (preguntesProva - RESERVA_PROVA) / PER_NIVELL_PROVA,
      PROVA_RESERVA: RESERVA_PROVA,
      PRIMERA_PASSOS: primera.skills.length,
    },
    testimonis: {
      valids: ["ABCD2345", "0123Z0ZZ", testimoni],
      invalids: ["", "abcd2345", "ABCD234", "ABCD23456", "ABCD 234", "ABCDÉ234", "ABCD-234", null, 12345678],
    },
    mirall: mirallDe(webs),
    paraules,
    rellotges,
    retorns,
    rebutjats,
    bona: BONA.map((p) => ({ pregunta: p, bona: !!T.bona(p) })),
    proves: PROVES.map(([nom, tot]) => {
      // as the sibling asks them: each question of the level of its position (the questions well done before it), the
      // test ending at the (RESERVA_PROVA + 1)th not well done or at its last level's questions well done
      const preguntes = [];
      let errades = 0;
      const saltades = new Map();
      for (const p of tot) {
        const fetes = preguntes.filter((q) => T.bona(q)).length;
        if (errades > RESERVA_PROVA || fetes >= preguntesProva - RESERVA_PROVA) break;
        preguntes.push(p);
        if (p.norecorda) {
          saltades.set(fetes, (saltades.get(fetes) || 0) + 1);
          if (saltades.get(fetes) >= 2) break;
        } else if (!T.bona(p)) errades++;
      }
      const amb = preguntes.map((p, i) => ({
        ...p,
        nivell: Math.floor(preguntes.slice(0, i).filter((q) => T.bona(q)).length / PER_NIVELL_PROVA) + 1,
      }));
      return { nom, preguntes: amb, nivell: nivellDeProva(amb.map((p) => ({ ...p, bona: !!T.bona(p) }))) };
    }),
  };
}

/** One line per vector, so that a change shows as the vectors it touches. */
export const text = (c) =>
  "{\n" +
  Object.entries(c)
    .map(([k, v]) => {
      const valor = Array.isArray(v)
        ? `[\n${v.map((x) => "  " + JSON.stringify(x)).join(",\n")}\n ]`
        : JSON.stringify(v);
      return ` ${JSON.stringify(k)}: ${valor}`;
    })
    .join(",\n") +
  "\n}\n";

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(FITXER, text(await genera()));
  console.log(
    `${path.relative(ROOT, FITXER)}: written. Copy it, unchanged, to operacions and repas (tests/contracte-guia.json).`
  );
}
