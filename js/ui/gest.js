/**
 * js/ui/gest.js — the avatar's small gesture (David's decision): when Maryam asks a real question (her message has a
 * «?»), one time in three a short CSS animation of the chosen avatar plays next to her name. The drawing and the
 * motion are all in css/guia.css (.gest, and the footer motif, which also follows html[data-avatar]).
 */
export const PROBABILITAT = 1 / 3;
// pieces of each avatar's gesture: how many empty elements css/guia.css draws
const PECES = { escenari: 1, cinema: 1, magia: 2, esports: 1, manga: 3, videojocs: 1 };

export function marcaAvatar(id) {
  document.documentElement.dataset.avatar = id;
}

let darrera = null; // the last question seen: redrawing the same screen does not try again

export function gest(arrel, { mou }) {
  const qui = arrel.querySelector(".maryam > .qui");
  const text = arrel.querySelector("#missatge")?.textContent || "";
  if (text === darrera) return;
  darrera = text;
  qui?.querySelector(".gest")?.remove();
  if (!qui || !mou || !text.includes("?") || Math.random() >= PROBABILITAT) return;
  const g = document.createElement("span");
  g.className = "gest";
  g.setAttribute("aria-hidden", "true");
  g.innerHTML = "<i></i>".repeat(PECES[document.documentElement.dataset.avatar] || 1);
  qui.appendChild(g);
}
