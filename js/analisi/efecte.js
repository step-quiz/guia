/**
 * js/analisi/efecte.js — what came of the teacher's instructions (js/engine/indicacio.js: the code brings them, with the day
 * they were opened and done), and what the student wants him to explain in class. Pure: no DOM.
 * Whether an example helped is told only by what the student did from the next day on: that day they still had it in front.
 */
import { entre } from "../engine/dies.js?v=173";
import { parteix } from "../engine/indicacio.js?v=173";
import { refes, textDe } from "./equacions.js?v=173";
import { SEGUIDES, compta, greu, historia } from "./errades.js?v=173";
import { TALLS_BE } from "./indicacio.js?v=173";
import { vocabulari } from "./informe.js?v=173";

/** An instruction older than these days no longer counts for a slip that is back: it starts from its example again. */
const VAL = 42;

/** The last set of some activities in those sessions, as a state: { estat, bones, total }; or null. */
function darreraTanda(sessions, serveix) {
  const d = sessions
    .flatMap((s) => (s.resum ? [] : s.done || []))
    .filter((x) => serveix(x.resource) && (x.preguntes || []).length && !x.atzar)
    .at(-1);
  if (!d) return null;
  const total = d.preguntes.length;
  const bones = d.preguntes.filter((p) => p.bona).length;
  const pct = (100 * bones) / total;
  return { estat: pct >= TALLS_BE[2] ? "be" : pct >= TALLS_BE[0] ? "mig" : "mal", bones, total };
}

/** What an instruction has given up to the day `fins`. */
function resultat({ que, feta, sabuda }, sessions, ctx, { fins, escala }) {
  const { mena, valor } = parteix(que);
  if (sabuda) return { estat: "sabia" };
  if (!feta) return { estat: "pendent" };
  if (mena === "parla") return { estat: "dit" };
  if (mena === "exemple") {
    const despres = sessions.filter((s) => s.day > feta && s.day <= fins);
    const c = compta(historia(despres, ctx).get(valor.split(":")[0]) || []);
    if (!c.falla) return { estat: c.de >= SEGUIDES ? "be" : "poc", compte: c };
    return { estat: greu(c) ? "mal" : "mig", compte: c };
  }
  const des = sessions.filter((s) => s.day >= feta && s.day <= fins);
  const delTema = (id) => !!escala && escala.nivells.some((l) => l.practica === id);
  return darreraTanda(des, mena === "base" ? (id) => id === valor : delTema) || { estat: "poc" };
}

/** An instruction's name, for the teacher. */
function nomDe(que, { passos, indicacions: { bases } }) {
  const { mena, valor } = parteix(que);
  if (mena === "exemple") return `L'exemple (${vocabulari(passos).curt[valor.split(":")[0]].toLowerCase()})`;
  if (mena === "base") return `Base: ${bases[valor]}`;
  return { pas: `Pas ${valor}`, reptes: "Més difícils", parla: "Que parli amb tu" }[mena];
}

/**
 * The instructions a student opened up to the day `fins`, the oldest first: { id, que, nom, dia, feta?, estat, … }. `estat`:
 * "pendent", not done yet; "sabia", the slip no longer came; "dit", the message, read; "poc", too soon to say; "be", "mig"
 * and "mal", how it has gone since: { compte } of the slip of an example, or { bones, total } of the last set.
 */
export function efectes(model, sessions, ctx, fins) {
  const escala = model.temporada && ctx.temes.get(model.temporada.tema);
  return (model.indicacions || [])
    .filter((x) => x.dia <= fins && x.que !== "cap")
    .map((x) => {
      const ara = { ...x, feta: x.feta && x.feta <= fins ? x.feta : null };
      return { ...ara, nom: nomDe(x.que, ctx), ...resultat(ara, sessions, ctx, { fins, escala }) };
    });
}

/**
 * What has been tried for a slip that repeats up to the day `fins`, and has not helped: "" nothing yet, "exemple", or "base"
 * (after the example); null, the example has just been read, or nothing of the slip came after it: it is to be waited for.
 */
export function provat(fetes, tag, fins) {
  const k = fetes.findLastIndex(({ que }) => que === `exemple:${tag}` || que.startsWith(`exemple:${tag}:`));
  const x = fetes[k];
  if (!x || ["pendent", "sabia"].includes(x.estat) || entre(x.feta, fins) > VAL) return "";
  if (["poc", "be"].includes(x.estat)) return null;
  return fetes.slice(k + 1).some((y) => y.que.startsWith("base:") && y.feta) ? "base" : "exemple";
}

/** The class's last link up to a day, by the instructions in its codes: { id, dia }, `dia` the first day someone opened it; or null. */
export function darrerEnllac(models, fins) {
  const primer = new Map();
  for (const x of models.flatMap((m) => m.indicacions || []))
    if (x.dia <= fins && !(primer.get(x.id) <= x.dia)) primer.set(x.id, x.dia);
  const [id, dia] = [...primer].sort((a, b) => (a[1] < b[1] ? -1 : 1)).at(-1) || [];
  return id ? { id, dia } : null;
}

/**
 * «Vull que el meu professor m'ho expliqui a classe» (David's decision), the last one of a week: { dia, que } or null. `que`:
 * the equation where the student got stuck; if the code does not say which one it was, the last of that set, as an example
 * of them (the first ones are simpler); or the name of the activity.
 */
export function explicacio(sessions, setmana, { R }) {
  const x = sessions
    .filter((s) => s.day && s.day >= setmana.des && s.day <= setmana.fins)
    .flatMap((s) => (s.explica || []).map((e) => ({ ...e, dia: s.day })))
    .at(-1);
  if (!x) return null;
  const r = R.get(x.r);
  const eqs = r && r.act === "equacions" && x.tk ? refes(x.tk, r.url) || [] : [];
  const q = eqs[x.n] || eqs.at(-1);
  if (!q) return { dia: x.dia, que: r && r.label ? r.label.split(" · ")[0] : "una activitat" };
  return { dia: x.dia, que: (Number.isInteger(x.n) ? "" : "una equació com ") + textDe(q) };
}
