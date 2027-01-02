/**
 * js/engine/conversation.js — walks a dialog (content/dialogs/*.json, ARCHITECTURE.md §3.5) over the learner model.
 * Pure: dialog, resources, model and ctx ({ day, ara, temes, dialegs }) in; a new model or an intent out. It never reads
 * the clock, the screen or the storage, and no dialog names a topic: topics are data (content/temes.json).
 * Results: from a sibling (js/io/retorn.js) they are evidence; said by the student («Com t'ha anat?») only hypotheses.
 * Intents (§6): { t: "say" | "choose" | "self" | "activity" | "end", node, text, … }; texts keep their marks.
 */
import { aplica, copia, skill } from "./model.js?v=174";
import { entre } from "./dies.js?v=174";
import { tempsActiu } from "./temps.js?v=174";
import {
  aLAtzar,
  jaSap,
  maxim,
  mouAlPas,
  totDominat,
  aturada,
  baixat,
  comenca,
  centesimes,
  errorOpcions,
  comprovat,
  esMesura,
  fetAvui,
  nivellActual,
  cursEscolarDe,
  durada,
  fixaFinal,
  fixaInicial,
  minutsDits,
  minutsSessio,
  nivellConegut,
  nivellAssolit,
  nivellSabut,
  nivellDeProva,
  nivellPartida,
  notaRepas,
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
  ultimaProxima,
  triaToca,
  triat,
  millora,
} from "./temporada.js?v=174";
import { nivellEncarrec } from "./encarrec.js?v=174";
import { exempleQueToca, llegit } from "./exemple.js?v=174";
import { ambFormules, exemple, fes, pasDemanat, pendent } from "./indicacio.js?v=174";

/** The dialog of today's session: a season under way, of this school year, has its chapters (capitol.json). */
export function triaDialeg(Ds, model, day) {
  const t = model.temporada;
  const cap = Ds.capitol && t && t.capitols && cursEscolarDe(t.inici) === cursEscolarDe(day);
  if (cap) return Ds.capitol;
  // «tema acabat»: maintenance visits, no new season by itself
  if (!t && model.acabat && Ds.manteniment) return Ds.manteniment;
  return Ds["primer-dia"] || Object.values(Ds)[0];
}

/** The topic of the talk: the season's, or the one already finished («tema acabat»). */
const temaDe = (m) => (m.temporada && m.temporada.tema) || (m.acabat && m.acabat.tema) || null;

/**
 * Whether a topic is open to the student: its courses (against profile.curs, all while unknown) and its `requereix`,
 * which the teacher's link to that topic skips while it holds (David's decision).
 */
function obert(model, t, temes) {
  const curs = model.profile && model.profile.curs;
  if (curs && Array.isArray(t.cursos) && !t.cursos.includes(curs)) return false;
  const e = model.encarrec;
  if (e && !e.lliure && e.tema === t.id) return true;
  const r = t.requereix;
  return !r || nivellAssolit(model, temes.get(r.tema)) >= r.nivell;
}

/** Whether topic `id` could be chosen now, whatever topic the teacher's link holds: open and not mastered. */
function potTriar(model, id, temes) {
  const t = temes && temes.get(id);
  if (!t || !obert(model, t, temes)) return false;
  return !totDominat(model, t);
}

/** The topic the teacher's link holds the student to (encarrec.js), while it holds and that topic can be chosen. */
const encarregat = (model, temes) => {
  const e = model.encarrec;
  return e && !e.lliure && potTriar(model, e.tema, temes) ? e.tema : null;
};

/** Whether topic `id` may be chosen now: it could be, and no teacher's link holds the student to another one. */
export function temaOfert(model, id, temes) {
  if (!potTriar(model, id, temes)) return false;
  // a finished topic whose review went badly is taken up again before any other (`torna`)
  const e = encarregat(model, temes) || (model.torna && potTriar(model, model.torna, temes) ? model.torna : null);
  return !e || e === id;
}

/** Another topic than the one of the talk could be chosen now: the menu offers «Canvia de tema». */
export const altreTema = (model, temes) =>
  !!temaDe(model) && !!temes && [...temes.keys()].some((id) => id !== temaDe(model) && temaOfert(model, id, temes));

/** The topic an option starts (`effects.temporada.comenca`), if it is a topic's option («@tema» is none). */
const temaOpcio = (o) => {
  const c = o && o.effects && o.effects.temporada && o.effects.temporada.comenca;
  return c && c !== "@tema" ? c : null;
};

/** A turn's answers; a turn with `temes` has one per topic, in content/temes.json's order (David's decision). */
export function opcions(n, temes) {
  if (!n.temes) return n.options || [];
  return [...((temes && temes.values()) || [])].map((t) => ({
    text: t.titol,
    exemple: t.exemple,
    to: n.temes.to,
    effects: { temporada: { comenca: t.id } },
  }));
}

/** The answers offered: topics that may be chosen; if none, every open topic; if still none, all. */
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
    if (m.torna === tema) n.temporada.torna = true; // back to the step whose review went badly: no level repeated below it
    n.torna = null;
    return n;
  }
  // a maintenance visit found a level no longer mastered: «tema acabat» is over, the next session is a season again
  if (e.acabat === false) {
    // multiple-choice questions take no level away (valorDelSet): every level still known, still «tema acabat»
    if (m.acabat && ctx.temes && totDominat(m, ctx.temes.get(m.acabat.tema))) return m;
    const n = copia(m);
    n.torna = m.acabat ? m.acabat.tema : null; // the next visit goes back to it at once (temaOfert)
    n.acabat = null;
    return n;
  }
  if (!m.temporada) throw new Error("conversa: no hi ha cap temporada");
  if (Number.isInteger(e.zero)) {
    const escala = ctx.temes && ctx.temes.get(m.temporada.tema);
    if (!escala) throw new Error(`conversa: tema desconegut ${m.temporada.tema}`);
    const f = fixaInicial(m, e.zero, escala, ctx.day, e.primera);
    if (e.primera) f.paraula = e.primera.paraula;
    return f;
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
  let m = temporada(aplica(model, effects, ctx), (effects || {}).temporada, ctx);
  // «Vull que el meu professor m'ho expliqui a classe», from an activity left halfway: the one that has just come back
  const d = effects && effects.explica && m.avui && (m.avui.done || []).at(-1);
  if (d) m = volExplicacio(m, { r: d.resource, tk: d.tk, n: (d.preguntes || []).length });
  // the example that Maryam showed by herself is read (exemple.js); the teacher's instruction is done (indicacio.js)
  if (effects && effects.exemple && m.convo.exemple) m = llegit(m, m.convo.exemple, ctx.day);
  if (effects && effects.indicacio) m = fes(m, ctx.temes && m.temporada && ctx.temes.get(m.temporada.tema), ctx.day);
  // tomorrow's plan in the topic's words, once: «Hola de nou» and the teacher read it as it is
  const tema = temaDe(m) || m.torna;
  if (effects && effects.tomorrow && m.dema && m.dema.includes("{") && ctx && ctx.temes && tema)
    m.dema = paraulesTema(m.dema, ctx.temes.get(tema));
  return m;
};

/** «a, b i c» */
const llista = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} i ${xs[xs.length - 1]}`);
/** Whether a node is the spaced review (pas "repas"): it comes after the day's plan, so leaving it leaves nothing. */
// the spaced review at the end of a chapter, and the one the student chose at its start («Un repàs»)
const PASSOS_REPAS = new Set(["repas", "repasAra", "mRepas"]);
// steps whose set is evidence as a review's (3 of 3 ok, 2 of 3 hold, less gap; and a level ≤ the start done badly
// corrects it): the reviews, and the step back for momentum, short sets of a step the student had
const PASSOS_CONFIRMA = new Set([...PASSOS_REPAS, "embranzida"]);
// the topic's level test: chapter 0's (pas "prova") and the season's last (pas "final"); it stops at the first question
// not well done, by design, so it is never a set answered at random
const PASSOS_PROVA = new Set(["prova", "final"]);
// the warm-up (pas "escalfa") is on top of the day's plan as a review is: leaving it leaves nothing, time never stops it
// the three questions that end a weak day on a success (pas "exit") too
const PASSOS_DE_MES = new Set([...PASSOS_REPAS, "escalfa", "exit"]);
/** The rule `pla` of a node (a "pla" node carries exactly one): its `args.pas` is the step of the plan, its exits `buit`, `tandes`, `araNo`. */
const reglaPla = (nd) => ((nd && nd.regles) || []).find((r) => r.regla === "pla");
/** The step of the chapter's plan a node asks for (undefined for a node that is not a "pla" node). */
/** Whether an activity's turn judges first attempts only (the spaced reviews; ajuntaPreguntes). */
export const comptaPrimer = (nd) => !!nd && nd.type === "pla" && PASSOS_REPAS.has(pasDe(nd));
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

/** «al teu professor», «a la teva professora» or both ({aDocent}). */
export const aDocent = (model) => docent(model).replace("el teu", "al teu").replace("la teva", "a la teva");

/** «el meu professor», «la meva professora» or both: in the student's answers ({meuDocent}). */
export const meuDocent = (model) => docent(model).replace("el teu", "el meu").replace("la teva", "la meva");

/** The topic's words ({tema}, {elTema}…) from the season topic's `paraules`, so the same dialogs serve every topic. */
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
  if (!escala || !escala.paraules || typeof text !== "string" || !text.includes("{")) return text;
  // the flexible first activity's own words, over the topic's
  const p = { ...escala.paraules, ...(escala.primera && escala.primera.paraules) };
  let s = text;
  for (const k of PARAULES_TEMA) if (s.includes(`{${k}}`)) s = s.split(`{${k}}`).join(p[k]);
  // «Mira com es resol una altra» (an equation) or «un altre» (a problem): only the flexible first activity's
  if (s.includes("{unaAltra}")) s = s.split("{unaAltra}").join(p.unaAltra);
  // what goes with the ladder, by its name
  if (s.includes("{acompanyaNom}"))
    s = s.split("{acompanyaNom}").join((escala.acompanya && escala.acompanya.nom) || "");
  return s;
}

/** The text the student sees: plain vocabulary, the recommended length, and {novetats} (else `senseNovetats`). */
function diu(model, o, escala) {
  const s = ambDades(
    ambMillora(deTemporada(ambNovetats(textBase(model, o, escala), model, o), model), model, o),
    model
  );
  return paraulesTema(delPla(s, model, escala), ambParaulesDelNivell(model, escala));
}

/** The topic with the words of the plan's own level (the problems are no «equacions»). */
function ambParaulesDelNivell(model, escala) {
  const p = model.convo && model.convo.pla;
  const l = p && escala && escala.nivells.find((x) => x.n === p.nivell);
  return l && l.paraules ? { ...escala, paraules: { ...escala.paraules, ...l.paraules } } : escala;
}

/** The text of a plan met before: a step already worked (`tornat`), one the student did not see yet at the flexible first
 * activity (`noHoVeia`), «el pas següent» tried another day (`tornaBe`, `tornaMal`). */
function textDelPla(model, o) {
  const p = model.convo && model.convo.pla;
  if (!p) return null;
  return (
    (p.tornat && o.tornat) ||
    (p.noHoVeia && o.noHoVeia) ||
    (p.torna === "be" && o.tornaBe) ||
    (p.torna === "mal" && o.tornaMal) ||
    null
  );
}

/** The last thing done today is what the topic starts with: its level test, or its flexible first activity. */
function veDeLaProva(model) {
  const d = ((model.avui && model.avui.done) || []).at(-1);
  return !!d && esMesura(d.resource);
}

/** The node's own text: the plain vocabulary when chosen, then, in this order, the variant for every level mastered and the one for a result the student only reported. */
function textBase(model, o, escala) {
  let t = model.vocab === "simple" && o.simple ? o.simple : o.text;
  t = textDelPla(model, o) || t;
  // only the final test is left for the next session: nothing else is promised
  if (o.ultima && ultimaProxima(model, escala)) t = o.ultima;
  // straight from the level test: it is thanked for before the next question
  if (o.despresProva && veDeLaProva(model)) t = o.despresProva;
  // every level mastered: the final test and the end of the season say so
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
    s = s.split("{capitols}").join(String((tp && recomana(nivellPartida(tp), tp.maxim)) || 6));
  if (s.includes("{temporada}")) s = s.split("{temporada}").join(String((tp && tp.n) || 1));
  if (s.includes("{docent}")) s = s.split("{docent}").join(docent(model));
  if (s.includes("{meuDocent}")) s = s.split("{meuDocent}").join(meuDocent(model));
  if (s.includes("{Docent}")) s = s.split("{Docent}").join(docent(model).replace(/^./, (c) => c.toUpperCase()));
  return s;
}

/** {millora}: a weak set that did better than the previous one of the same activity says so, once, on the next turn. */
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
  // the teacher's instruction: the example of a slip, a sentence a line; the step it asks for, by its name
  if (s.includes("{exemple}"))
    s = s.split("{exemple}").join((exemple(model, escala) || []).map(ambFormules).join("\n"));
  if (s.includes("{pasDemanat}")) s = s.split("{pasDemanat}").join((pasDemanat(model, escala) || {}).nom || "");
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

/** Node `to`, or the same error for every connection to a node that does not exist. */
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
  // the example of a slip that has come twice (exemple.js); then on to `despres`
  exemple: ({ m, escala, args }) => {
    const valor = exempleQueToca(m, escala);
    if (!valor) return null;
    Object.assign(m.convo, { exemple: valor, segueix: args.despres });
    return "toca";
  },
  // the teacher's instruction (indicacio.js): the turn of its kind, while it is not done
  indicacio: siNo(({ m, args }) => args.mena === (pendent(m) || {}).mena),
  // a maintenance visit («tema acabat»): another topic may be started
  altreTema: siNo(({ m, ctx }) => altreTema(m, ctx && ctx.temes)),
  minuts: ({ m }) => (minutsDits(m) ? "dits" : null),
  segueix: ({ D, id, m, ctx, args }) => (seguira(D, m, id, ctx, args) ? null : "sino"),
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
    // the step's practice with nothing to give before the last step is over: its set is done already today (the teacher's
    // instruction) and the last one is kept for what goes with the ladder: never «Ja domines tots els passos»
    const pasFet = args.pas === "practica" && !!escala && nivellActual(m, escala) <= maxim(escala);
    return sortides.tandes && (pasFet || !quedenTandes(m, ctx && ctx.R)) ? "tandes" : "buit";
  },
  jaSap: ({ m, escala, ctx }) => {
    if (!m.temporada || m.temporada.zero) return null;
    // the teacher's link gave the level: no test, the season starts there
    const n = nivellEncarrec(m);
    if (n !== null) {
      Object.assign(m, fixaInicial(m, n, escala, ctx.day));
      m.temporada.perEncarrec = true;
      m.encarrec = { ...m.encarrec, nivellFet: true };
      return "jaSap";
    }
    // the topic was left (by a version that did not keep the season) with its test done: the level is not lost
    const h = deixada(m, m.temporada.tema, ctx.day);
    if (h && Number.isInteger(h.nivellInicial)) {
      const dalt = Math.max(nivellPartida(h), nivellConegut(m, escala, nivellPartida(h)));
      Object.assign(m, fixaInicial(m, dalt, escala, ctx.day));
      return "jaSap";
    }
    // «Prefereixo tornar a començar» (the season just closed by its own topic): the student asked for the test
    const darrera = (m.historial || []).at(-1);
    if (darrera && darrera.estat === "no-acabada" && darrera.tema === m.temporada.tema && darrera.fi === ctx.day)
      return null;
    if (!jaSap(m, escala)) return null;
    Object.assign(m, fixaInicial(m, nivellSabut(m, escala), escala, ctx.day));
    return "jaSap";
  },
};

/**
 * `regles`: a turn's rules, in order ({ regla, args?, sortides }). A rule returns null (the turn stays) or an exit that
 * `sortides` maps to the next node; the first that leaves wins. `jaSap`: a new season's test is skipped when the sets
 * already showed the levels. `minuts`: today's minutes are asked once. `segueix`: a turn that promises what comes next is said only when the promise can be kept.
 * `exemple`: a slip that has come twice brings its example first. `pla`: the plan chooses its activity (`fix`: the one chosen before); nothing to offer → `buit`, or `tandes` when only
 * the time for one more set is missing. `araNo` is where «Ara no» goes, never an exit taken.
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
 * Moves the conversation to node `to`, closing the session at an end node. An activity that no longer fits today's
 * minutes is not started (defaults.noTime, §5.2), except the spaced review and one the student just said yes to again
 * (`acceptada`): Maryam offered it (David's decision). `fix`: the activity already chosen, to open it again as it was.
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
  // a turn with one answer only (`saltaSiUna`, David's decision) is not asked: its one answer is taken, and the turn comes back by itself with a second answer
  if (D.nodes[to].saltaSiUna && visibles(D.nodes[to], m, ctx && ctx.temes).length === 1) return tria(D, m, 0, ctx);
  return m;
}

/** «Com creus que t'ha anat?» once a week: only when no session of the last VALORACIO_DIES days answered it (David's decision). */
const VALORACIO_DIES = 7;
export function valoracioToca(model, day) {
  if (!day) return true;
  return !(model.sessions || []).some((s) => s.feeling && s.day && entre(s.day, day) < VALORACIO_DIES);
}

/** Whether turn `id` (rule `segueix`) keeps its word: its answer leads today to an activity of `args.passos` (tried on a copy). */
function seguira(D, m, id, ctx, args) {
  const o = (D.nodes[id].options || [])[args.opcio || 0];
  if (!o || o.to === "@activitat" || o.dialeg || !D.nodes[o.to]) return false;
  const prova = copia(m);
  prova.convo.node = id;
  const r = ves(D, prova, o.to, ctx);
  const n = r.convo && D.nodes[r.convo.node];
  return !!(n && n.type === "pla" && r.convo.pla && args.passos.includes(pasDe(n)));
}

/** Whether node `to`'s activity no longer fits today's minutes (§5.2); not «Sí, en faig més», the spaced review nor chapter 0's level test. */
function noHiCap(D, m, to) {
  const t = D.nodes[to];
  const act = t.type === "activity" ? t.activity : t.type === "pla" ? m.convo.pla : null;
  if (!act || !m.avui || !m.avui.minutes || esRepas(D, to) || pasDe(t) === "prova") return false;
  if (m.convo && m.convo.parcial && m.convo.parcial.node === to) return false;
  return (m.avui.usats || 0) + act.minutes > m.avui.minutes;
}

/** The conversation reached its end: today's session is closed and kept (and, with a season, it may be a chapter). */
function acabaSessio(D, m, ctx) {
  if (ctx && ctx.ara) m.avui.fi = ctx.ara;
  // rellotge: the conversation's own record of visible time and pauses (js/io/rellotge.js), kept by js/app.js
  const { day, inici, fi, minutes, feeling, challenge, done, rellotge, plantat, rebutjades, explica } = m.avui;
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
    explica,
  };
  for (const k of Object.keys(sessio)) if (sessio[k] === undefined) delete sessio[k]; // as it will be once saved
  // the season the session belongs to (0: none), so the short code never takes it for another one
  sessio.temporada = m.temporada ? m.temporada.n : 0;
  if (ctx && ctx.R)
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
    if (!(fet.temporada && fet.temporada.provaFinal)) {
      if (ultimaProxima(fet, ctx && ctx.temes && ctx.temes.get(fet.temporada.tema))) fet.dema = null; // the final test
      return fet;
    }
    const escala = ctx && ctx.temes && ctx.temes.get(fet.temporada.tema);
    const tancat = tanca(fet, "acabada", sessio.day);
    // every level mastered: «tema acabat», maintenance visits from now on
    if (totDominat(tancat, escala)) {
      tancat.acabat = { tema: fet.temporada.tema, day: sessio.day };
      tancat.dema = DEMA_ACABAT;
    }
    return tancat;
  }
  return m;
}

/** An activity opened this long ago is no longer waited for: its page keeps the work half done for 12 hours (operacions
 *  js/guia.js, CADUCA), so opened again it would start from the first question. */
export const HORES_ESPERA = 12;
const abandonada = (p, ara) =>
  Number.isFinite(p.obert) && Number.isFinite(ara) && ara - p.obert >= HORES_ESPERA * 3600e3;

/**
 * A conversation left halfway on an earlier day is closed on its own day (dropped if nothing was done), unless an
 * activity is still open (for HORES_ESPERA hours at most). A session that crosses midnight while the student works goes
 * on: only one whose clock stopped HORES_CONTINUA hours ago is closed. → the model, the same one if there is nothing to
 * close.
 */
export const HORES_CONTINUA = 4;
export function tancaDiaAnterior(Ds, model, ctx) {
  const a = model.avui;
  if (!model.convo || !a || a.fi || !a.day || a.day >= ctx.day) return model;
  if (model.pending && !abandonada(model.pending, ctx.ara)) return model;
  const fi = Number.isFinite(a.inici) ? a.inici + 1000 * ((a.rellotge && a.rellotge.visible) || 0) : null;
  if (fi !== null && Number.isFinite(ctx.ara) && ctx.ara - fi < HORES_CONTINUA * 3600e3) return model;
  const m = copia(model);
  m.convo = null;
  m.pending = null;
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
 * The model as its code carries it (js/io/codiric.js): a conversation halfway with something done is closed as it is, so
 * its work travels. A copy: the conversation on this computer goes on.
 */
export function perAlCodi(Ds, model, ctx) {
  const a = model.avui;
  if (!model.convo || !a || a.fi || !(a.done || []).length || !Ds[model.convo.dialog]) return model;
  const m = copia(model);
  // the closing's own plan for next time is the one already set, or none
  return acabaSessio(Ds[model.convo.dialog], m, { ...ctx, day: a.day });
}

/**
 * Where today's conversation starts: D.start; with a season under way D.startChapter; chapter 0 left halfway
 * D.startSeason; a season of an earlier school year D.startNewYear; 14 days or more without a chapter D.startStopped.
 */
export function inicia(D, model, ctx) {
  const { m, on } = primerTorn(D, model, ctx);
  m.convo = { dialog: D.id, node: null, path: [] };
  // the first turn is reached as any other (ves): a turn with a condition (`regles`: the maintenance visit's offer of
  // another topic) only when it holds, the level test of chapter 0 left halfway (startSeason, a "pla" step) is the
  // season's own topic's, and a turn with one answer only (`saltaSiUna`) is not asked
  return ves(D, sessioNova(m, ctx), on, ctx);
}

/** Where dialog D starts for this student, and the model (last school year's season closed). → { m, on } */
function primerTorn(D, model, ctx) {
  let m = copia(model);
  let t = m.temporada;
  let on = null;
  if (t && D.startNewYear && cursEscolarDe(t.inici) !== cursEscolarDe(ctx.day)) {
    m = tanca(m, "curs-nou", ctx.day);
    t = null;
    on = D.startNewYear;
  } else if (t && t.capitols && D.startStopped && aturada(t, ctx.day, m.sessions)) on = D.startStopped;
  // a season just finished (step 5): the next one starts at the choice of the topic (D.startNoSeason)
  else if (!t && (m.historial || []).length && D.startNoSeason) on = D.startNoSeason;
  if (!on)
    on =
      t && t.capitols && D.startChapter ? D.startChapter : t && !t.capitols && D.startSeason ? D.startSeason : D.start;
  // a student whose first day did not ask who teaches them (an older first day): once, before «Continuem»
  if (D.startDocent && (on === D.start || on === D.startChapter) && !(m.profile && m.profile.docent))
    on = D.startDocent;
  return { m, on };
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
      ...(a.suposat ? { suposat: true } : {}), // the check of a level the level test only assumed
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
 * What the close's answers do besides their effects: «Necessito uns altres reptes» moves the next session up a level
 * after a set ≥ 80 % today; `siBe` sends an answer today's questions contradict to `siBe.to` first, with the data.
 */
function alTancar(o, model, ctx) {
  let m = model;
  let to = o.to;
  const escala = ctx && ctx.temes && m.temporada && ctx.temes.get(m.temporada.tema);
  if (o.effects && o.effects.challenge === "up" && ctx) m = repte(m, escala, ctx.day);
  if (o.siBe && m.avui) {
    const f = fetAvui(m);
    if (f.total >= o.siBe.preguntes && f.bones / f.total >= o.siBe.min) {
      to = o.siBe.to;
      if (m.convo) m.convo.dades = f;
    }
  }
  return { m, to };
}

/** The student picked option i. "@activitat" goes back to the activity whose return matched no result, once a session. */
export function tria(D, model, i, ctx) {
  const n = node(D, model);
  const temes = ctx && ctx.temes;
  const o = opcions(n, temes)[visibles(n, model, temes)[i]];
  if (!o) throw new Error(`conversa: el torn ${model.convo.node} no té l'opció ${i}`);
  const represa = temaOpcio(o) && reprenTema(D, model, temaOpcio(o), o.to, ctx);
  if (represa) return represa;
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
    // (nor for another topic's: what its chapters used today before «Canviar de tema», `usatsAbans`, does)
    if (m.avui) Object.assign(m.avui, { usats: m.avui.usatsAbans || 0, desDe: (m.avui.done || []).length });
    return ves(altre, m, o.to, ctx);
  }
  let to = (m.convo && m.convo.segueix) || tancat.to;
  if (m.convo) {
    delete m.convo.segueix;
    delete m.convo.exemple;
  }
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

/** The history's entry of topic `tema` if the student left it with «Canviar de tema», this school year; else null. */
function deixada(model, tema, day) {
  const h = (model.historial || []).filter((x) => x.tema === tema).at(-1);
  return h && h.estat === "canvi-tema" && cursEscolarDe(h.inici) === cursEscolarDe(day) ? h : null;
}

/**
 * A topic left with «Canviar de tema» and chosen again goes on where it was (David's decision): the same season, out of
 * the history again. In the same session, the very turn that was waiting; later, its chapter as on any other day (its
 * level test, if it was not done). → the model, or null when there is nothing to take up (a new season then).
 */
function reprenTema(D, model, tema, to, ctx) {
  const h = deixada(model, tema, ctx.day);
  if (!h || !h.pausa) return null;
  const { temporada: t, inici, convo, desDe, nivellDia } = h.pausa;
  const m = copia(model);
  m.historial.splice(model.historial.indexOf(h), 1);
  m.temporada = copia(t);
  if (m.acabat) m.acabat = null;
  if (!t.zero || !t.capitols) return ves(D, m, to, ctx);
  const abans = m.temporada;
  Object.assign(m, alPasDelDocent(m, ctx.day));
  const Dc = convo && ctx.dialegs[convo.dialog];
  const torn = Dc && Dc.nodes[convo.node];
  // (a step the teacher's link has just set starts its chapter: not the turn that was waiting)
  if (
    torn &&
    m.temporada === abans &&
    m.avui &&
    m.avui.inici === inici &&
    (!convo.pla || ctx.R.get(convo.pla.resource))
  ) {
    m.convo = copia(convo);
    m.avui.desDe = desDe || 0;
    if (Number.isInteger(nivellDia)) m.avui.nivellDia = nivellDia;
    // «Quanta estona…?» may have been answered meanwhile, in the other topic
    return (torn.regles || []).some((r) => r.regla === "minuts") ? ves(Dc, m, convo.node, ctx) : m;
  }
  const cap = triaDialeg(ctx.dialegs, m, ctx.day);
  const { m: seg, on } = primerTorn(cap, m, ctx);
  seg.convo = { dialog: cap.id, node: null, path: [] };
  return ves(cap, seg, on, ctx);
}

/**
 * «Canviar de tema»: the season under way goes to the history («canvi-tema»), kept whole there (`pausa`) to be taken up
 * again (reprenTema), or a finished topic's visits stop, and the talk goes at once to the first day's topic choice, in
 * this session or a new one the same day. An open activity is closed: its turn offers it again.
 */
export function canviaTema(model, ctx) {
  const D = ctx && ctx.dialegs && ctx.dialegs["primer-dia"];
  if (!D || !D.nodes[D.startTema]) throw new Error("conversa: falta el torn de triar el tema (primer-dia startTema)");
  if (!temaDe(model)) throw new Error("conversa: no hi ha cap tema per canviar");
  const m = model.temporada ? tanca(model, "canvi-tema", ctx.day) : copia(model);
  if (m.acabat) m.acabat = null;
  m.pending = null;
  const enMarxa = !!m.avui && !m.avui.fi && !!m.convo;
  const t = model.temporada;
  if (t) {
    const { inici, desDe, nivellDia } = model.avui || {};
    m.historial.at(-1).pausa = { temporada: copia(t), ...(enMarxa ? { inici, desDe, nivellDia, convo: m.convo } : {}) };
  }
  if (!enMarxa) sessioNova(m, ctx);
  else {
    const done = m.avui.done || [];
    for (const d of done) if (!Number.isInteger(d.temporada)) d.temporada = t ? t.n : 0;
    // the chapters' minutes go on counting for the day; a level test's (chapter 0) never do
    const usats = m.convo.dialog === D.id ? m.avui.usatsAbans || 0 : m.avui.usats || 0;
    Object.assign(m.avui, { usats, usatsAbans: usats, desDe: done.length });
    delete m.avui.nivellDia; // the level of the day is the topic's
  }
  m.convo = { dialog: D.id, node: null, path: [] };
  return ves(D, m, D.startTema, ctx);
}

/** The step of the teacher's link, once, for a season of its topic already past its level test; else the same model. */
function alPasDelDocent(model, day) {
  const n = nivellEncarrec(model);
  if (n === null || !model.temporada.zero) return model;
  const m = mouAlPas(model, n + 1, day);
  m.encarrec = { ...m.encarrec, nivellFet: true };
  return m;
}

/**
 * The teacher's link opened (encarrec.js): kept in the model; a season of another topic closes («canvi-tema») and
 * the topic choice comes at once, where only the link's topic is offered (so it is taken by itself). The same link
 * again: nothing, unless its topic could not be chosen when it was first opened and now it can.
 * → { model, canvi: null | "nou" | "tema" }.
 */
export function aplicaEncarrec(model, enc, ctx) {
  const mateix = !!enc && !!model.encarrec && model.encarrec.clau === enc.clau;
  const pendent = mateix && !!temaDe(model) && temaDe(model) !== enc.tema && encarregat(model, ctx.temes) === enc.tema;
  if (!enc || (mateix && !pendent)) return { model, canvi: null };
  const m = copia(model);
  const t = m.temporada;
  m.encarrec = {
    clau: enc.clau,
    tema: enc.tema,
    ...(Number.isInteger(enc.nivell) ? { nivell: enc.nivell } : {}),
    ...(enc.missatge ? { missatge: enc.missatge } : {}),
    dia: ctx.day,
  };
  if (t && t.tema === enc.tema) return { model: alPasDelDocent(m, ctx.day), canvi: "nou" };
  const ara = temaDe(m);
  if (ara && ara !== enc.tema && potTriar(m, enc.tema, ctx.temes)) return { model: canviaTema(m, ctx), canvi: "tema" };
  return { model: m, canvi: "nou" };
}

export function obre(D, R, model, token) {
  const a = activitat(D, model);
  if (!a) throw new Error("conversa: aquest torn no és una activitat");
  const m = copia(model);
  m.pending = { token, resource: a.resource, node: model.convo.node };
  return m;
}

const ARA_NO_MAX = 20; // «Ara no» kept per session (more says nothing new)

/** The activity of the turn, left without doing it. */
function deixaActivitat(D, model) {
  const a = activitat(D, model);
  if (!a) throw new Error("conversa: aquest torn no és una activitat");
  const m = copia(model);
  m.pending = null;
  // the student leaves today's plan (temporada.js planFet); at a spaced review, it only skips it
  if (m.avui && !esRepas(D, model.convo.node)) m.avui.plantat = true;
  return { m, a };
}

export function rebutja(D, model, ctx) {
  const { m, a } = deixaActivitat(D, model);
  // which activity the student said «Ara no» to, for the teacher's analyser only (Maryam decides nothing with it)
  if (m.avui && a.resource && (m.avui.rebutjades || []).length < ARA_NO_MAX)
    m.avui.rebutjades = [...(m.avui.rebutjades || []), a.resource];
  const dec = D.defaults.decline;
  // a turn may say where «Ara no» goes instead (`araNo`: the review chosen at the start goes on to the day's plan)
  const n = D.nodes[model.convo.node];
  if (araNoDe(n)) return ves(D, m, araNoDe(n), ctx);
  if (!m.dema) m.dema = dec.tomorrow;
  return ves(D, m, dec.to, ctx);
}

const EXPLICA_MAX = 5; // kept per session
/**
 * «Vull que el meu professor m'ho expliqui a classe» (David's decision): no text, only where the student got stuck, for the
 * code to take it to the teacher: { r: the activity, tk: its token, n: the questions already done }; n, when the activity
 * tells it while it is open (js/pestanyes.js pasDeMarc).
 */
function volExplicacio(model, { r, tk, n }) {
  const m = copia(model);
  const e = { r, ...(tk ? { tk } : {}), ...(Number.isInteger(n) ? { n } : {}) };
  if (m.avui) m.avui.explica = [...(m.avui.explica || []), e].slice(-EXPLICA_MAX);
  return m;
}
/**
 * The same, while waiting for an activity that did not come back: it is left, and the turn that answers leads where «No l'he
 * pogut fer» does: to the end, or on with the day's plan after a review (`convo.segueix`).
 */
export function demanaExplicacio(D, model, ctx) {
  const deixada = deixaActivitat(D, model);
  const { token: tk, n } = model.pending || {};
  const m = volExplicacio(deixada.m, { r: deixada.a.resource, tk, n });
  const segueix = araNoDe(D.nodes[model.convo.node]);
  if (segueix) m.convo.segueix = segueix;
  else if (!m.dema) m.dema = D.defaults.decline.tomorrow;
  return ves(D, m, D.defaults.explica.to, ctx);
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

/** Whether a result condition (`when`) holds; with a tie of codes, the dialog's first result that names one wins. */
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

const DEMA_ACABAT = "un repàs del que ja domines";

/** A resource that only brings the student back (`tornada`) sends no questions: coming back is «Ja ho he vist». */
function senseLlistaDeTornada(recurs, res) {
  if (!(recurs.tornada && Array.isArray(res.preguntes) && !res.preguntes.length)) return res;
  const { preguntes, ...resta } = res;
  return { ...resta, answer: "fet" };
}

/** The minutes a return adds to today's time (§5.2): its active minutes when the sibling sends them, else its duration. */
function minutsDeLaTornada(a, recurs, res) {
  const actiu = Number.isInteger(res.visible)
    ? tempsActiu({ visible: res.visible, pauses: res.pauses }, recurs.pausa ?? 3)
    : null;
  return actiu !== null ? Math.ceil(actiu / 60) : res.durada ? Math.ceil(res.durada / 60) : a.minutes;
}

/** What came back goes into today's session (`m.avui.done`), with when it was done, and its minutes into today's time. */
function anotaTornada(m, a, recurs, { primera, ...res }, ctx) {
  // `exit`: the set that ends a weak day on a success (temporada PASSOS.exit): at most one a day;
  // `embranzida`: the level a step back was for (PASSOS.embranzida): once a level a season; `tast`: «el pas següent», a
  // step not worked yet (the analyser does not take it for being stuck)
  m.avui.done.push({
    resource: a.resource,
    ...(a.exit ? { exit: true } : {}),
    ...(a.tast ? { tast: true } : {}),
    ...(a.embranzida ? { embranzida: a.embranzida } : {}),
    ...res,
  });
  // when in today's session it was done, in active minutes (the progress bar's highlights)
  if (ctx && ctx.R)
    m.avui.done[m.avui.done.length - 1].minut = Math.round(10 * minutsSessio(m.avui, ctx.R, ctx.pausaConversa)) / 10;
  m.avui.usats = (m.avui.usats || 0) + minutsDeLaTornada(a, recurs, res);
}

/** A set that did better than the previous one: the next turn, only that one, says so ({millora}). `seg` changes in place. */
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

/** After multiple-choice questions: the detour to a prerequisite, if one code came often enough this season. */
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
  // the spaced review (pas "repas"): first attempts count, and all well done is never a step back (repas.notaRepas)
  if (n.type === "pla" && PASSOS_REPAS.has(pasDe(n))) r.score = notaRepas(preguntes);
  if (res.primera) r.nivell = res.primera.lloc - 1;
  else if (preguntes.some((p) => Number.isInteger(p.nivell))) {
    // the topic's own test may test only some levels (temes.json provaEscala)
    const escala = m.temporada && ctx && ctx.temes && ctx.temes.get(m.temporada.tema);
    r.nivell = nivellDeProva(preguntes, escala && escala.provaEscala);
  }
  return { r };
}

const ENTER = 1 - 1e-9;
const DOS_TERCOS = 2 / 3 - 1e-9;

/**
 * What a set says about its skills: ok from 80 % well done, gap below. The review worksheet ("consolida") mixes mastered
 * levels: below 80 % it says "learn", never "gap", so one weak sheet takes no levels away (David's decision).
 */
function valorDelSet(pas, a, score) {
  // multiple-choice questions (`opcions`): they confirm a level, never make it mastered nor take it away: all
  // well done "hold", anything else "learn" (temporada.recursRepas: the level stays due, operacions comes next)
  if (a.opcions) return score >= ENTER ? "hold" : "learn";
  // «el pas següent» is a taste of a step not worked yet: a weak one is no sign of being stuck there
  if (pas === "seguent" && score < 0.8) return "learn";
  if (PASSOS_CONFIRMA.has(pas)) return valorDeRepas(score);
  return score >= 0.8 ? "ok" : pas === "consolida" ? "learn" : "gap";
}

/** The spaced review (pas "repas"): 3 of 3 "ok" (the next interval), 2 of 3 "hold" (still mastered, the same interval again), ≤ 1 "gap" (the level of the day again). */
const valorDeRepas = (score) => (score >= ENTER ? "ok" : score >= DOS_TERCOS ? "hold" : "gap");

/** The step back («embranzida») badly done on a level the test only assumed lowers the start, as «baixa». A weak review does
 * not: that level alone is worked again (base.forat). Never for multiple-choice questions. */
function baixaPerRepas(pas, a, score, m) {
  const t = m && m.temporada;
  return (
    pas === "embranzida" &&
    !a.opcions &&
    valorDeRepas(score) === "gap" &&
    Boolean(t) &&
    Number.isInteger(a.nivell) &&
    a.nivell <= nivellPartida(t)
  );
}

/** A "pla" set that came back: evidence on its skills, and the start lowered when an assumed level's review went badly. */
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
 * A level test's level goes where the dialog says: { zero: "prova" } (chapter 0) or { final: "prova" } (the season's end).
 * A flexible first activity goes to chapter 0 whole (base.fixaInicial).
 */
function nivellDelTest(e, r, res) {
  const nivell = Number.isInteger(r.nivell) ? r.nivell : 0;
  if (e && e.temporada && e.temporada.zero === "prova")
    e = { ...e, temporada: { zero: nivell, ...(r.primera ? { primera: r.primera } : {}) } };
  if (e && e.temporada && e.temporada.final === "prova")
    e = { ...e, temporada: { final: res.font === "alumne" ? null : nivell } };
  return e;
}

/** A result the student only reported moves no level and ends nothing: a check counts as done, without its consequence. */
function senseConsequencies(e) {
  if (!e || !e.temporada) return e;
  const t = { ...e.temporada };
  if ("baixa" in t) t.baixa = false;
  if (t.comprova) t.comprova = "be";
  delete t.acabat;
  const { temporada: _, ...resta } = e;
  return Object.keys(t).length ? { ...resta, temporada: t } : resta;
}

/** The effects of the result that holds, completed with what only the result itself can say. */
export function efectesDe(hit, n, a, r, res, m) {
  let e = hit.effects;
  if (n.type === "pla" && a.returns && typeof r.score === "number" && (a.skills || []).length)
    e = efectesDelSet(e, n, a, r, m);
  if (res.font === "alumne") e = senseConsequencies(comHipotesi(e));
  return nivellDelTest(e, r, res);
}

/** No condition holds: Maryam offers the same activity once more; a second unmatched return closes as «Ara no». */
function senseCoincidencia(D, m, id, ctx) {
  const nm = D.defaults.noMatch;
  if (!m.dema) m.dema = nm.tomorrow;
  if (repetida(m, id)) return ves(D, m, D.defaults.decline.to, ctx);
  m.convo.activitat = id;
  if (m.convo.pla) m.convo.plaActivitat = m.convo.pla; // «Practiquem-ho» reopens this one
  return ves(D, m, nm.to, ctx);
}
