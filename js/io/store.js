/**
 * js/io/store.js — keeps the learner model in the browser (ARCHITECTURE.md §4): one JSON object under the key
 * "guia:v1" of localStorage. The only module that touches the storage. Never throws: storage can be missing
 * (private mode), full, or hold something broken, and the tutor must still work for today.
 *
 *   const st = creaStore(localStorage)   // the storage is passed in, so tests can use a fake one
 *   st.carrega  → model | null          (null: nothing saved, unreadable, or from an unknown schema)
 *   st.problema   → null | "trencat" | "nou"   after carrega: why it gave null although something was saved
 *   st.desa(model) → true | false         (false: the browser would not keep it; today still works); the sessions
 *                                         of closed seasons are kept in short (js/io/codiric.js escurca)
 *   st.esborra                          («Començar de nou»)
 *
 * What was saved and cannot be read is never lost by the next save: «trencat» (broken JSON, or a
 * model whose frame is wrong: `usable`) is copied to "guia:v1:bak" before anything is written (once: an older copy
 * is kept); «nou» (a schema newer than this page, e.g. after a
 * deploy is rolled back) is not written over at all: `desa` refuses until the page knows that schema.
 */
import { SCHEMA, nouModel } from "../engine/model.js?v=131";
import { escurca } from "./codiric.js?v=131";

export const CLAU = "guia:v1";
export const COPIA = CLAU + ":bak";

/**
 * Whether a saved model, over a blank one, has the frame every part of the page relies on (a model with
 * `skills: null` would make every load fall into the error view). Lenient on purpose, unlike the rich code's `modelValid`:
 * work saved by older versions of this page must never be taken for broken, so only the containers are checked,
 * not each question or activity inside them.
 */
const obj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
export function usable(m) {
  return (
    obj(m) &&
    obj(m.profile) &&
    typeof m.vocab === "string" &&
    obj(m.goal) &&
    obj(m.calib) &&
    obj(m.skills) &&
    Object.values(m.skills).every((s) => obj(s) && Array.isArray(s.ev) && obj(s.errs)) &&
    Array.isArray(m.sessions) &&
    m.sessions.every(obj) &&
    Number.isInteger(m.nSessions) &&
    Array.isArray(m.historial) &&
    (m.temporada === null || obj(m.temporada)) &&
    (m.avui === null || (obj(m.avui) && Array.isArray(m.avui.done || [])))
  );
}

/** Older saved models are brought up to the current schema here. 1 → 2: the series (js/engine/temporada.js). */
const MIGRACIONS = {
  1: (m) => ({
    ...m,
    schema: 2,
    profile: { itinerari: null, ...m.profile },
    vocab: "serie",
    temporada: null,
    historial: [],
  }),
};

/**
 * Resources renamed after a student may have one pending (version 97, review «Coherència de tots els temes», E2): the
 * problems of worksheet 5 are now one list for the equations and one for the systems. A plan saved with the old id
 * opens the list of its season's topic.
 */
function renomena(m) {
  const sistemes = m.temporada && m.temporada.tema === "sistemes";
  const nou = (id) =>
    id === "repas.full5.problemes"
      ? sistemes
        ? "repas.full5.problemes.sistemes"
        : "repas.full5.problemes.equacions"
      : id;
  for (const k of ["pla", "plaActivitat"]) {
    const a = m.convo && m.convo[k];
    if (a && typeof a === "object" && a.resource) a.resource = nou(a.resource);
  }
}

export function creaStore(storage, schema = SCHEMA) {
  const fiable = (() => {
    try {
      const k = CLAU + ":prova";
      storage.setItem(k, "1");
      storage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  })();
  const st = {
    disponible: fiable,
    problema: null,
    carrega() {
      st.problema = null;
      if (!fiable) return null;
      let raw;
      let m;
      try {
        raw = storage.getItem(CLAU);
        if (!raw) return null;
        m = JSON.parse(raw);
      } catch {
        return trencat(raw);
      }
      if (!m || typeof m !== "object" || Array.isArray(m)) return trencat(raw);
      if (Number.isInteger(m.schema) && m.schema > schema) {
        st.problema = "nou";
        return null;
      }
      while (m.schema !== schema && MIGRACIONS[m.schema]) m = MIGRACIONS[m.schema](m);
      if (m.schema !== schema) return trencat(raw);
      // the shape every reader expects (a model with `skills: null` would make every load fall into the error view);
      // what is checked is what is returned: a field saved by no older version comes with its blank value
      renomena(m);
      const ple = { ...nouModel(), ...m };
      if (!usable(ple)) return trencat(raw);
      return ple;
    },
    desa(model) {
      if (!fiable || st.problema === "nou") return false;
      try {
        storage.setItem(CLAU, JSON.stringify(escurca(model)));
        return true;
      } catch {
        return false; // quota full or storage refused: the model stays in memory for today
      }
    },
    esborra() {
      st.problema = null; // «Començar de nou» is the student's own choice: from now on this page writes again
      try {
        storage.removeItem(CLAU);
      } catch {
        /* nothing to do */
      }
    },
  };
  function trencat(raw) {
    st.problema = "trencat";
    try {
      if (raw && storage.getItem(COPIA) === null) storage.setItem(COPIA, raw);
    } catch {
      /* no room for the copy either: nothing more can be done */
    }
    return null;
  }
  return st;
}
