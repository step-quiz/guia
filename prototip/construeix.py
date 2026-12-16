#!/usr/bin/env python3
"""Builds prototip/maqueta.html from content/dialogs/primer-dia.json. Run from the repo root after every change
to the dialog:
    python3 prototip/construeix.py
1. Embeds the dialog, content/resources.json and content/temes.json, unchanged, between <!-- dialeg:inici --> and
   <!-- dialeg:fi -->, as <script type="application/json" id="dialeg">, id="recursos" and id="temes" (plus the skill
   titles, id="titols"). The page builds its graph from them: the topics are the answers of «Quin tema vols
   millorar?» (`temes`) and give the level test its words.
2. Redraws the map (prototip/mapa.py, needs Graphviz `dot`).
tests/maqueta.js fails if the page holds a different copy of the dialog or a stale map."""
import json, os
import mapa

def main():
    D = json.load(open(mapa.DIALEG, encoding="utf8"))
    dades = json.dumps(D, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    s = open(mapa.PAGE, encoding="utf8").read()
    a, b = "<!-- dialeg:inici -->", "<!-- dialeg:fi -->"
    i, j = s.index(a) + len(a), s.index(b)
    # Student-facing titles of the skills the dialog may touch, for the «Què pensa la Maryam» panel.
    sk = {x["id"]: x for x in json.load(open(os.path.join(mapa.ROOT, "content", "skills.json"), encoding="utf8"))["skills"]}
    dins, pila = set(), list(D["skills"])
    while pila:
        x = pila.pop()
        if x in sk and x not in dins:
            dins.add(x); pila += sk[x]["prereq"]
    R = json.load(open(os.path.join(mapa.ROOT, "content", "resources.json"), encoding="utf8"))
    TM = json.load(open(os.path.join(mapa.ROOT, "content", "temes.json"), encoding="utf8"))
    temes = json.dumps(TM, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    recursos = json.dumps(R, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    titols = json.dumps({x: sk[x]["title"] for x in sorted(dins)}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    s = (s[:i] + '<script type="application/json" id="dialeg">' + dades + "</script>"
         + '<script type="application/json" id="titols">' + titols + "</script>"
         + '<script type="application/json" id="recursos">' + recursos + "</script>"
         + '<script type="application/json" id="temes">' + temes + "</script>" + s[j:])
    open(mapa.PAGE, "w", encoding="utf8").write(s)
    print(f"Diàleg: {len(D['nodes'])} torns incrustats.")
    mapa.main()

if __name__ == "__main__":
    main()
