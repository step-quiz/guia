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
    # the end screen's count changes with the switch (version 57)
    for f in ["Sí, comencem", "3r d'ESO", "Un professor", "Equacions"]: tria(pg, f)
    sys.argv = ["x"]; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "escenaris.py")).read(); exec(src[src.index("def fes_prova"):src.index("def tria")])
    BASE = "http://127.0.0.1:8765/"
    fes_prova(pg, 1)
    # (since version 55 the first day goes straight on to chapter 1: its plan, done, then the end)
    tria(pg, "15 minuts")
    for _ in range(12):
        if "Com creus" in text(pg): break
        if pg.locator("#torn a[data-acc=obre]").count():
            with pg.context.expect_page() as np_: pg.click("#torn a[data-acc=obre]")
            np_.value.close(); pg.wait_for_timeout(1200)
        elif pg.locator("#torn [data-acc=anat]").count(): pg.locator("#torn [data-acc=anat]").first.click(); pg.wait_for_timeout(1500)
        elif pg.locator("#torn a[data-acc=reobre]").count():
            # «Com t'ha anat?» comes a few minutes after the opening (page version 61): age it
            pg.evaluate("() => { const m = JSON.parse(localStorage.getItem('guia:v1')); m.pending.obert = 0; localStorage.setItem('guia:v1', JSON.stringify(m)); }")
            pg.reload(); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(1500)
        else: pg.locator("#torn button[data-acc=tria]").first.click(); pg.wait_for_timeout(1500)
    tria(pg, "M'ha anat bé")
    # (since version 57 the end says «Portes fets 1 de 6 episodis» / «Portes fetes 1 de 6 sessions»)
    ok("sèrie: episodis", "Portes fets 1 de 6 episodis." in text(pg), text(pg))
    pg.click("[data-acc=menu]"); pg.wait_for_timeout(200)
    ok("menú: l'interruptor «Sèries», encès per defecte", pg.get_attribute("[data-acc=series]", "aria-checked") == "true")
    pg.screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "p1-menu.png")
    pg.click("[data-acc=series]"); pg.wait_for_timeout(900)
    ok("senzilles: el torn es torna a dir", "Portes fetes 1 de 6 sessions." in text(pg) and "episodis" not in text(pg), text(pg))
    ok("desat al model", model(pg)["vocab"] == "simple")
    pg.screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "p2-senzilles.png")
    pg.click("[data-acc=series]"); pg.wait_for_timeout(1600)
    ok("i tornar a sèrie", "episodis" in text(pg))
    pg.keyboard.press("Escape")
    ok("i tornar a sèrie, amb el codi", pg.locator("#codi").count() == 1)
    ok("cap error", not errs, errs)
    b.close()
print(f"{sum(res)} de {len(res)} correctes")
