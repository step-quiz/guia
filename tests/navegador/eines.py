"""The teacher's two tools after the changes of versions 87–90 (David, 2026-12-18: «analitzador.html i simulador.html
funcionaran?»): simulador.html lives a whole season of every topic with the real engine (multiple-choice reviews and
warm-ups included), then its codes go into analitzador.html, which must read them all and show each student's report,
the «Preguntes d'opcions» section included when there were any. No error on either page."""
import os, re
from playwright.sync_api import sync_playwright
B = "http://127.0.0.1:8765/"
SH = os.environ.get("CAPTURES", "/tmp/guia-captures/"); os.makedirs(SH, exist_ok=True)
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
TEMES = ["equacions", "percentatges", "sistemes", "fraccions-suma", "fraccions-producte"]
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=B[:-1])
    e = []
    codis = []
    for tema in TEMES:
        pg = ctx.new_page()
        pg.on("pageerror", lambda x: e.append(f"simulador {tema}: {x}"))
        pg.on("console", lambda m: e.append(f"simulador {tema} console: {m.text}") if m.type == "error" else None)
        pg.goto(B + f"simulador.html?tema={tema}"); pg.wait_for_selector("[data-acc=final]")
        pg.click("[data-acc=final]"); pg.wait_for_timeout(1500)
        pg.click("[data-acc=copiaFinals]"); pg.wait_for_timeout(300)
        text = pg.evaluate("navigator.clipboard.readText()")
        trobats = re.findall(r"TM2\.[A-Za-z0-9_-]+", text)
        ok(f"simulador «{tema}»: la temporada sencera i 5 codis finals", len(trobats) == 5, str(len(trobats)))
        codis += [f"{tema}-{k}: {c}" for k, c in enumerate(trobats)]
        if tema == "equacions": pg.screenshot(path=SH + "simulador.png")
        pg.close()
    # each topic's five codes on their own: across topics the analyser joins the codes of the same student (by their
    # history, agrupaAlumnes), and the simulated Aran of two topics may share a start
    pg = ctx.new_page()
    pg.on("pageerror", lambda x: e.append(f"analitzador: {x}"))
    pg.on("console", lambda m: e.append(f"analitzador console: {m.text}") if m.type == "error" else None)
    pg.goto(B + "analitzador.html"); pg.wait_for_selector("#codis")
    opc = 0
    for tema in TEMES:
        pg.fill("#codis", "\n".join(c for c in codis if c.startswith(tema + "-"))); pg.click("#analitza")
        # the codes are read asynchronously (inflate): wait until the cards stop changing (a slow machine drew 3 of 5)
        fitxes, quiets = -1, 0
        for _ in range(60):
            pg.wait_for_timeout(250)
            ara = pg.locator("details.fitxa").count()
            quiets = quiets + 1 if ara == fitxes and ara > 0 else 0
            fitxes = ara
            if quiets >= 4:
                break
        # (two simulated Aran may share their first session to the millisecond, and then the analyser takes them for
        # the same student, as it is meant to: «N alumnes» says it; 4 is fine, fewer is a fault)
        ok(f"analitzador «{tema}»: els codis llegits, una fitxa per alumne", fitxes in (4, 5), str(fitxes))
        opc += pg.locator("details.fitxa h3", has_text="Preguntes d'opcions").count()
        if tema == "equacions": pg.screenshot(path=SH + "analitzador.png", full_page=False)
    ok("analitzador: la secció «Preguntes d'opcions» on n'hi ha hagut", opc >= 1, str(opc))
    ok("cap error a cap de les dues pàgines", not e, "; ".join(e[:3]))
    b.close()
print("\n".join(R))
raise SystemExit(0 if all(r.startswith("OK") for r in R) else 1)  # npm run a-ma reads the exit code
