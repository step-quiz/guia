"""Helpers shared by the browser scenarios (tests/navegador/escenaris.py, paraules.py): open a page, answer a turn,
open an activity, come back from step-quiz.net. Import them; never exec a slice of another script's source."""
import base64, json, os, re, sys

def peu(pg, acc):
    """A menu item: open the ☰ menu first if it is folded (☰ in the header since page version 50)."""
    if pg.locator("#menu").is_hidden():
        pg.click("[data-acc=menu]"); pg.wait_for_timeout(40)
    pg.click(f"footer [data-acc={acc}]")

# the activity's layer (7b): the stub of step-quiz.net hands the result to Maryam at 127.0.0.1, which Chromium's
# Local Network Access would block (a public page reaching a local one); on the real sites both are public
LNA = ["--disable-features=LocalNetworkAccessChecks"]
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/"
SHOTS = os.environ.get("CAPTURES", "/tmp/guia-captures/")


def nova(b, **kw):
    kw.setdefault("reduced_motion", "reduce")  # the turn choreography (TODO A) has its own scenario
    ctx = b.new_context(**kw)
    ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())  # no sibling sites here
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" else None)
    return ctx, pg, errs


def guardat(pg):
    return json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))

def model(pg):
    return json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))

def text(pg):
    return pg.text_content("#missatge") or ""


# Since page version 52 the first day is chapter 0 only: the profile and the level test; then
# the chapters' dialog in the same session, from «Quanta estona…»
# (since version 64 «Quin tema vols millorar?» is asked again; since 69 its answers are the topics of content/temes.json)
# (since version 55 the test goes straight on to chapter 1: no «Continuem ara?»)
# (the course is not asked: David's decision)
INICI = ["Sí, comencem", "Una professora", "Equacions", "@prova0"]
INICI4 = ["Sí, comencem", "Un professor", "Equacions", "@prova0"]
TEMES = ["Equacions", "Percentatges", "Sumar i restar fraccions", "Multiplicar i dividir fraccions", "Potències", "Teorema de Pitàgores", "Nombres enters", "La recta"]  # open to a new student
# the test box of a level test: one button per level the topic's test can reach
def boto_prova(nivell):
    return f"Supera la prova fins al nivell {nivell}" if nivell else "No supera cap nivell de la prova"

def obre(pg, sel="a[data-acc=obre]"):
    """«Som-hi»: in #prova the activity opens in a new tab (closed at once); otherwise in this same tab (version 85),
    which leaves for the sibling (blocked here) and comes back to Maryam, as the browser's «Enrere» would."""
    abans = len(pg.context.pages)
    pg.click(sel)
    pg.wait_for_timeout(400)
    if len(pg.context.pages) > abans:
        pg.context.pages[-1].close()
        pg.wait_for_timeout(150)
        return
    pg.goto(BASE); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(150)

def retorn_web(pg, preguntes, act="equacions", durada=300):
    """The open set comes back from step-quiz.net with these questions (a new load, as the sibling does)."""
    tk = pg.get_attribute("a[data-acc=obre]", "href").split("guia=")[1][:8]
    obre(pg)
    dades = {"tk": tk, "act": act, "durada": durada, "visible": durada - 10, "pauses": [], "preguntes": preguntes}
    pg.goto("about:blank")
    pg.goto(BASE + "#r1.operacions." + base64.urlsafe_b64encode(json.dumps(dades).encode()).decode().rstrip("="))
    pg.wait_for_selector("#missatge"); pg.wait_for_timeout(300)

def envelleix(pg):
    """«Com t'ha anat?» comes ESPERA_ANAT after the activity was opened (page version 61): age that opening."""
    pg.evaluate("""() => { const m = JSON.parse(localStorage.getItem('guia:v1')); if (m.pending) m.pending.obert = 0;
      localStorage.setItem('guia:v1', JSON.stringify(m)); }""")
    pg.reload(); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(200)

def bones(k, n=5):
    return [{"encert": i < k, "intents": 1 if i < k else 3, "ajuda": False, "segons": 30, "errors": []} for i in range(n)]

def fes_prova(pg, nivell):
    """Chapter 0: open the level test (step-quiz.net) and come back with a result that reaches `nivell`."""
    pg.wait_for_selector("a[data-acc=obre]")
    href = pg.get_attribute("a[data-acc=obre]", "href")
    obre(pg)
    if pg.locator(".prova [data-acc=prova]").count():  # the test box (#prova): the simulated results
        opcio(pg, "prova", boto_prova(min(nivell, 5)))
        pg.wait_for_timeout(300)
        return
    tk = href.split("guia=")[1][:8]
    n = 3 * min(nivell + 1, 5)  # 3 questions per level since page version 62 (audit E2)
    preg = [{"encert": i < 3 * nivell, "intents": 1 if i < 3 * nivell else 5, "ajuda": False, "segons": 20, "errors": [], "nivell": i // 3 + 1} for i in range(n)]
    dades = {"tk": tk, "act": "equacions", "durada": 120, "visible": 110, "pauses": [], "preguntes": preg}
    pg.goto("about:blank")  # a new load, as when step-quiz.net brings the result back
    pg.goto(BASE + "#r1.operacions." + base64.urlsafe_b64encode(json.dumps(dades).encode()).decode().rstrip("="))
    pg.wait_for_selector("#missatge"); pg.wait_for_timeout(300)

def tria(pg, frase):
    if frase.startswith("@prova"):
        return fes_prova(pg, int(frase[6:]))
    pg.locator("#torn button[data-acc=tria]", has_text=frase).first.click()
    pg.wait_for_timeout(60)


def opcio(pg, acc, frase):
    pg.locator(f"#torn [data-acc={acc}]", has_text=frase).first.click()
    pg.wait_for_timeout(80)
