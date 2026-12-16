#!/usr/bin/env python3
"""Draws the conversation graph of content/dialogs/primer-dia.json with Graphviz and embeds the SVG in
prototip/maqueta.html, between <!-- mapa:inici --> and <!-- mapa:fi -->. Called by prototip/construeix.py, which is
what to run after every change to the dialog. Needs `dot` (Graphviz). tests/maqueta.js fails if the map is stale."""
import json, re, subprocess, sys, html, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "prototip", "maqueta.html")

DIALEG = os.path.join(ROOT, "content", "dialogs", "primer-dia.json")

TEMES = os.path.join(ROOT, "content", "temes.json")

def opcions(n):
    """A turn's answers: a turn with `temes` has one per topic of content/temes.json (js/engine/conversation.js opcions)."""
    if "temes" in n:
        return [{"text": t["titol"], "to": n["temes"]["to"]} for t in json.load(open(TEMES, encoding="utf8"))["temes"]]
    return n.get("options", [])

def graf():
    """The conversation graph in the simple shape used below: {id: {t, x, o: [[text, to]], act: {l, r: [[sim, to]]}}}.
    A plan step (the level test, pas "prova") is drawn as an activity: the chosen topic's."""
    D = json.load(open(DIALEG, encoding="utf8"))
    G = {}
    for k, n in D["nodes"].items():
        if n["type"] in ("activity", "pla"):
            l = n["activity"].get("label", "") if n["type"] == "activity" else "La prova del tema triat"
            G[k] = {"t": "act", "x": n["text"], "act": {"l": l, "r": [[r["sim"], r["to"]] for r in n["results"]]}}
        else:
            G[k] = {"t": n["type"], "x": n["text"], "o": [[o["text"], o["to"]] for o in opcions(n)]}
    return G

def net(t):
    t = re.sub(r"\\[bu]", "", t or ""); t = re.sub(r"\\n\n?|\n", " ", t)
    return re.sub(r"\s+", " ", t).strip()

def talla(t, ample, linies):
    paraules, out, cur = net(t).split(" "), [], ""
    for w in paraules:
        if len(cur) + len(w) + 1 > ample and cur:
            out.append(cur); cur = w
        else:
            cur = (cur + " " + w).strip()
    out.append(cur)
    if len(out) > linies:
        out = out[:linies]; out[-1] = out[-1][: ample - 1] + "…"
    return out

# Branches (clusters). A node not listed falls into «Altres».
BRANQUES = [
    ("Començament", ["inici", "docent", "triaTema", "provaNivell", "seguim", "cursNou"]),
    ("Llenguatge algebraic", ["lletres", "actTraduir", "retTraduir"]),
    ("Problemes", ["prob", "actProb", "probBe", "probQue", "probPlant", "probRes"]),
    ("Equacions", ["eq", "actEq", "eqBe", "eqFalsa", "actRepas", "repasBe", "diagT", "diagS", "diagP", "actTransp", "transpMal",
                   "pracBe", "actPar", "parBe", "parMal", "actRestaNeg", "restaMal"]),
    ("Equacions d'un pas", ["unpas", "llibre", "actUnPas", "actUnPasEx", "unpasBe", "unpasMal"]),
    ("Tancament", ["obert", "pocs", "tancament", "fi"]),
]

def dot_src(G):
    q = lambda s: '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'
    L = ['digraph G {', 'rankdir=TB; nodesep=0.25; ranksep=0.45; newrank=true; bgcolor="transparent";',
         'node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=10, margin="0.10,0.05", penwidth=1.3];',
         'edge [fontname="Helvetica", fontsize=8.5, arrowsize=0.6, penwidth=1.1, color="#5b6560", fontcolor="#5b6560"];']
    vist = set()
    for i, (nom, ids) in enumerate(BRANQUES):
        ids = [x for x in ids if x in G]; vist.update(ids)
        L.append(f'subgraph cluster_{i} {{ label={q(nom)}; fontname="Helvetica"; fontsize=12; style="rounded,dashed"; class="br";')
        L += [nd(G, x, q) for x in ids]
        L.append("}")
    resta = [x for x in G if x not in vist]
    if resta:
        L.append('subgraph cluster_x { label="Altres"; fontname="Helvetica"; fontsize=12; style="rounded,dashed"; class="br";')
        L += [nd(G, x, q) for x in resta]; L.append("}")
    arestes = []
    for k, n in G.items():
        if n["t"] == "act":
            arestes += [(k, r[1], f"{k}-r{i}", talla(r[0], 26, 2), "ed res") for i, r in enumerate(n["act"]["r"])]
        else:
            arestes += [(k, o[1], f"{k}-o{i}", talla(o[0], 24, 2), "ed") for i, o in enumerate(n.get("o", []))]
    D = json.load(open(DIALEG, encoding="utf8"))
    # Turns reached from the defaults, not from an edge (a return that matches nothing; too few questions): say so
    for clau, etiqueta in (("noMatch", "resultat que\nno encaixa"), ("pocs", "massa pocs\nexercicis")):
        desti = D["defaults"].get(clau, {}).get("to")
        if desti in G and desti != "tancament":
            L.append(f'"{clau}-stub" [shape=plain, style="", label="{etiqueta}", fontsize=8.5, class="stub"];')
            L.append(f'"{clau}-stub" -> {q(desti)} [style=dashed];')
    for de, a, clau, lab, cl in arestes:
        if a == "@activitat":
            st = "t-" + clau
            L.append(f'{q(st)} [id={q("s-"+clau)}, class="stub", shape=plain, style="", label="→ l\'activitat d\'abans", fontsize=8.5];')
            a = st
        elif a == "tancament" and de != "tancament":
            st = "t-" + clau
            L.append(f'{q(st)} [id={q("s-"+clau)}, class="stub", shape=plain, style="", label="→ tancament", fontsize=8.5];')
            a = st
        L.append(f'{q(de)} -> {q(a)} [id={q("e-"+clau)}, class={q(cl)}, label={q(chr(10).join(lab))}];')
        if a.startswith("t-"):
            L.append(f'{q(a)} -> "tancament" [style=invis, weight=0];')
    L.append("}")
    return "\n".join(L)

def nd(G, k, q):
    n = G[k]; tipus = {"say": "say", "choose": "choose", "self": "choose", "act": "act", "end": "end"}[n["t"]]
    text = n["act"]["l"].split(" · ")[0] if n["t"] == "act" else n.get("x", "")
    lab = "\n".join([k] + talla(text, 26, 2))
    color = {"say": '"#e7f3ec"', "choose": '"white"', "act": '"#fbf1df"', "end": '"#14181a", fontcolor="white"'}[tipus]
    return f'{q(k)} [id={q("n-"+k)}, class={q("nd "+tipus)}, label={q(lab)}, fillcolor={color}, color="#5b6560", tooltip={q(net(n.get("x","")))}];'

def main():
    G = graf()
    svg = subprocess.check_output(["dot", "-Tsvg"], input=dot_src(G).encode()).decode()
    svg = svg[svg.index("<svg"):]
    svg = re.sub(r'<svg width="[^"]*" height="[^"]*"', '<svg id="mapaSvg" role="img" aria-label="Mapa del graf de la conversa"', svg, count=1)
    svg = re.sub(r"<!--.*?-->\n?", "", svg, flags=re.S)
    s = open(PAGE, encoding="utf8").read()
    a, b = "<!-- mapa:inici -->", "<!-- mapa:fi -->"
    i, j = s.index(a) + len(a), s.index(b)
    s = s[:i] + "\n" + svg.strip() + "\n" + s[j:]
    open(PAGE, "w", encoding="utf8").write(s)
    print(f"Mapa: {len(G)} torns dibuixats.")

if __name__ == "__main__":
    main()
