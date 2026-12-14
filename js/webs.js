/**
 * js/webs.js — the Step Quiz sites Maryam works with: the only list of their addresses (ARCHITECTURE.md §7). Data
 * only, no code to run: js/io/launch.js takes the GitHub copies from it, js/pestanyes.js the origins whose messages it
 * hears, js/io/retorn.js the apps that send a result back; tests/resources.js checks every resource's address against
 * it and tests/contracte.js the contract's addresses. A new sibling site is one more line here.
 *
 *   app      the name a result carries (#r1.<app>.…) and resources.json's `app`
 *   origen   where it is served (Cloudflare Pages)
 *   mirall   its GitHub Pages copy (David's decision: used when Cloudflare does not serve step-quiz.net), or null
 *   retorna  it sends results back to Maryam («Torna a la Maryam», ARCHITECTURE §7.2)
 *
 * A module and not a content/*.json file: the three readers need it synchronously, before any fetch, and a JSON
 * import needs browsers newer than the students' ones may be.
 */
export const WEBS = [
  {
    app: "operacions",
    origen: "https://step-quiz.net",
    mirall: "https://step-quiz.github.io/operacions",
    retorna: true,
  },
  { app: "repas", origen: "https://repas.step-quiz.net", mirall: "https://step-quiz.github.io/repas", retorna: true },
  {
    app: "llibre",
    origen: "https://llibre.step-quiz.net",
    mirall: "https://step-quiz.github.io/llibre",
    retorna: false,
  },
  { app: "calc", origen: "https://calc.step-quiz.net", mirall: null, retorna: false },
  { app: "cb", origen: "https://cb.step-quiz.net", mirall: null, retorna: false },
];

/** Maryam herself: her address, and her GitHub copy (the siblings send a result to the copy of their own domain). */
export const GUIA = { origen: "https://guia.step-quiz.net", mirall: "https://step-quiz.github.io/guia" };

/** The host of every GitHub copy. */
export const MIRALL = new URL(GUIA.mirall).hostname;
