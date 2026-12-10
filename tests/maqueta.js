// Static check of the clickable mock (prototip/maqueta.html): the script parses, every edge points to an
// existing node, every node is reachable from «inici» and every node can reach «fi».
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "prototip", "maqueta.html"), "utf8");
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new Function(js); // syntax check only
if (/\b(let|const|var|function)\s+claude\b/.test(js)) throw new Error("«claude» used as an identifier");
const src = js.slice(js.indexOf("const G={") + 8, js.indexOf("\n};", js.indexOf("const G={")) + 2);
const SQ = "", RP = "", LB = "";
const G = eval("(" + src + ")");
const out = n => (n.t === "act" ? n.act.r.map(r => r[1]).concat("tancament") : (n.o || []).map(o => o[1]));
const err = [];
for (const [k, n] of Object.entries(G)) for (const t of out(n)) if (!G[t]) err.push(`${k} → ${t} (no existeix)`);
const seen = new Set(["inici"]), st = ["inici"];
while (st.length) for (const t of out(G[st.pop()])) if (G[t] && !seen.has(t)) { seen.add(t); st.push(t); }
for (const k of Object.keys(G)) if (!seen.has(k)) err.push(`${k}: inabastable`);
const ok = new Set(["fi"]); let ch = true;
while (ch) { ch = false; for (const [k, n] of Object.entries(G)) if (!ok.has(k) && out(n).some(t => ok.has(t))) { ok.add(k); ch = true; } }
for (const k of Object.keys(G)) if (!ok.has(k)) err.push(`${k}: no arriba a «fi»`);
// The embedded map (prototip/mapa.py) must be in step with G: one box per node, one arrow per option or result.
const ids = re => [...html.matchAll(re)].map(m => m[1].replace(/&#45;/g, "-"));
const mapN = new Set(ids(/<g id="n(?:&#45;|-)([^"]+)" class="node/g)), mapE = new Set(ids(/<g id="e(?:&#45;|-)([^"]+)" class="edge/g));
const keys = Object.entries(G).flatMap(([k, n]) => n.t === "act" ? n.act.r.map((r, i) => k + "-r" + i) : (n.o || []).map((o, i) => k + "-o" + i));
if (mapN.size !== Object.keys(G).length || Object.keys(G).some(k => !mapN.has(k)) || mapE.size !== keys.length || keys.some(k => !mapE.has(k)))
  err.push("el mapa no està al dia: executa «python3 prototip/mapa.py»");
if (err.length) { console.error(err.join("\n")); process.exit(1); }
console.log(`Maqueta correcta: ${Object.keys(G).length} torns, tots abastables i tots arriben a «fi».`);
