#!/usr/bin/env python3
"""mapa.py — the map of Maryam's conversation as the Aran-k personas walk it (mc.json from aran.mjs).
Draws every turn seen in the simulation and every step between two turns that at least one persona takes in at
least MIN of its visits, laid out by Graphviz, and writes mapa.svg plus mapa-ids.json (turn -> svg id) so that a
page can colour the same map for each persona."""
import json, re, subprocess, sys

MIN = float(sys.argv[1]) if len(sys.argv) > 1 and __name__ == "__main__" else 0.02
o = json.load(open("mc.json"))

ETIQ = {
    "benvinguda": "Hola de nou!",
    "espera": "Espera · «Les he\\nfet totes bé»",
    "primer-dia:inici": "Hola! Sóc\\nla Maryam",
    "primer-dia:curs": "Quin curs fas?",
    "primer-dia:docent": "Professor o\\nprofessora?",
    "primer-dia:actZero": "Prova de nivell\\n(fins a 10 eq.)",
    "primer-dia:z": "Autoavaluació\\nz1–z5",
    "primer-dia:tancament": "Com t'ha anat?\\n(primer dia)",
    "primer-dia:fi": "Fi (primer dia)",
    "capitol:hola": "Continuem la\\ntemporada",
    "capitol:aturada": "Fa dies que no…\\nCom ho vols fer?",
    "capitol:reinici": "Tanquem la\\ntemporada",
    "capitol:fiReinici": "Fins aviat!",
    "capitol:temps": "Quanta estona?",
    "capitol:final": "Prova final",
    "capitol:acabada": "Temporada\\nacabada!",
    "capitol:desvia": "Tanda del\\nprerequisit",
    "capitol:desviaBe": "T'ha sortit bé",
    "capitol:desviaMal": "Encara costa",
    "capitol:desvia2": "Una altra tanda\\n(prerequisit)",
    "capitol:baixa": "Tornem al\\npas d'abans",
    "capitol:baixaBe": "Et surt bé",
    "capitol:baixaMal": "Ens quedem\\nen aquest pas",
    "capitol:comprova": "Comprovem\\nel prerequisit",
    "capitol:comprovaBe": "Això et surt bé",
    "capitol:comprovaMal": "Uns quants dies\\nde prerequisit",
    "capitol:triaDia": "Repàs o\\npas nou?",
    "capitol:repasAra": "Repàs ara",
    "capitol:repasAraBe": "Repàs: 3/3",
    "capitol:repasAraMig": "Repàs: 2/3",
    "capitol:repasAraMal": "Repàs: ≤1/3",
    "capitol:prioritat": "Equacions o\\nllenguatge?",
    "capitol:problemes": "Vols fer\\nproblemes?",
    "capitol:acompanyaAbans": "Llenguatge\\nalgebraic (abans)",
    "capitol:veure": "Mira com es resol\\n(pas nou)",
    "capitol:practica": "Tanda del pas",
    "capitol:be": "Molt bé! Aquest\\npas ja et surt",
    "capitol:seguent": "Tanda del\\npas següent",
    "capitol:beSeguent": "Fantàstic!",
    "capitol:provat": "Bon intent!",
    "capitol:consolida": "Full de repàs",
    "capitol:practica2": "Una altra tanda",
    "capitol:reveure": "Mira com es resol\\n(de nou)",
    "capitol:malament": "«Et mostro un\\nexemple resolt»",
    "capitol:repeteix": "Torna-ho a provar",
    "capitol:deixem": "Ho deixem\\nper avui",
    "capitol:rapida": "Ha anat molt\\nde pressa",
    "capitol:acompanyaDespres": "Llenguatge\\nalgebraic (després)",
    "capitol:repas": "Repàs espaiat\\n(3 eq.)",
    "capitol:repasBe": "Repàs: 3/3",
    "capitol:repasMig": "Repàs: 2/3",
    "capitol:repasMal": "Repàs: ≤1/3",
    "capitol:tancament": "Com t'ha anat?",
    "capitol:dades": "N'has fet bé\\nX de Y",
    "capitol:fi": "Fi de la sessió",
}
GRUPS = [
    ("arribada", "Arribada", ["benvinguda", "primer-dia:inici", "primer-dia:curs", "primer-dia:docent", "capitol:hola", "capitol:aturada", "capitol:reinici", "capitol:fiReinici", "capitol:temps"]),
    ("prova", "Prova de nivell", ["primer-dia:actZero", "primer-dia:z", "espera", "capitol:final", "capitol:acabada"]),
    ("tria", "Preguntes del dia", ["capitol:triaDia", "capitol:repasAra", "capitol:repasAraBe", "capitol:repasAraMig", "capitol:repasAraMal", "capitol:prioritat", "capitol:problemes", "capitol:acompanyaAbans"]),
    ("desvia", "Quan un pas s'encalla", ["capitol:desvia", "capitol:desviaBe", "capitol:desviaMal", "capitol:desvia2", "capitol:baixa", "capitol:baixaBe", "capitol:baixaMal", "capitol:comprova", "capitol:comprovaBe", "capitol:comprovaMal"]),
    ("pas", "El pas del dia", ["capitol:veure", "capitol:practica", "capitol:be", "capitol:seguent", "capitol:beSeguent", "capitol:provat", "capitol:consolida", "capitol:practica2", "capitol:reveure", "capitol:malament", "capitol:repeteix", "capitol:deixem", "capitol:rapida"]),
    ("tanca", "Tancament", ["capitol:acompanyaDespres", "capitol:repas", "capitol:repasBe", "capitol:repasMig", "capitol:repasMal", "capitol:tancament", "capitol:dades", "capitol:fi", "primer-dia:tancament", "primer-dia:fi"]),
]

def norm(c):
    return "primer-dia:z" if re.fullmatch(r"primer-dia:z\d", c) else c

def sid(c):
    return "n-" + re.sub(r"[^A-Za-z0-9]", "-", c)

if __name__ == "__main__":
    nodes, freq = set(), {}
    for nom, g in o["grafs"].items():
        for fase in ("t1", "despres"):
            for k in g[fase]["nodes"]:
                nodes.add(norm(k))
            for k, v in g[fase]["arestes"].items():
                a, b = (norm(x) for x in k.split(">"))
                if a == b:
                    continue
                freq[(a, b)] = max(freq.get((a, b), 0), v)

    lines = [
        "digraph G {",
        ' graph [rankdir=TB, nodesep=0.18, ranksep=0.32, fontname="Helvetica", fontsize=11, bgcolor="transparent", newrank=true, compound=true];',
        ' node [shape=box, style="rounded,filled", fillcolor="white", color="#111014", fontname="Helvetica", fontsize=10, margin="0.08,0.04", penwidth=1.2];',
        ' edge [color="#8a8494", arrowsize=0.55, penwidth=0.9];',
    ]
    ids = {}
    for gid, titol, membres in GRUPS:
        lines.append(f' subgraph cluster_{gid} {{ label="{titol}"; labeljust=l; style="rounded,dashed"; color="#b9b2c6"; fontcolor="#5E5868";')
        for c in membres:
            if c in nodes:
                ids[c] = sid(c)
                lines.append(f'  "{c}" [id="{sid(c)}", label="{ETIQ.get(c, c)}"];')
        lines.append(" }")
    for c in sorted(nodes - set(ids)):
        ids[c] = sid(c)
        lines.append(f' "{c}" [id="{sid(c)}", label="{ETIQ.get(c, c)}"];')
    for (a, b), v in sorted(freq.items()):
        if v >= MIN and a in ids and b in ids:
            eid = "e-" + ids[a][2:] + "--" + ids[b][2:]
            lines.append(f' "{a}" -> "{b}" [id="{eid}"];')
    lines.append("}")
    open("mapa.dot", "w").write("\n".join(lines))
    svg = subprocess.run(["dot", "-Tsvg", "mapa.dot"], capture_output=True, text=True, check=True).stdout
    svg = svg[svg.index("<svg"):]
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    open("mapa.svg", "w").write(svg)
    json.dump(ids, open("mapa-ids.json", "w"), ensure_ascii=False)
    print(len(nodes), "torns,", sum(1 for (a, b), v in freq.items() if v >= MIN), "passos dibuixats; svg", len(svg), "bytes")
