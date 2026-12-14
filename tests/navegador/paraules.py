# The series' words or plain ones (the «Sèries» switch since page version 50, menu «Aparença»), and the start of a season (page version 26).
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
    # since page version 52 the season's length is no longer asked (6 sessions; in the menu): the season's turn
    for f in ["Sí, comencem", "3r d'ESO", "Un professor", "No en tinc", "Equacions"]: tria(pg, f)
    ok("sèrie: temporada i capítol", "temporada 1" in text(pg) and "capítol" in text(pg), text(pg))
    pg.click("[data-acc=menu]"); pg.wait_for_timeout(200)
    ok("menú: l'interruptor «Sèries», encès per defecte", pg.get_attribute("[data-acc=series]", "aria-checked") == "true")
    pg.screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "p1-menu.png")
    pg.click("[data-acc=series]"); pg.wait_for_timeout(900)
    ok("senzilles: el torn es torna a dir", "unes quantes sessions" in text(pg) and "temporada" not in text(pg), text(pg))
    ok("desat al model", model(pg)["vocab"] == "simple")
    pg.screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "p2-senzilles.png")
    pg.click("[data-acc=series]"); pg.wait_for_timeout(1600)
    ok("i tornar a sèrie", "temporada 1" in text(pg))
    pg.keyboard.press("Escape")
    tria(pg, "D'acord")
    sys.argv = ["x"]; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "escenaris.py")).read(); exec(src[src.index("def fes_prova"):src.index("def tria")])
    BASE = "http://127.0.0.1:8765/"
    fes_prova(pg, 1)
    tria(pg, "Sí, continuem"); tria(pg, "15 minuts")
    ok("després: el capítol 1 comença", "Mira com es resol" in (pg.text_content("#torn .etiqueta") or ""), text(pg))
    ok("cap error", not errs, errs)
    b.close()
print(f"{sum(res)} de {len(res)} correctes")
