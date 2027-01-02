/**
 * scripts/classe-inventada.mjs — writes content/classe-inventada.tsv: the answers' sheet of a Google Form after three weeks of an
 * INVENTED class (11–29 January 2027), for the button «Prova-ho amb una classe inventada» of the analyser and its tests.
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
const { RESTA } = await mod("engine/equacio.js");
const { perAlLink, situacio } = await mod("analisi/indicacio.js");
const { rep } = await mod("engine/indicacio.js");
const { filaDe, celles, cellesEvolucio, detall, COLUMNES } = await mod("analisi/taula.js");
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
const ctx = {
  ...K,
  cal,
  errors: er.errors,
  passos: er.passos,
  skills: json("skills.json").skills,
  indicacions: json("indicacions.json"),
};
const SETMANES = [
  { des: "2027-01-11", fins: "2027-01-17" },
  { des: "2027-01-18", fins: "2027-01-24" },
  { des: "2027-01-25", fins: "2027-01-31" },
];
const AVUI = "2027-01-29";
const DEMA = "2027-02-01";
const DIES = diesDelCurs(cal).filter((d) => d >= SETMANES[0].des && d <= AVUI);

// ---------------------------------------------------------------------------------------------- the slips of a set
/** What the page sends for the value `x` in step `s`: the step, and the slip when it has a name. */
const etiquetes = (s, x) => [
  ...MathEngine.etiquetesError(s, x),
  ...(s.errors || []).filter((e) => e[0] === x && e[2]).map((e) => e[2]),
];
/** The coefficient passed to the other side as a term (js/analisi/equacions.js RESTA). */
const resta = (s) => s.dispRightBefore[0].v - s.dispLeftBefore[0].c;
/** The values that are the slip `tag` in step `s`. */
function valorsDe(s, tag) {
  if (tag === RESTA) return s.type === "solve" && resta(s) !== s.answer ? [resta(s)] : [];
  const v = s.denominador ? s.answer / s.denominador : NaN;
  const d = s.denominador;
  return [...(s.errors || []).filter((e) => e[2] === tag).map((e) => e[0]), v, v + d, v / d, -v * d].filter(
    (x) => Number.isInteger(x) && x !== s.answer && etiquetes(s, x).at(-1) === tag
  );
}
/** An error with no name in step `s`: one or two off. */
const qualsevol = (s, U) =>
  [s.answer + 1 + Math.floor(2 * U()), s.answer - 1].find(
    (x) => etiquetes(s, x).length === 1 && !(s.type === "solve" && x === resta(s))
  );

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
const passa = (f, id, color) => situacio(f).id === id && (!color || situacio(f).color === color);
const encalla = (f, tag) => f.encallades[0] && f.encallades[0].tag === tag && f.encallades[0].de >= 5;
const proposa = (f, que) => situacio(f).proposta.startsWith(que);
/** The last instruction, if it is of a kind. */
const darrera = (f, mena) => f.indicacions.filter((x) => x.que.startsWith(mena)).at(-1) || {};
const dies = (f, k) => (f.evolucio.setmanes.at(k) || { feina: { dies: 0 } }).feina.dies;
/** A slip week by week, as parts of the times it could come: [1, 0.5, 0]. */
function parts(f, tag) {
  const k = f.evolucio.noms.findIndex((x) => x.tag === tag);
  return k < 0 ? [] : f.evolucio.setmanes.map(({ errades: e }) => (e[k] && e[k].de >= 3 ? e[k].falla / e[k].de : NaN));
}
/** Laia: one day almost all of it wrong, and the next day of the same activity all right in a third of the time. */
function salta(c, r, preguntes) {
  const abans = (c.saltat = c.saltat || {});
  if (!/\.n\d$/.test(r.id) || c.avuiDia < SETMANES[2].des) return;
  const be = !!abans[r.id] && abans[r.id] !== c.avuiDia;
  for (const p of preguntes) Object.assign(p, { encert: be, intents: be ? 1 : 2, segons: be ? 14 : 52 });
  abans[r.id] = abans[r.id] || c.avuiDia;
}
/** The class's rhythm: two or three days a week, a quarter of an hour. */
const RITME = { dies: [1, 2, 3, 4, 5], assist: 0.55, minuts: [[15, 1]], unaMes: 0, setmanaFora: 0 };
/**
 * On Monday of the third week the teacher hangs the class's link, with what the table of the second one proposed for each
 * student. They open it that day (but for `noObre`), and go on in Maryam's real conversation; with `serveix`, the slip stops
 * coming from the day after the example.
 */
const ENLLAC = { id: "gener-25", dia: SETMANES[2].des };
/**
 * Each student: the persona that answers (js/simulacio/persones.js), the slips that are theirs with their weight, and what
 * the row of the table has to show (`cond`): the first seed that gives it is used. `setmanes`: the last week with a code that
 * can be read, if it is not the third; `tallat`: and the next one, cut; `explica`: in their last activity they ask for an
 * explanation in class.
 */
const CLASSE = [
  {
    // three weeks with the same slip
    nom: "aina.p",
    tipus: "Aran-4",
    errades: { DIVIDIR_SIGNE: 1 },
    // and the example did not help: the base
    cond: (f) =>
      passa(f, "errada") &&
      encalla(f, "DIVIDIR_SIGNE") &&
      parts(f, "DIVIDIR_SIGNE").every((x) => x >= 0.4) &&
      proposa(f, "base"),
  },
  {
    nom: "bilal.r",
    tipus: "Aran-3",
    errades: {},
    cond: (f) => passa(f, "res") && f.pas.n >= 4 && dies(f, -1) === 3 && f.setmana.minuts >= 30,
  },
  {
    nom: "carla.m",
    tipus: "Aran-4",
    errades: { AILLAR_SIGNE: 1 },
    cond: (f) => dies(f, -2) === 3 && encalla(f, "AILLAR_SIGNE"),
    setmanes: 2,
  },
  {
    nom: "didac.s",
    tipus: "Aran-3",
    errades: { PARENTESI_UN_TERME: 1 },
    cond: (f) => encalla(f, "PARENTESI_UN_TERME") && f.pas.n >= 4 && dies(f, -1) >= 2,
    doble: true,
  },
  {
    nom: "elia.v",
    tipus: "Aran-2",
    errades: {},
    cond: (f) => passa(f, "moltBe") && proposa(f, "reptes") && f.pas.n >= 4 && dies(f, -1) >= 2,
  },
  {
    nom: "farid.b",
    tipus: "Aran-5",
    errades: {},
    cond: (f) => passa(f, "poques") && f.recents.preguntes >= 5 && dies(f, -1) === 1,
  },
  {
    // two slips at once: Maryam has shown the example of the more basic one, and the other waits for its own
    nom: "gina.t",
    tipus: "Aran-5",
    errades: { REDUIR_SIGNES: 1, AILLAR_SIGNE: 0.6 },
    cond: (f) =>
      passa(f, "errada") &&
      f.encallades.length === 2 &&
      encalla(f, "REDUIR_SIGNES") &&
      f.encallades[1].tag === "AILLAR_SIGNE" &&
      proposa(f, "exemple"),
  },
  {
    nom: "hamza.e",
    tipus: "Aran-3",
    noObre: true,
    errades: { DEN_UN_TERME: 1, PARENTESI_MENYS: 0.4 },
    cond: (f) => encalla(f, "DEN_UN_TERME") && f.pas.n === 5 && dies(f, -1) >= 2,
  },
  {
    // stuck, and Maryam has already tried the base
    nom: "iris.c",
    tipus: "Aran-6",
    errades: {},
    cond: (f) => passa(f, "encallat") && proposa(f, "parla") && dies(f, -1) >= 2,
  },
  {
    nom: "joel.f",
    tipus: "Aran-5",
    errades: {},
    cond: (f) => passa(f, "atzar") && dies(f, -1) === 2 && !f.encallat,
  },
  {
    // the slip comes less and less: it is watched
    nom: "khadija.a",
    tipus: "Aran-4",
    errades: { AILLAR_SIGNE: 1 },
    cond: (f) => {
      const [a, b, c] = parts(f, "AILLAR_SIGNE");
      return (
        passa(f, "lleu") &&
        encalla(f, "AILLAR_SIGNE") &&
        a >= 0.6 &&
        b < a - 0.15 &&
        c < b - 0.15 &&
        c > 0 &&
        proposa(f, "cap")
      );
    },
    diu: (codi) => `Hola! El meu codi és aquest: ${codi}. Gràcies!`,
  },
  { nom: "laia.g", tipus: "Aran-3", errades: {}, canvia: salta, cond: (f) => passa(f, "salt") },
  {
    nom: "marc.o",
    tipus: "Aran-4",
    errades: { DIVIDIR_SIGNE: 0.8, AILLAR_SIGNE: 0.6 },
    cond: (f) => f.encallades.length > 0 && dies(f, -2) === 3,
    setmanes: 2,
    tallat: true,
  },
  {
    nom: "nora.h",
    tipus: "Aran-2",
    errades: {},
    cond: (f) => passa(f, "moltBe") && f.pas.n === 7 && dies(f, -1) === 2,
  },
  {
    nom: "omar.d",
    tipus: "Aran-4",
    errades: { AILLAR_SIGNE: 1 },
    cond: (f) => passa(f, "errada") && encalla(f, "AILLAR_SIGNE") && f.encallat && f.pas.n === 2,
  },
  {
    // a slip overcome, after its example
    nom: "paula.n",
    tipus: "Aran-3",
    errades: { PARENTESI_SIGNE: 1 },
    serveix: true,
    cond: (f) =>
      passa(f, "res") &&
      darrera(f, "exemple").estat === "be" &&
      parts(f, "PARENTESI_SIGNE")
        .slice(0, 2)
        .some((x) => x >= 0.5) &&
      parts(f, "PARENTESI_SIGNE").at(-1) === 0,
  },
  {
    nom: "quim.b",
    tipus: "Aran-5",
    errades: {},
    cond: (f) => passa(f, "absent") && dies(f, -2) === 1,
  },
  {
    // stuck, with no slip that repeats
    nom: "rania.k",
    tipus: "Aran-6",
    errades: {},
    cond: (f) => passa(f, "encallat") && proposa(f, "base") && f.pas.n >= 2 && dies(f, -1) >= 2,
  },
  {
    nom: "samir.l",
    tipus: "Aran-2",
    errades: { PARENTESI_MENYS: 1 },
    cond: (f) => encalla(f, "PARENTESI_MENYS") && f.pas.n >= 5,
  },
  {
    nom: "txell.v",
    tipus: "Aran-4",
    errades: { [RESTA]: 1 },
    explica: true,
    cond: (f) => passa(f, "ajuda") && encalla(f, RESTA) && f.pas.n === 1 && dies(f, -1) >= 2,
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
/** The weeks of a student, with a seed: their memory and the time of their last session, at the end of each week. */
function viu({ tipus, errades, canvia, noObre, serveix, explica }, llavor, segons) {
  const c = creaAran(tipus, "equacions", llavor, K);
  c.docent = 0; // one class, one teacher: «Un professor», the first answer
  c.P = c.al.P = { ...c.P, ...RITME };
  Object.assign(c, { errades, canvia, UErr: atzar(llavor ^ 0x1f2e3d4c) });
  const caps = SETMANES.map(() => null);
  for (const d of DIES) {
    c.avuiDia = d;
    if (d === ENLLAC.dia && !noObre && caps[1]) {
      const f = filaDel(caps[1].m, 1);
      const que = perAlLink(situacio(f).proposta, f);
      if (que) c.m = rep(c.m, { id: ENLLAC.id, que }, d).model;
    }
    const llegit = ((c.m.indicacions || []).at(-1) || {}).feta;
    if (serveix && llegit && llegit < d) c.errades = {};
    for (const _ of c.dia(d)) void _;
    if (explica && d >= ENLLAC.dia) demanaExplicacio(c.m);
    if (c.acabat) return null; // the simulation stops when the topic is over
    if (c.m.sessions.length) caps[SETMANES.findIndex((w) => d <= w.fins)] = { m: perEnviar(c, d, segons), ara: c.ara };
  }
  return caps;
}
/** The row of a memory on the table of week `k`. */
function filaDel(m, k) {
  const w = SETMANES[k];
  const dia = w.fins < AVUI ? w.fins : AVUI;
  const dema = (SETMANES[k + 1] || { des: DEMA }).des;
  return filaDe(m, informe(m, { ...ctx, avui: dia }), ctx, {
    w,
    setmanes: SETMANES.slice(0, k + 1),
    dema,
    enviat: dia,
  });
}
const ULTIMA = SETMANES.at(-1);
const filaDelFinal = (m) => filaDel(m, SETMANES.length - 1);
/** «Vull que el meu professor m'ho expliqui a classe», at the third equation of the last set. */
function demanaExplicacio(m) {
  const s = m.sessions.at(-1);
  const d = s && (s.done || []).filter((x) => x.tk && /^op\.equacions\./.test(x.resource)).at(-1);
  for (const x of m.sessions) delete x.explica;
  if (d) s.explica = [{ r: d.resource, tk: d.tk, n: 2 }];
}
/** The last week of a student with a code that can be read. */
const llegible = (a) => (a.setmanes || SETMANES.length) - 1;

/** The first seed whose row is the one wanted. */
async function troba(a, k) {
  for (let s = 1; s <= 4000; s++) {
    const caps = viu(a, 7919 * (k + 1) + 31 * s, k + 1);
    const m = caps && caps[llegible(a)];
    if (!m || (a.tallat && !caps[llegible(a) + 1]) || !a.cond(filaDelFinal(m.m))) continue;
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
  const quan = (cap, n) => cap.ara + n * 60000 + 7000 * (k + 1) - 3600e3;
  const ultima = llegible(a);
  // one code of a week before, and the last one: every code has the whole history
  const abans = caps.slice(0, ultima).filter(Boolean);
  if (abans.length) posa(a.nom, quan(abans[k % abans.length], 3), await codificaRic(abans[k % abans.length].m));
  const codi = await codificaRic(caps[ultima].m);
  // who has not come back this week sends the same code again on the Thursday
  const torna = !a.setmanes && diesDe(caps[ultima].m).at(-1) < ULTIMA.des;
  posa(a.nom, torna ? Date.UTC(2027, 0, 28, 17, 42, 10) : quan(caps[ultima], 4), a.diu ? a.diu(codi) : codi);
  if (a.tallat) {
    const sencer = await codificaRic(caps[ultima + 1].m);
    posa(a.nom, quan(caps[ultima + 1], 4), sencer.slice(0, Math.floor(sencer.length * 0.6)));
  }
  if (a.doble) {
    // another computer: a history of its own
    let altre = null;
    for (let s = 1; !(altre && altre[0]); s++) altre = viu({ ...a, errades: {} }, 99991 + s, 40);
    posa(a.nom, quan(altre[0], 2), await codificaRic(altre[0].m));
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
    const diu = (c) => `${c.text}${c.xifra ? ` ${c.xifra}` : ""}[${c.color}]`;
    console.log(
      "   " +
        celles(f)
          .map((c, k) => `${COLUMNES[k + 1].nom}: ${diu(c)}`)
          .join(" · ")
    );
    for (const [nom, cels] of cellesEvolucio(f).files)
      console.log(`      ${nom.padEnd(24)} ${cels.map(diu).join("  ")}`);
    for (const [que, text] of detall(f)) console.log(`      ${que}: ${text}`);
  }
} else {
  fs.writeFileSync(FITXER, tsv);
  console.log(
    `✓ content/classe-inventada.tsv: ${files.length} respostes de ${CLASSE.length} alumnes, ${Math.round(tsv.length / 1024)} KB`
  );
}
