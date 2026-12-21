"""Into an activity (review «Propostes de canvis» P2): it opens in a layer over Maryam's page, which never leaves; the
layer fades in in 0.25 s. With reduced motion, no fade. (With js/app.js CAPA = false the activity takes the whole tab
again, with version 91's veil: .vel, body::after.)"""
import re, time
from playwright.sync_api import sync_playwright
B = "http://127.0.0.1:8765/"
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
def fins_la_prova(pg):
    pg.goto(B); pg.wait_for_selector("#torn button[data-acc=tria]"); pg.wait_for_timeout(2500)
    for f in ["Sí, comencem", "Una professora", "Equacions"]:
        pg.locator("#torn [data-acc=tria]", has_text=f).first.click(); pg.wait_for_timeout(2600)
    pg.wait_for_selector("a[data-acc=obre]"); pg.wait_for_timeout(1500)
with sync_playwright() as p:
    b = p.chromium.launch()
    for moviment in (True, False):
        ctx = b.new_context(reduced_motion="no-preference" if moviment else "reduce")
        ctx.route(re.compile(r"^https://(?!127).*"), lambda r: r.fulfill(body="<p id=g>germana</p>", content_type="text/html"))
        pg = ctx.new_page()
        e = []; pg.on("pageerror", lambda x: e.append(str(x)))
        fins_la_prova(pg)
        pg.click("a[data-acc=obre]")
        pg.wait_for_timeout(100)
        op = pg.evaluate("(() => { const v = document.querySelector('.capa'); return v ? +getComputedStyle(v).opacity : -1; })()")
        if moviment:
            ok("amb moviment: la capa, a mig camí d'aparèixer", 0.05 < op < 1, str(op))
        else:
            ok("sense moviment: la capa, sencera de seguida", op == 1, str(op))
        pg.wait_for_timeout(500)
        ok(f"{'amb' if moviment else 'sense'} moviment: la Maryam no marxa; l'activitat, a la capa", pg.url == B and pg.frame_locator(".capa iframe").locator("#g").count() == 1 and pg.evaluate("+getComputedStyle(document.querySelector('.capa')).opacity") == 1, pg.url)
        ok("cap vel de negre", pg.locator(".vel").count() == 0)
        ok("cap error", not e, str(e[:2]))
        ctx.close()
    b.close()
print("\n".join(R))
raise SystemExit(0 if all(r.startswith("OK") for r in R) else 1)  # npm run a-ma reads the exit code
