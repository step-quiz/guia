// Checks the topics, content/temes.json (ARCHITECTURE.md §4.1, «Topics as data»): every field of a topic is one the
// engine knows, every resource it names exists and is of the right kind, and the ladder can work as Maryam runs it.
// A topic is only data (David, 2026-12-16: 15–20 topics to come), so this is where a mistake in one is caught, not in
// front of a student; tests/temes-temporada.mjs then lives a whole season of each. A new field of a topic goes into
// CAMPS (or NIVELL) here first, with the check of what it means.
// Run by tests/run-all.js. Exits with code 1 and a list of problems if anything is wrong.
"use strict";
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const llegeix = (...f) => JSON.parse(fs.readFileSync(path.join(ROOT, ...f), "utf8"));
const skills = new Set(llegeix("content", "skills.json").skills.map((s) => s.id));
const R = new Map(llegeix("content", "resources.json").resources.map((r) => [r.id, r]));
const codis = new Set(Object.keys(llegeix("content", "errors.json").errors));
const temes = llegeix("content", "temes.json").temes;
const modul = (...f) => import(pathToFileURL(path.join(ROOT, ...f)).href);
/** How many of the ladder's levels each flexible first activity asks: its own code says it (js/<act>/primera-families.js PASSOS, or the levels of its steps, NIVELLS). */
const PASSOS_PRIMERA = {};

// The fields of a topic and of a level, and nothing else: a field the engine does not read is a mistake (a typo, or a
// rule nobody wrote). Optional ones are checked only when present.
const CAMPS = new Set(["id", "titol", "exemple", "paraules", "cursos", "requereix", "nivells", "acompanya", "consolida", "primera", "prova",
  "provaEscala", "repeteixDarrer", "centesimes", "errorsOpcions", "prerequisits", "exemples"]);
const NIVELL = new Set(["n", "nom", "skills", "practica", "resolucio", "prerequisit", "repas", "pregunta", "paraules", "calc", "opcions"]);
const CURSOS = new Set(["1eso", "2eso", "3eso", "4eso"]);
const MARK = /\\(?![nbum])/; // the marks allowed in texts, as in the dialogs

const errors = [];

/** The checks of one topic, each failure under its id. */
function revisor(t) {
  const fail = (m) => errors.push(`${t.id || "?"}: ${m}`);
  const text = (on, s) => {
    if (typeof s !== "string" || !s.trim()) return fail(`${on}: empty text`);
    if (MARK.test(s)) fail(`${on}: unknown mark (only \\n, \\b, \\u, \\m)`);
  };
  // a resource the topic names: it exists, and is what it is used as (a set that returns; a review; neither)
  const recurs = (on, id, { torna = true, repas = false } = {}) => {
    const r = R.get(id);
    if (!r) return fail(`${on}: unknown resource ${id} (content/resources.json)`), null;
    if (torna && !r.returns) fail(`${on}: ${id} must return its questions`);
    if (torna && !!r.repas !== repas) fail(`${on}: ${id} ${repas ? "must" : "must not"} be a review (\`repas\`)`);
    return r;
  };
  return { fail, text, recurs };
}

/** What the topic is: its id, its title, its words in the dialogs, its courses. */
function identitat(t, { fail, text }, PARAULES_TEMA) {
  for (const k of Object.keys(t)) if (!CAMPS.has(k)) fail(`unknown field «${k}» (tests/temes.js CAMPS says what a topic may have)`);
  // ids travel in the rich code (codiric: at most 40 characters) and in saved models
  if (typeof t.id !== "string" || !/^[a-z][a-z0-9-]{1,39}$/.test(t.id)) fail("bad id");
  text("titol", t.titol);
  // the example on its post-it (js/ui/postit.js exempleBo, the same grammar): no mark left once read
  const ex = t.exemple;
  const llegit = typeof ex === "string" ? ex.replace(/\\frac\{[^{}]*\}\{[^{}]*\}/g, "").replace(/\\cdots|\\cdot|\\br/g, "") : "";
  if (typeof ex !== "string" || !ex.trim() || /[\\{}]/.test(llegit)) fail("«exemple» must be an exercise in the post-it's handwriting (js/ui/postit.js)");
  // its words in the dialogs' texts (conversation.PARAULES_TEMA): every one, and no other
  for (const k of PARAULES_TEMA) text(`paraules.${k}`, t.paraules && t.paraules[k]);
  for (const k of Object.keys(t.paraules || {})) if (!PARAULES_TEMA.includes(k)) fail(`paraules.${k}: no dialog says it`);
  if (!Array.isArray(t.cursos) || !t.cursos.length || t.cursos.some((c) => !CURSOS.has(c))) fail("«cursos» must list courses (1eso–4eso)");
}

/** The ladder: levels 0, 1, 2… in order; level 0 is the prerequisites, every other level a step of the season. */
function escala(t, rv) {
  const { fail, text, recurs } = rv;
  const N = t.nivells || [];
  if (!N.length || N.some((l, i) => l.n !== i)) return fail("«nivells» must be levels 0, 1, 2… in order");
  const deNivell = new Map(); // skill → the level ≥ 1 that has it
  for (const l of N) {
    const on = `level ${l.n}`;
    for (const k of Object.keys(l)) if (!NIVELL.has(k)) fail(`${on}: unknown field «${k}»`);
    if (!Array.isArray(l.skills) || !l.skills.length) fail(`${on}: needs its skills`);
    for (const s of l.skills || []) if (!skills.has(s)) fail(`${on}: unknown skill ${s}`);
    if (l.n === 0) {
      if (Object.keys(l).some((k) => k !== "n" && k !== "skills")) fail("level 0 (the prerequisites) has only its skills");
      continue;
    }
    // a level is mastered when its skills are (temporada.nivellConegut): two levels with a skill in common would be
    // mastered together, and the student would never practise the second one
    for (const s of l.skills || []) {
      if (deNivell.has(s)) fail(`${on}: skill ${s} is also level ${deNivell.get(s)}'s (each level needs skills of its own)`);
      deNivell.set(s, l.n);
    }
    text(`${on} nom`, l.nom); // «Això ja ho saps fer: …» at the end of the season
    recurs(`${on} practica`, l.practica);
    if ("resolucio" in l) {
      // one worked example or a list of them (Potències' step 1, review «Coherència» R2)
      const ids = Array.isArray(l.resolucio) ? l.resolucio : [l.resolucio];
      if (!ids.length) fail(`${on} resolucio: an empty list`);
      for (const id of ids) {
        const r = recurs(`${on} resolucio`, id, { torna: false });
        if (r && (r.role !== "explain" || r.tornada !== true)) fail(`${on} resolucio: ${id} must be a «Mira com es resol» (role explain, tornada)`);
      }
    }
    // the spaced review of a mastered level (ARCHITECTURE §5.2): every level but the last, which may be a worksheet
    if ("repas" in l) recurs(`${on} repas`, l.repas, { repas: true });
    else if (l.n !== N.length - 1) fail(`${on}: needs «repas» (its spaced review), as every level but the last`);
    if ("prerequisit" in l) {
      recurs(`${on} prerequisit`, l.prerequisit);
      text(`prerequisits.${l.prerequisit}`, t.prerequisits && t.prerequisits[l.prerequisit]);
    }
    if ("pregunta" in l) text(`${on} pregunta`, l.pregunta);
    // a level's own words for the dialogs, over the topic's (the problems are no «equacions»)
    for (const [k, v] of Object.entries(l.paraules || {})) {
      if (!t.paraules || !(k in t.paraules)) fail(`${on}: paraules.${k} is no word of the topic`);
      text(`${on} paraules.${k}`, v);
    }
    if ("calc" in l && !(R.get(l.calc) && R.get(l.calc).role === "calc")) fail(`${on} calc: ${l.calc} must be a calc worksheet (role calc)`);
    // its multiple-choice questions of repas (E5, E6; David 2026-12-18): { repas: 3 of them, escalfa: 2 }, both
    // reviews (not the day's sets), `opcions`, with the level's skills; only on a level that has its operacions review
    // (the questions alternate with it, temporada.recursRepas)
    if ("opcions" in l) {
      const o = l.opcions || {};
      if (!("repas" in l)) fail(`${on} opcions: only on a level with «repas» (they alternate with it)`);
      if (Object.keys(o).sort().join() !== "escalfa,repas") fail(`${on} opcions: { repas, escalfa }`);
      for (const [k, n, esc] of [["repas", 3, false], ["escalfa", 2, true]]) {
        const r = recurs(`${on} opcions.${k}`, o[k], { repas: true });
        if (!r) continue;
        const u = new URL(r.url);
        if (r.opcions !== true || !!r.escalfa !== esc || u.pathname !== "/preguntes.html" || u.searchParams.get("n") !== String(n))
          fail(`${on} opcions.${k}: ${o[k]} must be repas/preguntes.html with n=${n}, \`opcions\`${esc ? " and `escalfa`" : ""}`);
        if (JSON.stringify(r.skills) !== JSON.stringify(l.skills)) fail(`${on} opcions.${k}: the level's skills`);
      }
    }
  }
  return deNivell;
}

/** The words before chapter 0's activity say how many exercises it can have, the number its address asks for (David, 2026-12-25). */
function diuQuants(on, words, r, fail) {
  const m = r && /[?&]totaloperations=(\d+)/.exec(r.url);
  const n = words && /^Et proposo (\d+) [^.]+, com a màxim\. /.exec(words.provaIntro || "");
  if (r && (!m || !n || n[1] !== m[1])) fail(`${on}: «Et proposo ${m ? m[1] : "?"} …, com a màxim.», the number of questions of ${r.id}`);
}

/** The level test (chapter 0, and the season's last chapter) and how its result is read (`provaEscala`). */
function prova(t, { fail, recurs }) {
  const p = recurs("prova", t.prova);
  if (p && (p.role !== "measure" || !/[?&]prova=nivell(&|$)/.test(p.url) || !t.prova.endsWith(".prova")))
    fail(`prova: ${t.prova} must be a level test (role measure, prova=nivell, an id ending in «.prova»)`);
  const e = t.provaEscala;
  const passos = (e && e.passos) || [];
  const ultim = (t.nivells || []).length - 1;
  if (!e || !Array.isArray(passos) || !passos.length || !(Number.isInteger(e.perPas) ? e.perPas >= 1 : Array.isArray(e.perPas) && e.perPas.length === passos.length && e.perPas.every((x) => Number.isInteger(x) && x >= 1)))
    return fail("«provaEscala» { passos, perPas } says which levels the test tests");
  if (passos.some((n, i) => !Number.isInteger(n) || n < 1 || n > ultim || (i && n <= passos[i - 1])))
    fail("provaEscala.passos: levels of the ladder, from the lowest up");
  // the sibling's test asks perPas questions of each level tested, and the spare (the second chance, version 101: one
  // question not well done is replaced by another of its level): as many as its address lets it ask
  const m = p && /[?&]totaloperations=(\d+)/.exec(p.url);
  const total = (Array.isArray(e.perPas) ? e.perPas.reduce((a, b) => a + b, 0) : passos.length * e.perPas) + 1;
  if (p && (!m || +m[1] !== total))
    fail(`prova: ${t.prova} must ask ${total} questions (totaloperations), ${JSON.stringify(e.perPas)} for the levels tested`);
  diuQuants("paraules.provaIntro", t.paraules, p, fail);
}

/** The flexible first activity (optional): it takes the level test's place in chapter 0 (operacions ?primera=1). */
function primera(t, { fail, text, recurs }) {
  if (!("primera" in t)) return;
  const f = t.primera || {};
  if (Object.keys(f).sort().join() !== "paraules,recurs") fail("primera: { recurs, paraules }");
  const r = recurs("primera.recurs", f.recurs);
  if (r && (r.role !== "measure" || !/[?&]primera=1(&|$)/.test(r.url) || !f.recurs.endsWith(".primera")))
    fail(`primera: ${f.recurs} must be a flexible first activity (role measure, primera=1, an id ending in «.primera»)`);
  if (r && r.skills.length !== PASSOS_PRIMERA[f.recurs]) fail(`primera: ${f.recurs} asks ${PASSOS_PRIMERA[f.recurs]} levels, as many skills`);
  diuQuants("primera.paraules.provaIntro", f.paraules, r, fail);
  // its steps are the ladder's levels from 1 on, one skill each, in order (io/retorn.js `primera.passos`)
  const skillsEscala = (t.nivells || []).slice(1, 1 + ((r && r.skills) || []).length).flatMap((l) => l.skills);
  if (r && JSON.stringify(r.skills) !== JSON.stringify(skillsEscala)) fail("primera: its skills must be the ladder's from level 1 on");
  if (!["una altra", "un altre"].includes((f.paraules || {}).unaAltra)) fail("primera: paraules.unaAltra («una altra» or «un altre»)");
  for (const [k, v] of Object.entries(f.paraules || {})) {
    if (k !== "unaAltra" && (!t.paraules || !(k in t.paraules))) fail(`primera: paraules.${k} is no word of the topic`);
    text(`primera paraules.${k}`, v);
  }
}

/** What goes with the ladder (D2), the review worksheet, the topic's own rules, the prerequisites' words. */
function regles(t, { fail, text, recurs }, deNivell) {
  const ultim = (t.nivells || []).length - 1;
  if ("acompanya" in t) {
    const a = t.acompanya;
    text("acompanya.nom", a.nom);
    if (!Array.isArray(a.skills) || !a.skills.length || a.skills.some((s) => !skills.has(s))) fail("acompanya: needs its skills");
    for (const s of a.skills || []) if (deNivell && deNivell.has(s)) fail(`acompanya: skill ${s} is level ${deNivell.get(s)}'s`);
    recurs("acompanya.practica", a.practica);
    if ("repas" in a) recurs("acompanya.repas", a.repas, { repas: true });
  }
  if ("consolida" in t) {
    const c = t.consolida;
    recurs("consolida", c.recurs);
    if (!(Number.isInteger(c.desDe) && c.desDe >= 1 && c.desDe <= ultim)) fail("consolida.desDe: a level of the ladder");
    if (![15, 30].includes(c.minuts)) fail("consolida.minuts: 15 or 30 (the session's length)");
  }
  // every topic starts its season with a success (version 98, review «L'Aran i la coherència tutorial» A1)
  if (t.repeteixDarrer !== true) fail("repeteixDarrer: true (every topic since version 98)");
  if ("centesimes" in t) {
    const c = t.centesimes;
    if (!codis.has(c.codi)) fail(`centesimes.codi: unknown error code ${c.codi}`);
    if (!(Number.isInteger(c.minim) && c.minim >= 1)) fail("centesimes.minim: how many times the code starts the detour");
    recurs("centesimes.recurs", c.recurs);
    text(`prerequisits.${c.recurs}`, t.prerequisits && t.prerequisits[c.recurs]);
  }
  // the error detector of the questions (E8): { minim, prerequisits: { Maryam's code: a prerequisite } }
  if ("errorsOpcions" in t) {
    const e = t.errorsOpcions || {};
    if (!(Number.isInteger(e.minim) && e.minim >= 2)) fail("errorsOpcions.minim: how many questions with the code start the detour (≥ 2)");
    const ps = Object.entries(e.prerequisits || {});
    if (!ps.length) fail("errorsOpcions.prerequisits: { code: resource }");
    for (const [codi, id] of ps) {
      if (!codis.has(codi)) fail(`errorsOpcions: unknown error code ${codi}`);
      recurs(`errorsOpcions.${codi}`, id);
      text(`prerequisits.${id}`, t.prerequisits && t.prerequisits[id]);
    }
    if (!(t.nivells || []).some((l) => l.opcions)) fail("errorsOpcions: no level has questions (`opcions`)");
  }
  // the words of the prerequisites: only for activities the topic uses as one
  const usats = new Set([...(t.nivells || []).map((l) => l.prerequisit), t.centesimes && t.centesimes.recurs,
    ...Object.values((t.errorsOpcions && t.errorsOpcions.prerequisits) || {})].filter(Boolean));
  for (const k of Object.keys(t.prerequisits || {})) if (!usats.has(k)) fail(`prerequisits.${k}: no level uses it`);
}

/**
 * `requereix: { tema, nivell }`: offered only once another topic is reached that far (Sistemes after the equations with
 * parentheses); never itself, never in a circle.
 */
function requisits(perId) {
  for (const t of temes) {
    const r = t.requereix;
    if (!r) continue;
    const altre = perId.get(r.tema);
    if (!altre || r.tema === t.id) errors.push(`${t.id}: requereix.tema must be another topic`);
    else if (!(Number.isInteger(r.nivell) && r.nivell >= 1 && r.nivell < altre.nivells.length)) errors.push(`${t.id}: requereix.nivell must be a level of ${r.tema}`);
    const vist = new Set([t.id]);
    for (let a = altre; a && a.requereix; a = perId.get(a.requereix.tema)) {
      if (vist.has(a.id)) { errors.push(`${t.id}: «requereix» goes round in a circle`); break; }
      vist.add(a.id);
    }
  }
}

(async () => {
  const { PARAULES_TEMA } = await modul("js", "engine", "conversation.js");
  for (const t of temes) {
    const { act, url } = (t.primera && R.get(t.primera.recurs)) || {};
    if (!act) continue;
    const F = await modul("vendor", "operacions", "js", act, `primera-families${/[?&]tipus=producte/.test(url) ? "-producte" : ""}.js`);
    PASSOS_PRIMERA[t.primera.recurs] = F.NIVELLS ? new Set(F.NIVELLS).size : F.PASSOS;
  }
  const perId = new Map(temes.map((t) => [t.id, t]));
  if (perId.size !== temes.length) errors.push("two topics with the same id");
  if (new Set(temes.map((t) => t.titol)).size !== temes.length) errors.push("two topics with the same «titol» (the student could not tell them apart)");
  for (const t of temes) {
    const rv = revisor(t);
    identitat(t, rv, PARAULES_TEMA);
    const deNivell = escala(t, rv);
    prova(t, rv);
    primera(t, rv);
    regles(t, rv, deNivell);
  }
  requisits(perId);
  if (errors.length) {
    console.error(errors.map((e) => "✗ temes.json " + e).join("\n"));
    process.exit(1);
  }
  console.log(`Temes correctes: ${temes.length} (${temes.map((t) => t.titol).join(", ")}), cadascun només dades.`);
})().catch((e) => {
  console.error("✗ temes: " + (e && e.message));
  process.exit(1);
});
