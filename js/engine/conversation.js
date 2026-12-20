/**
 * js/engine/conversation.js — walks a dialog (content/dialogs/*.json, ARCHITECTURE.md §3.5) over the learner model.
 * Pure: the dialog (D), the resource catalog (R: id → resource), the model and ctx ({ day }) come in; a new model
 * or an intent goes out. The engine never reads the clock, the screen or the storage.
 *
 *   inicia(D, model, ctx)              → model   (today's session starts at D.start)
 *   torn(D, R, model)                  → intent  (what Maryam says and offers now)
 *   tria(D, model, i, ctx)             → model   (the student picked option i)
 *   obre(D, R, model, token)           → model   (the activity is opened; Maryam waits)
 *   rebutja(D, model, ctx)             → model   (the student said «Ara no» to the activity)
 *   retorn(D, R, model, res, ctx)      → model   (the activity came back)
 *   canviaTema(model, ctx)             → model   («Canvia de tema»: the season closes, the topic choice follows)
 *   altreTema(model, temes)            → bool    (another topic could be chosen now: the menu offers the change)
 *     res from a sibling (font "web", js/io/retorn.js): { preguntes: [{ bona, codis, … }], durada, visible, pauses }
 *         → score = share of questions well done, codes = how often each of Maryam's codes appears;
 *     res said by the student (font "alumne", «Com t'ha anat?»): { score }: the conversation follows the matching
 *         result, but its evidence counts only as hypotheses;
 *     res of the test box (#prova): { score } or { codes }; res of a resource that does not return: { answer }.
 * ctx = { day: "YYYY-MM-DD", ara: ms, temes, dialegs }: the day of the session, the moment (for the session's start
 * and end), the topics (content/temes.json, a Map id → topic) for the season's effects, and the dialogs by id for an
 * option that goes on in another one (`dialeg`).
 *
 * The series (§4.1): an option's or a result's `effects.temporada` is { comenca: topic } (a new season), { zero: n }
 * (chapter 0 done: the level the student reached), { durada: 6 | 9 | 12 }, { repren: true } (after a stop, the
 * student goes on with the season), { comprova: "desvia" | "be" } (the set of a stalled level's prerequisite came back;
 * "desvia" starts a detour, temporada.comprovat) or { baixa: true | false } (the set of the level below came back; true
 * corrects the start, temporada.baixat). "{prerequisit}" is that prerequisite in the student's words. A node or option may carry `simple`, its text in the plain vocabulary
 * (model.vocab "simple": tema, sessió); "{capitols}" is the recommended length and "{temporada}" the season's number.
 * A session that ends with a season under way may be a chapter (temporada.js tancaSessio: ctx.R and
 * ctx.pausaConversa give its active minutes and its sets); model.avui.capitol says what it was, for the end screen.
 * model.avui.plantat: the student left today's plan by their own choice («Ara no», «Ho deixem aquí»…): the session is
 * then a chapter only by its minutes (temporada.js planFet). model.avui.rebutjades: the resources the student said «Ara no»
 * to (rebutja; at most ARA_NO_MAX), kept with the session for the teacher's analyser only. Never at a spaced review (pas "repas"): it comes after the
 * day's plan, and «Ara no» there only skips it.
 *
 * Topics are data (content/temes.json, ctx.temes / `temes`): a turn with `temes` offers one answer per topic (opcions),
 * the level test is a plan step (pas "prova", temporada.js) that opens the season's topic's own `prova`, and a topic's
 * words fill the texts (paraulesTema). No dialog names a topic.
 *
 * Intents (§6): { t: "say" | "choose" | "self", node, text, options: [{ text, apart }], skill? }
 *               { t: "activity", node, text, label, minutes, purpose, resource, url, returns }
 *               { t: "end", node, text }
 * Texts keep their marks (\n, \b, \u); the narrator renders them.
 */
import { aplica, copia, skill } from "./model.js?v=127";
import { entre } from "./dies.js?v=127";
import { tempsActiu } from "./temps.js?v=127";
import {
  aLAtzar,
  jaSap,
  maxim,
  totDominat,
  aturada,
  baixat,
  comenca,
  centesimes,
  errorOpcions,
  comprovat,
  fetAvui,
  nivellActual,
  cursEscolarDe,
  durada,
  fixaFinal,
  fixaInicial,
  minutsSessio,
  nivellConegut,
  nivellAssolit,
  nivellDeProva,
  nivellPartida,
  novetats,
  preguntaToca,
  preguntat,
  prioritatToca,
  prioritzat,
  planifica,
  quedenTandes,
  recomana,
  repren,
  repte,
  tanca,
  tancaSessio,
  triaToca,
  triat,
  millora,
} from "./temporada.js?v=127";

/** The dialog of today's session: a season under way, of this school year, has its chapters (capitol.json). */
export function triaDialeg(Ds, model, day) {
  const t = model.temporada;
  const cap = Ds.capitol && t && t.capitols && cursEscolarDe(t.inici) === cursEscolarDe(day);
  if (cap) return Ds.capitol;
  // «tema acabat» (audit B1): maintenance visits, no new season by itself
  if (!t && model.acabat && Ds.manteniment) return Ds.manteniment;
  return Ds["primer-dia"] || Object.values(Ds)[0];
}

/** The topic of the talk: the season's, or the one already finished («tema acabat»). */
const temaDe = (m) => (m.temporada && m.temporada.tema) || (m.acabat && m.acabat.tema) || null;

/**
 * Whether a topic is open to the student at all: its courses (temes.json `cursos`, against profile.curs; the first day
 * no longer asks the course, so with profile.curs unknown every course is) and what it requires of another topic
 * (`requereix: { tema, nivell }`: Sistemes once the equations with parentheses are reached, temporada.nivellAssolit).
 */
function obert(model, t, temes) {
  const curs = model.profile && model.profile.curs;
  if (curs && Array.isArray(t.cursos) && !t.cursos.includes(curs)) return false;
  const r = t.requereix;
  return !r || nivellAssolit(model, temes.get(r.tema)) >= r.nivell;
}

/**
 * Whether topic `id` may be chosen now («Quin tema vols millorar?»): open to the student (obert), never once mastered
 * (every level: «tema acabat»), and, right after «Canvia de tema» (the last season closed so, and none under way),
 * not the topic just left.
 */
export function temaOfert(model, id, temes) {
  const t = temes && temes.get(id);
  if (!t || !obert(model, t, temes)) return false;
  if (totDominat(model, t)) return false;
  const h = (model.historial || []).at(-1);
  return !(!model.temporada && h && h.estat === "canvi-tema" && h.tema === id);
}

/** Another topic than the one of the talk could be chosen now: the menu offers «Canvia de tema». */
export const altreTema = (model, temes) =>
  !!temaDe(model) && !!temes && [...temes.keys()].some((id) => id !== temaDe(model) && temaOfert(model, id, temes));

/** The topic an option starts (`effects.temporada.comenca`), if it is a topic's option («@tema» is none). */
const temaOpcio = (o) => {
  const c = o && o.effects && o.effects.temporada && o.effects.temporada.comenca;
  return c && c !== "@tema" ? c : null;
};

/**
 * A turn's answers. A turn with `temes` («Quin tema vols millorar?», `{ temes: { to } }`) has one per topic of
 * content/temes.json, in its order: the topic's `titol`, on to `to`, starting the topic's season. So the dialogs name no
 * topic, and a new topic is only data (David: 15–20 topics). Without `temes` given, such a turn has none.
 */
export function opcions(n, temes) {
  if (!n.temes) return n.options || [];
  return [...((temes && temes.values()) || [])].map((t) => ({
    text: t.titol,
    exemple: t.exemple,
    to: n.temes.to,
    effects: { temporada: { comenca: t.id } },
  }));
}

/**
 * The answers offered (their indices in opcions(n)): a topic's answer only while the topic may be chosen (temaOfert);
 * if that leaves none (every topic open mastered, or the one just left), every topic open to the student, and if still
 * none, all. Without `temes`, all.
 */
function visibles(n, model, temes) {
  const os = opcions(n, temes);
  const totes = os.map((o, i) => i);
  if (!temes || !totes.some((i) => temaOpcio(os[i]))) return totes;
  const per = (f) => totes.filter((i) => !temaOpcio(os[i]) || f(temaOpcio(os[i])));
  const ofertes = per((id) => temaOfert(model, id, temes));
  if (ofertes.length) return ofertes;
  const oberts = per((id) => !!temes.get(id) && obert(model, temes.get(id), temes));
  return oberts.length ? oberts : totes;
}

/** The activity of an activity node, or the one the plan chose for a "pla" node (model.convo.pla); else null. */
export function activitat(D, model) {
  const n = D.nodes[model.convo && model.convo.node];
  if (!n) return null;
  if (n.type === "activity") return n.activity;
  if (n.type === "pla") return model.convo.pla || null;
  return null;
}

/** effects.temporada (see above), applied after the other effects. */
function temporada(m, e, ctx) {
  if (!e) return m;
  if (e.comenca) {
    // "@tema": the season's own topic again («Prefereixo tornar a començar»)
    const tema = e.comenca === "@tema" ? m.temporada && m.temporada.tema : e.comenca;
    if (!tema) throw new Error("conversa: «@tema» sense cap temporada");
    const n = comenca(m.temporada ? tanca(m, "no-acabada", ctx.day) : m, tema, ctx.day); // one season at a time
    // a new topic after a finished one: its maintenance visits stop (one topic at a time; the finished one's levels
    // stay mastered in the model)
    if (n.acabat) n.acabat = null;
    return n;
  }
  // a maintenance visit found a level no longer mastered: «tema acabat» is over, the next session is a season again
  if (e.acabat === false) {
    const n = copia(m);
    n.acabat = null;
    return n;
  }
  if (!m.temporada) throw new Error("conversa: no hi ha cap temporada");
  if (Number.isInteger(e.zero)) {
    const escala = ctx.temes && ctx.temes.get(m.temporada.tema);
    if (!escala) throw new Error(`conversa: tema desconegut ${m.temporada.tema}`);
    return fixaInicial(m, e.zero, escala, ctx.day);
  }
  if (e.durada) return durada(m, e.durada);
  if ("final" in e) {
    // the end of the season (step 5): the level the final test reached, never below the levels Maryam knows mastered;
    // a test the student only reported («Com t'ha anat?») measures nothing: no final level (null, no gain)
    const escala = ctx.temes && ctx.temes.get(m.temporada.tema);
    if (!escala) throw new Error(`conversa: tema desconegut ${m.temporada.tema}`);
    // never below what the sets showed: the levels mastered from level 1, or above the starting level; the
    // starting level itself is no floor: the teacher sees the test's figure as it is
    const inici = nivellPartida(m.temporada);
    const dalt = nivellConegut(m, escala, inici);
    const sabut = Math.max(nivellConegut(m, escala), dalt > inici ? dalt : 0);
    const f = fixaFinal(m, Number.isInteger(e.final) ? Math.max(e.final, sabut) : null);
    f.temporada.provaFinal = ctx.day; // done: the season closes when this session ends
    f.temporada.novetats = novetats(f.temporada, escala, f);
    return f;
  }
  if (e.repren) return repren(m, ctx.day);
  // the prerequisite's set of «comprova» came back ("desvia": a detour starts; "be": it went well)
  if (e.comprova) {
    if (!m.convo || !m.convo.pla) throw new Error("conversa: «comprova» sense cap pla");
    return comprovat(m, m.convo.pla, e.comprova === "desvia", ctx.day);
  }
  // the day's choice: «Un repàs», «Un pas nou», «M'és igual»
  if (e.tria) return triat(m, e.tria, ctx.day);
  // which goes first, the ladder or what goes with it; the yes to a level that asks
  if (e.prioritat) return prioritzat(m, e.prioritat, ctx.day);
  if (e.pregunta) return preguntat(m, ctx.temes && ctx.temes.get(m.temporada.tema), e.pregunta, ctx.day);
  // the set of the level below a stalled one came back (true: below 80 %, the start Maryam works from goes down)
  if ("baixa" in e) {
    if (!m.convo || !m.convo.pla) throw new Error("conversa: «baixa» sense cap pla");
    return baixat(m, m.convo.pla, e.baixa === true);
  }
  return m;
}
const aplicaTot = (model, effects, ctx) => {
  const m = temporada(aplica(model, effects, ctx), (effects || {}).temporada, ctx);
  // tomorrow's plan in the topic's words, once: «Hola de nou» and the teacher read it as it is
  if (effects && effects.tomorrow && m.dema && m.dema.includes("{") && ctx && ctx.temes && m.temporada)
    m.dema = paraulesTema(m.dema, ctx.temes.get(m.temporada.tema));
  return m;
};

/** «a, b i c» */
const llista = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} i ${xs[xs.length - 1]}`);
/** Whether a node is the spaced review (pas "repas"): it comes after the day's plan, so leaving it leaves nothing. */
// the spaced review at the end of a chapter, and the one the student chose at its start («Un repàs»)
const PASSOS_REPAS = new Set(["repas", "repasAra", "mRepas"]);
// steps whose set is evidence as a review's (3 of 3 ok, 2 of 3 hold, less gap; and a level ≤ the start done badly
// corrects it): the reviews, and the step back for momentum (A4), short sets of a step the student had
const PASSOS_CONFIRMA = new Set([...PASSOS_REPAS, "embranzida"]);
// the topic's level test: chapter 0's (pas "prova") and the season's last (pas "final"); it stops at the first question
// not well done, by design, so it is never a set answered at random
const PASSOS_PROVA = new Set(["prova", "final"]);
// the warm-up (pas "escalfa", E5) is on top of the day's plan as a review is: leaving it leaves nothing, time never stops it
// the three questions that end a weak day on a success (pas "exit", A3 of the review «L'Aran i la coherència tutorial") too
const PASSOS_DE_MES = new Set([...PASSOS_REPAS, "escalfa", "exit"]);
/** The rule `pla` of a node (a "pla" node carries exactly one): its `args.pas` is the step of the plan, its exits `buit`, `tandes`, `araNo`. */
const reglaPla = (nd) => ((nd && nd.regles) || []).find((r) => r.regla === "pla");
/** The step of the chapter's plan a node asks for (undefined for a node that is not a "pla" node). */
export const pasDe = (nd) => (reglaPla(nd) ? reglaPla(nd).args.pas : undefined);
/** Where «Ara no» goes instead of `defaults.decline`: the node's `araNo` (activity) or the exit `araNo` of its rule `pla`. */
const araNoDe = (nd) => (nd ? nd.araNo || (reglaPla(nd) && reglaPla(nd).sortides.araNo) : undefined);

const esRepas = (D, id) => !!(id && D.nodes[id] && PASSOS_DE_MES.has(pasDe(D.nodes[id])));

/**
 * Who teaches the student, as Maryam says it: «el teu professor», «la teva professora», or both
 * while she does not know (the first day asks it: profile.docent).
 */
export function docent(model) {
  const d = model && model.profile && model.profile.docent;
  return d === "professor"
    ? "el teu professor"
    : d === "professora"
      ? "la teva professora"
      : "el teu professor o la teva professora";
}

/**
 * The topic's words in the dialogs' texts: {tema}, {elTema}, {aElTema}, {deTema}, {unesQuantes},
 * {unesComPrimerDia}, {alguna}, {provaTotes}, {provaIntro}… become the season's topic's `paraules`
 * (content/temes.json), so the same dialogs serve every topic. Without a topic (no season, or no `temes` given), the
 * text is left as it is.
 */
export const PARAULES_TEMA = [
  "tema",
  "elTema",
  "aElTema",
  "deTema",
  "unesQuantes",
  "unesComPrimerDia",
  "alguna",
  "provaTotes",
  // the first words of the topic's level test (chapter 0: primer-dia «provaNivell», the text of every topic's own)
  "provaIntro",
  // the priority question: which goes first, the ladder or what goes with it
  "prioritatPregunta",
  "prioritatTema",
  "prioritatAltre",
];
export function paraulesTema(text, escala) {
  const p = escala && escala.paraules;
  if (!p || typeof text !== "string" || !text.includes("{")) return text;
  let s = text;
  for (const k of PARAULES_TEMA) if (s.includes(`{${k}}`)) s = s.split(`{${k}}`).join(p[k]);
  // what goes with the ladder, by its name
  if (s.includes("{acompanyaNom}"))
    s = s.split("{acompanyaNom}").join((escala.acompanya && escala.acompanya.nom) || "");
  return s;
}

/**
 * The text the student sees: the plain vocabulary when chosen, and the season's recommended length. "{novetats}" (the
 * end of a season) is the levels gained, by name; with none, the node's `senseNovetats` (never a failure).
 */
function diu(model, o, escala) {
  const s = ambDades(
    ambMillora(deTemporada(ambNovetats(textBase(model, o, escala), model, o), model), model, o),
    model
  );
  return paraulesTema(delPla(s, model, escala), escala);
}

/** The node's own text: the plain vocabulary when chosen, then, in this order, the variant for every level mastered (audit B1) and the one for a result the student only reported. */
function textBase(model, o, escala) {
  let t = model.vocab === "simple" && o.simple ? o.simple : o.text;
  // every level mastered (audit B1): the final test and the end of the season say so
  if (o.dominat && escala && model.temporada && nivellActual(model, escala) > maxim(escala)) t = o.dominat;
  // a result the student only reported («Les he fet totes bé»): no praise, only that it is noted (David's decision)
  if (o.alumne && model.convo && model.convo.informat) t = o.alumne;
  return t;
}

/** {novetats}: the levels gained, by name; with none, the whole text is the node's `senseNovetats` (or the plain vocabulary's), and without that the placeholder says nothing. */
function ambNovetats(t, model, o) {
  if (!t.includes("{novetats}")) return t;
  const noves = (model.temporada && model.temporada.novetats) || [];
  const sense = model.vocab === "simple" && o.simpleSenseNovetats ? o.simpleSenseNovetats : o.senseNovetats;
  return noves.length ? t.split("{novetats}").join(llista(noves)) : sense || t.split("{novetats}").join("");
}

/** {capitols} (the season's recommended length, 6 without a season), {temporada} (its number, 1 without one) and {docent}. */
function deTemporada(s, model) {
  const tp = model.temporada;
  if (s.includes("{capitols}"))
    s = s.split("{capitols}").join(String((tp && recomana(tp.nivellInicial, tp.maxim)) || 6));
  if (s.includes("{temporada}")) s = s.split("{temporada}").join(String((tp && tp.n) || 1));
  if (s.includes("{docent}")) s = s.split("{docent}").join(docent(model));
  return s;
}

/**
 * A2 (version 99): a weak set that did better than the one before it of the same activity says so first, in the
 * node's own `millora` ({abans}, {ara}, {total} questions well done), on the turn right after it (convo.millora,
 * set by retorn); otherwise {millora} says nothing.
 */
function ambMillora(s, model, o) {
  if (!s.includes("{millora}")) return s;
  const mi = model.convo && model.convo.millora;
  const frase =
    mi && o.millora && mi.node === model.convo.node
      ? o.millora
          .split("{abans}")
          .join(String(mi.abans))
          .split("{ara}")
          .join(String(mi.ara))
          .split("{total}")
          .join(String(mi.total)) + " "
      : "";
  return s.split("{millora}").join(frase);
}

/** Today's questions well done, of all of them («Avui n'has fet bé {bones} de {total}»). */
function ambDades(s, model) {
  const dades = (model.convo && model.convo.dades) || {};
  for (const k of ["bones", "total"]) if (s.includes(`{${k}}`)) s = s.split(`{${k}}`).join(String(dades[k] ?? ""));
  return s;
}

/** The placeholders of the plan: the prerequisite and the level's own question. */
function delPla(s, model, escala) {
  const tp = model.temporada;
  // the prerequisite in the student's words: the plan's, or the detour's under way
  if (s.includes("{prerequisit}")) {
    const nom =
      (model.convo && model.convo.pla && model.convo.pla.nom) || (tp && tp.desviacio && tp.desviacio.nom) || "";
    s = s.split("{prerequisit}").join(nom);
  }
  // the question of a level that waits for the student's yes: the level of the day's own words
  if (s.includes("{preguntaNivell}") && escala && tp) {
    const l = escala.nivells.find((x) => x.n === nivellActual(model, escala));
    s = s.split("{preguntaNivell}").join((l && l.pregunta) || "");
  }
  return s;
}

const node = (D, model) => {
  const id = model.convo && model.convo.node;
  if (!id || !D.nodes[id]) throw new Error(`conversa: torn desconegut ${id}`);
  return D.nodes[id];
};

/**
 * The node `to` of the dialog, or an error: every move of the conversation goes through here, so a connection to a
 * node that does not exist always fails with the same message.
 */
function exigeixNode(D, to) {
  const nd = D.nodes[to];
  if (!nd) throw new Error(`conversa: el torn ${to} no existeix`);
  return nd;
}

/**
 * The rules a turn may carry (`regles`): name → (cx) → null (the turn stays) or the name of an exit. `cx` = { m, escala,
 * ctx, args, sortides, fix, D, id }. A condition («the day's choice» is only there when it holds) leaves by the exit `sino` when it does not.
 */
const siNo = (toca) => (cx) => (toca(cx) ? null : "sino");
const REGLES = {
  valoracio: siNo(({ m, ctx }) => valoracioToca(m, ctx && ctx.day)),
  tria: siNo(({ m, escala, ctx }) => triaToca(m, escala, ctx && ctx.R)),
  prioritat: siNo(({ m, escala }) => prioritatToca(m, escala)),
  pregunta: siNo(({ m, escala }) => preguntaToca(m, escala)),
  // a maintenance visit («tema acabat»): another topic may be started
  altreTema: siNo(({ m, ctx }) => altreTema(m, ctx && ctx.temes)),
  // the level test of a new season, when the sets have already shown the levels: not taken again, the season starts
  // from what Maryam knows (exit `jaSap`)
  // a turn that promises what comes next («torna-ho a provar», «avui practicarem», «fem un repàs»): said only when its
  // answer (`args.opcio`, else the first) really leads to an activity of one of the steps `args.passos` today; else exit
  // `sino`, because a promise that cannot be kept must not be made
  segueix: ({ D, id, m, ctx, args }) => (seguira(D, m, id, ctx, args) ? null : "sino"),
  // `pla` (the chapters): the plan chooses its activity now (`fix`: the one a previous visit chose, to open it again as
  // it was; the node then stays, with `m.convo.pla` set); with nothing to offer, exit `buit`, or `tandes` when what is
  // missing is only time for one more set today (never a «you master it all»). The level test of chapter 0 is a step
  // too, pas "prova": the season's topic's own test, temes.json `prova`. The exit `araNo` is never left by: it is where
  // «Ara no» goes (`araNoDe`).
  pla: ({ m, escala, ctx, args, sortides, fix }) => {
    const p = fix ? copia(fix) : planifica(m, args.pas, escala, ctx && ctx.R);
    if (p) {
      m.convo.pla = p;
      // the level of the day is fixed by the session's first set (or worked example) of the ladder: a set that masters
      // it must not move «el pas següent» nor «una altra tanda del teu pas» one level further
      if (m.avui && !Number.isInteger(m.avui.nivellDia) && ["practica", "resolucio"].includes(args.pas) && p.nivell > 0)
        m.avui.nivellDia = p.nivell;
      return null;
    }
    return sortides.tandes && !quedenTandes(m, ctx && ctx.R) ? "tandes" : "buit";
  },
  jaSap: ({ m, escala, ctx }) => {
    if (!m.temporada || m.temporada.zero || !jaSap(m, escala)) return null;
    Object.assign(m, fixaInicial(m, nivellConegut(m, escala), escala, ctx.day));
    return "jaSap";
  },
};

/**
 * The turns `ves` does not stop at: the ones that decide by themselves where the conversation goes on. Each has its
 * rules (`regles`, REGLES above). A rule returns the exit to go on by, or null when it has nothing to say (the rule `pla`:
 * when the plan was set and the conversation stops there). Each one works on the copy `m`.
 */

/**
 * `regles`: the rules a turn carries, in order (each `{ regla, args?, sortides }`, REGLES below). A rule either leaves the
 * turn in place (null) or names one of its exits, which `sortides` maps to the node to go on from; the first rule that
 * leaves wins. With every rule in place, the turn is the one to say or choose.
 */
function mecanismeRegles(D, m, to, escala, ctx, fix) {
  for (const r of D.nodes[to].regles || []) {
    const regla = REGLES[r.regla];
    if (!regla) throw new Error(`conversa: regla desconeguda ${r.regla}`);
    const sortida = regla({ D, id: to, m, escala, ctx, args: r.args, sortides: r.sortides, fix });
    if (sortida === null) continue;
    exigeixNode(D, r.sortides && r.sortides[sortida]);
    return r.sortides[sortida];
  }
  return null;
}

/**
 * Walks the turns that decide by themselves, from `to` on, until one to say or choose, or one whose plan is set;
 * returns its id. Chained "pla" turns with nothing to offer would never end, hence the guard.
 */
function recorreMecanismes(D, m, to, ctx, fix) {
  for (let k = 0; D.nodes[to] && D.nodes[to].regles; k++) {
    if (k > 20) throw new Error("conversa: massa torns «pla» seguits sense activitat");
    const escala = ctx && ctx.temes && temaDe(m) && ctx.temes.get(temaDe(m));
    const salt = mecanismeRegles(D, m, to, escala, ctx, k === 0 ? fix : undefined);
    if (salt === null) break; // a turn to say or choose, or one whose plan is set
    to = salt;
  }
  return to;
}

/**
 * Moves the conversation to node `to`; closing the session when it is an end node.
 * Time (§5.2): an activity that no longer fits in the minutes the student chose today is not started; the
 * conversation goes to defaults.noTime (in the chapters, the spaced review and then the close) and the plan, if none
 * was set, says so. The spaced review itself is never stopped by the time (David: «sempre que toqui»).
 * `fix`: the activity a "pla" node already chose, to open it again as it was («Sí, en faig més», «Practiquem-ho»):
 * planning again could choose another one, or none. `acceptada`: the student has just said yes to doing that activity
 * again («@activitat»: «Sí, amb calma», «Practiquem-ho», «Sí, en faig més»): Maryam offered it, so the minutes chosen
 * never take it back (David, 2026-12-19: «Sí, amb calma» ended the session).
 */
function ves(D, model, to, ctx, { fix, acceptada = false } = {}) {
  exigeixNode(D, to);
  const m = copia(model);
  // A "pla" node chooses its activity afresh each time it is reached
  if (m.convo) delete m.convo.pla;
  to = recorreMecanismes(D, m, to, ctx, fix);
  if (!acceptada && noHiCap(D, m, to)) {
    const nt = D.defaults.noTime;
    if (!m.dema) m.dema = nt.tomorrow;
    delete m.convo.pla;
    if (D.nodes[nt.to] && D.nodes[nt.to].type === "pla") return ves(D, m, nt.to, ctx); // the review, if one is due
    to = nt.to;
  }
  m.convo.node = to;
  m.convo.path.push(to);
  if (D.nodes[to].type === "end" && m.avui) return acabaSessio(D, m, ctx);
  // a turn with one answer only (`saltaSiUna`, David's decision: «Quin tema vols millorar?» while there is only
  // one topic) is not asked: its one answer is taken, and the turn comes back by itself with a second answer
  if (D.nodes[to].saltaSiUna && visibles(D.nodes[to], m, ctx && ctx.temes).length === 1) return tria(D, m, 0, ctx);
  return m;
}

/**
 * «Com creus que t'ha anat?» once a week (David's decision): asked when no session of the last VALORACIO_DIES days
 * answered it (a session that answered it keeps its `feeling`); the other days the session ends without the question.
 */
export const VALORACIO_DIES = 7;
export function valoracioToca(model, day) {
  if (!day) return true;
  return !(model.sessions || []).some((s) => s.feeling && s.day && entre(s.day, day) < VALORACIO_DIES);
}

/**
 * Whether turn `id` (rule `segueix`) keeps its word: its first answer (or answer `args.opcio`) leads, today, to an
 * activity of one of the steps `args.passos` (a "pla" node whose plan is set, not cut by the time). Tried on a copy.
 */
function seguira(D, m, id, ctx, args) {
  const o = (D.nodes[id].options || [])[args.opcio || 0];
  if (!o || o.to === "@activitat" || o.dialeg || !D.nodes[o.to]) return false;
  const prova = copia(m);
  prova.convo.node = id;
  const r = ves(D, prova, o.to, ctx);
  const n = r.convo && D.nodes[r.convo.node];
  return !!(n && n.type === "pla" && r.convo.pla && args.passos.includes(pasDe(n)));
}

/**
 * Whether the activity of node `to` no longer fits in today's minutes (§5.2). Finishing a set that brought too few
 * questions («Sí, en faig més») is not a new activity, and the spaced review is never stopped by the time.
 */
function noHiCap(D, m, to) {
  const t = D.nodes[to];
  const act = t.type === "activity" ? t.activity : t.type === "pla" ? m.convo.pla : null;
  if (!act || !m.avui || !m.avui.minutes || esRepas(D, to)) return false;
  if (m.convo && m.convo.parcial && m.convo.parcial.node === to) return false;
  return (m.avui.usats || 0) + act.minutes > m.avui.minutes;
}

/** The conversation reached its end: today's session is closed and kept (and, with a season, it may be a chapter). */
function acabaSessio(D, m, ctx) {
  if (ctx && ctx.ara) m.avui.fi = ctx.ara;
  // rellotge: the conversation's own record of visible time and pauses (js/io/rellotge.js), kept by js/app.js
  const { day, inici, fi, minutes, feeling, challenge, done, rellotge, plantat, rebutjades } = m.avui;
  const sessio = {
    day,
    inici,
    fi,
    minutes,
    feeling,
    challenge,
    done,
    rellotge,
    dialog: D.id,
    dema: m.dema,
    plantat: plantat || undefined,
    rebutjades: rebutjades && rebutjades.length ? rebutjades : undefined,
  };
  for (const k of Object.keys(sessio)) if (sessio[k] === undefined) delete sessio[k]; // as it will be once saved
  // the season the session belongs to (0: none), so the short code never takes it for another one
  sessio.temporada = m.temporada ? m.temporada.n : 0;
  if (m.temporada)
    sessio.minutsActius = Math.round(minutsSessio(sessio, ctx && ctx.R, ctx && ctx.pausaConversa) * 100) / 100;
  m.sessions.push(sessio);
  m.nSessions = (m.nSessions || 0) + 1;
  if (m.temporada) {
    const fet = tancaSessio(
      m,
      sessio,
      sessio.minutsActius,
      ctx && ctx.R,
      ctx && ctx.temes && ctx.temes.get(m.temporada.tema)
    );
    // the final test done (step 5): after its chapter, the season goes to the history
    if (!(fet.temporada && fet.temporada.provaFinal)) return fet;
    const escala = ctx && ctx.temes && ctx.temes.get(fet.temporada.tema);
    const tancat = tanca(fet, "acabada", sessio.day);
    // every level mastered: «tema acabat» (audit B1), maintenance visits from now on
    if (totDominat(tancat, escala)) {
      tancat.acabat = { tema: fet.temporada.tema, day: sessio.day };
      tancat.dema = DEMA_ACABAT;
    }
    return tancat;
  }
  return m;
}

/**
 * A conversation begun on an earlier day and left halfway: it no longer goes on as if it were today
 * (the minutes of two days added up, the chapter credited to the wrong day, the school year and the 14-day stop
 * skipped). With an activity open (`pending`) nothing changes: its result may still come. Otherwise the old session
 * is closed on its own day, as if its conversation had reached its end (its chapter, minutes and day count), and the
 * next view starts the new day as usual; if nothing was done in it, it is only dropped (an empty page left open at
 * night is not a day of work). A session that crosses midnight while the student works (begun at 23:50, finished
 * at 00:10) goes on, and ends with its own end screen: only one whose clock stopped HORES_CONTINUA hours ago or more
 * is closed. `Ds`: the dialogs by id. → the model, the same one if there is nothing to close.
 */
export const HORES_CONTINUA = 4;
export function tancaDiaAnterior(Ds, model, ctx) {
  const a = model.avui;
  if (!model.convo || !a || a.fi || !a.day || a.day >= ctx.day || model.pending) return model;
  const fi = Number.isFinite(a.inici) ? a.inici + 1000 * ((a.rellotge && a.rellotge.visible) || 0) : null;
  if (fi !== null && Number.isFinite(ctx.ara) && ctx.ara - fi < HORES_CONTINUA * 3600e3) return model;
  const m = copia(model);
  m.convo = null;
  if (!(a.done || []).length) {
    m.avui = null;
    return m;
  }
  const D = Ds[model.convo.dialog];
  if (!D) return m;
  // its end: the moment the conversation's own clock last counted (visible time since it began), never today
  return acabaSessio(D, m, { ...ctx, day: a.day, ara: fi ?? ctx.ara });
}

/**
 * Where today's conversation starts: D.start; but with a season under way, D.startChapter (the profile and the
 * season are not asked again), and with a season whose chapter 0 was left halfway, D.startSeason (chapter 0 again).
 * A season of an earlier school year is closed («curs-nou») and the talk starts at D.startNewYear; a season under way
 * with 14 days or more without a chapter starts at D.startStopped (Maryam asks whether to go on).
 */
export function inicia(D, model, ctx) {
  let m = copia(model);
  let t = m.temporada;
  let on = null;
  if (t && D.startNewYear && cursEscolarDe(t.inici) !== cursEscolarDe(ctx.day)) {
    m = tanca(m, "curs-nou", ctx.day);
    t = null;
    on = D.startNewYear;
  } else if (t && t.capitols && D.startStopped && aturada(t, ctx.day)) on = D.startStopped;
  // a season just finished (step 5): the next one starts at the choice of the topic (D.startNoSeason)
  else if (!t && (m.historial || []).length && D.startNoSeason) on = D.startNoSeason;
  if (!on)
    on =
      t && t.capitols && D.startChapter ? D.startChapter : t && !t.capitols && D.startSeason ? D.startSeason : D.start;
  // a student whose first day did not ask who teaches them (an older first day): once, before «Continuem»
  if (D.startDocent && (on === D.start || on === D.startChapter) && !(m.profile && m.profile.docent))
    on = D.startDocent;
  m.convo = { dialog: D.id, node: null, path: [] };
  // the first turn is reached as any other (ves): a turn with a condition (`regles`: the maintenance visit's offer of
  // another topic) only when it holds, the level test of chapter 0 left halfway (startSeason, a "pla" step) is the
  // season's own topic's, and a turn with one answer only (`saltaSiUna`) is not asked
  return ves(D, sessioNova(m, ctx), on, ctx);
}

/** A new session today on model `m` (changed in place): nothing done yet, no activity open, the next plan unset. */
function sessioNova(m, ctx) {
  // usats: minutes of the activities done today; repetides: activities opened again («Practiquem-ho», «En faig més»)
  m.avui = {
    day: ctx.day,
    inici: ctx.ara || null,
    minutes: null,
    feeling: null,
    challenge: null,
    done: [],
    usats: 0,
    repetides: [],
  };
  m.pending = null;
  m.dema = null; // today's conversation sets the next plan (the previous one is kept in sessions)
  return m;
}

/** The end text: {dema} becomes tomorrow's plan (+ the challenge suffix when the student's challenge was granted). */
function textFinal(D, model, text, escala) {
  const pla =
    // the harder step only when there is one: «Necessito uns altres reptes» with ≥ 80 % today
    paraulesTema(model.dema || D.defaults.tomorrow, escala) +
    (model.avui && model.avui.repte ? D.defaults.challengeUp : "");
  return text.split("{dema}").join(pla);
}

export function torn(D, R, model, temes) {
  const n = node(D, model);
  const id = model.convo.node;
  // the season's topic, for its words in the texts (paraulesTema)
  const escala = temes && temaDe(model) && temes.get(temaDe(model));
  if (n.type === "end") return { t: "end", node: id, text: textFinal(D, model, diu(model, n, escala), escala) };
  if (n.type === "activity" || n.type === "pla") {
    const a = activitat(D, model);
    if (!a) throw new Error(`conversa: el torn ${id} no té cap activitat`);
    const r = R.get(a.resource);
    if (!r) throw new Error(`conversa: recurs desconegut ${a.resource}`);
    const { label, minutes, purpose, resource } = a;
    return {
      t: "activity",
      node: id,
      text: diu(model, n, escala),
      label,
      minutes,
      purpose,
      resource,
      url: r.url,
      returns: r.returns,
      sensAraNo: !!n.sensAraNo, // the level test cannot be left with «Ara no»
      ...(a.suposat ? { suposat: true } : {}), // the check of a level the level test only assumed (audit E2)
    };
  }
  const os = opcions(n, temes);
  const intent = {
    t: n.type,
    node: id,
    text: diu(model, n, escala),
    options: visibles(n, model, temes).map((i) => ({
      text: diu(model, os[i], escala),
      apart: !!os[i].apart,
      ...(os[i].exemple ? { exemple: os[i].exemple } : {}),
    })),
  };
  if (n.type === "self") intent.skill = n.skill;
  return intent;
}

/**
 * What the close's answers do besides their effects. «Necessito uns altres reptes»: with a set
 * ≥ 80 % today on the level of the day, the next session starts at the next level (temporada.repte). `siBe`: an
 * answer that today's questions contradict goes to `siBe.to` first, with the data («Ho he trobat massa difícil» with
 * ≥ 80 % well done: «Avui n'has fet bé 4 de 5…»). → { m, to }
 */
function alTancar(o, model, ctx) {
  let m = model;
  let to = o.to;
  const escala = ctx && ctx.temes && m.temporada && ctx.temes.get(m.temporada.tema);
  if (o.effects && o.effects.challenge === "up" && ctx) m = repte(m, escala, ctx.day);
  if (o.siBe && m.avui) {
    const f = fetAvui(m, escala);
    if (f.total >= o.siBe.preguntes && f.bones / f.total >= o.siBe.min) {
      to = o.siBe.to;
      if (m.convo) m.convo.dades = f;
    }
  }
  return { m, to };
}

/**
 * The student picked option i. An option whose target is "@activitat" goes back to the activity whose return
 * matched no result (defaults.noMatch → «Practiquem-ho»); each activity is repeated so at most once a session.
 */
export function tria(D, model, i, ctx) {
  const n = node(D, model);
  const temes = ctx && ctx.temes;
  const o = opcions(n, temes)[visibles(n, model, temes)[i]];
  if (!o) throw new Error(`conversa: el torn ${model.convo.node} no té l'opció ${i}`);
  const tancat = alTancar(o, aplicaTot(model, o.effects, ctx), ctx);
  const m = tancat.m;
  if (m.convo) delete m.convo.informat;
  // `dialeg`: the talk goes on in another dialog (ctx.dialegs, by id), the same session («Sí, continuem» after the
  // level test: chapter 1's plan at once); its minutes count from now. Its first turn is reached like any other (ves):
  // a plan, a condition or an end there works as it would anywhere.
  if (o.dialeg) {
    const altre = ctx && ctx.dialegs && ctx.dialegs[o.dialeg];
    if (!altre) throw new Error(`conversa: el diàleg ${o.dialeg} no és a ctx.dialegs`);
    m.convo = { dialog: o.dialeg, node: null, path: [] };
    // a new start of the day: neither the minutes nor the sets of chapter 0 (the level test) count for the chapter
    if (m.avui) Object.assign(m.avui, { usats: 0, desDe: (m.avui.done || []).length });
    return ves(altre, m, o.to, ctx);
  }
  let to = tancat.to;
  let fix = null;
  const acceptada = to === "@activitat";
  if (acceptada) {
    to = m.convo.activitat;
    if (!to || !D.nodes[to]) throw new Error("conversa: no hi ha cap activitat per repetir");
    if (m.avui) (m.avui.repetides = m.avui.repetides || []).push(to); // models saved by version 1 lack it
    // a "pla" node opens again the very activity it had chosen
    if (m.convo.plaActivitat && D.nodes[to].type === "pla") fix = m.convo.plaActivitat;
  }
  if (m.convo) delete m.convo.plaActivitat;
  // The student leaves today's plan by their own choice («Ho deixem aquí», «No, ho deixem per a la propera sessió»):
  // the session is a chapter only by its minutes then (temporada.js planFet, David's decision)
  const sortida = [
    D.defaults.noMatch && D.defaults.noMatch.to,
    D.defaults.pocs && D.defaults.pocs.to,
    D.defaults.rapida && D.defaults.rapida.to,
  ].includes(model.convo && model.convo.node);
  if (sortida && o.to !== "@activitat" && m.avui && !esRepas(D, model.convo.activitat)) m.avui.plantat = true;
  if (n.type === "self") {
    const s = skill(m, n.skill);
    s.self = o.report;
    m.skills[n.skill] = s;
  }
  return ves(D, m, to, ctx, { fix, acceptada });
}

/**
 * «Canvia de tema» (the menu, E1, after its confirmation): the season under way goes to the history as it is
 * («canvi-tema»: its result kept for the teacher), or a finished topic's maintenance visits stop, and the talk goes
 * at once to the topic choice of the first day (D.startTema of ctx.dialegs["primer-dia"]): in the session under way,
 * whose minutes count from now, or, once today's session is over, in a new one the same day. An activity left open
 * is forgotten (its result, if it comes, is not awaited any more).
 */
export function canviaTema(model, ctx) {
  const D = ctx && ctx.dialegs && ctx.dialegs["primer-dia"];
  if (!D || !D.nodes[D.startTema]) throw new Error("conversa: falta el torn de triar el tema (primer-dia startTema)");
  if (!temaDe(model)) throw new Error("conversa: no hi ha cap tema per canviar");
  const m = model.temporada ? tanca(model, "canvi-tema", ctx.day) : copia(model);
  if (m.acabat) m.acabat = null;
  m.pending = null;
  if (!m.avui || m.avui.fi || !m.convo) sessioNova(m, ctx);
  else Object.assign(m.avui, { usats: 0, desDe: (m.avui.done || []).length });
  m.convo = { dialog: D.id, node: null, path: [] };
  return ves(D, m, D.startTema, ctx);
}

export function obre(D, R, model, token) {
  const a = activitat(D, model);
  if (!a) throw new Error("conversa: aquest torn no és una activitat");
  const m = copia(model);
  m.pending = { token, resource: a.resource, node: model.convo.node };
  return m;
}

export const ARA_NO_MAX = 20; // «Ara no» kept per session (more says nothing new)

export function rebutja(D, model, ctx) {
  const a = activitat(D, model);
  if (!a) throw new Error("conversa: aquest torn no és una activitat");
  const dec = D.defaults.decline;
  const m = copia(model);
  m.pending = null;
  // which activity the student said «Ara no» to, for the teacher's analyser only (Maryam decides nothing with it)
  if (m.avui && a.resource && (m.avui.rebutjades || []).length < ARA_NO_MAX)
    m.avui.rebutjades = [...(m.avui.rebutjades || []), a.resource];
  // «Ara no»: the student leaves today's plan (temporada.js planFet); at a spaced review, it only skips it
  if (m.avui && !esRepas(D, model.convo.node)) m.avui.plantat = true;
  // a turn may say where «Ara no» goes instead (`araNo`: the review chosen at the start goes on to the day's plan)
  const n = D.nodes[model.convo.node];
  if (araNoDe(n)) return ves(D, m, araNoDe(n), ctx);
  if (!m.dema) m.dema = dec.tomorrow;
  return ves(D, m, dec.to, ctx);
}

/** The error codes that appear most often in a return ({ CODE: times }): one, or several tied; none if no code. */
export function maxims(codes) {
  const v = Object.values(codes || {});
  if (!v.length) return [];
  const m = Math.max(...v);
  return Object.keys(codes).filter((c) => codes[c] === m);
}

/** Score and codes of a list of questions from a sibling (js/io/retorn.js: each with bona and codis). */
export function resum(preguntes) {
  const codes = {};
  for (const p of preguntes) for (const c of p.codis || []) codes[c] = (codes[c] || 0) + 1;
  return { score: preguntes.length ? preguntes.filter((p) => p.bona).length / preguntes.length : 0, codes };
}

/**
 * Whether a result condition (`when`) holds for a return. { code } holds when that code is among the most frequent:
 * with a tie (or a tag that stands for two codes), the first result of the dialog that names one of them wins.
 */
export function coincideix(when, res) {
  const w = when || {};
  if ("answer" in w) return res.answer === w.answer;
  if ("score" in w) return typeof res.score === "number" && res.score >= w.score.min;
  if ("code" in w) return maxims(res.codes).includes(w.code);
  // the series (§4.1): who reported the result («alumne»: «Com t'ha anat?»), and the level test's level
  if ("font" in w) return (res.font || "web") === w.font;
  if ("nivell" in w) return Number.isInteger(res.nivell) && res.nivell >= w.nivell.min;
  return true;
}

/** Effects of a result the student reported: evidence becomes a hypothesis (ok, learn → claims; gap → suspect). */
export function comHipotesi(effects) {
  const e = { ...(effects || {}) };
  if (e.ev) {
    e.hyp = { ...(e.hyp || {}) };
    for (const [s, v] of Object.entries(e.ev)) e.hyp[s] = v.startsWith("gap") ? "suspect" : "claims";
    delete e.ev;
  }
  return e;
}

const repetida = (m, id) => !!(m.avui && (m.avui.repetides || []).includes(id));

/** The session goes on as after «Ara no»: to defaults.decline, with its plan if none was set. */
function comAraNo(D, m, ctx) {
  const dec = D.defaults.decline;
  // the set came back with too few questions (or at random), twice: as «Ara no»
  if (m.avui && !esRepas(D, m.convo && m.convo.node)) m.avui.plantat = true;
  const n = m.convo && D.nodes[m.convo.node];
  if (n && araNoDe(n)) return ves(D, m, araNoDe(n), ctx);
  if (!m.dema) m.dema = dec.tomorrow;
  return ves(D, m, dec.to, ctx);
}

export const DEMA_ACABAT = "un repàs del que ja domines";

/**
 * A resource that only brings the student back (`tornada`: «Mira com es resol» with «Torna a la Maryam» at its last
 * step) sends no questions: coming back is «Ja ho he vist», with the minutes it really took.
 */
function senseLlistaDeTornada(recurs, res) {
  if (!(recurs.tornada && Array.isArray(res.preguntes) && !res.preguntes.length)) return res;
  const { preguntes, ...resta } = res;
  return { ...resta, answer: "fet" };
}

/**
 * The minutes a return adds to today's chosen time (§5.2): what the activity really took when the sibling says so, else
 * what it should take. Its active minutes when the sibling sends them (visible, without the long pauses: what the time
 * bar shows, so Maryam never says the time is up while the bar says 2 of 15; version 98), else its whole duration.
 */
function minutsDeLaTornada(a, recurs, res) {
  const actiu = Number.isInteger(res.visible)
    ? tempsActiu({ visible: res.visible, pauses: res.pauses }, recurs.pausa ?? 3)
    : null;
  return actiu !== null ? Math.ceil(actiu / 60) : res.durada ? Math.ceil(res.durada / 60) : a.minutes;
}

/** What came back goes into today's session (`m.avui.done`), with when it was done, and its minutes into today's time. */
function anotaTornada(m, a, recurs, res, ctx) {
  // `exit`: the set that ends a weak day on a success (temporada PASSOS.exit, A3): at most one a day;
  // `embranzida`: the level a step back was for (PASSOS.embranzida, A4): once a level a season
  m.avui.done.push({
    resource: a.resource,
    ...(a.exit ? { exit: true } : {}),
    ...(a.embranzida ? { embranzida: a.embranzida } : {}),
    ...res,
  });
  // when in today's session it was done, in active minutes (the progress bar's highlights)
  if (ctx && ctx.R)
    m.avui.done[m.avui.done.length - 1].minut = Math.round(10 * minutsSessio(m.avui, ctx.R, ctx.pausaConversa)) / 10;
  m.avui.usats = (m.avui.usats || 0) + minutsDeLaTornada(a, recurs, res);
}

/**
 * A2 (version 99): a set that did better than the one before it of the same activity: the turn that comes right after
 * it says so (its {millora}), that turn only, once. `seg`: the model after the result's turn, changed in place.
 */
function marcaMillora(D, seg, res, ctx) {
  if (seg.convo) delete seg.convo.millora;
  const tanda = Array.isArray(res.preguntes) && res.preguntes.length && res.font !== "alumne";
  if (tanda && seg.convo && seg.avui && D.nodes[seg.convo.node] && D.nodes[seg.convo.node].millora) {
    const escala = ctx && ctx.temes && seg.temporada && ctx.temes.get(seg.temporada.tema);
    const mi = millora(seg.avui.done, seg.sessions, ctx && ctx.R, escala && escala.prova);
    if (mi && mi.total === mi.totalAbans)
      seg.convo.millora = { node: seg.convo.node, abans: mi.abans, ara: mi.ara, total: mi.total };
  }
  return seg;
}

export function retorn(D, R, model, res, ctx) {
  const n = node(D, model);
  const a = activitat(D, model);
  if (!a) throw new Error("conversa: aquest torn no és una activitat");
  const id = model.convo.node;
  const recurs = (R && R.get(a.resource)) || {};
  res = senseLlistaDeTornada(recurs, res);
  const m = copia(model);
  m.pending = null;
  if (m.avui) anotaTornada(m, a, recurs, res, ctx);
  let r = res;
  if (Array.isArray(res.preguntes)) {
    const q = ajuntaPreguntes(D, m, id, recurs, res, ctx);
    if (q.fet) return q.fet;
    r = q.r;
  }
  const hit = n.results.find((x) => coincideix(x.when, r));
  if (m.convo) {
    if (res.font === "alumne") m.convo.informat = true;
    else delete m.convo.informat;
  }
  if (!hit) return senseCoincidencia(D, m, id, ctx);
  const seg = ves(
    D,
    errorOpcionsDe(centesimesDe(aplicaTot(m, efectesDe(hit, n, a, r, res, m), ctx), n, a, r, ctx), n, a, ctx),
    hit.to,
    ctx
  );
  return marcaMillora(D, seg, res, ctx);
}

// the plan's steps whose set may start the topic's ÷100 detour: the level's own sets, not the detour's, the level
// test's or a review's
const PASSOS_CENTESIMES = new Set(["practica", "seguent", "baixa", "comprova"]);
/** After a set of the chapters' plan: the topic's ÷100 detour, if the set brought its code often enough. */
function centesimesDe(m, n, a, r, ctx) {
  if (n.type !== "pla" || !PASSOS_CENTESIMES.has(pasDe(n)) || !r.codes || !m.temporada || !ctx || !ctx.temes) return m;
  return centesimes(m, ctx.temes.get(m.temporada.tema), ctx.R, r.codes, a.nivell, ctx.day);
}

/** After multiple-choice questions (E8): the detour to a prerequisite, if one code came often enough this season. */
function errorOpcionsDe(m, n, a, ctx) {
  if (n.type !== "pla" || !a.opcions || !m.temporada || !ctx || !ctx.temes) return m;
  return errorOpcions(m, ctx.temes.get(m.temporada.tema), ctx.R, a.nivell, ctx.day);
}

/**
 * The questions of a result, with those of a first visit too short to count («Sí, en faig més»: the second visit
 * adds to the first). → { r } (the result with its score, codes and level), or { fet } (the next model: too few
 * questions to say how it went — David's decision: once, Maryam asks for some more; then, as «Ara no»).
 */
function ajuntaPreguntes(D, m, id, recurs, res, ctx) {
  const abans = m.convo.parcial && m.convo.parcial.node === id ? m.convo.parcial.preguntes : [];
  delete m.convo.parcial;
  const preguntes = abans.concat(res.preguntes);
  if ((recurs.minim && preguntes.length < recurs.minim) || !preguntes.length) {
    if (recurs.minim && !repetida(m, id)) {
      m.convo.parcial = { node: id, preguntes };
      m.convo.activitat = id;
      if (m.convo.pla) m.convo.plaActivitat = m.convo.pla; // «Sí, en faig més» reopens this one
      if (m.avui) m.avui.done[m.avui.done.length - 1].parcial = true; // not a set of its own: it joins the next visit
      return { fet: ves(D, m, D.defaults.pocs.to, ctx) };
    }
    return { fet: comAraNo(D, m, ctx) };
  }
  // A chapter's set answered at random (pedagogy step 5, aLAtzar): no evidence, not one of the day's sets; once Maryam
  // offers to do it again calmly (defaults.rapida, as «pocs»), then as «Ara no». Not a level test (pas prova, final).
  const n = D.nodes[id];
  // not multiple-choice questions (`opcions`): four options in view are answered in seconds by design
  if (
    n.type === "pla" &&
    !PASSOS_PROVA.has(pasDe(n)) &&
    recurs.returns &&
    !recurs.opcions &&
    res.font !== "alumne" &&
    D.defaults.rapida
  ) {
    if (aLAtzar(preguntes, res.durada)) {
      if (m.avui) m.avui.done[m.avui.done.length - 1].atzar = true;
      if (!repetida(m, id)) {
        m.convo.activitat = id;
        if (m.convo.pla) m.convo.plaActivitat = m.convo.pla;
        return { fet: ves(D, m, D.defaults.rapida.to, ctx) };
      }
      return { fet: comAraNo(D, m, ctx) };
    }
  }
  const r = { ...res, ...resum(preguntes) };
  // the spaced review (pas "repas"): only a first attempt counts, since it keeps a level mastered for weeks
  if (n.type === "pla" && PASSOS_REPAS.has(pasDe(n)))
    r.score = preguntes.filter((p) => p.bona && p.intents === 1).length / preguntes.length;
  if (preguntes.some((p) => Number.isInteger(p.nivell))) {
    // the topic's own test may test only some levels (temes.json provaEscala)
    const escala = m.temporada && ctx && ctx.temes && ctx.temes.get(m.temporada.tema);
    r.nivell = nivellDeProva(preguntes, escala && escala.provaEscala);
  }
  return { r };
}

const ENTER = 1 - 1e-9;
const DOS_TERCOS = 2 / 3 - 1e-9;

/**
 * What a set says about its skills, from its score (the same for each of them). A set of the level's questions is
 * evidence on the level's skills, ok from 80 % well done (the rule of mastery), gap below. The review worksheet (pas
 * "consolida") mixes the skills of several levels, most of them already mastered: below 80 % it says "learn", never
 * "gap", so one weak sheet does not take away levels the student mastered (David's decision; with "gap", one 3/5 would
 * take the known level from 5 to 1, and each level would need two new days).
 */
function valorDelSet(pas, a, score) {
  // multiple-choice questions (`opcions`, E4): they confirm a level, never make it mastered nor take it away: all
  // well done "hold", anything else "learn" (temporada.recursRepas: the level stays due, operacions comes next)
  if (a.opcions) return score >= ENTER ? "hold" : "learn";
  if (PASSOS_CONFIRMA.has(pas)) return valorDeRepas(score);
  return score >= 0.8 ? "ok" : pas === "consolida" ? "learn" : "gap";
}

/** The spaced review (pas "repas"): 3 of 3 "ok" (the next interval), 2 of 3 "hold" (still mastered, the same interval again), ≤ 1 "gap" (the level of the day again). */
const valorDeRepas = (score) => (score >= ENTER ? "ok" : score >= DOS_TERCOS ? "hold" : "gap");

/**
 * The check of a level the test only assumed (audit E2), done badly: the start goes down below it, as «baixa». Only
 * for a review or a step back, never for multiple-choice questions, and only at the level the start already holds.
 */
function baixaPerRepas(pas, a, score, m) {
  const t = m && m.temporada;
  return (
    PASSOS_CONFIRMA.has(pas) &&
    !a.opcions &&
    valorDeRepas(score) === "gap" &&
    Boolean(t) &&
    Number.isInteger(a.nivell) &&
    a.nivell <= nivellPartida(t)
  );
}

/**
 * The chapters' plan (a "pla" node) whose set came back with a score: its evidence on the activity's skills, and the
 * start going down when a review of a level the test only assumed went badly. As with every result, a hypothesis if the
 * student said it (the caller).
 */
function efectesDelSet(e, n, a, r, m) {
  const pas = pasDe(n);
  const valor = valorDelSet(pas, a, r.score);
  const ev = { ...((e && e.ev) || {}) };
  for (const s of a.skills) ev[s] = valor;
  e = { ...(e || {}), ev };
  if (baixaPerRepas(pas, a, r.score, m) && !(e.temporada || {}).baixa)
    e = { ...e, temporada: { ...(e.temporada || {}), baixa: true } };
  return e;
}

/**
 * The level a level test reached goes where the dialog said: { zero: "prova" } (chapter 0, §4.1) takes the level the
 * test reached, { final: "prova" } (the end of the season, step 5) the level of the final test, none if the student
 * only said it. Each one replaces the whole `temporada` of the effects.
 */
function nivellDelTest(e, r, res) {
  const nivell = Number.isInteger(r.nivell) ? r.nivell : 0;
  if (e && e.temporada && e.temporada.zero === "prova") e = { ...e, temporada: { zero: nivell } };
  if (e && e.temporada && e.temporada.final === "prova")
    e = { ...e, temporada: { final: res.font === "alumne" ? null : nivell } };
  return e;
}

/** The effects of the result that holds, completed with what only the result itself can say. */
export function efectesDe(hit, n, a, r, res, m) {
  let e = hit.effects;
  if (n.type === "pla" && a.returns && typeof r.score === "number" && (a.skills || []).length)
    e = efectesDelSet(e, n, a, r, m);
  if (res.font === "alumne") e = comHipotesi(e);
  return nivellDelTest(e, r, res);
}

/**
 * No condition holds: Maryam does not pretend to know what happened. She offers to practise the same activity once
 * more (defaults.noMatch.to, «Ho tinc apuntat…»); a second unmatched return on it closes as «Ara no» does.
 */
function senseCoincidencia(D, m, id, ctx) {
  const nm = D.defaults.noMatch;
  if (!m.dema) m.dema = nm.tomorrow;
  if (repetida(m, id)) return ves(D, m, D.defaults.decline.to, ctx);
  m.convo.activitat = id;
  if (m.convo.pla) m.convo.plaActivitat = m.convo.pla; // «Practiquem-ho» reopens this one
  return ves(D, m, nm.to, ctx);
}
