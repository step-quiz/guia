/**
 * js/analisi/lectura.js — from what the teacher pastes to the students and their memories: the answers' sheet of a Google Form
 * (js/analisi/full.js) or loose codes (js/analisi/informe.js). No DOM. `descodifica` (js/io/codiric.js) comes from the caller.
 */
import { alumnesDelFull, llegeixFull } from "./full.js?v=173";
import { agrupaAlumnes, resolCodis, trobaCodis } from "./informe.js?v=173";

const modelDe = (t) => (t.r.error ? null : t.r.model);

/** The sheet: each student by their e-mail, and who has sent no readable code. */
async function delFull(full, descodifica) {
  const llegides = [];
  for (const f of full) {
    // the code inside its cell, without the words around it (and there may be two)
    const codis = f.codi ? await resolCodis(trobaCodis(f.codi), descodifica) : [];
    if (!codis.length) llegides.push({ ...f, model: null });
    for (const t of codis) llegides.push({ ...f, codi: t.codi, model: modelDe(t), error: t.r.error });
  }
  const { alumnes, sense } = alumnesDelFull(llegides);
  return {
    alumnes: alumnes
      .map((a) => ({ ...a, codi: llegides[a.index].codi, model: llegides[a.index].model }))
      .sort((a, b) => a.nom.localeCompare(b.nom, "ca")), // (the sheet's own order is the one they were sent in)
    sense,
    avisos: [],
    dolents: [],
  };
}

/** Loose codes, with a name or without: each student by their history, and not by their label. */
async function delsCodis(trobats, descodifica) {
  // how much of the text after each code is the code, and which name goes with it
  const llegits = await resolCodis(trobats, descodifica);
  const models = llegits.map(modelDe);
  const { alumnes, avisos } = agrupaAlumnes(llegits, models);
  return {
    alumnes: alumnes.map((a) => ({ nom: a.nom, de: a.de, codi: llegits[a.index].codi, model: models[a.index] })),
    sense: [],
    avisos,
    dolents: llegits.flatMap((t, k) => (t.r.error ? [{ nom: t.nom || `Alumne ${k + 1}`, error: t.r.error }] : [])),
  };
}

/**
 * { alumnes: [{ nom, codi, model, de, correu?, enviat?, trencat?, avisos? }], sense, avisos, dolents }: the students with a readable
 * code, the one with the newest work; `sense`, of the sheet (full.js); `avisos`, of the loose codes (informe.js); `dolents`: [{ nom, error }], the loose codes
 * that cannot be read. null: there is no code in the text.
 */
export async function llegeixEnganxat(text, descodifica) {
  const full = llegeixFull(text);
  if (full) return delFull(full, descodifica);
  const trobats = trobaCodis(text);
  return trobats.length ? delsCodis(trobats, descodifica) : null;
}
