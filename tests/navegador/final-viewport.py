# S4: the end screen (worst case: two bubbles, card, reminder, both answers and the dashed button) fits inside the
# viewport at first render, with each of the six looks of the card, and nothing interactive is under .llicencia; on a
# computer (≥ 760 px wide) the page does not scroll at all. Real index.html shell and css; only #torn's content is the view
# of js/ui/screen.js. Run: python3 tests/navegador/final-viewport.py   (starts its own server on 8766)
import subprocess, sys, time, json, os
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
JS = """import {pathToFileURL} from "url"; const {vistaHTML}=await import(pathToFileURL(process.argv[1]+"/js/ui/screen.js").href);
const {ESTETIQUES}=await import(pathToFileURL(process.argv[1]+"/js/ui/estetiques.js").href);
const out=[];
for (const [e] of ESTETIQUES) {
 const ep={n:3,de:6,tema:"Equacions",simple:true,estetica:e};
 out.push([e, vistaHTML({tipus:"final",text:"La sessió d'avui s'ha acabat, moltes gràcies!\\nPortes fetes 3 de 6 sessions.",episodi:ep,repte:"pot",recorda:{docent:"el teu professor"}})]);
 out.push([e, vistaHTML({tipus:"final",text:"La sessió d'avui s'ha acabat, moltes gràcies!\\nPortes fetes 3 de 6 sessions.",episodi:ep,repte:"pot"})]);
}
out.push(["cap", vistaHTML({tipus:"final",text:"Gràcies!",repte:"pot"})]);
console.log(JSON.stringify(out));"""
vistes = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", JS, os.path.abspath(ROOT)]))
srv = subprocess.Popen([sys.executable, os.path.join(ROOT, "tests/navegador/servidor.py"), os.path.abspath(ROOT), "8766"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
fails = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        # the short windows also with a wider system font (DejaVu Sans, GitHub's runner and many Linux laptops): with it the
        # 1280x600 end screen once scrolled on the nightly run while it fitted here
        mides = [(w, h, None) for w, h in [(1366, 768), (1280, 720), (1280, 665), (1366, 657), (1280, 600), (390, 844)]]  # phones are not a target (CLAUDE.md)
        mides += [(w, h, "DejaVu Sans") for w, h in [(1280, 665), (1366, 657), (1280, 600)]]
        for w, h, lletra in mides:
            for k, (estetica, html) in enumerate(vistes):
                pg = b.new_page(viewport={"width": w, "height": h})
                pg.goto("http://localhost:8766/index.html"); pg.wait_for_selector("#torn", timeout=5000); pg.wait_for_timeout(500)
                nom_lletra = " " + lletra if lletra else ""
                if lletra: pg.add_style_tag(content=f'body {{ font-family: "{lletra}", sans-serif !important; }}')
                pg.evaluate("""([h, e]) => { document.documentElement.dataset.avatar = e; document.getElementById('torn').innerHTML = h;
                  const t = document.getElementById('tema-ara'); t.hidden = false; t.children[0].textContent = 'Equacions';
                  t.children[1].textContent = 'Sessió 3 de 6'; window.scrollTo(0, 0); }""", [html, estetica])
                r = pg.evaluate("""() => { const llic = document.querySelector('.llicencia'); const L = llic && getComputedStyle(llic).position === 'fixed' ? llic.getBoundingClientRect() : null;
                  return [...document.querySelectorAll('#torn button, #torn a')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect();
                    return { t: (e.textContent || '').trim().slice(0, 24), bottom: Math.round(r.bottom), h: Math.round(r.height),
                      sota: !!L && r.bottom > L.top && r.top < L.bottom && r.right > L.left && r.left < L.right }; }).concat([{ t: 'INNER', bottom: innerHeight, h: 0, sota: false }]); }""")
                alt = r[-1]["bottom"]
                sh = pg.evaluate("document.documentElement.scrollHeight")
                if w >= 760 and sh > alt:
                    fails.append(f"{w}x{h}{nom_lletra} vista {k} ({estetica}): la pàgina fa {sh} px i la finestra {alt}: surt la barra de desplaçament")
                for e in r[:-1]:
                    if e["bottom"] > alt or e["sota"]:
                        fails.append(f"{w}x{h}{nom_lletra} vista {k} ({estetica}): «{e['t']}» baixa a {e['bottom']} (finestra {alt}), sota la llicència: {e['sota']}")
                pg.close()
        b.close()
finally:
    srv.terminate()
print("\n".join(fails) if fails else "OK: pantalla final dins de la finestra als 6 formats i amb els 6 aspectes, sense barra a l'ordinador, res sota .llicencia")
sys.exit(1 if fails else 0)
