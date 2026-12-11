/**
 * js/io/store.js — keeps the learner model in the browser (ARCHITECTURE.md §4): one JSON object under the key
 * "guia:v1" of localStorage. The only module that touches the storage. Never throws: storage can be missing
 * (private mode), full, or hold something broken, and the tutor must still work for today.
 *
 *   const st = creaStore(localStorage)   // the storage is passed in, so tests can use a fake one
 *   st.carrega()  → model | null          (null: nothing saved, unreadable, or from an unknown schema)
 *   st.desa(model) → true | false         (false: the browser would not keep it; today still works)
 *   st.esborra()                          («Començar de nou»)
 */
export const CLAU = "guia:v1";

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

export function creaStore(storage, schema = 2) {
  const fiable = (() => {
    try {
      const k = CLAU + ":prova";
      storage.setItem(k, "1");
      storage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  })();
  return {
    disponible: fiable,
    carrega() {
      if (!fiable) return null;
      let m;
      try {
        const raw = storage.getItem(CLAU);
        if (!raw) return null;
        m = JSON.parse(raw);
      } catch (e) {
        return null;
      }
      if (!m || typeof m !== "object") return null;
      while (m.schema !== schema && MIGRACIONS[m.schema]) m = MIGRACIONS[m.schema](m);
      return m.schema === schema ? m : null;
    },
    desa(model) {
      if (!fiable) return false;
      try {
        storage.setItem(CLAU, JSON.stringify(model));
        return true;
      } catch (e) {
        return false; // quota full or storage refused: the model stays in memory for today
      }
    },
    esborra() {
      try {
        storage.removeItem(CLAU);
      } catch (e) {
        /* nothing to do */
      }
    },
  };
}
