/**
 * js/analisi/vista-taula.js — draws the teacher's table (js/analisi/taula.js): a student a row, short cells with a colour, on a
 * phone too, where the instructions are a second view of the same rows; behind each row, for who touches it, the student week
 * by week and the detail. Only HTML: js/analisi/pagina.js puts it on the page and listens to it.
 */
import { esc } from "../voice/narrator.js?v=174";
import { SESSIONS_ENCALLAT } from "../engine/desviacions.js?v=174";
import { BONES_ATZAR, SEGONS_MIN } from "../engine/tanca.js?v=174";
import { maxim } from "../engine/temporada.js?v=174";
import { MINIM, SEGUIDES } from "./errades.js?v=174";
import { POQUES, QUE_FARA, SITUACIONS, colorDe, indicacionsDe, nomIndicacio } from "./indicacio.js?v=174";
import { DIES_ON, ENCALLAT_EQUACIONS, ENCALLAT_SEGUIDES, netNom } from "./informe.js?v=174";
import { nomDia, nomSetmana } from "./setmanes.js?v=174";
import {
  COLORS,
  COLUMNES,
  MOLT_BE,
  TALLS,
  celles,
  cellesEvolucio,
  cellesSense,
  detall,
  perUltimaSessio,
} from "./taula.js?v=174";

/** The classes of column `i`: its name, and where there is room for it (taula.js COLUMNES). */
const classe = (i, mes = "") => {
  const { id, ample, vista } = COLUMNES[i];
  return [`c-${id}`, ample && "ample", vista, mes].filter(Boolean).join(" ");
};
const contingut = (c) => `${esc(c.text)}${c.xifra ? ` <b>${esc(c.xifra)}</b>` : ""}`;
const td = (c, i) => `<td class="${classe(i + 1, c.color)}">${contingut(c)}</td>`;

/** The instruction of student `k`, with the others to choose from; the proposed one first. */
function tria(f, k) {
  const { proposta, altres } = indicacionsDe(f.fila);
  const ara = f.indicacio || proposta;
  const op = (x) => `<option value="${esc(x)}"${x === ara ? " selected" : ""}>${esc(nomIndicacio(x, f.fila))}</option>`;
  const marca = [ara !== proposta && "canviada", ara === "cap" && "cap"].filter(Boolean).join(" ");
  return (
    `<td class="${classe(COLUMNES.length - 1, colorDe(ara))}"><select data-indicacio="${k}" aria-label="Indicació per a ${esc(f.nom)}" class="${marca}">` +
    `<optgroup label="La proposta">${op(proposta)}</optgroup><optgroup label="O bé">${altres.map(op).join("")}</optgroup></select></td>`
  );
}

/** The student week by week: a column a week, the same figures and colours as the row, and a row for each slip. */
function perSetmanes(f) {
  const { caps, files } = cellesEvolucio(f);
  const fila_ = ([nom, cels]) =>
    `<tr><th scope="row">${esc(nom)}</th>${cels.map((c) => `<td class="${c.color}">${contingut(c)}</td>`).join("")}</tr>`;
  return (
    `<table class="evolucio"><thead><tr><th scope="col">Setmana del</th>${caps.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead>` +
    `<tbody>${files.map(fila_).join("")}</tbody></table>`
  );
}

/** A student: the row, and behind it the weeks and the detail. */
function fila(f, k, opcions_) {
  const avis = f.fila.avisos.length ? " taronja" : "";
  return (
    `<tbody class="alumne" id="f-${k}"><tr class="resum"><th scope="row" class="c-qui${avis}">` +
    `<button type="button" data-fila="${k}" aria-expanded="false"${f.correu ? ` title="${esc(f.correu)}"` : ""}>${esc(f.nom)}</button></th>` +
    celles(f.fila).slice(0, -1).map(td).join("") +
    tria(f, k) +
    `</tr><tr class="darrere" hidden><td colspan="${COLUMNES.length}">${perSetmanes(f.fila)}<table class="detall"><tbody>` +
    detall(f.fila, opcions_)
      .map(([que, text]) => `<tr><th scope="row">${esc(que)}</th><td>${esc(text)}</td></tr>`)
      .join("") +
    `</tbody></table><div class="botons"><button type="button" data-mira="${k}">Com ho veurà l'alumne</button><a href="#a-${k}">La fitxa sencera</a></div></td></tr></tbody>`
  );
}
const filaSense = (s) =>
  `<tbody class="alumne"><tr class="resum"><th scope="row" class="c-qui"${s.correu ? ` title="${esc(s.correu)}"` : ""}>${esc(s.nom)}</th>${cellesSense(s).map(td).join("")}</tr></tbody>`;

const clau = () =>
  `<p class="clau">${Object.entries(COLORS)
    .map(([color, nom]) => `<span class="${color || "blanc"}">${nom}</span>`)
    .join("")}</p>`;

const plegat = (titol, cos) => `<details class="regles"><summary>${titol}</summary>${cos}</details>`;
const perFiles = (files) =>
  `<table class="detall"><tbody>${files.map(([nom, que]) => `<tr><th scope="row">${esc(nom)}</th><td>${esc(que)}</td></tr>`).join("")}</tbody></table>`;

/** What each colour is in each column, as a table too. */
function colors(dema) {
  const trams = ([a, b, c]) => [`menys de ${a}`, `${a} a ${b - 1}`, `${b} a ${c - 1}`, `${c} o més`];
  const files = [
    ["Dies", "0", "1", "2", `${TALLS.dies[2]} o més`, "sense codi"],
    ["Min", "0", ...trams(TALLS.minuts).slice(1), "sense codi"],
    ["Pas", "s'encalla", "baixa", "igual", "puja", "sense codi"],
    ["% bé", ...trams(TALLS.be), `menys de ${POQUES.setmana} exercicis`],
    [
      "Una errada",
      "la meitat de cops o més, o s'encalla",
      "menys, o acaba de llegir l'exemple",
      "no podia sortir",
      "cap cop",
      "",
    ],
    ["Indicació", "hi parles tu", "", "ho fa la Maryam", "", "falta el codi"],
    ["Uns dies després", "no ha servit", "a mitges", "massa aviat", "ha servit", "no l'ha feta"],
  ];
  return plegat(
    "Què vol dir cada color",
    `<div class="taula-wrap"><table class="colors"><thead><tr><th></th>${Object.entries(COLORS)
      .map(([c, nom]) => `<th scope="col" class="${c}">${nom}</th>`)
      .join("")}</tr></thead><tbody>` +
      files
        .map(
          ([nom, ...xs]) =>
            `<tr><th scope="row">${esc(nom)}</th>${xs.map((x, i) => `<td class="${Object.keys(COLORS)[i]}">${esc(x)}</td>`).join("")}</tr>`
        )
        .join("") +
      `</tbody></table></div>` +
      perFiles([
        ["Bé", "A la primera o a la segona, sense ajuda."],
        ["7/8", `L'errada ha sortit 7 vegades de 8 possibles, en els darrers ${DIES_ON} dies.`],
        ["Obrirà", `El que obrirà la Maryam ${nomDia(dema)}, calculat amb el seu motor.`],
        ["Nom taronja", "Hi ha un avís: toca'l."],
      ])
  );
}

/** When each situation holds (indicacio.js SITUACIONS). */
const QUAN = {
  sense: "No n'ha enviat cap aquesta setmana, o no es pot llegir.",
  absent: "Cap dia, aquesta setmana.",
  ajuda: "Ha premut «Vull que el meu professor m'ho expliqui a classe».",
  atzar: `Una tanda a menys de ${SEGONS_MIN} segons per pregunta i amb el ${Math.round(100 * BONES_ATZAR)} % bé, com a màxim.`,
  errada: `Ha sortit en 2 dies diferents dels darrers ${DIES_ON}, almenys 1 de cada ${Math.round(1 / MINIM)} vegades, i encara no li ha sortit bé a la primera ${SEGUIDES} cops seguits. Si n'hi ha més d'una, primer la vermella i, si no, la més bàsica. Si acaba de llegir l'exemple, cap: primer s'ha de veure si li serveix.`,
  encallat: `${ENCALLAT_EQUACIONS} equacions del mateix pas sense ${ENCALLAT_SEGUIDES} de bones seguides. O els 2 últims dies, o les ${SESSIONS_ENCALLAT} últimes sessions, sense cap tanda amb el 80 % bé.`,
  baix: `Amb ${POQUES.setmana} exercicis o més.`,
  salt: "Un dia malament i el següent gairebé tot bé, el doble de ràpid. No demostra res: diu on mirar.",
  moltBe: `${MOLT_BE.preguntes} exercicis o més, el ${Math.round(100 * MOLT_BE.bones)} % bé i cap errada repetida.`,
  poques: `Menys de ${POQUES.recents} exercicis en dues setmanes.`,
  muts: "Falla, però el codi no diu en què.",
  res: "Res del que hi ha a dalt.",
};
/** The rules, in the order they are looked at: what happens, what is proposed and when; and what Maryam does with it. */
const propostes = () =>
  plegat(
    "Què et proposo, i per què",
    `<p class="mut">La primera que es compleix.</p><div class="taula-wrap"><table class="propostes"><thead><tr><th scope="col">Què passa</th><th scope="col">Indicació</th></tr></thead><tbody>` +
      SITUACIONS.filter((s) => s.regla)
        .map(
          (s) =>
            `<tr><th scope="row" class="${s.color}">${esc(s.nom)}</th><td>${esc(s.regla)}<small>${esc(QUAN[s.id])}</small></td></tr>`
        )
        .join("") +
      `</tbody></table></div><p class="mut">Què farà la Maryam amb cada indicació:</p>` +
      perFiles(QUE_FARA)
  );

/** The steps by their names, for who does not know the numbers by heart. */
const passos = (e) =>
  plegat(
    `Què és cada pas (${esc(e.titol)})`,
    perFiles(
      e.nivells
        .filter((l) => l.n >= 1 && l.n <= maxim(e))
        // («problemes perquè saps plantejar…»: the reason is what Maryam tells the student)
        .map((l) => [l.n, netNom(l.nom || "").split(" perquè ")[0]])
    )
  );

/** On a phone, the two views of the table: how it goes and the instructions. */
const vistes = (vista) =>
  `<div class="vistes" role="group" aria-label="Què mostra la taula">${[
    ["va", "Com va"],
    ["ind", "Indicacions"],
  ]
    .map(([id, nom]) => `<button type="button" data-vista="${id}" aria-pressed="${id === vista}">${nom}</button>`)
    .join("")}</div>`;

/**
 * `files`: the students, each with its `fila` (taula.js) and the `indicacio` the teacher chose, if any; `sense`: the ones with
 * no code; `avisos`: of the loose codes; `w` the week, `setmanes` all the ones with work, `dema` the day of «what Maryam would
 * open», `vista`: what a phone shows, `exemple`: an invented class.
 */
export function vistaTaula({ files, sense, avisos, w, setmanes, dema, temes, vista = "va", exemple }) {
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
    `</div>${vistes(vista)}${clau()}` +
    avisos.map((a) => `<p class="avis-codi">${esc(a)}</p>`).join("") +
    `<div class="taula-wrap taula-setmana v-${vista}" id="taula"><table><thead><tr>${COLUMNES.map((c, i) => `<th scope="col" class="${classe(i)}">${esc(c.nom)}</th>`).join("")}</tr></thead>` +
    [...files]
      .sort(perUltimaSessio)
      .map((f) => fila(f, files.indexOf(f), { unTema: noms.length <= 1 }))
      .join("") +
    sense.map(filaSense).join("") +
    `</table></div>` +
    `<div class="botons"><button type="button" id="copia-enllac" class="primer">Copia l'enllaç per al Classroom</button><button type="button" id="copia-taula">Copia la taula per al full de Google</button></div>` +
    `<p class="copiat" id="copiada" role="status"></p>` +
    `<p class="mut nota">És un sol enllaç per a tota la classe, i cada alumne només hi pot llegir la seva indicació. Fins que no el pengis, no veuran res.</p>` +
    colors(dema) +
    propostes() +
    escales.map(passos).join("")
  );
}
