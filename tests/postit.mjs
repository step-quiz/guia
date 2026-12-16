/**
 * tests/postit.mjs — «Quin tema vols millorar?» as a cloud of post-its (js/ui/postit.js): the handwriting of every
 * topic's example, the day's colours and placement, escaping, and that the view asks for the cloud only for topics.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { escriuMa, exempleBo, colors, postits, GIR, MOU } from "../js/ui/postit.js";
import { vistaHTML as render } from "../js/ui/screen.js";

const temes = JSON.parse(readFileSync(new URL("../content/temes.json", import.meta.url), "utf8")).temes;
let n = 0;
const ok = (cond, msg) => {
  assert.ok(cond, msg);
  n++;
};

// every example reads, with no mark left over
for (const t of temes) {
  ok(exempleBo(t.exemple), `${t.id}: exemple`);
  const h = escriuMa(t.exemple);
  ok(!/\\/.test(h) && !/[{}]/.test(h.replace(/<span class="clau" aria-hidden="true">\{<\/span>/, "")), `${t.id}: marks read`);
}
ok(escriuMa("2/3 + 1/4").split('class="fr"').length === 3, "two fractions");
ok(escriuMa("2x + y = 7 ; x − y = 2").includes('class="sis"') && escriuMa("2x + y = 7 ; x − y = 2").split('class="lin"').length === 3, "a system: a brace and two lines");
const pct = escriuMa("El 20% de 80 =\\br \\frac{20 \\cdot 80}{100} = \\cdots");
ok(pct.split('class="lin"').length === 3 && pct.includes("<span>20 · 80</span><span>100</span>") && pct.includes("⋯"), "\\br, \\frac, \\cdot, \\cdots");
ok(escriuMa("<b>1/2</b>").includes("&lt;") && !escriuMa("<b>x</b>").includes("<b>"), "escaped");
ok(!exempleBo("\\sqrt{2}") && !exempleBo("") && exempleBo("3x + 5 = 20"), "exempleBo refuses unknown marks and nothing");

// colours: orange then green, the same all day, another day another shade
const [a, b] = colors("2027-01-11");
const to = (c) => Number(/hsl\((\d+)/.exec(c)[1]);
ok(to(a) >= 32 && to(a) <= 48 && to(b) >= 95 && to(b) <= 125, "orange and green");
ok(colors("2027-01-11").join() === `${a},${b}` && colors("2027-01-12").join() !== `${a},${b}`, "one shade a day");

// placement: within the bounds, the same for the same day, in reading order
const llista = temes.map((t) => ({ text: t.titol, exemple: t.exemple }));
const h1 = postits(llista, "2027-01-11");
ok(h1 === postits(llista, "2027-01-11") && h1 !== postits(llista, "2027-01-12"), "the same cloud all day");
const girs = [...h1.matchAll(/--gir:(-?[\d.]+)deg;--dx:(-?[\d.]+)px;--dy:(-?[\d.]+)px/g)];
ok(girs.length === temes.length && girs.every(([, g, x, y]) => Math.abs(g) <= GIR && Math.abs(x) <= MOU && Math.abs(y) <= MOU), "small turns and moves");
ok(temes.every((t, i) => h1.indexOf(`data-i="${i}"`) < h1.indexOf(`data-i="${i + 1}"`) || i === temes.length - 1), "reading order");
ok([...h1.matchAll(/data-acc="tria"/g)].length === temes.length, "one choice a topic");

// the screen: the cloud only when the view says so
const v = { tipus: "torn", text: "Quin tema vols millorar?", opcions: llista, enrere: false };
ok(!render(v).includes("postit") && render({ ...v, nuvol: "2027-01-11" }).includes('class="opcions nuvol"'), "screen: the cloud only with nuvol");

console.log(`Núvol de temes correcte: ${temes.length} post-its, ${n} comprovacions.`);
