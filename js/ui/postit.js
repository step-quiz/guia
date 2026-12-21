/**
 * js/ui/postit.js — «Quin tema vols millorar?» as a cloud of post-its (David's decision): each topic a note with its
 * title and its example (content/temes.json `exemple`) in handwriting. Pure: strings in, an HTML string out.
 *
 * The notes keep reading order (rows, like a text), each moved and turned a little at random, never so much that a
 * title is hard to read or to count. Two colours alternate topic by topic, orange and green; both change a little
 * every day (the day of the session, so one day looks the same all day long).
 *
 * The example's handwriting: `\br` breaks the line, `\frac{a}{b}` and `a/b` are fractions, `\cdot` is ·, `\cdots` is
 * ⋯, and «;» splits a system's equations (drawn with a brace). tests/temes.js checks every example against it.
 */
import { esc } from "../voice/narrator.js?v=132";

// how far a note may turn (degrees) and move (px)
export const GIR = 3;
export const MOU = 8;

const FRACCIO = /(\\frac\{[^{}]*\}\{[^{}]*\}|[^\s/]+\/[^\s/]+)/;

function linia(s) {
  let out = "";
  for (const part of s.split(FRACCIO)) {
    const m = /^\\frac\{([^{}]*)\}\{([^{}]*)\}$/.exec(part) || /^([^\s/]+)\/([^\s/]+)$/.exec(part);
    if (m) out += `<span class="fr"><span>${esc(m[1].trim())}</span><span>${esc(m[2].trim())}</span></span>`;
    else out += esc(part.replace(/ {2,}/g, " "));
  }
  return `<span class="lin">${out}</span>`;
}

export function escriuMa(text) {
  const net = String(text ?? "")
    .replace(/\\cdots/g, "⋯")
    .replace(/\\cdot/g, "·");
  let out = "";
  for (const tros of net.split(/\\br/)) {
    const eqs = tros
      .split(";")
      .map((x) => x.trim())
      .filter(Boolean);
    if (eqs.length > 1)
      out += `<span class="sis"><span class="clau" aria-hidden="true">{</span><span class="ll">${eqs.map(linia).join("")}</span></span>`;
    else if (eqs.length) out += linia(eqs[0]);
  }
  return out;
}

// what an example may hold once its marks are read: no backslash, no brace left over
export const exempleBo = (text) =>
  typeof text === "string" &&
  text.trim() !== "" &&
  !/[\\{}]/.test(text.replace(/\\frac\{[^{}]*\}\{[^{}]*\}/g, "").replace(/\\cdots|\\cdot|\\br/g, ""));

// a number in [0, 1) from a text and a counter: the same day gives the same cloud
function atzar(llavor, k) {
  let h = 2166136261;
  for (const c of `${llavor}#${k}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 100000) / 100000;
}

const hsl = (to, sat, llum) => `hsl(${to.toFixed(0)} ${sat.toFixed(0)}% ${llum.toFixed(0)}%)`;

// the day's two colours: around a light yellow-brown-orange, and around a light green
export function colors(day) {
  const r = (k) => atzar(`color${day}`, k);
  return [hsl(32 + r(1) * 16, 78 + r(2) * 14, 79 + r(3) * 7), hsl(95 + r(4) * 30, 45 + r(5) * 20, 78 + r(6) * 7)];
}

// llista: [{ text, exemple }], in the order of the options shown (data-i = index)
export function postits(llista, day) {
  const [a, b] = colors(day);
  const notes = llista.map((o, i) => {
    const r = (k) => atzar(`${day}`, i * 3 + k) * 2 - 1;
    const estil = `--gir:${(r(0) * GIR).toFixed(2)}deg;--dx:${(r(1) * MOU).toFixed(1)}px;--dy:${(r(2) * MOU).toFixed(1)}px`;
    return (
      `<button type="button" class="postit" data-acc="tria" data-i="${i}" style="${estil}" aria-label="${esc(o.text)}">` +
      `<span class="titol">${esc(o.text)}</span><span class="ma">${escriuMa(o.exemple)}</span></button>`
    );
  });
  return `<div class="opcions nuvol" style="--postit-a:${a};--postit-b:${b}">${notes.join("")}</div>`;
}
