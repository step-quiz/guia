"""Browser scenario for the optional «MS-DOS 1988» look (html[data-estil="dos"], localStorage "guia:estil").
Served at http://127.0.0.1:8765/ by tests/navegador/servidor.py (real CSP). Prints one line per check.
Walk: modern → first day up to the activity card → DOS from the ☰ menu (no step of the conversation is taken) → the
activity layer stays modern, with a normal cursor → the result comes back → modern again from the DOS menu bar →
the style persists after a reload, and a stored value that is not exactly «dos» means modern."""
import base64, json, os, re, sys
os.makedirs(os.environ.get("CAPTURES", "/tmp/guia-captures/"), exist_ok=True)
from playwright.sync_api import sync_playwright

LNA = ["--disable-features=LocalNetworkAccessChecks"]  # the stub of step-quiz.net answers at https, the page is local
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/"
SHOTS = os.environ.get("CAPTURES", "/tmp/guia-captures/")
results = []
INICI = ["Sí, comencem", "Una professora", "Equacions", "@prova0"]


def ok(name, cond, extra=""):
    print(("OK " if cond else "XX ") + name + (f" — {extra}" if extra else ""), flush=True)
    results.append(("OK " if cond else "XX ") + name + (f" — {extra}" if extra else ""))


def nova(b, **kw):
    kw.setdefault("reduced_motion", "reduce")
    ctx = b.new_context(**kw)
    ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())  # no sibling sites here
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" else None)
    return ctx, pg, errs


def model(pg):
    return pg.evaluate("localStorage.getItem('guia:v1')")


def estil(pg):
    return pg.evaluate("localStorage.getItem('guia:estil')")


def dos(pg):
    return pg.evaluate("document.documentElement.getAttribute('data-estil')") == "dos"


def obre(pg):
    abans = len(pg.context.pages)
    pg.click("a[data-acc=obre]")
    pg.wait_for_timeout(400)
    if len(pg.context.pages) > abans:
        pg.context.pages[-1].close()
        pg.wait_for_timeout(150)
        return
    pg.goto(BASE); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(150)


def fes_prova(pg):
    """Chapter 0: open the level test and come back with a result that reaches no level (all that matters: the day goes on)."""
    pg.wait_for_selector("a[data-acc=obre]")
    href = pg.get_attribute("a[data-acc=obre]", "href")
    obre(pg)
    if pg.locator(".prova [data-acc=prova]").count():
        pg.locator("#torn [data-acc=prova]", has_text="No supera cap nivell de la prova").first.click()
        pg.wait_for_timeout(300)
        return
    tk = href.split("guia=")[1][:8]
    preg = [{"encert": False, "intents": 5, "ajuda": False, "segons": 20, "errors": [], "nivell": i // 3 + 1} for i in range(3)]
    dades = {"tk": tk, "act": "equacions", "durada": 120, "visible": 110, "pauses": [], "preguntes": preg}
    pg.goto("about:blank")
    pg.goto(BASE + "#r1.operacions." + base64.urlsafe_b64encode(json.dumps(dades).encode()).decode().rstrip("="))
    pg.wait_for_selector("#missatge"); pg.wait_for_timeout(300)


def tria(pg, frase):
    if frase.startswith("@prova"):
        return fes_prova(pg)
    pg.locator("#torn button[data-acc=tria]", has_text=frase).first.click()
    pg.wait_for_timeout(60)


def a_dos(pg):
    pg.click("[data-acc=menu]"); pg.wait_for_timeout(40)
    pg.click("#estil-pantalla [data-acc=estilPantalla][data-i='1']"); pg.wait_for_timeout(250)


def a_modern(pg):
    pg.click("[data-acc=dosMenu][data-i='1']"); pg.wait_for_timeout(80)
    pg.click(".dos-baixa [data-acc=estilPantalla][data-i='0']"); pg.wait_for_timeout(250)


with sync_playwright() as p:
    b = p.chromium.launch(args=LNA)
    ctx, pg, errs = nova(b, viewport={"width": 1100, "height": 900})
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    ok("de sèrie: modern, sense cap clau «guia:estil»", not dos(pg) and estil(pg) is None)
    pg.click("[data-acc=menu]")
    fila = pg.locator("#estil-pantalla [data-acc=estilPantalla]")
    ok("el menú modern té la fila «Estil» amb dues opcions, la moderna marcada", fila.count() == 2 and pg.get_attribute("#estil-pantalla [data-i='0']", "aria-pressed") == "true" and pg.get_attribute("#estil-pantalla [data-i='1']", "aria-pressed") == "false")
    pg.click("[data-acc=menu]")

    # the day up to the activity card, in the modern look
    for f in [*INICI, "15 minuts"]:
        tria(pg, f)
    while "guia=" not in (pg.get_attribute("a[data-acc=obre]", "href") or ""):
        pg.wait_for_timeout(50)
    href = pg.get_attribute("a[data-acc=obre]", "href")
    tk = href.split("guia=")[1][:8]
    dades = {"tk": tk, "act": "resolucio" if "resolucio" in href else "equacions", "durada": 300, "visible": 290, "pauses": [],
             "preguntes": [] if "resolucio" in href else [{"encert": i < 4, "intents": 1 if i < 4 else 3, "ajuda": False, "segons": 30, "errors": []} for i in range(5)]}
    torna = BASE + "#r1.operacions." + base64.urlsafe_b64encode(json.dumps(dades).encode()).decode().rstrip("=")
    estat = {"torna": False}
    germa = ("<!doctype html><title>step-quiz.net</title><p id=g>Activitat de prova</p><script>"
             "setInterval(function(){fetch('https://step-quiz.net/torna').then(function(r){return r.text()})"
             ".then(function(t){if(t==='si')location.href=" + json.dumps(torna) + "})},150)</script>")
    pg.route("https://step-quiz.net/**", lambda r: r.fulfill(status=200, content_type="text/html", body=("si" if estat["torna"] else "no") if r.request.url.endswith("/torna") else germa))
    abans = model(pg)
    n = len(json.loads(abans)["avui"]["done"])

    # modern → DOS
    a_dos(pg)
    ok("DOS des del menú: html[data-estil=dos] i «guia:estil» = dos", dos(pg) and estil(pg) == "dos")
    ok("DOS: la finestra amb títol (#dos-titol) i el cursor de bloc", pg.locator("#dos-titol").count() >= 1 and pg.locator("#dos-cursor").count() == 1)
    ok("canviar d'estil no fa cap pas de la conversa: el model desat és idèntic", model(pg) == abans)
    ok("DOS: la mateixa activitat, com a enllaç (data-acc=obre) amb el mateix testimoni", pg.locator("a.dos-k[data-acc=obre]").count() == 1 and tk in (pg.get_attribute("a.dos-k[data-acc=obre]", "href") or ""))
    ok("DOS: sense desbordament horitzontal", pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.screenshot(path=SHOTS + "dos-activitat.png")

    # the activity layer is NOT DOS
    pg.click("a.dos-k[data-acc=obre]")
    pg.wait_for_selector(".capa iframe.capa-marc"); pg.wait_for_timeout(500)
    ok("capa: oberta damunt la pàgina DOS, que no marxa", pg.locator(".capa").count() == 1 and dos(pg))
    cur = pg.evaluate("getComputedStyle(document.querySelector('.capa')).cursor")
    cur_f = pg.evaluate("getComputedStyle(document.querySelector('.capa-marc')).cursor")
    ok("capa: el cursor és el normal (cap cursor:none)", cur != "none" and cur_f != "none", f"{cur} / {cur_f}")
    ok("capa: «Tanca» amb cursor de mà", pg.evaluate("getComputedStyle(document.querySelector('.capa-tanca')).cursor") == "pointer")
    fam = pg.evaluate("getComputedStyle(document.querySelector('.capa')).fontFamily")
    ok("capa: la lletra no és la de la pantalla DOS", "dosvga" not in fam.lower(), fam[:60])
    ok("capa: la pàgina del darrere no pren tecles ni clics", pg.evaluate("[...document.body.children].filter(c => !c.classList.contains('capa') && c.tagName !== 'SCRIPT').every(c => c.inert)"))
    pg.screenshot(path=SHOTS + "dos-capa.png")
    pg.click(".capa-tanca"); pg.wait_for_timeout(300)
    ok("tancar la capa torna a la pantalla DOS, sense resultat", pg.locator(".capa").count() == 0 and dos(pg) and len(json.loads(model(pg))["avui"]["done"]) == n)
    ok("DOS: «Obre-la de nou» és a la pantalla", pg.locator("a.dos-k[data-acc=reobre]").count() == 1)
    pg.click("a.dos-k[data-acc=reobre]")
    pg.wait_for_selector(".capa iframe.capa-marc"); pg.wait_for_timeout(400)
    estat["torna"] = True
    pg.wait_for_selector(".capa", state="detached", timeout=5000); pg.wait_for_timeout(400)
    d = json.loads(model(pg))["avui"]["done"]
    ok("el resultat torna de la capa, compta una vegada i la pantalla DOS continua", len(d) == n + 1 and d[-1].get("tk") == tk and dos(pg), f"{n} → {len(d)}")
    ok("DOS: cap «Obrint l'activitat…» s'ha quedat penjat", pg.locator("#dos-obrint, .dos-obrint").count() == 0)

    # DOS → modern, from the DOS menu bar
    abans2 = model(pg)
    a_modern(pg)
    ok("«Aparença» de la barra DOS torna al modern: sense data-estil i sense la clau", not dos(pg) and estil(pg) is None)
    ok("modern: el model desat no ha canviat i #missatge és visible", model(pg) == abans2 and pg.locator("#missatge").is_visible())
    pg.click("[data-acc=menu]")
    ok("modern: la fila «Estil» marca la moderna", pg.get_attribute("#estil-pantalla [data-i='0']", "aria-pressed") == "true")
    pg.click("[data-acc=menu]")
    ok("cap error a la pàgina (modern ⇄ DOS ⇄ capa)", not errs, "; ".join(errs[:3]))

    # persistence
    pg.reload(); pg.wait_for_selector("#missatge")
    ok("recarregar en modern: continua modern", not dos(pg) and estil(pg) is None)
    a_dos(pg)
    pg.reload(); pg.wait_for_selector("#dos-titol"); pg.wait_for_timeout(200)
    ok("recarregar en DOS: continua DOS (html[data-estil] i la finestra)", dos(pg) and estil(pg) == "dos" and pg.locator("#dos-titol").count() >= 1)
    pg.set_viewport_size({"width": 390, "height": 844}); pg.wait_for_timeout(300)
    ok("DOS a 390×844: es torna a distribuir sense desbordar", dos(pg) and pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.screenshot(path=SHOTS + "dos-mobil.png")
    pg.set_viewport_size({"width": 1100, "height": 900}); pg.wait_for_timeout(300)
    ok("tornar a 1100×900: la pantalla DOS es refà", dos(pg) and pg.locator("#dos-titol").count() >= 1)
    ok("cap error després de recarregar i canviar la mida", not errs, "; ".join(errs[:3]))
    ctx.close()

    # only the exact value «dos» activates it
    for valor in ["DOS", "1", "modern", "dos "]:
        ctx, pg, errs = nova(b, viewport={"width": 1100, "height": 900})
        pg.goto(BASE); pg.evaluate(f"localStorage.setItem('guia:estil', {json.dumps(valor)})")
        pg.reload(); pg.wait_for_selector("#missatge")
        ok(f"el valor desat «{valor}» no activa el DOS", not dos(pg) and not errs, "; ".join(errs[:2]))
        ctx.close()
    b.close()

print(f"\n{sum(r.startswith('OK') for r in results)} de {len(results)} correctes")
sys.exit(0 if all(r.startswith("OK") for r in results) else 1)
