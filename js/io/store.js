/**
 * js/io/store.js — "guia:v1" of localStorage, the only module that touches the storage. Never throws: storage can be
 * missing, full or broken, and the tutor must still work for today. What cannot be read is never lost by the next save:
 * «trencat» is copied to "guia:v1:bak" first; «nou» (a newer schema) is not written over at all.
 */
import { SCHEMA, nouModel } from "../engine/model.js?v=142";
import { escurca } from "./codiric.js?v=142";

export const CLAU = "guia:v1";
export const COPIA = CLAU + ":bak";

/** Whether a saved model has the containers the page relies on; lenient on purpose, so older work is never taken for broken. */
const obj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function usable(m) {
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

/** Resources renamed after a student may have one pending: an old id opens its season topic's new list. */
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
