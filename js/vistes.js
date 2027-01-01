/**
 * js/vistes.js — what the screen shows for a model (ARCHITECTURE.md §12): a view, the plain object js/ui/screen.js draws.
 * Pure, like the engine (tests/vistes.mjs); js/app.js keeps the side effects. `e` = { DS, R, temes, ctx, avui, ara, host,
 * prova, enrere, celebrat, testimoni }.
 */
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import { fet } from "./engine/base.js?v=173";
import * as C from "./engine/conversation.js?v=173";
import { exits } from "./engine/exits.js?v=173";
import { beDesDelForat } from "./engine/mastery.js?v=173";
import { benFeta } from "./engine/passos.js?v=173";
import { cursEscolarDe } from "./engine/dies.js?v=173";
import { PER_NIVELL_PROVA, encallat, maxim, millora, ultimaProxima } from "./engine/temporada.js?v=173";
import { adreca } from "./io/launch.js?v=173";
import { diaDe } from "./io/rellotge.js?v=173";
import { T } from "./voice/templates.ca.js?v=173";
import { posaVars } from "./voice/narrator.js?v=173";

/** How the student says an activity went, until the siblings send the result back (score as a fraction). */
export const ANAT = [
  { text: T.anatTotes, res: { score: 1, font: "alumne" } },
  { text: T.anatMajoria, res: { score: 0.8, font: "alumne" } },
  { text: T.anatPoques, res: { score: 0.4, font: "alumne" } },
  { text: T.anatNoPogut, decline: true },
  { text: T.anatExplica, explica: true }, // (where the dialog has a turn for it: defaults.explica)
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

/** A level test that reached level k (`provaEscala`): its levels well done at the first attempt, then two failed of the next. */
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

/** A flexible first activity that placed the student at step k + 1: the k steps below came out, no worked example watched. */
const primeraFins = (k, passos) => ({
  lloc: k + 1,
  passos: Array.from({ length: passos }, (_, i) => (i < k ? "surt" : i === k ? "treball" : "nose")),
  mirats: [],
  explicacions: [],
  paraula: { a: 2, b: 1, dites: 0, certes: 0, mitges: 0 },
});

/** The violet test box (#prova) for the activity on screen: one button per level for a level test, else one per result. */
export function caixaProva(model, e) {
  const n = e.DS[model.convo.dialog].nodes[model.convo.node];
  const escala = model.temporada && e.temes.get(model.temporada.tema);
  const boto = (x) => ({ text: C.paraulesTema(x.sim, escala), res: simula(x.when) });
  if (n.type !== "pla" || !["prova", "final"].includes(C.pasDe(n)) || !escala || !escala.provaEscala)
    return n.results.map(boto);
  const recurs = C.pasDe(n) === "prova" && escala.primera && e.R.get(escala.primera.recurs);
  const passos = recurs ? recurs.skills.map((_, i) => i + 1) : escala.provaEscala.passos;
  return [0, ...passos]
    .map((k) => ({
      text: k ? `Supera la prova fins al nivell ${k}` : "No supera cap nivell de la prova",
      res: {
        preguntes: provaFinsEscala(k, recurs ? { passos, perPas: 1 } : escala.provaEscala),
        ...(recurs ? { primera: primeraFins(k, passos.length) } : {}),
      },
    }))
    .concat(n.results.filter((x) => !("nivell" in (x.when || {}))).map(boto));
}

/**
 * «Com t'ha anat?» while waiting for an activity that returns: only once it has been open ESPERA_ANAT ms (David's decision), and never for the level test (`sensAraNo`: it cannot be skipped).
 */
export const ESPERA_ANAT = 3 * 60 * 1000;

/** «Copia el codi…» reminder (David's decision): 7 days after the last copy, then 5, then every 3 until copied. */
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

/** The next session goes on with a topic: a chapter, a finished topic's visit, or a level taken up again (`torna`). */
const continua = (model, e) => !!model.torna || C.triaDialeg(e.DS, model, e.avui) !== e.DS["primer-dia"];

/** «Hola de nou!»: the next session is a chapter when a season of this school year is under way. */
const benvinguda = (model, e) => ({
  tipus: "benvinguda",
  // a new topic is all there is to say; what was agreed the last day, only when the topic goes on
  dema: continua(model, e) ? model.dema : null,
  // The last session's newest set did better than the one before it of the same activity
  millora: milloraDarrera(model, e),
  // «Avui comencem un tema nou» only when a new season does start (not for a chapter nor «tema acabat»)
  capitol: continua(model, e),
});

// a resource whose page has «Torna a la Maryam»: one that returns questions, or only the student (`tornada`: «Mira
// com es resol»): the waiting view's wording and note, and the link's opener
const tornaAMaryam = (r) => r.returns || r.tornada === true;

/** «Portes fetes 2 de 6 sessions» and a season's extension, under the closing turn; else "". */
function compteDe(model, e, it) {
  const t = model.temporada;
  const cap = model.avui.capitol;
  if (!(t && t.capitols && it.node === "fi")) return "";
  if (cap && cap.estat === "no") return "\n" + T.sessioCurta; // it counts for nothing yet
  const simple = model.vocab === "simple";
  return (
    "\n" +
    (cap && cap.estat === "tall" ? T.estonaMes + " " : "") +
    posaVars(T[simple ? "compteSimple" : "compteSerie"], { n: t.fets.length, de: t.capitols }) +
    (cap && cap.allargada
      ? "\n" + posaVars(T[simple ? "allargadaSimple" : "allargadaSerie"], { mes: cap.allargada })
      : "") +
    (ultimaProxima(model, e.temes && e.temes.get(t.tema)) ? "\n" + T.ultimaSessio : "")
  );
}

/** «Necessito uns altres reptes» on the end screen while a season is under way (David's decision). */
/** «Too easy for me» is only offered on a day that went well: some set did, and the student did not say it was hard. */
const anatBe = (model) =>
  !["dificil", "encallat"].includes(model.avui.feeling) && (model.avui.done || []).some(benFeta);

function repteDe(model, e, it) {
  const t = model.temporada;
  if (!(t && t.capitols && it.node === "fi")) return null;
  if (!model.avui.repteDemanat && !model.avui.repte) return anatBe(model) ? "pot" : null;
  // no harder step to promise: the last one is done, or only the final test is left
  const escala = e.temes && e.temes.get(t.tema);
  if (escala && model.avui.repte && model.avui.repte >= maxim(escala)) return "ultim";
  if (ultimaProxima(model, escala)) return "final";
  return model.avui.repte ? "fet" : "no";
}

/** The end screen on the day the session ended (one across midnight is still today's); a new chapter's animation once. */
function vistaFinal(model, e, it) {
  if (!(model.avui && (model.avui.fi ? diaDe(model.avui.fi) : model.avui.day) === e.avui)) return benvinguda(model, e);
  const cap = model.avui.capitol;
  const t = model.temporada;
  const compte = compteDe(model, e, it);
  const ara =
    cap && cap.estat === "nou" && model.avui.fi && e.ara - model.avui.fi < 60000 && e.celebrat !== model.avui.inici;
  const repte = repteDe(model, e, it);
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
  const docent = C.aDocent(model);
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
      compte && escala && !(cap && cap.estat === "no")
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

/** The activity's address for this student: the first example of a step, simple; its sets, short until one goes well. */
const adrecaDe = (model, e, r, token) =>
  adreca(r, token, e.host, model.paraula, !fet(model, r.id), !!r.curtes && !beDesDelForat(model, r.skills));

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
    href: adrecaDe(model, e, r, model.pending.token),
    returns: tornaAMaryam(r),
    sensAnat: !!it.sensAraNo,
    aviat: it.sensAraNo ? null : aviat,
    opcions:
      it.sensAraNo || aviat
        ? []
        : r.returns
          ? ANAT.filter((a) => !a.explica || D.defaults.explica).map((a) => ({
              text: posaVars(a.text, { meuDocent: C.meuDocent(model) }),
            }))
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
    href: adrecaDe(model, e, r, token),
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
