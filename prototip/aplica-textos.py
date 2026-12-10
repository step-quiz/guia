#!/usr/bin/env python3
"""Applies David's text edits from the mock to content/dialogs/primer-dia.json, verbatim.
Input: a JSON file {key: new text}, built from the artifact's `textos` collection (field `nou` of each doc).
Keys: "<node>" = Maryam's text of that node; "<node>-o<i>" = the student's option i (from 0) of that node.
Real line breaks become the \\n mark. Then run prototip/construeix.py and the tests.
    python3 prototip/aplica-textos.py edicions.json"""
import json, re, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIALEG = os.path.join(ROOT, "content", "dialogs", "primer-dia.json")

def norm(t):
    return re.sub(r"\\n\n|\n", "\\\\n", t)

def main(path):
    D = json.load(open(DIALEG, encoding="utf8"))
    canvis = 0
    for k, v in json.load(open(path, encoding="utf8")).items():
        m = re.match(r"^(.+)-o(\d+)$", k)
        node = D["nodes"].get(m.group(1) if m else k)
        if node is None:
            sys.exit(f"No existeix el torn de «{k}».")
        if m:
            opcions = node.get("options", [])
            if int(m.group(2)) >= len(opcions):
                sys.exit(f"El torn «{m.group(1)}» no té la resposta {int(m.group(2)) + 1}.")
            obj, camp = opcions[int(m.group(2))], "text"
        else:
            obj, camp = node, "text"
        if obj[camp] != norm(v):
            obj[camp] = norm(v); canvis += 1
    open(DIALEG, "w", encoding="utf8").write(json.dumps(D, ensure_ascii=False, indent=2) + "\n")
    print(f"Textos aplicats: {canvis} canvis.")

if __name__ == "__main__":
    main(sys.argv[1])
