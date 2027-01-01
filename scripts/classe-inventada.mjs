/**
 * scripts/classe-inventada.mjs — writes content/classe-inventada.tsv: the answers' sheet of a Google Form after two weeks of an
 * INVENTED class (11–22 January 2027), for the button «Prova-ho amb una classe inventada» of the analyser and its tests.
 * Every student goes through Maryam's real engine (js/simulacio/), their equations are the real ones of each set's token
 * (js/analisi/equacions.js), and each one has slips of their own. The addresses are of a reserved domain (example.org).
 *   node scripts/classe-inventada.mjs          writes the file (the same one every time)
 *   node scripts/classe-inventada.mjs --mira   prints the table it gives, and writes nothing
 * It must be written again when what a code holds changes (tests/taula.mjs says so).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ARREL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FITXER = path.join(ARREL, "content", "classe-inventada.tsv");
const mod = (f) => import(pathToFileURL(path.join(ARREL, "js", f)).href);
const json = (f) => JSON.parse(fs.readFileSync(path.join(ARREL, "content", f), "utf8"));
const { creaAran, diesDelCurs } = await mod("simulacio/aran.js");
const { atzar } = await mod("simulacio/alumne.js");
const { index } = await mod("io/retorn.js");
const { codificaRic, descodificaRic } = await mod("io/codiric.js");
const { nouModel } = await mod("engine/model.js");
const { perAlCodi } = await mod("engine/conversation.js");
const { informe } = await mod("analisi/informe.js");
const { refes, textDe } = await mod("analisi/equacions.js");
const { filaDe, celles, detall, COLUMNES } = await mod("analisi/taula.js");
const { diesDe } = await mod("analisi/setmanes.js");
const { MathEngine } = await import(
  pathToFileURL(path.join(ARREL, "vendor", "operacions", "js", "equacions", "math-engine.js")).href
);

const res = json("resources.json");
const er = json("errors.json");
const cal = json("calendari.json");
const K = {
  DS: Object.fromEntries(["primer-dia", "capitol", "manteniment"].map((d) => [d, json(`dialogs/${d}.json`)])),
  R: new Map(res.resources.map((r) => [r.id, r])),
  temes: new Map(json("temes.json").temes.map((t) => [t.id, t])),
  idx: index(er.errors),
  pausaConversa: res.pausaConversa,
  tanda,
};
const ctx = { ...K, cal, errors: er.errors, passos: er.passos, skills: json("skills.json").skills };
const SETMANES = [
  { des: "2027-01-11", fins: "2027-01-17" },
  { des: "2027-01-18", fins: "2027-01-24" },
];
const AVUI = "2027-01-22";
const DEMA = "2027-01-25";
const DIES = diesDelCurs(cal).filter((d) => d >= SETMANES[0].des && d <= AVUI);

// ---------------------------------------------------------------------------------------------- the slips of a set
/** The values that are the slip `tag` in step `s`. */
function valorsDe(s, tag) {
  const v = s.denominador ? s.answer / s.denominador : NaN;
  const d = s.denominador;
  return [...(s.errors || []).filter((e) => e[2] === tag).map((e) => e[0]), v, v + d, v / d, -v * d].filter(
    (x) => Number.isInteger(x) && x !== s.answer && etiquetes(s, x).at(-1) === tag
  );
}
/** What the page sends for the value `x` in step `s`: the step, and the slip when it has a name. */
const etiquetes = (s, x) => [
  ...MathEngine.etiquetesError(s, x),
  ...(s.errors || []).filter((e) => e[0] === x && e[2]).map((e) => e[2]),
];
/** An error with no name in step `s`: the x isolated by subtracting, or a sum that is one or two off. */
function qualsevol(s, U) {
  const resta = s.type === "solve" ? s.dispRightBefore[0].v - s.dispLeftBefore[0].c : NaN;
  const provats = [resta, s.answer + 1 + Math.floor(2 * U()), s.answer - 1];
  return provats.find((x) => Number.isInteger(x) && x !== s.answer && etiquetes(s, x).length === 1);
}

/**
 * The results of a set of equations before they go back (js/simulacio/aran.js `K.tanda`): the same number of wrong answers,
 * in the equations where the student's slips can come, with their tags and the real value written.
 */
function tanda(c, r, tk, preguntes) {
  if (c.canvia) c.canvia(c, r, preguntes);
  const u = new URL(r.url).searchParams;
  if (r.act !== "equacions" || !u.get("nivell") || u.get("prova") || u.get("primera")) return;
  const eqs = refes(tk, r.url).map((q) => ({ q, passos: MathEngine.determineSteps(q) }));
  const U = c.UErr;
  const possibles = eqs.map(({ passos }) =>
    Object.entries(c.errades).flatMap(([tag, pes]) =>
      passos.flatMap((s) => valorsDe(s, tag).map((x) => ({ s, x, pes: pes * U() })))
    )
  );
  const pes = (k) => Math.max(0, ...possibles[k].map((p) => p.pes)) + U() / 100;
  const ordre = preguntes.map((_, k) => [k, pes(k)]).sort((a, b) => b[1] - a[1]);
  const malament = (p) => !(p.encert && p.intents === 1);
  const resultats = preguntes.map((p) => ({ ...p })).sort((a, b) => malament(b) - malament(a));
  ordre.forEach(([k], i) => {
    const { q, passos } = eqs[k];
    const p = { ...resultats[i], nivell: MathEngine.nivellEscala(q) };
    delete p.errors;
    if (malament(p)) {
      const seva = possibles[k].sort((a, b) => b.pes - a.pes)[0];
      const s = seva ? seva.s : passos[Math.floor(U() * passos.length)];
      const x = seva ? seva.x : qualsevol(s, U);
      if (Number.isInteger(x)) {
        p.errors = etiquetes(s, x);
        p.mostres = [{ eq: textDe(q), etiqueta: p.errors.at(-1), escrit: x, bo: s.answer }];
      }
    }
    preguntes[k] = p;
  });
}

// --------------------------------------------------------------------------------------------------- the students
/** With work in the week, and nothing to say of it. */
const tranquil = (f) => f.setmana.dies > 0 && !f.setmana.atzar && !f.salt && !f.encallat && !f.moltBe;
const encalla = (f, tag) => f.encallades[0] && f.encallades[0].tag === tag && f.encallades[0].de >= 5;
const obre = (f, tros) => f.seguent && f.seguent.que === "activitat" && f.seguent.recurs.includes(tros);
const feta = (f, dies, min) => f.setmana.dies === dies && f.setmana.minuts >= min;
/** Laia: one day almost all of it wrong, and the next day of the same activity all right in a third of the time. */
function salta(c, r, preguntes) {
  const abans = (c.saltat = c.saltat || {});
  if (!/\.n\d$/.test(r.id) || c.avuiDia < SETMANES[1].des) return;
  const be = !!abans[r.id] && abans[r.id] !== c.avuiDia;
  for (const p of preguntes) Object.assign(p, { encert: be, intents: be ? 1 : 2, segons: be ? 14 : 52 });
  abans[r.id] = abans[r.id] || c.avuiDia;
}
/** The class's rhythm: two or three days a week, a quarter of an hour. */
const RITME = { dies: [1, 2, 3, 4, 5], assist: 0.55, minuts: [[15, 1]], unaMes: 0, setmanaFora: 0 };
/**
 * Each student: the persona that answers (js/simulacio/persones.js), the slips that are theirs with their weight, and what
 * the row of the table has to show (`cond`): the first seed that gives it is used.
 */
const CLASSE = [
  {
    nom: "aina.p",
    tipus: "Aran-4",
    errades: { DIVIDIR_SIGNE: 1 },
    cond: (f) => encalla(f, "DIVIDIR_SIGNE") && obre(f, "enters.n2"),
  },
  {
    nom: "bilal.r",
    tipus: "Aran-3",
    errades: {},
    cond: (f) => !f.encallades.length && tranquil(f) && f.pas.n >= 4 && feta(f, 3, 30),
  },
  {
    nom: "carla.m",
    tipus: "Aran-4",
    errades: { AILLAR_SIGNE: 1 },
    cond: (f) => f.passada.dies === 3 && encalla(f, "AILLAR_SIGNE"),
    setmanes: 1,
  },
  {
    nom: "didac.s",
    tipus: "Aran-3",
    errades: { PARENTESI_UN_TERME: 1 },
    cond: (f) => encalla(f, "PARENTESI_UN_TERME") && f.pas.n === 4 && f.setmana.dies >= 2,
    doble: true,
  },
  {
    nom: "elia.v",
    tipus: "Aran-2",
    errades: {},
    cond: (f) => f.moltBe && f.pas.n === 5 && f.setmana.dies >= 2,
  },
  {
    nom: "farid.b",
    tipus: "Aran-5",
    errades: {},
    cond: (f) =>
      f.recents.preguntes >= 5 &&
      f.recents.preguntes < 15 &&
      f.setmana.dies === 1 &&
      tranquil(f) &&
      !f.encallades.length,
  },
  {
    nom: "gina.t",
    tipus: "Aran-5",
    errades: { REDUIR_SIGNES: 1, AILLAR_SIGNE: 0.5 },
    cond: (f) => encalla(f, "REDUIR_SIGNES") && f.pas.n === 4 && tranquil(f),
  },
  {
    nom: "hamza.e",
    tipus: "Aran-3",
    errades: { DEN_UN_TERME: 1, PARENTESI_MENYS: 0.4 },
    cond: (f) => encalla(f, "DEN_UN_TERME") && f.pas.n === 5 && f.setmana.dies >= 2,
  },
  {
    nom: "iris.c",
    tipus: "Aran-6",
    errades: { AILLAR_SIGNE: 1, DIVIDIR_SIGNE: 0.6 },
    cond: (f) =>
      f.encallat && f.encallades.length >= 2 && encalla(f, "DIVIDIR_SIGNE") && f.pas.n === 2 && f.setmana.dies >= 3,
  },
  {
    nom: "joel.f",
    tipus: "Aran-5",
    errades: {},
    cond: (f) => f.setmana.atzar > 0 && f.setmana.dies === 2 && !f.salt && !f.encallat,
  },
  {
    nom: "khadija.a",
    tipus: "Aran-4",
    errades: { AILLAR_SIGNE: 1 },
    cond: (f) => encalla(f, "AILLAR_SIGNE") && f.pas.n === 2 && f.seguent.que === "tria" && f.setmana.dies === 3,
    diu: (codi) => `Hola! El meu codi és aquest: ${codi}. Gràcies!`,
  },
  { nom: "laia.g", tipus: "Aran-3", errades: {}, canvia: salta, cond: (f) => !!f.salt },
  {
    nom: "marc.o",
    tipus: "Aran-4",
    errades: { DIVIDIR_SIGNE: 0.8, AILLAR_SIGNE: 0.6 },
    cond: (f) => f.passada.dies === 3 && f.encallades.length > 0,
    tallat: true,
  },
  {
    nom: "nora.h",
    tipus: "Aran-2",
    errades: {},
    cond: (f) => f.moltBe && f.pas.n === 7 && f.setmana.dies === 2,
  },
  {
    nom: "omar.d",
    tipus: "Aran-4",
    errades: { AILLAR_SIGNE: 1 },
    cond: (f) => encalla(f, "AILLAR_SIGNE") && obre(f, "enters.n1"),
  },
  {
    nom: "paula.n",
    tipus: "Aran-3",
    errades: { DEN_UN_TERME: 0.5 },
    cond: (f) => !f.encallades.length && tranquil(f) && f.pas.n === 5 && f.setmana.dies >= 2,
  },
  {
    nom: "quim.b",
    tipus: "Aran-5",
    errades: {},
    cond: (f) => !f.setmana.dies && f.passada.dies === 1 && f.recents.preguntes >= 5,
  },
  {
    nom: "rania.k",
    tipus: "Aran-6",
    errades: { REDUIR_SIGNES: 1 },
    cond: (f) => encalla(f, "REDUIR_SIGNES") && f.pas.n === 3,
  },
  {
    nom: "samir.l",
    tipus: "Aran-2",
    errades: { PARENTESI_MENYS: 1 },
    cond: (f) => f.encallades.length > 0 && f.encallades[0].tag === "PARENTESI_MENYS" && f.pas.n >= 5,
  },
  {
    nom: "txell.v",
    tipus: "Aran-4",
    errades: { AILLAR_SIGNE: 1 },
    cond: (f) => encalla(f, "AILLAR_SIGNE") && f.pas.n === 1 && f.setmana.dies >= 2,
  },
];
const SENSE = ["jana.r", "nil.c"]; // in the class's list of e-mails, and no code of theirs

/**
 * The memory as «Copia el codi» sends it (js/app.js): a session left halfway is closed, so that its work travels. Its times,
 * with the seconds of this student: the simulator's are whole minutes, and two students who began a session at the same
 * instant would be taken for the same one (js/engine/model.js mateixAlumne).
 */
function perEnviar(c, day, segons) {
  const m = perAlCodi(K.DS, c.m, { ...K, day, ara: c.ara, dialegs: K.DS });
  const hora = (k, v) => ((k === "inici" || k === "fi") && typeof v === "number" ? v + 1000 * segons : v);
  return JSON.parse(JSON.stringify(m, hora));
}
/** The two weeks of a student, with a seed: their memory and the time of their last session, at the end of each week. */
function viu({ tipus, errades, canvia }, llavor, segons) {
  const c = creaAran(tipus, "equacions", llavor, K);
  c.P = c.al.P = { ...c.P, ...RITME };
  Object.assign(c, { errades, canvia, UErr: atzar(llavor ^ 0x1f2e3d4c) });
  const caps = [null, null];
  for (const d of DIES) {
    if (c.acabat) return null; // the simulation stops when the topic is over
    c.avuiDia = d;
    for (const _ of c.dia(d)) void _;
    if (c.m.sessions.length) caps[d <= SETMANES[0].fins ? 0 : 1] = { m: perEnviar(c, d, segons), ara: c.ara };
  }
  return c.acabat ? null : caps;
}
const filaDelFinal = (m, w = SETMANES[1]) =>
  filaDe(m, informe(m, { ...ctx, avui: AVUI }), ctx, { w, dema: DEMA, enviat: AVUI });

/** The first seed whose row is the one wanted. */
async function troba(a, k) {
  for (let s = 1; s <= 1500; s++) {
    const caps = viu(a, 7919 * (k + 1) + 31 * s, k + 1);
    const m = caps && (a.setmanes === 1 ? caps[0] : caps[1]);
    if (!m || (a.tallat && !caps[0]) || !a.cond(filaDelFinal(m.m))) continue;
    // and the same once read back from its code, which keeps less
    if (a.cond(filaDelFinal((await descodificaRic(await codificaRic(m.m), nouModel)).model))) return caps;
  }
  throw new Error(`classe inventada: cap llavor no dona la fila de ${a.nom}`);
}

// ------------------------------------------------------------------------------------------------- the sheet
const dos = (n) => String(n).padStart(2, "0");
const marca = (ms) => {
  const d = new Date(ms);
  return `${dos(d.getUTCDate())}/${dos(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${d.getUTCHours()}:${dos(d.getUTCMinutes())}:${dos(d.getUTCSeconds())}`;
};
const correu = (nom) => `${nom}@example.org`;
const files = [];
const posa = (nom, ms, codi) => files.push({ nom, ms, codi });
for (const [k, a] of CLASSE.entries()) {
  const caps = await troba(a, k);
  const [un, dosA] = caps;
  const minuts = (n) => n * 60000 + 7000 * (k + 1);
  if (un) posa(a.nom, un.ara + minuts(3) - 3600e3, await codificaRic(un.m));
  if (a.setmanes === 1) continue;
  const codi = await codificaRic(dosA.m);
  const darrer = diesDe(dosA.m).at(-1);
  // who has not come back sends the same code again on the Thursday
  const ms = darrer < SETMANES[1].des ? Date.UTC(2027, 0, 21, 17, 42, 10) : dosA.ara + minuts(4) - 3600e3;
  posa(a.nom, ms, a.tallat ? codi.slice(0, Math.floor(codi.length * 0.6)) : a.diu ? a.diu(codi) : codi);
  if (a.doble) {
    // another computer: a history of its own
    let altre = null;
    for (let s = 1; !(altre && altre[0]); s++) altre = viu({ ...a, errades: {} }, 99991 + s, 40);
    posa(a.nom, altre[0].ara + minuts(2) - 3600e3, await codificaRic(altre[0].m));
  }
}
files.sort((a, b) => a.ms - b.ms);
const tsv =
  ["Marca de temps\tAdreça electrònica\tEnganxa aquí el teu codi de la Maryam"]
    .concat(files.map((f) => `${marca(f.ms)}\t${correu(f.nom)}\t${f.codi}`))
    // the class's list of e-mails, pasted under the answers
    .concat([...CLASSE.map((a) => a.nom), ...SENSE].sort().map(correu))
    .join("\n") + "\n";

if (process.argv.includes("--mira")) {
  for (const a of CLASSE) {
    const seves = files.filter((f) => f.nom === a.nom);
    console.log(
      `\n${a.nom} (${a.tipus}): ${seves.map((f) => `${marca(f.ms)}, ${f.codi.length} caràcters`).join(" · ")}`
    );
    const r = await descodificaRic((seves.at(-1).codi.match(/TM2\.[\w-]+/) || [""])[0], nouModel);
    if (r.error) {
      console.log("   illegible");
      continue;
    }
    const f = filaDelFinal(r.model);
    console.log(
      "   " +
        celles(f)
          .map((c, k) => `${COLUMNES[k + 1].nom}: ${c.text} ${c.xifra || ""}[${c.color}]`)
          .join(" · ")
    );
    for (const [que, text] of detall(f)) console.log(`      ${que}: ${text}`);
  }
} else {
  fs.writeFileSync(FITXER, tsv);
  console.log(
    `✓ content/classe-inventada.tsv: ${files.length} respostes de ${CLASSE.length} alumnes, ${Math.round(tsv.length / 1024)} KB`
  );
}
