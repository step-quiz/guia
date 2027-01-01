/**
 * js/analisi/vista-taula.js — draws the teacher's table (js/analisi/taula.js): a student a row, short cells with a colour, on a
 * phone too; behind each row, for who touches it, the week before in the same columns and the detail. Only HTML:
 * js/analisi/pagina.js puts it on the page and listens to it.
 */
import { esc } from "../voice/narrator.js?v=169";
import { SESSIONS_ENCALLAT } from "../engine/desviacions.js?v=169";
import { BONES_ATZAR, SEGONS_MIN } from "../engine/tanca.js?v=169";
import { maxim } from "../engine/temporada.js?v=169";
import { DIES_ON, ENCALLAT_EQUACIONS, ENCALLAT_SEGUIDES, netNom } from "./informe.js?v=169";
import { nomDia, nomSetmana } from "./setmanes.js?v=169";
import {
  COLORS,
  COLUMNES,
  MOLT_BE,
  POQUES,
  TALLS,
  celles,
  cellesPassada,
  cellesSense,
  detall,
  perUltimaSessio,
} from "./taula.js?v=169";

/** The classes of column `i`: its name, and whether only a wide screen has it. */
const classe = (i, mes = "") => `c-${COLUMNES[i].id}${COLUMNES[i].ample ? " ample" : ""}${mes && ` ${mes}`}`;
const td = (c, i) =>
  `<td class="${classe(i + 1, c.color)}">${esc(c.text)}${c.xifra ? ` <b>${esc(c.xifra)}</b>` : ""}</td>`;

/** A student: the row, and behind it the week before and the detail. */
function fila(f, k, opcions) {
  const avis = f.fila.avisos.length ? " taronja" : "";
  const passada = cellesPassada(f.fila);
  return (
    `<tbody class="alumne" id="f-${k}"><tr class="resum"><th scope="row" class="c-qui${avis}">` +
    `<button type="button" data-fila="${k}" aria-expanded="false"${f.correu ? ` title="${esc(f.correu)}"` : ""}>${esc(f.nom)}</button></th>` +
    celles(f.fila).map(td).join("") +
    `</tr><tr class="darrere passada" hidden><th scope="row" class="c-qui">la passada</th>` +
    COLUMNES.slice(1)
      .map((_, i) => `<td class="${classe(i + 1)}">${esc(passada[i] || "")}</td>`)
      .join("") +
    `</tr><tr class="darrere" hidden><td colspan="${COLUMNES.length}"><table class="detall"><tbody>` +
    detall(f.fila, opcions)
      .map(([que, text]) => `<tr><th scope="row">${esc(que)}</th><td>${esc(text)}</td></tr>`)
      .join("") +
    `</tbody></table><a href="#a-${k}">La fitxa sencera</a></td></tr></tbody>`
  );
}
const filaSense = (s) =>
  `<tbody class="alumne"><tr class="resum"><th scope="row" class="c-qui"${s.correu ? ` title="${esc(s.correu)}"` : ""}>${esc(s.nom)}</th>${cellesSense(s).map(td).join("")}</tr></tbody>`;

const clau = () =>
  `<p class="clau">${Object.entries(COLORS)
    .map(([color, nom]) => `<span class="${color || "blanc"}">${nom}</span>`)
    .join("")}</p>`;

/** The rules, as a table too: what each colour is in each column, and the words of «Què passa». */
function regles(dema) {
  const trams = ([a, b, c]) => [`menys de ${a}`, `${a} a ${b - 1}`, `${b} a ${c - 1}`, `${c} o més`];
  const files = [
    ["Dies", "0", "1", "2", `${TALLS.dies[2]} o més`, "sense codi"],
    ["Min", "0", ...trams(TALLS.minuts).slice(1), "sense codi"],
    ["Pas", "encallat", "baixa", "igual", "puja", "sense codi"],
    ["% bé", ...trams(TALLS.be), `menys de ${POQUES.setmana} exercicis`],
    [
      "Què passa",
      "errada, la meitat de cops o més",
      "errada, menys de la meitat; atzar; salt",
      "res que es repeteixi",
      "va molt bé",
      `menys de ${POQUES.recents} exercicis`,
    ],
  ];
  const noms = [
    ["Bé", "A la primera o a la segona, sense ajuda."],
    [
      "Encallat",
      `${ENCALLAT_EQUACIONS} equacions del mateix pas sense ${ENCALLAT_SEGUIDES} de bones seguides. O els 2 últims dies, o les ${SESSIONS_ENCALLAT} últimes sessions, sense cap tanda amb el 80 % bé.`,
    ],
    [
      "Errada",
      `Repetida en 2 dies diferents dels darrers ${DIES_ON}, fins que surt bé a la primera 2 cops seguits. 7/8: l'ha fet 7 vegades de 8 possibles. Si n'hi ha més d'una, la més bàsica.`,
    ],
    [
      "A l'atzar",
      `Una tanda a menys de ${SEGONS_MIN} segons per pregunta i amb el ${Math.round(100 * BONES_ATZAR)} % bé, com a màxim.`,
    ],
    ["Salt sobtat", "Un dia malament i el següent gairebé tot bé, el doble de ràpid. No demostra res: diu on mirar."],
    [
      "Va molt bé",
      `${MOLT_BE.preguntes} exercicis o més, el ${Math.round(100 * MOLT_BE.bones)} % bé i cap errada repetida.`,
    ],
    ["Obrirà", `El que obrirà la Maryam ${nomDia(dema)}, calculat amb el seu motor.`],
    ["Nom taronja", "Hi ha un avís: toca'l."],
  ];
  return (
    `<details class="regles"><summary>Què vol dir cada color</summary>` +
    `<div class="taula-wrap"><table class="colors"><thead><tr><th></th>${Object.entries(COLORS)
      .map(([c, nom]) => `<th scope="col" class="${c}">${nom}</th>`)
      .join("")}</tr></thead><tbody>` +
    files
      .map(
        ([nom, ...xs]) =>
          `<tr><th scope="row">${esc(nom)}</th>${xs.map((x, i) => `<td class="${Object.keys(COLORS)[i]}">${esc(x)}</td>`).join("")}</tr>`
      )
      .join("") +
    `</tbody></table></div><table class="detall"><tbody>` +
    noms.map(([nom, que]) => `<tr><th scope="row">${esc(nom)}</th><td>${esc(que)}</td></tr>`).join("") +
    `</tbody></table></details>`
  );
}

/** The steps by their names, for who does not know the numbers by heart. */
const passos = (e) =>
  `<details class="regles"><summary>Què és cada pas (${esc(e.titol)})</summary><table class="detall"><tbody>` +
  e.nivells
    .filter((l) => l.n >= 1 && l.n <= maxim(e))
    // («problemes perquè saps plantejar…»: the reason is what Maryam tells the student)
    .map((l) => `<tr><th scope="row">${l.n}</th><td>${esc(netNom(l.nom || "").split(" perquè ")[0])}</td></tr>`)
    .join("") +
  `</tbody></table></details>`;

/**
 * `files`: the students, each with its `fila` (taula.js); `sense`: the ones with no code; `avisos`: of the loose codes; `w`
 * the week, `setmanes` all the ones with work, `dema` the day of «what Maryam would open», `exemple`: an invented class.
 */
export function vistaTaula({ files, sense, avisos, w, setmanes, dema, temes, exemple }) {
  const k = setmanes.findIndex((s) => s.des === w.des);
  const escales = [...new Set(files.map((f) => f.fila.pas && f.fila.pas.id).filter(Boolean))].map((id) =>
    temes.get(id)
  );
  const noms = [...new Set(files.map((f) => f.fila.pas && f.fila.pas.tema).filter(Boolean))];
  const hanEntrat = files.filter((f) => f.fila.setmana.dies).length;
  const mou = (id, text, nom, hiEs) =>
    `<button type="button" id="${id}" aria-label="${nom}"${hiEs ? "" : " disabled"}>${text}</button>`;
  const sub = [
    exemple ? "Classe inventada" : "",
    noms.length === 1 ? noms[0] : "",
    `hi han entrat ${hanEntrat} de ${files.length + sense.length}`,
  ];
  return (
    `<div class="cap-taula"><div><h2 id="taula-titol" tabindex="-1">${nomSetmana(w)}</h2>` +
    `<p class="mut sub">${sub.filter(Boolean).map(esc).join(" · ")}</p></div>` +
    (setmanes.length > 1
      ? `<div class="botons">${mou("set-abans", "‹", "La setmana d'abans", k > 0)}${mou("set-despres", "›", "La setmana següent", k < setmanes.length - 1)}</div>`
      : "") +
    `</div>${clau()}` +
    avisos.map((a) => `<p class="avis-codi">${esc(a)}</p>`).join("") +
    `<div class="taula-wrap taula-setmana" id="taula"><table><thead><tr>${COLUMNES.map((c, i) => `<th scope="col" class="${classe(i)}">${esc(c.nom)}</th>`).join("")}</tr></thead>` +
    [...files]
      .sort(perUltimaSessio)
      .map((f) => fila(f, files.indexOf(f), { unTema: noms.length <= 1 }))
      .join("") +
    sense.map(filaSense).join("") +
    `</table></div>` +
    regles(dema) +
    escales.map(passos).join("")
  );
}
