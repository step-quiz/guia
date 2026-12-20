# S4: the end screen (worst case: card, reminder, both answers and the dashed button) fits inside the viewport at first
# render and nothing interactive is under .llicencia. Real index.html shell and css; only #torn's content is the view
# of js/ui/screen.js. Run: python3 tests/navegador/final-viewport.py   (starts its own server on 8766)
import subprocess, sys, time, json, os
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
JS = """import {pathToFileURL} from "url"; const {vistaHTML}=await import(pathToFileURL(process.argv[1]+"/js/ui/screen.js").href);
const ep={n:3,de:6,tema:"Equacions",simple:true,estetica:"esports"};
console.log(JSON.stringify([
 vistaHTML({tipus:"final",text:"La sessió d'avui s'ha acabat, moltes gràcies!",episodi:ep,repte:"pot",recorda:{docent:"el teu professor"}}),
 vistaHTML({tipus:"final",text:"Gràcies!",repte:"pot"})]));"""
vistes = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", JS, os.path.abspath(ROOT)]))
srv = subprocess.Popen([sys.executable, os.path.join(ROOT, "tests/navegador/servidor.py"), os.path.abspath(ROOT), "8766"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
fails = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in [(1366, 768), (1280, 720), (390, 844), (360, 740)]:
            for k, html in enumerate(vistes):
                pg = b.new_page(viewport={"width": w, "height": h})
                pg.goto("http://localhost:8766/index.html"); pg.wait_for_selector("#torn", timeout=5000); pg.wait_for_timeout(500)
                pg.evaluate("h => { document.getElementById('torn').innerHTML = h; window.scrollTo(0, 0); }", html)
                r = pg.evaluate("""() => { const llic = document.querySelector('.llicencia'); const L = llic && getComputedStyle(llic).position === 'fixed' ? llic.getBoundingClientRect() : null;
                  return [...document.querySelectorAll('#torn button, #torn a')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect();
                    return { t: (e.textContent || '').trim().slice(0, 24), bottom: Math.round(r.bottom), h: Math.round(r.height),
                      sota: !!L && r.bottom > L.top && r.top < L.bottom && r.right > L.left && r.left < L.right }; }).concat([{ t: 'INNER', bottom: innerHeight, h: 0, sota: false }]); }""")
                alt = r[-1]["bottom"]
                for e in r[:-1]:
                    if e["bottom"] > alt or e["sota"]:
                        fails.append(f"{w}x{h} vista {k}: «{e['t']}» baixa a {e['bottom']} (finestra {alt}), sota la llicència: {e['sota']}")
                pg.close()
        b.close()
finally:
    srv.terminate()
print("\n".join(fails) if fails else "OK: pantalla final dins de la finestra als 4 formats, res sota .llicencia")
sys.exit(1 if fails else 0)
