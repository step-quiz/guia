"""Into an activity in the same tab (David, 2026-12-18): no «waiting» screen before the page leaves; the page fades to
80 % black in 0.3 s and only then goes; Maryam's page comes in from 80 % black in 0.2 s. With reduced motion, no veil
and no wait."""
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
        sortides = []
        ctx.route(re.compile(r"^https://(?!127).*"), lambda r: (sortides.append(time.time()), r.fulfill(body="<p>germana</p>", content_type="text/html")))
        pg = ctx.new_page()
        e = []; pg.on("pageerror", lambda x: e.append(str(x)))
        fins_la_prova(pg)
        abans = pg.text_content("#torn")
        t0 = time.time(); pg.click("a[data-acc=obre]")
        if moviment:
            pg.wait_for_timeout(150)
            op = pg.evaluate("(() => { const v = document.querySelector('.vel'); return v ? +getComputedStyle(v).opacity : -1; })()")
            ok("amb moviment: el vel, a mig camí cap al 80 % de negre", 0.1 < op < 0.8, str(op))
            ok("amb moviment: cap pantalla d'espera abans de marxar", "Torna a la Maryam" not in (pg.text_content("#torn") or ""))
        pg.wait_for_url(re.compile(r"^https://"), timeout=5000)
        dt = (sortides[0] - t0) if sortides else 99
        ok(f"{'amb' if moviment else 'sense'} moviment: marxa {'als 0,3 s' if moviment else 'de seguida'}", (0.25 < dt < 1.0) if moviment else dt < 0.25, f"{dt:.2f} s")
        # back to Maryam: her page comes in from black
        pg.goto(B); pg.wait_for_timeout(50)
        op = pg.evaluate("+getComputedStyle(document.body, '::after').opacity")
        ok(f"{'amb' if moviment else 'sense'} moviment: la Maryam torna {'des del negre' if moviment else 'sense vel'}", (op > 0.05) if moviment else op == 0, str(op))
        pg.wait_for_timeout(400)
        ok("i el vel se'n va", pg.evaluate("+getComputedStyle(document.body, '::after').opacity") == 0 and "Torna a la Maryam" in (pg.text_content("#torn") or ""))
        ok("cap error", not e, str(e[:2]))
        ctx.close()
    b.close()
print("\n".join(R))
