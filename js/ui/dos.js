/**
 * js/ui/dos.js — the optional «MS-DOS 1988» look, option B «Finestres» (docs/estil-dos.md). Pure: views in, HTML
 * strings out (no DOM, no window): tests/dos.js renders every view kind at several widths, as tests/ui.js does for
 * js/ui/screen.js.
 *
 * The same view objects and the same actions as the modern look (js/ui/screen.js vistaHTML): every clickable carries
 * the same data-acc (+ data-i) and the activity links keep their href. Only the drawing changes: a grid of 8×16
 * cells (`cols` wide), a window drawn with `+ - |`, answers as `( ) text` rows, buttons as `< text >`, inverse video
 * for hover and focus (css/dos.css, the one exception to the repository's hover rule, David's decision).
 *
 * Accessibility: every clickable is a real <button>/<a> with an aria-label (the clean label); frame characters and
 * spacers are aria-hidden; a clickable that wraps onto several rows has its first row as the real element and the
 * others as aria-hidden continuations (data-g) that the shell (js/ui/dosPantalla.js) links to it.
 */
import { esc, html, posaVars } from "../voice/narrator.js?v=137";
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import { T } from "../voice/templates.ca.js?v=137";
import { BETA, VERSIO } from "../versio.js?v=137";

/** 力 is two cells: the two halves of the bitmap, in the font's private-use glyphs (vendor/fonts/dos-vga.woff2). */
export const KANJI = "\uE000\uE001";
export const MAX_FINESTRA = 66;
export const MIN_COLS = 40;
export const MAX_COLS = 80;

// What the font lacks (vendor/fonts/dos-cmap.json) becomes something it has; tests/dos.js scans every student text.
const MAPA = {
  "—": "-",
  "–": "-",
  "’": "'",
  "‘": "'",
  "“": '"',
  "”": '"',
  "\u00A0": " ",
  "⋯": "...",
  "✕": "x",
  "✦": "*",
  "☰": "=",
  "↗": "",
  "\uFE0F": "",
  力: KANJI,
};
const SUB = "₀₁₂₃₄₅₆₇₈₉";
/** A string as the font can draw it: widths are then exact (one char = one cell). */
export function clean(s) {
  let out = "";
  for (const ch of String(s ?? "")) {
    if (Object.hasOwn(MAPA, ch)) out += MAPA[ch];
    else if (SUB.includes(ch)) out += SUB.indexOf(ch);
    else if (ch === "\n" || ch === "\t" || ch === "\r") out += " ";
    else out += ch;
  }
  return out;
}

const llarg = (s) => [...s].length;

/** Word-wraps to lines of at most `w` cells (a word longer than a line is cut). */
export function wrap(text, w) {
  const out = [];
  let l = "";
  for (let p of String(text).split(/\s+/).filter(Boolean)) {
    while (llarg(p) > w) {
      if (l) out.push(l);
      l = "";
      const cs = [...p];
      out.push(cs.slice(0, w).join(""));
      p = cs.slice(w).join("");
    }
    if (!l) l = p;
    else if (llarg(l) + 1 + llarg(p) <= w) l += " " + p;
    else {
      out.push(l);
      l = p;
    }
  }
  if (l) out.push(l);
  return out.length ? out : [""];
}

// ---------------------------------------------------------------------------------------------------------------
// The cell buffer. A cell: { c char, i inverse, f frame or hidden from screen readers, t window title, a action }.
// An action: { g group, tag "button"|"a"|"submit", acc, i, href, target, rel, label, text, ult, id, disabled }.
// ---------------------------------------------------------------------------------------------------------------
export class Buf {
  constructor(cols, rows = 0) {
    this.cols = cols;
    this.f = [];
    this.gr(rows - 1);
  }
  gr(y) {
    while (this.f.length <= y) this.f.push(Array.from({ length: this.cols }, () => ({ c: " " })));
  }
  get rows() {
    return this.f.length;
  }
  put(x, y, s, at = {}) {
    this.gr(y);
    let k = 0;
    for (const ch of s) {
      const xx = x + k++;
      if (xx >= 0 && xx < this.cols) this.f[y][xx] = { c: ch, ...at };
    }
    return x + k;
  }
  /** Copies another buffer here, cell by cell (attributes kept). */
  blit(b, x, y) {
    b.f.forEach((fila, k) => {
      this.gr(y + k);
      fila.forEach((cel, j) => {
        if (x + j >= 0 && x + j < this.cols) this.f[y + k][x + j] = cel;
      });
    });
  }
  /** A window of `+ - |`; its title is in the top border, in inverse video, with a space either side. */
  caixa(x, y, w, h, titol) {
    const fr = { f: true };
    this.put(x, y, "+" + "-".repeat(w - 2) + "+", fr);
    this.put(x, y + h - 1, "+" + "-".repeat(w - 2) + "+", fr);
    for (let k = 1; k < h - 1; k++) {
      this.put(x, y + k, "|", fr);
      this.put(x + w - 1, y + k, "|", fr);
    }
    if (titol) {
      const t = ` ${titol} `;
      this.put(x + Math.floor((w - llarg(t)) / 2), y, t, { i: true, t: true });
    }
  }
  /** Rows as runs of equal attributes. */
  segs(y) {
    const runs = [];
    for (const cel of this.f[y]) {
      const clau = `${cel.i ? 1 : 0}${cel.f ? 1 : 0}${cel.t ? 1 : 0}${cel.a ? cel.a.g : ""}`;
      const dar = runs[runs.length - 1];
      if (dar && dar.clau === clau) dar.cels.push(cel);
      else runs.push({ clau, cels: [cel] });
    }
    return runs;
  }
}

const atr = (n, v) => (v === undefined || v === null ? "" : ` ${n}="${esc(v)}"`);
// 力 in the text: the glyph is for the eyes (aria-hidden), the character itself for the screen reader
const kanjiSr = (t) =>
  t.replace(/\uE000\uE001/g, '<span aria-hidden="true">\uE000\uE001</span><span class="sr">力</span>');

function filaHTML(b, y, vistos) {
  let out = "";
  for (const { cels } of b.segs(y)) {
    const c0 = cels[0];
    const txt = cels.map((c) => c.c).join("");
    const cls = c0.i ? " i" : "";
    const a = c0.a;
    if (a) {
      if (vistos.has(a.g))
        out += `<span class="dos-k dos-c${cls}" data-g="${esc(a.g)}" aria-hidden="true">${esc(txt)}</span>`;
      else {
        vistos.add(a.g);
        const dins = esc(txt);
        const comu = `class="dos-k${cls}"${atr("data-acc", a.acc)}${atr("data-i", a.i)}${atr("data-g", a.g)}${atr("aria-label", a.label)}${atr("data-text", a.text)}${atr("data-ult", a.ult)}${atr("id", a.id)}`;
        if (a.tag === "a")
          out += `<a ${comu}${atr("href", a.href)}${atr("target", a.target)}${atr("rel", a.rel)}>${dins}</a>`;
        else
          out += `<button type="${a.tag === "submit" ? "submit" : "button"}" ${comu}${a.tag === "submit" ? ' form="dos-entra"' : ""}${a.disabled ? " disabled" : ""}>${dins}</button>`;
      }
    } else if (c0.f || /^ *$/.test(txt))
      out += `<span class="${c0.i ? "i " : ""}f" aria-hidden="true">${esc(txt)}</span>`;
    else out += `<span${c0.t ? ' id="dos-titol"' : ""}${cls ? ' class="i"' : ""}>${kanjiSr(esc(txt))}</span>`;
  }
  return `<div class="dos-r">${out}</div>`;
}
const filesHTML = (b, vistos = new Set()) => b.f.map((_, y) => filaHTML(b, y, vistos)).join("");

// ---------------------------------------------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------------------------------------------
const tp = (k, vars) => posaVars(T[k], vars); // a template as plain text (the modern look's tx() escapes it)
const entitats = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
/** Maryam's text in paragraphs, one per bubble: through the narrator's marks, as the modern look. */
export const paragrafs = (...parts) =>
  parts
    .flatMap((p) => html(p).split("<br>"))
    .map((l) => entitats(l.replace(/<[^>]+>/g, "")).trim())
    .filter(Boolean);
const dinsPla = (t) =>
  entitats(
    html(t)
      .replace(/<br>/g, " ")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/\s+/g, " ")
    .trim();

/** A topic's example (content/temes.json `exemple`, the handwriting marks of js/ui/postit.js) as plain text. */
export function exemplePla(text) {
  return String(text ?? "")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
    .replace(/\\cdots/g, "...")
    .replace(/\\cdot/g, "·")
    .replace(/\\br/g, " ")
    .replace(/\s*;\s*/g, " ; ")
    .replace(/\s+/g, " ")
    .trim();
}

const barra = (fet, total, w) => {
  const n = Math.max(0, Math.min(w, Math.round((w * fet) / Math.max(total, 1))));
  return "[" + "#".repeat(n) + ".".repeat(w - n) + "]";
};

// ---------------------------------------------------------------------------------------------------------------
// A column of content (the inside of a window), drawn row by row
// ---------------------------------------------------------------------------------------------------------------
class Col {
  constructor(w, espaiPar) {
    this.w = w;
    this.b = new Buf(w);
    this.y = 0;
    this.ctls = [];
    this.espaiPar = espaiPar;
    this.titolRef = null;
    this.extra = ""; // HTML that goes under the window (the code's text area), set by the drawing of a view
  }
  blank(n = 1) {
    this.y += n;
    this.b.gr(this.y - 1);
  }
  par(text, { sang = 0, at = {} } = {}) {
    for (const l of wrap(clean(text), this.w - sang)) this.b.put(sang, this.y++, l, at);
  }
  pars(llista) {
    llista.forEach((p, k) => {
      if (k && this.espaiPar) this.blank();
      this.par(p);
    });
  }
  /** Text the screen reader skips (it has a hidden twin): drawn, but marked as frame. */
  mut(text, sang = 0) {
    this.par(text, { sang, at: { f: true } });
  }
  centrat(text, at = {}) {
    for (const l of wrap(clean(text), this.w)) this.b.put(Math.floor((this.w - llarg(l)) / 2), this.y++, l, at);
  }
  /** `( ) text` rows; the whole row is the target (trailing spaces too). */
  radio(text, a, exemple) {
    const net = clean(text);
    const prefix = "( ) ";
    const linies = wrap(net, this.w - 4);
    const ex = exemple ? clean(exemplePla(exemple)) : "";
    const dreta = linies.length === 1 && ex && llarg(prefix + linies[0]) + 2 + llarg(ex) <= this.w ? ex : "";
    linies.forEach((l, k) => {
      let fila = (k ? "    " : prefix) + l;
      if (dreta && k === 0) fila += " ".repeat(this.w - llarg(fila) - llarg(dreta)) + dreta;
      this.b.put(0, this.y++, fila.padEnd(this.w, " "), { a });
    });
  }
  /** A button `< text >`, centred. */
  boto(text, a) {
    const net = clean(text);
    const linies = wrap(net, this.w - 4);
    const amp = Math.max(...linies.map((l) => llarg(l)));
    linies.forEach((l, k) => {
      const f = (k === 0 ? "< " : "  ") + l.padEnd(amp, " ") + (k === linies.length - 1 ? " >" : "  ");
      this.b.put(Math.floor((this.w - llarg(f)) / 2), this.y++, f, { a });
    });
  }
  /** A control of the page (a form, a text box) laid over `h` rows of this column. */
  ctl(h, html) {
    this.ctls.push({ x: 0, y: this.y, w: this.w, h, html });
    this.blank(h);
  }
  /** A box inside the window, centred. */
  caixa(linies, amplada) {
    const w = Math.min(this.w, amplada);
    const x = Math.floor((this.w - w) / 2);
    const dins = linies.flatMap((l) => (typeof l === "string" ? wrap(clean(l), w - 4) : [l]));
    this.b.caixa(x, this.y, w, dins.length + 2);
    dins.forEach((l, k) => this.b.put(x + Math.floor((w - llarg(l)) / 2), this.y + 1 + k, l));
    this.y += dins.length + 2;
  }
}

const accio = (acc, label, { i, text, ult, id, tag = "button", extra = {} } = {}) => ({
  g: `${acc || id || "x"}${i === undefined ? "" : "-" + i}`,
  tag,
  acc,
  i,
  label: clean(label),
  text,
  ult,
  id,
  ...extra,
});

const nomEnrere = () => T.enrere.replace(/^←\s*/, "");

/** Maryam's header of a turn: the avatar (inverse 力), her name and, if the engine allows it, «< Enrere >». */
function capcalera(c, v) {
  c.blank();
  c.b.put(0, c.y, KANJI, { i: true, f: true });
  c.b.put(3, c.y, clean(T.maryam));
  if (v.enrere) {
    const t = `< ${clean(nomEnrere())} >`;
    c.b.put(c.w - llarg(t), c.y, t, { a: accio("enrere", nomEnrere()) });
  }
  c.y++;
  c.blank();
}

/** The answers of a turn: 2 or more → radio rows, one → a button, as the modern look (screen.js esEnquesta). */
function respostes(c, llista, acc, { ult } = {}) {
  if (!llista.length) return;
  const un = llista.length === 1;
  llista.forEach((o, i) => {
    const text = dinsPla(o.text);
    if (o.apart && i) c.blank();
    const a = accio(acc, text, { i, text: clean(text), ult });
    if (un) c.boto(text, a);
    else c.radio(text, a, o.exemple);
  });
}

const ultima = (ps) => (ps.length ? ps[ps.length - 1] : "");

// ---------------------------------------------------------------------------------------------------------------
// One drawing per kind of view (screen.js vistaHTML)
// ---------------------------------------------------------------------------------------------------------------
function codiCol(c, nu) {
  if (!nu) {
    c.par(tp("codiTitol"));
    c.blank();
    c.par(tp("codiExplica"));
    c.blank();
  }
  c.boto(tp("copia"), accio("copia", tp("copia"), { id: "copia", extra: { disabled: true } }));
  c.blank();
}
const codiExtra = () =>
  `<textarea class="dos-codi" id="codi" readonly hidden rows="6" aria-label="${esc(T.codiTitol)}"></textarea>` +
  `<p class="dos-estat" id="copiat" role="status"></p>`;

function evolucio(c, v) {
  const { aconseguits, objectiu } = v.exits;
  c.par(tp("exTitol").toUpperCase());
  c.blank();
  if (!aconseguits.length) {
    c.par(tp("exBuit"));
    c.blank();
  }
  const det = (a) => {
    if (a.tipus === "forca") return a.n ? tp("exForcaAra", { n: a.n }) : tp("exForcaRecord", { n: a.record });
    if (a.tipus === "victoria") return tp("exVictoria", { n: a.n });
    if (a.tipus === "superacio") return tp("exSuperacio", { error: v.nomError || a.codi });
    if (a.tipus === "esforc") return tp("exEsforc", { min: a.min, max: a.max });
    return "";
  };
  for (const a of aconseguits) {
    c.par("* " + T["ex_" + a.tipus]);
    c.par(det(a), { sang: 2 });
    c.blank();
  }
  c.par("* " + T.ex_objectiu);
  c.par(tp("exObjectiu", { t: objectiu.total }), { sang: 2 });
  c.par(tp("exProgres", { fet: objectiu.fet, t: objectiu.total }), { sang: 2 });
  c.par(barra(objectiu.fet, objectiu.total, Math.min(c.w - 2, 20)), { sang: 2 });
  c.blank();
}

/** Maryam's block of a turn: her header, her paragraphs, a blank row. Returns the last paragraph (the `ult` of the turn's answers). */
function maryam(c, v, ...textos) {
  capcalera(c, v);
  const ps = paragrafs(...textos);
  c.pars(ps);
  c.blank();
  return ultima(ps);
}

/** The link to an activity: its label in brackets, then the button; without `returns` it opens in a new tab. */
function enllac(c, label, acc, href, text, returns) {
  if (label) {
    c.par(`[ ${label} ]`);
    c.blank();
  }
  const a = accio(acc, returns === false ? `${text} ${T.pestanyaNova}` : text, {
    tag: "a",
    extra: { href, ...(returns === false ? { target: "_blank", rel: "noopener" } : {}) },
  });
  c.boto(text, a);
  c.blank();
}

/** A question answered with two rows: yes (the given action and label) and «no» (back). */
function siNo(c, v, text, si, acc) {
  maryam(c, v, text);
  c.radio(si, accio(acc, si, { text: clean(si) }));
  c.radio(T.no, accio("torna", T.no, { text: clean(T.no) }));
  c.blank();
}

function dibuixaError(c, v) {
  maryam(c, v, T.errorCarrega);
  if (v.detall) {
    c.par(v.detall);
    c.blank();
  }
}

function dibuixaTorn(c, v) {
  const ult = maryam(c, v, v.text);
  respostes(c, v.opcions, "tria", { ult });
  c.blank();
}

function dibuixaEspera(c, v) {
  maryam(c, v, ...(v.returns ? [T.espera] : [T.esperaLlibre, T.hoHasFet]));
  enllac(c, v.label, "reobre", v.href, T.obreDeNou, v.returns);
  if (v.sensAnat || v.aviat || v.returns) {
    c.par(v.sensAnat ? T.esperaProva : v.aviat ? T.esperaAviat : T.siTancada);
    c.blank();
  }
  respostes(c, v.opcions, "anat");
  if (v.prova) {
    c.blank();
    c.par(T.prova);
    c.blank();
    respostes(c, v.prova, "prova");
  }
  c.blank();
}

/** The completion card of the end screen: the topic, the episode (or session) and one `[#]` per step done. */
function caixaEpisodi(c, ep) {
  const marques = Array.from({ length: ep.de }, (_, k) => (k < ep.n ? "[#]" : "[ ]")).join(" ");
  c.caixa([ep.tema.toUpperCase(), ep.simple ? tp("fiSessio", { n: ep.n }) : tp("fiEpisodi", { n: ep.n }), marques], 34);
}

function dibuixaFinal(c, v) {
  maryam(c, v, v.text);
  if (v.episodi) {
    caixaEpisodi(c, v.episodi);
    c.blank();
  }
  if (v.repte === "fet" || v.repte === "no") {
    c.par(v.repte === "fet" ? T.repteFet : T.repteNo);
    c.blank();
  }
  c.radio(T.veureExits, accio("exits", T.veureExits, { text: clean(T.veureExits) }));
  c.radio(T.unaMicaMes, accio("unaMes", T.unaMicaMes, { text: clean(T.unaMicaMes) }));
  c.blank();
  // «Copia el codi» on every end screen (as in screen.js); the reminder only when Maryam gives it
  if (v.recorda) {
    c.par(tp("recordaCodi", { docent: v.recorda.docent }));
    c.blank();
  }
  codiCol(c, true);
  c.extra = codiExtra();
  if (v.encallat) {
    c.par(tp("encallat", { docent: v.encallat }));
    c.blank();
  }
  if (v.repte === "pot") {
    c.boto(T.repteDemana, accio("repte", T.repteDemana));
    c.blank();
  }
}

function dibuixaCodi(c) {
  codiCol(c, false);
  c.boto(T.torna, accio("torna", T.torna));
  c.blank();
  c.extra = codiExtra();
}

function dibuixaExits(c, v) {
  maryam(c, v, T.exMissatge);
  evolucio(c, v);
  c.boto(T.torna, accio("torna", T.torna));
  c.blank();
}

/** The real form of the code's box, laid over the window (its text box is the one the student types in). */
const formulariCodi = (v) => {
  const desc = `entra-ajuda${v.error ? " entra-error" : ""}`;
  return (
    `<form id="dos-entra" class="dos-ctl" data-acc="envia" novalidate><label class="sr" for="entrada">${esc(T.entraTitol)}</label>` +
    `<input id="entrada" name="codi" type="text" value="${esc(v.valor || "")}" autocomplete="off" autocapitalize="characters" ` +
    `spellcheck="false" aria-describedby="${desc}">` +
    `<p class="sr" id="entra-ajuda">${esc(T.entraAjuda)}</p>` +
    (v.error ? `<p class="sr" id="entra-error" role="alert">${esc(T["codi_" + v.error])}</p>` : "") +
    `</form>`
  );
};

function dibuixaEntraCodi(c, v) {
  maryam(c, v, T.entraTitol);
  c.ctl(3, formulariCodi(v));
  c.blank();
  c.mut(T.entraAjuda);
  c.blank();
  if (v.error) {
    c.mut(T["codi_" + v.error]);
    c.blank();
  }
  c.boto(T.continua, accio(null, T.continua, { tag: "submit", id: "dos-envia" }));
  c.boto(T.torna, accio("torna", T.torna));
  c.blank();
}

const textBenvinguda = (v) =>
  T.holaDeNou +
  (v.millora ? "\n" + posaVars(T.millorat, v.millora) : "") +
  (v.dema ? "\n" + posaVars(T.quedat, { dema: v.dema }) : "") +
  (v.capitol ? "" : "\n" + T.aprenent);

/** A day as d/m/yyyy; anything else (a missing or damaged date) as «-». */
const diaCurt = (d) =>
  typeof d === "string" && d.length === 10 ? `${+d.slice(8, 10)}/${+d.slice(5, 7)}/${d.slice(0, 4)}` : "-";

function dibuixaCodiAntic(c, v) {
  const dies = { codi: diaCurt(v.codi), local: diaCurt(v.local) };
  siNo(c, v, posaVars(v.diferent ? T.codiDiferent : T.codiAntic, dies), T.usaCodi, "usaCodi");
}

/** One drawing per kind of view (screen.js `VISTES`): each draws into the column `c`; the HTML that goes under the window, if any, is `c.extra`. */
const DIBUIXOS = {
  carregant: (c, v) => {
    maryam(c, v, T.carregant);
  },
  error: dibuixaError,
  torn: dibuixaTorn,
  activitat: (c, v) => {
    maryam(c, v, v.text);
    enllac(c, v.label, "obre", v.href, T.somHi, v.returns);
  },
  espera: dibuixaEspera,
  final: dibuixaFinal,
  codi: dibuixaCodi,
  exits: dibuixaExits,
  entraCodi: dibuixaEntraCodi,
  benvinguda: (c, v) => {
    maryam(c, v, textBenvinguda(v));
    c.boto(T.comencem, accio("comencem", T.comencem));
    c.blank();
  },
  altra: (c, v) => {
    maryam(c, v, v.retorn ? T.altraRetorn : T.altra);
    c.boto(T.continuaAqui, accio("continuaAqui", T.continuaAqui));
    c.blank();
  },
  canviTema: (c, v) => siNo(c, v, posaVars(T.canviTema, { deTema: v.deTema }), T.siCanvia, "siCanvia"),
  segur: (c, v) => siNo(c, v, T.segur, T.siDeNou, "confirma"),
  codiAntic: dibuixaCodiAntic,
};

/**
 * The window of a view: { b: Buf of `cols` cells, ctls, extra }. Exported for tests/dos.js, which looks at the cells.
 * `rows`: the rows the screen has (the space between Maryam's paragraphs only when there are 30 or more).
 */
export function dibuixa(v, { cols = MAX_COLS, rows = 25 } = {}) {
  if (!Object.hasOwn(DIBUIXOS, v.tipus)) throw new Error(`dos: vista desconeguda ${v.tipus}`);
  const Wf = Math.min(cols - 4, MAX_FINESTRA);
  const c = new Col(Wf - 6, rows >= 30);
  DIBUIXOS[v.tipus](c, v);
  const alt = c.y + 2;
  const b = new Buf(cols, alt + 2);
  const x0 = Math.floor((cols - Wf) / 2);
  b.caixa(x0, 1, Wf, alt, clean(T.marca));
  b.blit(c.b, x0 + 3, 2);
  const ctls = c.ctls.map((k) => ({ ...k, x: k.x + x0 + 3, y: k.y + 2 }));
  return { b, ctls, extra: c.extra };
}

const ctlHTML = (k) =>
  k.html.replace('class="dos-ctl"', `class="dos-ctl" style="--x:${k.x};--y:${k.y};--w:${k.w};--h:${k.h}"`);

/** The window region of a view: what js/app.js puts in #torn. */
export function dosHTML(v, opcions = {}) {
  const { b, ctls, extra } = dibuixa(v, opcions);
  return (
    `<div class="dos-fin" id="missatge" tabindex="-1" role="group" aria-labelledby="dos-titol">` +
    filesHTML(b) +
    ctls.map(ctlHTML).join("") +
    `</div>` +
    extra
  );
}

// ---------------------------------------------------------------------------------------------------------------
// The rest of the screen: menu bar, day's line, status bar, the golden dialogs, «Obrint l'activitat…»
// ---------------------------------------------------------------------------------------------------------------
export const GRUPS = () => [T.grupFeina, T.grupAparenca, T.premiMaryam];

/** Items of each drop-down: [label, action, data-i, checked?]. */
export function elementsMenu(grup, { potCanviar = false, estil = "dos" } = {}) {
  if (grup === 0)
    return [
      [T.elMeuCodi, "elMeuCodi"],
      [T.carregaCodi, "carregaCodi"],
      ...(potCanviar ? [[T.canviaTema, "canviaTema"]] : []),
      [T.deNou, "deNou"],
    ];
  if (grup === 1)
    return [
      [`(${estil === "dos" ? "*" : " "}) ${T.estil_dos}`, "estilPantalla", 1],
      [`(${estil === "modern" ? "*" : " "}) ${T.estil_modern}`, "estilPantalla", 0],
    ];
  return [
    [T.premiKanjiNom, "premi", 0],
    [T.premiMaryamDos, "premi", 1],
  ];
}

/** Row 0: the menu bar (inverse), with the open group's drop-down under it. */
export function barraHTML({ cols, obert = null, potCanviar = false, estil = "dos" }) {
  const b = new Buf(cols, 1);
  for (let x = 0; x < cols; x++) b.f[0][x] = { c: " ", i: true, f: true };
  let x = 1;
  const posicions = [];
  GRUPS().forEach((g, k) => {
    const t = ` ${clean(g)} `;
    posicions.push(x);
    const a = { ...accio("dosMenu", g, { i: k }), expanded: obert === k };
    b.put(x, 0, t, { i: obert !== k, a });
    x += llarg(t) + 1;
  });
  const [nom, pro] = T.marca.split("-");
  const marca = `${clean(nom)} [${clean(pro)}] `;
  b.put(cols - llarg(marca), 0, marca, { i: true, f: true });
  let fila = filaHTML(b, 0, new Set());
  // aria-expanded and the drop-down's name on the group buttons
  GRUPS().forEach((g, k) => {
    fila = fila.replace(
      `data-acc="dosMenu" data-i="${k}"`,
      `data-acc="dosMenu" data-i="${k}" aria-haspopup="true" aria-expanded="${obert === k}" aria-controls="dos-menu"`
    );
  });
  let baixa = "";
  if (obert !== null) {
    const el = elementsMenu(obert, { potCanviar, estil });
    const w = Math.max(...el.map(([t]) => llarg(clean(t)))) + 6;
    const d = new Buf(w, el.length + 2);
    d.caixa(0, 0, w, el.length + 2);
    el.forEach(([t, acc, i], k) => {
      const a = accio(acc, t, { i });
      d.put(1, k + 1, (" " + clean(t)).padEnd(w - 2, " "), { a });
    });
    baixa = `<div class="dos-baixa" id="dos-menu" role="group" aria-label="${esc(GRUPS()[obert])}" style="--x:${posicions[obert]}">${filesHTML(d)}</div>`;
  }
  return `<div class="dos-r dos-barra-fila">${fila.replace(/^<div class="dos-r">/, "").replace(/<\/div>$/, "")}</div>${baixa}`;
}

/** The day's line under the bar: the topic, the bar `[####....]` and the minutes (nothing: an empty string). */
export function liniaHTML({ cols, tema = "", num = "", n = 0, de = 0 }) {
  if (!de && !tema) return "";
  const min = de ? clean(posaVars(T.progres, { n, de })) : "";
  const b = new Buf(cols, 0);
  const nom = clean(`${tema}${num ? " · " + num : ""}`).toUpperCase();
  if (!de) {
    for (const l of wrap(nom, cols - 2)) b.put(1, b.rows, l, { f: true });
    return `<div class="dos-linia-cos">${filesHTML(b)}</div>`;
  }
  const ample = Math.min(20, Math.max(10, cols - llarg(min) - 6));
  const bar = barra(n, de, ample - 2);
  const un = ` ${nom}${nom ? "  " : ""}${bar} ${min}`;
  if (llarg(un) <= cols) b.put(0, 0, un, { f: true });
  else {
    if (nom) b.put(0, b.rows, " " + nom, { f: true });
    b.put(0, b.rows, ` ${bar} ${min}`, { f: true });
  }
  return `<div class="dos-linia-cos" role="img" aria-label="${esc(posaVars(T.progres, { n, de }))}">${filesHTML(b)}</div>`;
}

/** The last rows: version and licence, then the status bar (inverse): the student's last answer and the hint. */
export function peuHTML({ cols, resposta = "" }) {
  const b = new Buf(cols, 0);
  const llic = clean(
    `${BETA ? posaVars(T.versio, { n: VERSIO }) + " · " : ""}© 2026 David Arso Civil · INS Miquel Tarradell · CC BY-NC-SA 4.0`
  );
  for (const l of wrap(llic, cols - 2)) b.put(1, b.rows, l, { f: true });
  for (const l of wrap(clean(T.dosLletra), cols - 2)) b.put(1, b.rows, l, { f: true });
  const estat = [];
  if (resposta) estat.push(clean(posaVars(T.dosTu, { resposta })));
  estat.push(clean(T.dosAjuda));
  const t = wrap(estat.join("  ·  "), cols - 2);
  for (const l of t) {
    const y = b.rows;
    b.put(0, y, " ".repeat(cols), { i: true, f: true });
    b.put(1, y, l, { i: true, f: true });
  }
  return filesHTML(b);
}

/** A golden dialog (0: 力, 1: Maryam) drawn as a window. `< Tanca >` closes it (action tancaPremi). */
export function premiHTML(i, cols) {
  const Wf = Math.min(cols - 4, 50);
  const c = new Col(Wf - 6, false);
  c.blank();
  c.pars([i === 0 ? T.premiKanjiTextDos : T.premiMaryamText]);
  c.blank();
  const tanca = T.capaTanca.replace(/\s*✕/, "");
  c.boto(tanca, accio("tancaPremi", tanca));
  c.blank();
  const b = new Buf(cols, 0);
  b.caixa(Math.floor((cols - Wf) / 2), 0, Wf, c.y + 2, clean(i === 0 ? T.premiKanjiNom : T.premiMaryamDos));
  b.blit(c.b, Math.floor((cols - Wf) / 2) + 3, 1);
  return `<div class="dos-fin" role="group" aria-labelledby="dos-titol-premi">${filesHTML(b).replace('id="dos-titol"', 'id="dos-titol-premi"')}</div>`;
}

/** «Obrint l'activitat…»: a small window with a bar `[#####.....]` (k of 10). */
export function obrintHTML(cols, k) {
  const Wf = Math.min(cols - 4, 36);
  const c = new Col(Wf - 6, false);
  c.blank();
  c.centrat(T.dosObrint);
  c.blank();
  c.centrat(barra(k, 10, 10));
  c.blank();
  // Only the dialog's own cells: the window underneath stays visible around it, as a DOS dialog does.
  const b = new Buf(Wf, 0);
  b.caixa(0, 0, Wf, c.y + 2, clean(T.marca));
  b.blit(c.b, 3, 1);
  const x0 = Math.floor((cols - Wf) / 2);
  return `<div class="dos-fin dos-dlg" role="status" style="margin-left:calc(var(--dos-w) * ${x0})">${filesHTML(b)}</div>`;
}

/** The grid for a viewport: scale 2 from 1100 px, 40 to 80 columns (js/ui/dosPantalla.js reads the window). */
export function mesuraGrid(amplada, alcada) {
  const s = amplada >= 1100 ? 2 : 1;
  const cols = Math.max(MIN_COLS, Math.min(MAX_COLS, Math.floor(amplada / (8 * s))));
  return { s, cols, rows: Math.max(25, Math.floor(alcada / (16 * s))) };
}
