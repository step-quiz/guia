// Static check of the clickable mock (prototip/maqueta.html), built by prototip/construeix.py:
// the script parses and never uses «claude» as an identifier, the embedded dialog, resources and topics are exact
// copies of content/dialogs/primer-dia.json, content/resources.json and content/temes.json, and the embedded map has
// one box per turn and one arrow per option (a turn with `temes`: one per topic) or result.
// The dialog itself (reachability, skills, codes) is checked by tests/dialogs.js.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "prototip", "maqueta.html"), "utf8");
const D = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "dialogs", "primer-dia.json"), "utf8"));
const err = [];

const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new Function(js); // syntax check only
if (/\b(let|const|var|function)\s+claude\b/.test(js)) err.push("«claude» used as an identifier");

const emb = html.match(/<script type="application\/json" id="dialeg">([\s\S]*?)<\/script>/);
if (!emb) err.push("the page has no embedded dialog");
else if (JSON.stringify(JSON.parse(emb[1])) !== JSON.stringify(D))
  err.push("the dialog embedded in the page is not the one in content/dialogs: run «python3 prototip/construeix.py»");
if (!/<script type="application\/json" id="titols">/.test(html)) err.push("the page has no embedded skill titles");
const rec = html.match(/<script type="application\/json" id="recursos">([\s\S]*?)<\/script>/);
const R = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "resources.json"), "utf8"));
if (!rec || JSON.stringify(JSON.parse(rec[1])) !== JSON.stringify(R))
  err.push("the resources embedded in the page are not content/resources.json: run «python3 prototip/construeix.py»");
const tem = html.match(/<script type="application\/json" id="temes">([\s\S]*?)<\/script>/);
const TM = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "temes.json"), "utf8"));
if (!tem || JSON.stringify(JSON.parse(tem[1])) !== JSON.stringify(TM))
  err.push("the topics embedded in the page are not content/temes.json: run «python3 prototip/construeix.py»");

const ids = (re) => [...html.matchAll(re)].map((m) => m[1].replace(/&#45;/g, "-"));
const mapN = new Set(ids(/<g id="n(?:&#45;|-)([^"]+)" class="node/g));
const mapE = new Set(ids(/<g id="e(?:&#45;|-)([^"]+)" class="edge/g));
const N = D.nodes;
const keys = Object.entries(N).flatMap(([k, n]) =>
  n.type === "activity" || n.type === "pla"
    ? n.results.map((r, i) => k + "-r" + i)
    : (n.temes ? TM.temes : n.options || []).map((o, i) => k + "-o" + i));
if (mapN.size !== Object.keys(N).length || Object.keys(N).some((k) => !mapN.has(k)) || mapE.size !== keys.length || keys.some((k) => !mapE.has(k)))
  err.push("the map is out of date: run «python3 prototip/construeix.py»");

if (err.length) { console.error(err.map((e) => "✗ " + e).join("\n")); process.exit(1); }
console.log(`Maqueta correcta: ${Object.keys(N).length} torns, el diàleg i el mapa estan al dia.`);
