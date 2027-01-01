"""The class's link in a real browser, from the teacher's table to the student's Maryam.   npm run a-ma -- indicacio

The invented class's codes, pasted as real ones: he changes an instruction, copies the link, and four browsers open it: a
student with an example, one with nothing, one who never sent the code, and one with no work, who then types their code.
Then «Com ho veurà l'alumne»: nothing of it stays in the browser."""
import re
from playwright.sync_api import sync_playwright
from comu import BASE
R = []
def ok(nom, be, que=""):
    R.append(("OK " if be else "XX ") + nom + ("" if be else f" — {que}"))

QUAN = "2027-02-01T17:30:00"
with sync_playwright() as p:
    b = p.chromium.launch()
    errs = []
    def context(**o):
        c = b.new_context(**o)
        pg = c.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.clock.set_system_time(QUAN)
        return c, pg

    # ---- the teacher
    c, pg = context(viewport={"width": 1280, "height": 900}, permissions=["clipboard-read", "clipboard-write"])
    pg.goto(BASE + "analitzador.html")
    full = pg.evaluate("fetch('content/classe-inventada.tsv').then((r) => r.text())")
    pg.fill("#codis", full); pg.click("#analitza"); pg.wait_for_selector("#taula .resum")
    qui = lambda nom: pg.locator("tr.resum", has_text=nom)
    qui("Bilal R").locator("select").select_option("cap")
    pg.click("#copia-enllac"); pg.wait_for_selector("#copiada:not(:empty)")
    diu = pg.inner_text("#copiada")
    enllac = pg.evaluate("navigator.clipboard.readText()")
    n = sum(1 for s in pg.locator("tr.resum select").all() if s.input_value() not in ("cap", "codi"))
    ok("l'enllaç es copia, i diu quantes indicacions porta", f"amb {n} indicacions" in diu and re.match(re.escape(BASE) + r"#i\.[\w-]+$", enllac) and len(enllac) < 2024, diu + " " + enllac[:60])
    codis = {}  # student → their newest code, as the sheet has it
    for l in full.split("\n"):
        m = re.search(r"([\w.]+)@\S+.*?(TM2\.[\w-]+)", l)
        if m: codis[m[1]] = m[2]
    pg.click("#prova"); pg.wait_for_timeout(600); pg.click("#copia-enllac")
    ok("la classe inventada no en té", "inventada" in pg.inner_text("#copiada"))

    # ---- the students
    def alumne(nom):
        c, pg = context(viewport={"width": 390, "height": 844})
        pg.goto(BASE + "404-no-hi-es.json")
        if nom:
            pg.evaluate("""async (codi) => {
              const v = (await (await fetch('./js/versio.js')).text()).match(/VERSIO = (\\d+)/)[1];
              const { descodificaRic } = await import(`./js/io/codiric.js?v=${v}`);
              const { nouModel } = await import(`./js/engine/model.js?v=${v}`);
              localStorage.setItem('guia:v1', JSON.stringify((await descodificaRic(codi, nouModel)).model));
            }""", codis[nom])
        pg.goto(enllac); pg.wait_for_selector("#avis:not([hidden])"); pg.wait_for_selector(".opcio")
        return c, pg
    avis = lambda pg: pg.inner_text("#avis")
    def camina(pg, fins, max_=8):
        for _ in range(max_):
            t = pg.inner_text("body")
            if fins in t: return t
            pg.locator(".opcio:visible").first.click(); pg.wait_for_timeout(1300)
        return pg.inner_text("body")
    c, pg = alumne("khadija.a")
    ok("qui té una indicació: se li diu, i l'adreça ja no porta res", "m'ha deixat una indicació per a tu" in avis(pg) and "#" not in pg.url, avis(pg) + pg.url)
    t = camina(pg, "Ja l'he llegit")
    ok("la sessió comença per l'exemple", "vol que llegeixis aquest exemple" in t and "Tens x punts en un videojoc" in t, t[-300:])
    c.close()
    c, pg = alumne("bilal.r")
    ok("qui no en té cap, també ho sap", "no m'ha deixat cap indicació" in avis(pg), avis(pg)); c.close()
    c, pg = alumne(None)
    ok("sense feina en aquell navegador: que hi carregui el codi", "Carrega-hi el teu codi" in avis(pg), avis(pg)); c.close()

    # ---- the teacher looks at a student
    c, pg = context(viewport={"width": 390, "height": 844})
    pg.goto(BASE + "analitzador.html"); pg.click("#prova"); pg.wait_for_selector("#taula .resum"); pg.wait_for_timeout(200)
    fila = pg.locator("tr.resum", has_text="Khadija A"); fila.click()
    with c.expect_page() as nova: pg.locator("[data-mira]:visible").click()
    m = nova.value; m.wait_for_selector(".opcio")
    ok("«Com ho veurà l'alumne» ho avisa", "Aquí no es desa res" in avis(m), avis(m))
    t = camina(m, "Ja l'he llegit")
    ok("i és la mateixa conversa", "Tens x punts en un videojoc" in t, t[-200:])
    ok("sense deixar res al navegador", m.evaluate("localStorage.getItem('guia:v1')") is None)
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    b.close()
print("\n".join(R))
raise SystemExit(0 if all(r.startswith("OK") for r in R) else 1)  # npm run a-ma reads the exit code
