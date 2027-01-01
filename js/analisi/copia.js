/**
 * js/analisi/copia.js — the table of the week as a spreadsheet takes it from the clipboard: cells with their colour (HTML)
 * and, for anything else, tabs. Pure; js/analisi/pagina.js puts it in the clipboard.
 */
import { esc } from "../voice/narrator.js?v=173";
import { nomSetmana } from "./setmanes.js?v=173";
import { COLUMNES, celles, cellesSense, perUltimaSessio } from "./taula.js?v=173";

/** The soft colours of the page in the light (css/analitzador.css). */
export const COLORS_FULL = { vermell: "#F7C2BC", taronja: "#FCDCAE", verd: "#C4E7CC", lila: "#DCD0F7" };

/** A text a spreadsheet would run as a formula gets a quote in front, which the spreadsheet does not show. */
const pla = (text) => {
  const t = String(text).replace(/\s+/g, " ").trim();
  return /^[=+\-@]/.test(t) ? `'${t}` : t;
};
const text = (c) => pla(c.xifra ? `${c.text} ${c.xifra}` : c.text);

/** { html, text } of the week `w`: a row with its name, one with the columns and one for each student, as on the page. */
export function perAlFull({ files, sense, w }) {
  const alumnes = [...files].sort(perUltimaSessio);
  const noms = (cs) => cs.map((c) => ({ text: c.nom, negreta: true }));
  const linies = [
    [{ text: nomSetmana(w), negreta: true }],
    noms(COLUMNES),
    ...alumnes.map((f) => [
      { text: f.nom, color: f.fila.avisos.length ? "taronja" : "" },
      ...celles(f.fila, f.indicacio),
    ]),
    ...sense.map((s) => [{ text: s.nom }, ...cellesSense(s)]),
  ];
  const td = (c) => {
    const fons = COLORS_FULL[c.color];
    const estil = [fons && `background-color:${fons}`, c.negreta && "font-weight:bold"].filter(Boolean).join(";");
    // (the attribute, for the spreadsheets that do not read the style)
    return `<td${fons ? ` bgcolor="${fons}"` : ""}${estil ? ` style="${estil}"` : ""}>${esc(text(c))}</td>`;
  };
  return {
    html: `<table>${linies.map((l) => `<tr>${l.map(td).join("")}</tr>`).join("")}</table>`,
    text: linies.map((l) => l.map(text).join("\t")).join("\n"),
  };
}
