/**
 * js/analisi/seguent.js — what Maryam would open to a student the next day if the teacher says nothing. Not a guess: the
 * same engine the student's page runs (js/vistes.js, js/engine/conversation.js), on a copy of their memory. Pure.
 */
import * as C from "../engine/conversation.js?v=169";
import { copia } from "../engine/model.js?v=169";
import { esMesura } from "../engine/base.js?v=169";
import { prepara, vista } from "../vistes.js?v=169";
import { netNom } from "./informe.js?v=169";

/** The questions whose answer changes what comes next: then it is the student who chooses. */
export const TRIA = {
  triaDia: "un repàs o un pas nou",
  aturada: "continuar on era o tornar a començar",
  problemes: "problemes o una mica més del mateix pas",
  prioritat: null, // (its two options are the topic's own words)
  nouTema: "un tema nou o un repàs",
  nouTemaRes: "un tema nou o res més",
};
const TORNS = 40; // the questions before an activity are four or five

/** An activity as the teacher reads it: its name, and the step it practises (`pas`) or only prepares (`reforc`). */
function nomDe(a, r, escala) {
  const nivell = escala && Number.isInteger(a.nivell) && escala.nivells.find((l) => l.n >= 1 && l.n === a.nivell);
  if (escala && r.id === escala.prova) return { nom: "Prova de nivell" };
  if (esMesura(r.id)) return { nom: "La primera activitat" };
  if (r.tornada && nivell) return { nom: `La pissarra del pas ${nivell.n}` };
  const seves = nivell ? [nivell.practica, nivell.repas, ...Object.values(nivell.opcions || {})] : [];
  return {
    nom: (a.label || r.label || r.id).split(" · ")[0],
    ...(nivell ? { [seves.includes(r.id) ? "pas" : "reforc"]: nivell.n } : {}),
  };
}

/**
 * { que: "activitat", recurs, nom, pas | reforc } (the first activity) · { que: "tria", entre } · { que: "res" } (the topic
 * is over and nothing is due) · null: a conversation unknown here. A code carries neither the place of its conversation
 * nor an activity left open (js/io/codiric.js): a session already closed has none. `respon`: the option that answers the
 * other questions; none changes the result (tests/taula.mjs).
 */
export function seguent(model, { DS, R, temes, pausaConversa }, dia, respon = () => 0) {
  const [any, mes, d] = dia.split("-").map(Number);
  const ara = Date.UTC(any, mes - 1, d, 16);
  const ctx = { day: dia, ara, temes, R, pausaConversa, dialegs: DS };
  const e = { DS, R, temes, ctx, avui: dia, ara, host: "", prova: false, enrere: false, testimoni: () => "00000000" };
  const tancada = model.avui && model.avui.fi;
  let m = prepara(tancada ? { ...copia(model), convo: null, pending: null } : copia(model), e).model;
  for (let k = 0; k < TORNS; k++) {
    const v = vista(m, e);
    if (v.tipus === "benvinguda") {
      m = C.inicia(C.triaDialeg(DS, m, dia), m, ctx);
      continue;
    }
    const D = m.convo && DS[m.convo.dialog];
    if (!D) return null;
    if (v.tipus === "torn") {
      const it = C.torn(D, R, m, temes);
      if (it.node in TRIA)
        return { que: "tria", entre: TRIA[it.node] || it.options.map((o) => netNom(o.text)).join(" o ") };
      m = C.tria(D, m, respon(it), ctx);
      continue;
    }
    if (v.tipus === "activitat" || v.tipus === "espera") {
      const a = C.activitat(D, m);
      const r = R.get(a.resource);
      const escala = m.temporada && temes.get(m.temporada.tema);
      return { que: "activitat", recurs: r.id, ...nomDe(a, r, escala) };
    }
    return { que: "res" };
  }
  return null;
}
