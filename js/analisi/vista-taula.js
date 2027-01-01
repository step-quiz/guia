/**
 * js/analisi/vista-taula.js — draws the teacher's table (js/analisi/taula.js): the week, who has not sent the code, one row per
 * student and how to read it. Only HTML: js/analisi/pagina.js puts it on the page and listens to it.
 */
import { esc } from "../voice/narrator.js?v=168";
import { SESSIONS_ENCALLAT } from "../engine/desviacions.js?v=168";
import { BONES_ATZAR, SEGONS_MIN } from "../engine/tanca.js?v=168";
import { maxim } from "../engine/temporada.js?v=168";
import { DIES_ON, ENCALLAT_EQUACIONS, ENCALLAT_SEGUIDES, netNom } from "./informe.js?v=168";
import { diaCurt, nomDia, nomSetmana } from "./setmanes.js?v=168";
import { COLUMNES, MOLT_BE, linies, perUltimaSessio } from "./taula.js?v=168";

const quants = (n, un, molts) => `${n} ${n === 1 ? un : molts}`;
const senyal = ({ text, be }) => `<span class="senyal ${be ? "be" : "ull"}">${esc(text)}</span>`;
const cella = (cap, ls) =>
  `<td data-cap="${esc(cap)}">${ls.map((l) => `<span class="linia${l.mut ? " mut" : ""}">${esc(l.text)}</span>`).join("")}</td>`;

const PER_QUE = {
  cap: "cap",
  buit: "ha enviat el formulari sense el codi",
  illegible: "no es pot llegir: tallat o modificat",
  versio: "és d'una versió més nova de la Maryam",
};
/** Who has no code of week `w`, each with what is known: «Carla M (l'últim, del 14/01) · Nil C (cap)». */
function falten(files, sense, w) {
  const motiu = (f) => {
    if (f.enviat && f.enviat >= w.des) return null;
    if (f.trencat) return `el del ${diaCurt(f.trencat)} no es pot llegir`;
    return f.enviat ? `l'últim, del ${diaCurt(f.enviat)}` : null;
  };
  const qui = files
    .map((f) => [f.nom, motiu(f)])
    .concat(sense.map((s) => [s.nom, PER_QUE[s.motiu]]))
    .filter(([, que]) => que)
    .sort((a, b) => a[0].localeCompare(b[0], "ca"));
  if (!qui.length) return "";
  const llista = qui.map(([nom, que]) => `${esc(nom)} (${esc(que)})`).join(" · ");
  return `<p class="falten"><b>Falta el codi de ${quants(qui.length, "alumne", "alumnes")}:</b> ${llista}</p>`;
}

const tantPerCent = (x) => `${Math.round(100 * x)} %`;
/** The fixed rule behind each signal: nothing in the table is a guess. */
const llegenda = () =>
  `<details class="passos"><summary>Què vol dir cada avís</summary><ul>` +
  [
    [
      "S'ha encallat",
      `${ENCALLAT_EQUACIONS} equacions o més del mateix pas sense fer-ne ${ENCALLAT_SEGUIDES} de bones seguides; o els dos últims dies, o les ${SESSIONS_ENCALLAT} últimes sessions, sense cap tanda bona (${tantPerCent(0.8)} o més)`,
    ],
    [
      "Ha respost a l'atzar",
      `una tanda amb menys de ${SEGONS_MIN} segons per pregunta i un ${tantPerCent(BONES_ATZAR)} ben fet, com a màxim`,
    ],
    [
      "Salt sobtat",
      "una tanda que va anar malament i, el dia següent, la mateixa activitat gairebé perfecta i el doble de ràpid. No demostra res: només diu on has de mirar",
    ],
    [
      "Va molt bé",
      `${MOLT_BE.preguntes} exercicis o més aquesta setmana, un ${tantPerCent(MOLT_BE.bones)} o més ben fets i cap errada que es repeteixi`,
    ],
  ]
    .map(([nom, regla]) => `<li><b>${esc(nom)}:</b> ${esc(regla)}.</li>`)
    .join("") +
  `</ul><p>«Ben fet» vol dir a la primera o a la segona, i sense ajuda.</p></details>`;

/** The steps by their names, for who does not know the numbers by heart. */
const passos = (escales) =>
  escales
    .map(
      (e) =>
        `<details class="passos"><summary>Què és cada pas (${esc(e.titol)})</summary><ol>` +
        e.nivells
          .filter((l) => l.n >= 1 && l.n <= maxim(e))
          // («problemes perquè saps plantejar…»: the reason is what Maryam tells the student)
          .map((l) => `<li>${esc(netNom(l.nom || "").split(" perquè ")[0])}</li>`)
          .join("") +
        `</ol></details>`
    )
    .join("");

/**
 * `files`: the students, each with its `fila` (taula.js); `sense`: the ones with no code; `avisos`: what the codes say that
 * the teacher has to look at; `w` the week, `setmanes` all the ones with work, `dema` the day of «what Maryam would open»,
 * `exemple`: an invented class.
 */
export function vistaTaula({ files, sense, avisos, w, setmanes, dema, temes, exemple }) {
  const k = setmanes.findIndex((s) => s.des === w.des);
  const temesVistos = [...new Set(files.map((f) => f.fila.pas && f.fila.pas.id).filter(Boolean))].map((id) =>
    temes.get(id)
  );
  const unTema = new Set(files.map((f) => f.fila.pas && f.fila.pas.tema).filter(Boolean)).size <= 1;
  const hanEntrat = files.filter((f) => f.fila.setmana.dies).length;
  const tr = (f) =>
    `<tr id="f-${files.indexOf(f)}"><td class="qui"><a href="#a-${files.indexOf(f)}"${f.correu ? ` title="${esc(f.correu)}"` : ""}>${esc(f.nom)}</a> ${f.fila.senyals.map(senyal).join(" ")}</td>` +
    linies(f.fila, { unTema })
      .map((ls, i) => cella(COLUMNES[i + 1], ls))
      .join("") +
    `</tr>`;
  const mou = (id, text, hiEs) => `<button type="button" id="${id}"${hiEs ? "" : " disabled"}>${text}</button>`;
  return (
    (exemple
      ? `<p class="exemple"><b>Classe inventada.</b> Els noms, els correus i les respostes no són de ningú.</p>`
      : "") +
    `<div class="cap-taula"><h2 id="taula-titol" tabindex="-1">${nomSetmana(w)}</h2>` +
    (setmanes.length > 1
      ? `<div class="botons">${mou("set-abans", "‹ La d'abans", k > 0)}${mou("set-despres", "La següent ›", k < setmanes.length - 1)}</div>`
      : "") +
    `</div>` +
    `<p>${quants(files.length + sense.length, "alumne", "alumnes")}. Aquesta setmana hi ${hanEntrat === 1 ? "ha" : "han"} treballat ${hanEntrat}.</p>` +
    falten(files, sense, w) +
    avisos.map((a) => `<p class="avis-codi">${esc(a)}</p>`).join("") +
    `<div class="taula-wrap taula-setmana" id="taula"><table><thead><tr>${COLUMNES.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>` +
    `<tbody>${[...files].sort(perUltimaSessio).map(tr).join("")}</tbody></table></div>` +
    `<p class="mut peu">«${COLUMNES[4]}»: calculat per al ${nomDia(dema)} amb el mateix motor que fa servir l'alumne. ` +
    `«${COLUMNES[3]}»: els darrers ${DIES_ON} dies. Una errada hi surt quan s'ha repetit en dos dies diferents, fins que surt bé a la primera dues vegades seguides. Si n'hi ha més d'una, primer la més bàsica.</p>` +
    llegenda() +
    passos(temesVistos)
  );
}
