#!/usr/bin/env python3
"""subgrafs.py — each persona's own sub-graph of Maryam's conversation (mc.json from aran.mjs): the turns it reaches
in at least NMIN of its visits and the steps between turns it takes in at least AMIN of them, coloured by how often
(per visit). One SVG per persona and phase: t1 = the first season, despres = after it. Writes subgrafs.json."""
import json, re, subprocess
from mapa import ETIQ, norm

NMIN, AMIN = 0.03, 0.03
o = json.load(open("mc.json"))

def color(f):
    # violet heat, the project's accent (css/guia.css --v #6D28D9) on white
    if f >= 0.9: return "#6D28D9", "white"
    if f >= 0.5: return "#9B7BEA", "white"
    if f >= 0.2: return "#D8CDF3", "#141217"
    if f >= 0.08: return "#EFE8FF", "#141217"
    return "white", "#5E5868"

out = {}
for nom, g in o["grafs"].items():
    out[nom] = {}
    for fase in ("t1", "despres"):
        gf = g[fase]
        if not gf["visites"]:
            out[nom][fase] = None
            continue
        nf, af = {}, {}
        for k, v in gf["nodes"].items():
            c = norm(k)
            nf[c] = max(nf.get(c, 0), v)
        for k, v in gf["arestes"].items():
            a, b = (norm(x) for x in k.split(">"))
            if a != b:
                af[(a, b)] = af.get((a, b), 0) + v
        keep = {c for c, v in nf.items() if v >= NMIN}
        # a turn with no step drawn to or from it only clutters the drawing
        amb = {x for (a, b), v in af.items() if v >= AMIN and a in keep and b in keep for x in (a, b)}
        keep = {c for c in keep if c in amb}
        L = ["digraph G {",
             ' graph [rankdir=TB, nodesep=0.22, ranksep=0.26, bgcolor="transparent", fontname="Helvetica"];',
             ' node [shape=box, style="rounded,filled", color="#111014", fontname="Helvetica", fontsize=10, margin="0.08,0.04", penwidth=1.1];',
             ' edge [color="#6f6880", arrowsize=0.5];']
        for c in sorted(keep):
            f = nf[c]
            bg, ink = color(f)
            dash = ',dashed' if f < 0.08 else ''
            pc = f"{round(100 * min(f, 1))} %"
            L.append(f' "{c}" [label="{ETIQ.get(c, c)}\\n{pc}", fillcolor="{bg}", fontcolor="{ink}", style="rounded,filled{dash}"];')
        for (a, b), v in sorted(af.items()):
            if v >= AMIN and a in keep and b in keep:
                L.append(f' "{a}" -> "{b}" [penwidth={0.5 + 2.2 * min(v, 1.2):.2f}];')
        L.append("}")
        svg = subprocess.run(["dot", "-Tsvg"], input="\n".join(L), capture_output=True, text=True, check=True).stdout
        svg = re.sub(r"<!--.*?-->", "", svg[svg.index("<svg"):], flags=re.S)
        svg = re.sub(r'\s(id|class)="[^"]*"', "", svg)  # no ids: five maps live in one page
        svg = re.sub(r"<title>.*?</title>", "", svg)
        out[nom][fase] = {"visites": gf["visites"], "svg": svg}
        print(nom, fase, len(keep), "torns", len(svg), "bytes")
json.dump(out, open("subgrafs.json", "w"), ensure_ascii=False)
