/**
 * js/voice/narrator.js — how Maryam's words are shown (ARCHITECTURE.md §2, §6). Phase 1: the text comes from the
 * dialog or from templates.ca.js; this module only renders it. Pure (no DOM): strings in, HTML strings out.
 *
 * Marks in the texts (the same as in the mock, prototip/maqueta.html, function fmt):
 *   \n  (or a real line break) → a new line; "\n" followed by a real line break counts once
 *   \b … \b → bold      \u … \u → underline      (each mark switches on and off; they may combine)
 *   \m … \m → maths written on a piece of squared paper (span.quad, css/guia.css): «com \m3x − 4 = x + 6\m, què»
 * Everything else is escaped: a text can never inject markup.
 */
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );

/** Maryam's text with its marks, as safe HTML. */
export function html(text) {
  let b = false,
    u = false,
    m = false,
    out = "";
  for (const p of String(text ?? "").split(/(\\[nbum]\n?|\n)/)) {
    if (p === "\\b" || p === "\\b\n") {
      b = !b;
      if (p.length > 2) out += "<br>";
    } else if (p === "\\u" || p === "\\u\n") {
      u = !u;
      if (p.length > 2) out += "<br>";
    } else if (p === "\\m" || p === "\\m\n") {
      m = !m;
      if (p.length > 2) out += "<br>";
    } else if (p === "\\n" || p === "\\n\n" || p === "\n") out += "<br>";
    else if (p) {
      let t = esc(p);
      if (u) t = `<u>${t}</u>`;
      if (b) t = `<strong>${t}</strong>`;
      if (m) t = `<span class="quad">${t}</span>`;
      out += t;
    }
  }
  return out;
}

/** The same text without marks (for a page title or a label). */
export const pla = (text) =>
  String(text ?? "")
    .replace(/\\[bum]/g, "")
    .replace(/\\n\n?|\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** A template with its {variables} filled in; the values are escaped, the template is trusted. */
export function omple(plantilla, vars = {}) {
  return String(plantilla).replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(vars, k) ? esc(vars[k]) : m));
}

/** {name} filled in from vars, as plain text (for textContent: nothing is escaped; `omple` escapes). */
export const posaVars = (t, vars) =>
  String(t).replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));
