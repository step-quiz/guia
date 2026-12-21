/**
 * js/vistes.js — what the screen shows for a model (ARCHITECTURE.md §12): a view, the plain object that js/ui/screen.js
 * draws. Pure, like the engine: no screen, storage, clock or chance; everything comes in `e`, so the views are tested
 * with node (tests/vistes.mjs). js/app.js keeps the side effects: saving, the tokens, drawing.
 *
 *   prepara(model, e)     → { model, tancat, nova }   before a view: a conversation no dialog of this version knows is
 *                                                     forgotten; one left halfway on an earlier day is closed on its
 *                                                     own day (tancat: the steps of «← Enrere» go); a first visit
 *                                                     starts its session (nova). tancat or nova: the model is saved.
 *   vista(model, e)       → view                      the view of a prepared model. An activity's card carries
 *                                                     `oferta` { token, resource, node }: the link drawn, which the
 *                                                     app notes (model.ofertes, js/io/retorn.js accepta)
 *   vistaExits(model, e)  → view                      «La meva evolució» (js/engine/exits.js)
 *   ANAT                                              «Com t'ha anat?»: what the student may say an activity gave
 *   simula(when)                                      the result a mock button (#prova) stands for
 *   caixaProva(model, e)  → [{ text, res }]           the test box (#prova) of the activity on screen: each button
 *                                                     and the result it stands for
 *
 * e = { DS, R, temes, ctx, avui, ara, host, prova, enrere, celebrat, testimoni }
 *   DS the dialogs by id; R the resources (Map); temes the topics (Map); ctx the engine's context (with dialegs);
 *   avui the day «YYYY-MM-DD»; ara the moment (ms); host where the page is served (location.hostname: the GitHub copy
 *   opens the siblings' GitHub copies); prova the mock box is on; enrere «← Enrere» has a step to undo; celebrat the
 *   session whose chapter animation this tab has already played; testimoni() the token of the activity on screen.
 * For vistaExits: e = { cal, R, errs, pausaConversa, avui, estetica }.
 */
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import * as C from "./engine/conversation.js?v=137";
import { exits } from "./engine/exits.js?v=137";
import { cursEscolarDe } from "./engine/dies.js?v=137";
import { PER_NIVELL_PROVA, encallat, millora } from "./engine/temporada.js?v=137";
import { adreca } from "./io/launch.js?v=137";
import { diaDe } from "./io/rellotge.js?v=137";
import { T } from "./voice/templates.ca.js?v=137";
import { posaVars } from "./voice/narrator.js?v=137";

/** How the student says an activity went, until the siblings send the result back (score as a fraction). */
export const ANAT = [
  { text: T.anatTotes, res: { score: 1, font: "alumne" } },
  { text: T.anatMajoria, res: { score: 0.8, font: "alumne" } },
  { text: T.anatPoques, res: { score: 0.4, font: "alumne" } },
  { text: T.anatNoPogut, decline: true },
];

// The level test (chapter 0) for the mock: PER_NIVELL_PROVA questions per level, well done up to the level, then a level not passed
const provaFins = (k) =>
  Array.from({ length: PER_NIVELL_PROVA * (k + 1) }, (_, i) => ({
    bona: i < PER_NIVELL_PROVA * k,
    codis: [],
    nivell: Math.floor(i / PER_NIVELL_PROVA) + 1,
  }));
/** What a result's condition needs, to simulate it in the test box (as tests/engine.js does). */
export const simula = (w) =>
  "answer" in w
    ? { answer: w.answer }
    : "font" in w
      ? { score: 0.5, font: w.font }
      : "nivell" in w
        ? { preguntes: provaFins(w.nivell.min) }
        : "score" in w
          ? { score: w.score.min }
          : { codes: { [w.code]: 2 } };

/**
 * A level test that reached level k, read with the topic's `provaEscala` (temes.json): every level tested up to k
 * with its questions well done at the first attempt, then two not well done of the next level tested, if any (the second
 * chance: the first has a spare). `intents` as a real test returns them, so that S10 (`repetit`) acts as for a student.
 */
const provaFinsEscala = (k, { passos, perPas }) => [
  ...passos
    .filter((l) => l <= k)
    .flatMap((l) =>
      Array.from({ length: Array.isArray(perPas) ? perPas[passos.indexOf(l)] : perPas }, () => ({
        bona: true,
        codis: [],
        intents: 1,
        nivell: l,
      }))
    ),
  ...passos
    .filter((l) => l > k)
    .slice(0, 1)
    .flatMap((l) => [0, 1].map(() => ({ bona: false, codis: [], intents: 2, nivell: l }))),
];

/**
 * The test box (#prova, for the teacher who walks the branches) of the activity on screen: what each button says and
 * the result it stands for. A level test (pas "prova", chapter 0, and "final", the season's last) has one button per
 * level its topic's test can reach (0: none), whatever the topic, and then its results that are not a level (the
 * student's own report); any other activity, one per result of its turn (simula).
 */
export function caixaProva(model, e) {
  const n = e.DS[model.convo.dialog].nodes[model.convo.node];
  const escala = model.temporada && e.temes.get(model.temporada.tema);
  const boto = (x) => ({ text: C.paraulesTema(x.sim, escala), res: simula(x.when) });
  if (n.type !== "pla" || !["prova", "final"].includes(C.pasDe(n)) || !escala || !escala.provaEscala)
    return n.results.map(boto);
  return [0, ...escala.provaEscala.passos]
    .map((k) => ({
      text: k ? `Supera la prova fins al nivell ${k}` : "No supera cap nivell de la prova",
      res: { preguntes: provaFinsEscala(k, escala.provaEscala) },
    }))
    .concat(n.results.filter((x) => !("nivell" in (x.when || {}))).map(boto));
}

/**
 * «Com t'ha anat?» while waiting for an activity that returns: only once it has been open ESPERA_ANAT ms (David's decision), and never for the level test (`sensAraNo`: it cannot be skipped).
 */
export const ESPERA_ANAT = 3 * 60 * 1000;

/**
 * «Copia el codi i envia'l…» on the end screen (David's decision): 7 days after the code was last copied
 * (or after the first session, if it never was); not copied after that reminder: 5 days later; then every 3 days
 * until it is copied. `copiat` and `recordat` ({ des, darrer, k }) live in this browser (js/app.js, localStorage):
 * `des` is the copy (or first session) the reminders count from, `k` how many came since.
 */
const DIA_MS = 864e5;
export function recordaCodi(ara, copiat, primer, recordat) {
  const des = Number.isFinite(copiat) ? copiat : primer;
  if (!Number.isFinite(des) || !Number.isFinite(ara)) return false;
  if (!recordat || recordat.des !== des || !Number.isFinite(recordat.darrer)) return ara - des >= 7 * DIA_MS;
  return ara - recordat.darrer >= (recordat.k === 1 ? 5 : 3) * DIA_MS;
}

const coneguda = (DS, m) => !m.convo || !!(DS[m.convo.dialog] && DS[m.convo.dialog].nodes[m.convo.node]);

export function prepara(model, e) {
  // a conversation that no dialog of this version knows (a code from elsewhere): a new model, never changed in place
  let m = coneguda(e.DS, model) ? model : { ...model, convo: null };
  const tancatAhir = C.tancaDiaAnterior(e.DS, m, e.ctx);
  const tancat = tancatAhir !== m;
  m = tancatAhir;
  let nova = false;
  if (!m.convo && !(m.nSessions > 0)) {
    m = C.inicia(C.triaDialeg(e.DS, m, e.avui), m, e.ctx);
    nova = true;
  }
  return { model: m, tancat, nova };
}

/** The last session's improvement (temporada.millora), as { abans, ara, total }, or null. */
function milloraDarrera(model, e) {
  const ss = model.sessions || [];
  const darrera = ss[ss.length - 1];
  if (!darrera || darrera.resum) return null;
  const temes = e.temes || (e.ctx && e.ctx.temes);
  const escala = temes && model.temporada && temes.get(model.temporada.tema);
  const mi = millora(darrera.done, ss.slice(0, -1), e.R || (e.ctx && e.ctx.R), escala && escala.prova);
  return mi && mi.total === mi.totalAbans ? { abans: mi.abans, ara: mi.ara, total: mi.total } : null;
}

/** «Hola de nou!»: the next session is a chapter when a season of this school year is under way. */
const benvinguda = (model, e) => ({
  tipus: "benvinguda",
  dema: model.dema,
  // The last session's newest set did better than the one before it of the same activity
  millora: milloraDarrera(model, e),
  // «Avui comencem una temporada nova» only when a new season does start (not for a chapter nor «tema acabat»)
  capitol: C.triaDialeg(e.DS, model, e.avui) !== e.DS["primer-dia"],
});

// a resource whose page has «Torna a la Maryam»: one that returns questions, or only the student (`tornada`: «Mira
// com es resol»): the waiting view's wording and note, and the link's opener
const tornaAMaryam = (r) => r.returns || r.tornada === true;

/**
 * «Portes fetes 2 de 6 sessions» («episodis» with «Sèries», David's decision) and, if the season grew, its extension: under the
 * end screen's text, only in a season, at the closing turn; else "".
 */
function compteDe(model, it) {
  const t = model.temporada;
  const cap = model.avui.capitol;
  if (!(t && t.capitols && it.node === "fi")) return "";
  const simple = model.vocab === "simple";
  return (
    "\n" +
    posaVars(T[simple ? "compteSimple" : "compteSerie"], { n: t.fets.length, de: t.capitols }) +
    (cap && cap.allargada
      ? "\n" + posaVars(T[simple ? "allargadaSimple" : "allargadaSerie"], { mes: cap.allargada })
      : "")
  );
}

/**
 * «Necessito uns altres reptes» left the weekly close for the end screen (David's decision): offered while a season is
 * under way, then what came of it.
 */
function repteDe(model, it) {
  const t = model.temporada;
  if (!(t && t.capitols && it.node === "fi")) return null;
  return model.avui.repte ? "fet" : model.avui.repteDemanat ? "no" : "pot";
}

/**
 * The end screen (with the code) on the day the session ENDED: one begun yesterday and finished today, or across
 * midnight, is still today's; any other day it is the greeting. A new chapter still has its little animation, once,
 * right after it ends (not after a reload later on).
 */
function vistaFinal(model, e, it) {
  if (!(model.avui && (model.avui.fi ? diaDe(model.avui.fi) : model.avui.day) === e.avui)) return benvinguda(model, e);
  const cap = model.avui.capitol;
  const t = model.temporada;
  const compte = compteDe(model, it);
  const ara =
    cap && cap.estat === "nou" && model.avui.fi && e.ara - model.avui.fi < 60000 && e.celebrat !== model.avui.inici;
  const repte = repteDe(model, it);
  // the code to the teacher, and a student stuck
  const primer = ((model.sessions || []).find((s) => Number.isFinite(s.inici)) || {}).inici;
  // shown again on every redraw of the session it was first shown in
  const recorda =
    (e.recordat &&
      e.recordat.sessio === model.avui.inici &&
      e.recordat.des === (Number.isFinite(e.copiat) ? e.copiat : primer)) ||
    recordaCodi(e.ara, e.copiat, primer, e.recordat);
  const escala = t && e.temes && e.temes.get(t.tema);
  const encalla = encallat(model.sessions, e.R, escala && escala.prova);
  const docent = C.docent(model);
  return {
    tipus: "final",
    text: it.text + compte,
    festa: ara ? model.avui.inici : null,
    repte,
    recorda: recorda ? { des: Number.isFinite(e.copiat) ? e.copiat : primer, sessio: model.avui.inici, docent } : null,
    encallat: encalla ? docent : null,
    // the end of an episode: the topic, the episode just done and the season's episodes,
    // in the look of the student's world
    episodi:
      compte && escala
        ? {
            tema: escala.titol,
            n: t.fets.length,
            de: t.capitols,
            simple: model.vocab === "simple",
            estetica: e.estetica,
          }
        : null,
  };
}

/** The waiting view: the activity is open in its tab and the student has not come back (or says what happened). */
function vistaEspera(model, e, it, D, r) {
  // a result's label for the mock buttons, with the topic's words («{provaTotes}»)
  const sim = (x) => C.paraulesTema(x.sim, model.temporada && e.temes.get(model.temporada.tema));
  const results = D.nodes[it.node].results;
  const obert = model.pending.obert;
  const aviat = r.returns && Number.isFinite(obert) && e.ara - obert < ESPERA_ANAT ? obert + ESPERA_ANAT : null;
  return {
    tipus: "espera",
    label: it.label,
    href: adreca(r, model.pending.token, e.host),
    returns: tornaAMaryam(r),
    sensAnat: !!it.sensAraNo,
    aviat: it.sensAraNo ? null : aviat,
    opcions:
      it.sensAraNo || aviat
        ? []
        : r.returns
          ? ANAT.map((a) => ({ text: a.text }))
          : results.map((x) => ({ text: sim(x) })),
    prova: e.prova && r.returns ? caixaProva(model, e).map((b) => ({ text: b.text })) : null,
    enrere: !!e.enrere,
  };
}

/** An activity turn: the invitation to open the activity (or the waiting view once it is open). */
function vistaActivitat(model, e, it, D) {
  const r = e.R.get(it.resource);
  if (model.pending) return vistaEspera(model, e, it, D, r);
  const token = e.testimoni();
  return {
    tipus: "activitat",
    text: it.text,
    label: it.label,
    href: adreca(r, token, e.host),
    returns: tornaAMaryam(r),
    sensAraNo: it.sensAraNo,
    enrere: !!e.enrere,
    oferta: { token, resource: it.resource, node: it.node },
  };
}

export function vista(model, e) {
  if (!model.convo) return benvinguda(model, e);
  const D = e.DS[model.convo.dialog];
  const it = C.torn(D, e.R, model, e.temes);
  if (it.t === "end") return vistaFinal(model, e, it);
  if (it.t === "activity") return vistaActivitat(model, e, it, D);
  // the topics' choice is a cloud of post-its, coloured by the session's day (js/ui/postit.js)
  const nuvol = it.options.length > 0 && it.options.every((o) => o.exemple);
  return {
    tipus: "torn",
    text: it.text,
    opcions: it.options,
    enrere: !!e.enrere,
    ...(nuvol ? { nuvol: e.avui || "" } : {}),
  };
}

export function vistaExits(model, e) {
  const x = exits(model, { cal: e.cal, R: e.R, errors: e.errs, pausaConversa: e.pausaConversa, avui: e.avui });
  const sup = x.aconseguits.find((a) => a.tipus === "superacio");
  return {
    tipus: "exits",
    exits: x,
    estetica: e.estetica,
    nomError: sup && e.errs[sup.codi] ? e.errs[sup.codi].alumne || e.errs[sup.codi].nom : null,
    curs: cursEscolarDe(e.avui),
  };
}
