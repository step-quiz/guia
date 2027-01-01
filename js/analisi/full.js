/**
 * js/analisi/full.js — the answers' sheet of the teacher's Google Form, pasted as it is: the cells copied from Google Sheets
 * (tabs) or the CSV downloaded from it, with the columns in any order, with or without their headings. Pure.
 * A row is a student's when it has an e-mail: with a code, one that was sent; with nothing else, a student of the class
 * (the list of e-mails of the class can be pasted under the answers). The words around a code in its cell do not matter.
 */
import { mateixAlumne } from "../engine/model.js?v=173";
import { diesDe } from "./setmanes.js?v=173";

const CORREU = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const CODI = /TM2\.[\w-]/i;

/** The records of a text with cells between `sep` and quotes as spreadsheets write them ("" is a quote, a cell may break lines). */
function registres(text, sep) {
  const files = [[""]];
  let dins = false; // inside quotes
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const fila = files[files.length - 1];
    const buida = fila[fila.length - 1] === "";
    if (dins) {
      if (c !== '"') fila[fila.length - 1] += c;
      else if (text[i + 1] === '"') fila[fila.length - 1] += text[i++];
      else dins = false;
    } else if (c === '"' && buida) dins = true;
    else if (c === sep) fila.push("");
    else if (c === "\n") files.push([""]);
    else if (c !== "\r") fila[fila.length - 1] += c;
  }
  return files.map((f) => f.map((x) => x.trim()));
}

/** How the cells are separated: tabs (copied cells), else the commas or semicolons of a CSV, else one cell a line. */
function separador(text) {
  if (text.includes("\t")) return "\t";
  const linia = text.split(/\r?\n/).find((l) => l.includes("@")) || "";
  return [";", ","].find((s) => linia.split(s).some((x) => CORREU.test(x.replace(/"/g, "").trim()))) || "\t";
}

const dosXifres = (n) => String(n).padStart(2, "0");
const MARCA = /^(\d{1,4})[/.-](\d{1,2})[/.-](\d{1,4})[ ,T]+\d{1,2}[:.]\d{2}/;
/**
 * The day a form was sent, from its time stamp: «15/01/2027 18:00:22», «2027/01/15 6:00:22 p. m. GMT+1»; or null.
 * `mesPrimer`: a sheet with the month first («1/15/2027»).
 */
function diaDe(cella, mesPrimer) {
  const m = cella.match(MARCA);
  if (!m) return null;
  const [a, b, c] = m.slice(1).map(Number);
  const [any, mes, dia] = a > 31 ? [a, b, c] : mesPrimer ? [c, a, b] : [c, b, a];
  return any > 2000 && mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31
    ? `${any}-${dosXifres(mes)}-${dosXifres(dia)}`
    : null;
}
/** One sheet writes all its dates the same way: the month goes first when some second number cannot be a month. */
const ambElMesPrimer = (files) =>
  files.flat().some((x) => {
    const m = x.match(MARCA);
    return !!m && Number(m[1]) <= 12 && Number(m[2]) > 12;
  });

/** «aina.puig@…» → «Aina Puig»; an address without dots stays as it is («apuig2»). */
export function nomDeCorreu(correu) {
  const local = correu.split("@")[0];
  const parts = local.split(/[._]+/).filter(Boolean);
  return parts.length > 1 && parts.every((x) => /^\p{L}+\d*$/u.test(x))
    ? parts.map((x) => x[0].toLocaleUpperCase("ca") + x.slice(1)).join(" ")
    : local;
}

/**
 * The rows of the sheet: [{ fila, correu, nom, quan, codi }]. `fila` counts from 1, `quan` is the day it was sent or null,
 * `codi` the text of the cell that has one, or null. A code with no e-mail in its row is a student of its own, «Fila 7».
 * null when no row has an e-mail and a code: it is not a sheet, and the codes are read one by one (informe.js trobaCodis).
 */
export function llegeixFull(text) {
  const net = String(text).replace(/^\uFEFF/, "");
  if (!net.includes("@")) return null;
  const files = registres(net, separador(net));
  const caps = files.find((f) => f.some((x) => x !== "")) || [];
  const teCaps = !caps.some((x) => CORREU.test(x) || CODI.test(x));
  const mesPrimer = ambElMesPrimer(files);
  const colNom = teCaps ? caps.findIndex((x) => /^(nom\b|nombre\b|name\b|alumn)/i.test(x)) : -1;
  const llista = files.flatMap((cels, k) => {
    const correu = (cels.find((x) => CORREU.test(x)) || "").toLowerCase() || null;
    const codi = cels.find((x) => CODI.test(x)) || null;
    if (!correu && !codi) return [];
    const escrit = colNom >= 0 && cels[colNom] && !CORREU.test(cels[colNom]) ? cels[colNom] : "";
    const nom = escrit || (correu ? nomDeCorreu(correu) : `Fila ${k + 1}`);
    return [{ fila: k + 1, correu, nom, quan: cels.map((x) => diaDe(x, mesPrimer)).find(Boolean) || null, codi }];
  });
  return llista.some((f) => f.correu && f.codi) ? llista : null;
}

const darrer = (f) => diesDe(f.model).at(-1) || "";
/** The newest work first: its last day, then its sessions, then the row of the sheet. */
const mesRecent = (a, b) =>
  darrer(b).localeCompare(darrer(a)) || (b.model.nSessions || 0) - (a.model.nSessions || 0) || b.index - a.index;

/** What a student who has sent no readable code did instead. */
const perQue = (seves) => {
  if (seves.some((f) => f.error === "versio")) return "versio";
  if (seves.some((f) => f.codi)) return "illegible";
  return seves.some((f) => f.quan) ? "buit" : "cap";
};
const ultim = (fs) =>
  fs
    .map((f) => f.quan)
    .filter(Boolean)
    .sort()
    .at(-1) || null;

/**
 * The students of the sheet, by their e-mail, which is who they are (never by their history: two students can send the same
 * code). `files` = the rows of llegeixFull, each with its `model` (null: no code, or unreadable, with its `error`).
 * → { alumnes: [{ nom, correu, index, de, enviat, trencat, avisos }], sense: [{ nom, correu, motiu }] }. `index`: the row used,
 * the one with the newest work, out of `de`; `enviat`: the last day a readable code was sent, and `trencat` the day of an
 * unreadable one sent later, or null; `motiu`: "cap", "buit" (a form with no code in it), "illegible" or "versio".
 */
export function alumnesDelFull(files) {
  const per = new Map();
  files.forEach((f, index) => {
    const qui = f.correu || `fila ${f.fila}`;
    per.set(qui, (per.get(qui) || []).concat({ ...f, index }));
  });
  const noms = [...per.values()].map((seves) => seves[0].nom);
  const nomDe = (f) => (f.correu && noms.filter((x) => x === f.nom).length > 1 ? f.correu : f.nom);
  const alumnes = [];
  const sense = [];
  for (const seves of per.values()) {
    const { correu } = seves[0];
    const nom = nomDe(seves[0]);
    const bones = seves.filter((f) => f.model).sort(mesRecent);
    if (!bones.length) {
      sense.push({ nom, correu, motiu: perQue(seves) });
      continue;
    }
    const enviat = ultim(bones);
    const dolent = ultim(seves.filter((f) => f.codi && !f.model));
    const avisos = [];
    if (bones.some((f) => mateixAlumne(f.model, bones[0].model) === false))
      avisos.push(
        "Ha enviat codis de dues feines diferents: potser treballa en dos ordinadors. Aquesta és la més recent."
      );
    const trencat = dolent && (!enviat || dolent > enviat) ? dolent : null;
    alumnes.push({ nom, correu, index: bones[0].index, de: bones.length, enviat, trencat, avisos });
  }
  // two addresses with one history: one of them sent the other's code
  const mateixa = (a, b) => mateixAlumne(files[a.index].model, files[b.index].model) === true;
  for (const a of alumnes)
    for (const b of alumnes)
      if (a !== b && mateixa(a, b)) a.avisos.push(`Ha enviat la mateixa feina que ${b.nom}: mira de qui és.`);
  return { alumnes, sense };
}
