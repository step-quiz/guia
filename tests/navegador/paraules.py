# The series' words or plain ones («Paraules», menu «Aparença»), and the start of a season (page version 26).
import os
os.makedirs(os.environ.get("CAPTURES", "/tmp/guia-captures/"), exist_ok=True)
import base64, json, sys
from playwright.sync_api import sync_playwright
BASE = "http://127.0.0.1:8765/"
res = []
def ok(n, c, d=""):
    res.append(c); print(("OK " if c else "XX ") + n + ("" if c else " — " + str(d)))
def tria(pg, f):
    pg.wait_for_timeout(1000); pg.locator("#torn button[data-acc=tria]", has_text=f).first.click(); pg.wait_for_timeout(1200)
text = lambda pg: pg.inner_text("#missatge")
model = lambda pg: json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1100, "height": 760}); pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    for f in ["Sí, comencem", "3r d'ESO", "Un professor", "No en tinc", "Equacions", "D'acord"]: tria(pg, f)
    sys.argv = ["x"]; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "escenaris.py")).read(); exec(src[src.index("def fes_prova"):src.index("def tria")])
    BASE = "http://127.0.0.1:8765/"
    fes_prova(pg, 1)
    ok("sèrie: capítols", "temporada de 12 capítols" in text(pg), text(pg))
    pg.click(".peu [data-acc=menu]"); pg.click(".peu [data-acc=paraules]"); pg.wait_for_timeout(200)
    ok("menú: dues opcions de paraules", pg.locator("#paraules button").count() == 2)
    ok("per defecte, sèrie", pg.locator("#paraules button[aria-pressed=true]").inner_text().startswith("Sèrie"))
    pg.screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "p1-menu.png")
    pg.click("#paraules button[data-i='1']"); pg.wait_for_timeout(900)
    ok("senzilles: el torn es torna a dir", "12 sessions" in text(pg), text(pg))
    ok("senzilles: les respostes", pg.locator("#torn button[data-acc=tria]", has_text="12 sessions").count() == 1)
    ok("desat al model", model(pg)["vocab"] == "simple")
    pg.screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "p2-senzilles.png")
    pg.click("#paraules button[data-i='0']"); pg.wait_for_timeout(1600)
    ok("i tornar a sèrie", "12 capítols" in text(pg))
    pg.keyboard.press("Escape")
    tria(pg, "6 capítols"); tria(pg, "15 minuts")
    ok("després: el dia continua com sempre", "classe" in text(pg), text(pg))
    ok("cap error", not errs, errs)
    b.close()
print(f"{sum(res)} de {len(res)} correctes")
