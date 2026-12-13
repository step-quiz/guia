"""Browser scenarios for index.html (served at http://127.0.0.1:8765/). Prints one line per scenario."""
import os
os.makedirs(os.environ.get("CAPTURES", "/tmp/guia-captures/"), exist_ok=True)
import base64, json, re, sys
from playwright.sync_api import sync_playwright

def peu(pg, acc):
    """A footer item: open the ☰ menu first if it is folded (footer menu, page version 15)."""
    if pg.locator("#menu").is_hidden():
        pg.click("footer [data-acc=menu]"); pg.wait_for_timeout(40)
    pg.click(f"footer [data-acc={acc}]")

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/"
SHOTS = os.environ.get("CAPTURES", "/tmp/guia-captures/")
results = []


def ok(name, cond, extra=""):
    results.append(("OK " if cond else "XX ") + name + (f" — {extra}" if extra else ""))


def nova(b, **kw):
    kw.setdefault("reduced_motion", "reduce")  # the turn choreography (TODO A) has its own scenario
    ctx = b.new_context(**kw)
    ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())  # no sibling sites here
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" else None)
    return ctx, pg, errs


def model(pg):
    return json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))

def text(pg):
    return pg.text_content("#missatge") or ""


INICI = ["Sí, comencem", "3r d'ESO", "Una professora", "Sí, en tinc", "Equacions", "D'acord", "@prova0", "6 capítols"]
INICI4 = ["Sí, comencem", "4t d'ESO", "Un professor", "Matemàtiques A", "No en tinc", "Equacions", "D'acord", "@prova0", "6 capítols"]

def fes_prova(pg, nivell):
    """Chapter 0: open the level test (step-quiz.net) and come back with a result that reaches `nivell`."""
    pg.wait_for_selector("a[data-acc=obre]")
    href = pg.get_attribute("a[data-acc=obre]", "href")
    with pg.context.expect_page() as nova:
        pg.click("a[data-acc=obre]")
    nova.value.close()
    pg.wait_for_timeout(150)
    if pg.locator(".prova [data-acc=prova]").count():  # the test box (#prova): the simulated results
        opcio(pg, "prova", "Les 10 equacions bé" if nivell >= 5 else "S'ha aturat abans")
        pg.wait_for_timeout(300)
        return
    tk = href.split("guia=")[1][:8]
    n = 2 * min(nivell + 1, 5)
    preg = [{"encert": i < 2 * nivell, "intents": 1 if i < 2 * nivell else 5, "ajuda": False, "segons": 20, "errors": [], "nivell": i // 2 + 1} for i in range(n)]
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


with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. First visit and a whole route: equations → repas → «M'he equivocat en bastantes» → close → end and code
    ctx, pg, errs = nova(b, viewport={"width": 1100, "height": 900})
    pg.goto(BASE)
    pg.wait_for_selector("#missatge")
    ok("primera visita: salutació", "Sóc un programa informàtic i m'han posat com a nom Maryam" in text(pg), text(pg)[:80])
    ok("primera visita: negreta", pg.locator("#missatge strong").count() >= 1)
    ok("primera visita: «Ja he parlat…»", pg.locator("[data-acc=tincCodi]").count() == 1)
    ok("peu amb la versió", pg.text_content(".versio") == "Versió 49")
    pg.screenshot(path=SHOTS + "01-inici.png")
    tria(pg, "Sí, comencem"); tria(pg, "4t d'ESO")
    ok("professor o professora (versió 49)", "un professor o una professora" in text(pg), text(pg)[:80])
    tria(pg, "Una professora")
    ok("4t: Matemàtiques A o B", "aplicades" in text(pg), text(pg)[:60])
    tria(pg, "Matemàtiques B")
    ok("calculadora", "calculadora" in text(pg), text(pg)[:60])
    tria(pg, "Sí, en tinc"); tria(pg, "Equacions")
    ok("temporada 1", "temporada 1" in text(pg), text(pg)[:120])
    pg.screenshot(path=SHOTS + "01b-temporada.png")
    tria(pg, "D'acord")
    ok("capítol 0: la prova de nivell a step-quiz.net", "prova=nivell" in pg.get_attribute("a[data-acc=obre]", "href"), pg.get_attribute("a[data-acc=obre]", "href"))
    fes_prova(pg, 2)
    ok("recomanació: 9 capítols", "temporada de 9 capítols" in text(pg), text(pg)[:120])
    pg.screenshot(path=SHOTS + "01c-durada.png")
    tria(pg, "9 capítols")
    mt = model(pg)["temporada"]
    ok("temporada desada", (mt["n"], mt["tema"], mt["nivellInicial"], mt["capitols"]) == (1, "equacions", 2, 9), str(mt))
    tria(pg, "30 minuts")
    ok("després de 4 respostes: el tema", "classe de matemàtiques" in text(pg))
    ok("«Ja he parlat…» ja no hi és", pg.locator("[data-acc=tincCodi]").count() == 0)
    ok("«Enrere» hi és", pg.locator("[data-acc=enrere]").count() == 1)
    opcio(pg, "enrere", "Enrere")
    ok("«Enrere» torna al temps", "estona" in text(pg), text(pg)[:50])
    tria(pg, "30 minuts"); tria(pg, "Resolem equacions")
    tria(pg, "Ho he fet a classe")
    link = pg.locator("a[data-acc=obre]")
    href = link.get_attribute("href")
    ok("activitat: enllaç real amb guia=", href.startswith("https://repas.step-quiz.net/full.html?full=5&bloc=primer_grau&guia=") and len(href.split("guia=")[1]) == 8, href)
    ok("activitat: s'obre en una pestanya nova", link.get_attribute("target") == "_blank")
    pg.screenshot(path=SHOTS + "02-activitat.png")
    with ctx.expect_page() as nova_pestanya:
        link.click()
    nova_pestanya.value.close()
    pg.wait_for_timeout(150)
    ok("espera: «prem Torna a la Maryam»", "Torna a la Maryam" in text(pg), text(pg)[:80])
    ok("espera: «Si ja l'has tancada…»", "Si ja l'has tancada" in (pg.text_content("#torn .nota") or ""))
    ok("espera: quatre respostes", pg.locator("[data-acc=anat]").count() == 4)
    ok("espera: sense la caixa de prova", pg.locator(".prova").count() == 0)
    ok("espera: el mateix token per tornar-hi", pg.locator("a[data-acc=reobre]").get_attribute("href") == href)
    pg.screenshot(path=SHOTS + "03-espera.png")
    pg.reload(); pg.wait_for_selector("#missatge")
    ok("recarregar amb l'activitat oberta: torna a l'espera", "Torna a la Maryam" in text(pg))
    opcio(pg, "anat", "M'he equivocat en bastantes")
    ok("resultat sense coincidència: «Ho tinc apuntat…»", "Vols practicar-ho" in text(pg), text(pg)[:60])
    tria(pg, "Practiquem-ho")
    ok("«Practiquem-ho»: la mateixa activitat", "repas.step-quiz.net" in (pg.locator("a[data-acc=obre]").get_attribute("href") or ""))
    with ctx.expect_page() as np2:
        pg.click("a[data-acc=obre]")
    np2.value.close(); pg.wait_for_timeout(150)
    opcio(pg, "anat", "M'he equivocat en bastantes")
    ok("el segon cop: tancament", "Com creus que t'ha anat" in text(pg), text(pg)[:60])
    ok("tancament: la 4a separada", pg.locator("#torn hr.apart").count() == 1)
    tria(pg, "Ho he trobat massa difícil")
    ok("final: el pla", "el que hem treballat avui" in text(pg), text(pg))
    pg.wait_for_selector("#copia:not([disabled])")
    codi = pg.input_value("#codi")
    ok("final: codi ric, que no es veu", bool(re.fullmatch(r"TM2\.[A-Za-z0-9_-]+", codi)) and pg.locator("#codi").is_hidden(), codi[:30])
    ok("final: «Vull fer una mica més»", pg.locator("#torn [data-acc=unaMes]").count() == 1)
    ok("final: «Mira els teus èxits», el primer", pg.locator("#torn .opcions .opcio").first.get_attribute("data-acc") == "exits")
    opcio(pg, "exits", "Mira els teus èxits"); pg.wait_for_timeout(80)
    ok("«Mira els teus èxits»: la finestra d'èxits", pg.locator("#torn .ex").count() == 1)
    opcio(pg, "torna", "Torna"); pg.wait_for_timeout(80)
    pg.wait_for_selector("#copia:not([disabled])")
    ok("«Torna»: de nou al final, amb el codi", "el que hem treballat avui" in text(pg) and pg.input_value("#codi") == codi)
    pg.screenshot(path=SHOTS + "04-final.png", full_page=True)
    model = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("memòria: sessió desada", model["nSessions"] == 1 and model["sessions"][0]["feeling"] == "dificil" and model["avui"]["usats"] == 22)  # 2 of the level test (chapter 0) + 20
    ok("memòria: resultat dit per l'alumne", model["sessions"][0]["done"][1].get("font") == "alumne")  # [0] is the level test
    pg.reload(); pg.wait_for_selector("#missatge")
    pg.wait_for_selector("#copia:not([disabled])")
    ok("recarregar el mateix dia: el final i el codi", pg.input_value("#codi") == codi)
    # «Vull fer una mica més»: a second session the same day, the first one kept
    final = text(pg)
    opcio(pg, "unaMes", "Vull fer una altra sessió"); pg.wait_for_timeout(80)
    m3 = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("«Una mica més»: una sessió nova el mateix dia", text(pg) != final and m3["avui"]["day"] == model["avui"]["day"]
       and "fi" not in m3["avui"] and len(m3["sessions"]) == 1 and m3["convo"] is not None, text(pg)[:60])
    # Another day: the saved session is from yesterday
    model["avui"]["day"] = "2026-01-05"
    if model["avui"].get("fi"): model["avui"]["fi"] = 1767600000000  # it also ENDED that day (2026-01-05; version 39 decides by fi)
    pg.evaluate("m => localStorage.setItem('guia:v1', m)", json.dumps(model))
    pg.reload(); pg.wait_for_selector("#missatge")
    ok("un altre dia: «Hola de nou!»", text(pg).startswith("Hola de nou!"), text(pg)[:90])
    pg.screenshot(path=SHOTS + "05-hola-de-nou.png")
    opcio(pg, "comencem", "comencem")
    ok("«D'acord, comencem»: continua la temporada", "Continuem la temporada: equacions" in text(pg), text(pg)[:80])
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # 2. The code on another computer: valid (lower case, spaces), wrong, then continue
    ctx, pg, errs = nova(b)
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    opcio(pg, "tincCodi", "Ja he parlat")
    ok("entrar codi: el camp té el focus", pg.evaluate("document.activeElement.id") == "entrada")
    pg.fill("#entrada", "XXXX-YYYY")
    pg.keyboard.press("Enter"); pg.wait_for_timeout(80)
    ok("codi equivocat: missatge", pg.locator(".error").count() == 1, pg.text_content(".error") if pg.locator(".error").count() else "")
    pg.fill("#entrada", "  " + codi[:200] + "\n" + codi[200:] + "  ")
    pg.click("#torn button[type=submit]"); pg.wait_for_timeout(400)
    ok("codi bo: el final d'avui, amb el pla", "el que hem treballat avui" in text(pg), text(pg)[:120])
    abans_no = text(pg)
    m2 = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("codi bo: perfil recuperat", m2["profile"] == {"curs": "4eso", "calc": "si", "itinerari": "B", "docent": "professora"}, str(m2["profile"]))
    # «Començar de nou» from the footer, then «No» and «Sí»
    peu(pg, "deNou"); pg.wait_for_timeout(60)
    ok("començar de nou: pregunta", "Segur" in text(pg))
    opcio(pg, "torna", "No")
    ok("«No»: torna on era", text(pg) == abans_no, text(pg)[:60])
    peu(pg, "deNou"); pg.wait_for_timeout(60)
    opcio(pg, "confirma", "Sí, comença de nou")
    ok("«Sí»: de zero", "m'han posat com a nom Maryam" in text(pg) and pg.locator("[data-acc=tincCodi]").count() == 1)
    peu(pg, "elMeuCodi"); pg.wait_for_timeout(60)
    ok("«El meu codi»", pg.locator("#codi").count() == 1)
    opcio(pg, "torna", "Torna")
    ok("«Torna» des del codi", "m'han posat com a nom Maryam" in text(pg))
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # 3. Test mode: the violet box, and the book (no return)
    ctx, pg, errs = nova(b)
    pg.goto(BASE + "#prova"); pg.wait_for_selector("#missatge")
    for f in [*INICI, "30 minuts", "Resolem equacions", "Ho he fet a classe"]:  # the test box counts the level test's 8 minutes
        tria(pg, f)
    with ctx.expect_page() as np_:
        pg.click("a[data-acc=obre]")
    np_.value.close(); pg.wait_for_timeout(120)
    ok("#prova: caixa lila (els 4 resultats del repàs)", pg.locator(".prova [data-acc=prova]").count() == 4)
    pg.screenshot(path=SHOTS + "06-prova.png", full_page=True)
    opcio(pg, "prova", "Sobretot errors de signes")
    ok("#prova: diagnòstic de signes", "signes dels nombres negatius" in text(pg), text(pg)[:80])
    ok("#prova: prova mesurada (no hipòtesi)", json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))["skills"]["ent.suma-resta"]["st"] == "gap")
    peu(pg, "deNou"); opcio(pg, "confirma", "Sí")
    for f in [*INICI, "30 minuts", "Resolem equacions", "No sé com es resol", "No recordo haver-ho fet mai"]:
        tria(pg, f)
    ok("llibre: activitat", pg.locator("a[data-acc=obre]").get_attribute("href") == "https://llibre.step-quiz.net/2eso.html#ud4")
    with ctx.expect_page() as np_:
        pg.click("a[data-acc=obre]")
    np_.value.close(); pg.wait_for_timeout(120)
    ok("llibre: «Ho has fet?»", "Ho has fet?" in text(pg) and pg.locator("[data-acc=anat]").count() == 2 and pg.locator(".prova").count() == 0)
    opcio(pg, "anat", "Ho he fet")
    ok("llibre → exercicis amb «Mira com es resol»", "Mira com es resol" in text(pg), text(pg)[:80])
    peu(pg, "deNou"); opcio(pg, "confirma", "Sí")
    for f in [*INICI, "15 minuts", "Resolem equacions", "No sé com es resol", "No recordo haver-ho fet mai"]:
        tria(pg, f)
    # the level test took 8 of the 15 minutes: the book (10) no longer fits
    ok("15 minuts: no hi cap més, tancament", "Com creus que t'ha anat" in text(pg), text(pg)[:80])
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # 4. No storage at all
    ctx, pg, errs = nova(b)
    pg.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });")
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    ok("sense memòria: avís", pg.is_visible("#avis") and "no em deixa guardar" in pg.text_content("#avis"))
    tria(pg, "Sí, comencem")
    ok("sense memòria: la conversa continua", "quin curs" in text(pg))
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # 5. Content that does not load; an app that does not load (the watchdog)
    ctx, pg, errs = nova(b)
    pg.route("**/content/resources.json", lambda r: r.fulfill(status=404, body="no"))
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    ok("contingut que no carrega: missatge", "No he pogut carregar" in text(pg) and "404" in pg.text_content(".detall"))
    ctx.close()
    ctx, pg, errs = nova(b)
    pg.route("**/js/app.js*", lambda r: r.fulfill(status=404, body="no"))
    navs = []
    pg.on("framenavigated", lambda f: f == pg.main_frame and navs.append(1))
    pg.goto(BASE); pg.wait_for_timeout(25500)  # two watchdog rounds of 12 s (version 39)
    ok("app que no carrega: torna a carregar sola una vegada, i després el vigia avisa", pg.is_visible("#vigia") and len(navs) == 2, f"{len(navs)} càrregues")
    ok("el vigia diu on s'ha aturat", "fase: html" in pg.text_content("#vigia-detall"), pg.text_content("#vigia-detall"))
    ctx.close()

    # 6. Phone width, dark theme, keyboard, hover rule
    ctx, pg, errs = nova(b, viewport={"width": 360, "height": 740}, color_scheme="dark")
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    for f in [*INICI, "15 minuts", "Resolem problemes"]:
        tria(pg, f)
    ok("mòbil: res no surt pels costats", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    pg.screenshot(path=SHOTS + "07-mobil-fosc.png", full_page=True)
    pg.keyboard.press("Tab"); pg.keyboard.press("Enter"); pg.wait_for_timeout(80)
    ok("teclat: Tab i Retorn trien", "Repàs" in (pg.text_content(".etiqueta") or ""), pg.text_content("#missatge")[:40])
    pg.screenshot(path=SHOTS + "08-mobil-activitat.png", full_page=True)
    btn = pg.locator("[data-acc=araNo]")
    box0 = btn.bounding_box()
    btn.hover(); pg.wait_for_timeout(50)
    sh = btn.evaluate("e => getComputedStyle(e).boxShadow + ' | ' + getComputedStyle(e).borderTopColor")
    ok("hover: vora negra (blanca en fosc), res no es mou", ("rgb(0, 0, 0)" in sh or "rgb(255, 255, 255)" in sh) and btn.bounding_box() == box0, sh)
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()
    b.close()


# 7. A double click on «Som-hi» notes the activity once
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx, pg, errs = nova(b)
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    for f in [*INICI, "15 minuts", "Resolem equacions", "Jo sé resoldre"]:
        tria(pg, f)
    pg.evaluate("() => { const a = document.querySelector('a[data-acc=obre]'); a.removeAttribute('target'); a.setAttribute('href', '#'); a.click(); a.click(); }")
    pg.wait_for_timeout(150)
    opcio(pg, "enrere", "Enrere")
    print(("OK " if pg.locator("a[data-acc=obre]").count() == 1 else "XX ") + "doble clic a «Som-hi»: un sol «Enrere» torna a la targeta", "; ".join(errs[:2]))

    # 7. «Torna a la Maryam»: the activity's tab becomes Maryam, the old tab steps aside, nothing counts twice
    ctx, pg, errs = nova(b, viewport={"width": 1000, "height": 800})
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    for f in [*INICI4, "30 minuts", "Resolem equacions", "Jo sé resoldre"]:
        tria(pg, f)
    href = pg.locator("a[data-acc=obre]").get_attribute("href")
    ok("retorn: l'activitat porta guia=", "equacions.html" in href and "&guia=" in href, href)
    tk = href.split("guia=")[1][:8]
    with ctx.expect_page() as np_:
        pg.click("a[data-acc=obre]")
    act = np_.value
    act.on("pageerror", lambda e: errs.append("activitat: " + str(e)))
    pg.wait_for_timeout(150)
    def retorn(dades):
        return "#r1.operacions." + base64.urlsafe_b64encode(json.dumps(dades).encode()).decode().rstrip("=")
    bona = {"encert": True, "intents": 1, "segons": 40, "errors": []}
    dades = {"tk": tk, "act": "equacions", "durada": 300, "visible": 290, "pauses": [70],
             "preguntes": [bona, bona, bona, {"encert": True, "intents": 2, "segons": 90, "errors": ["AILLAR_SIGNE"]},
                           {"encert": False, "intents": 3, "segons": 120, "errors": ["AILLAR_SIGNE"], "ajuda": True}]}
    act.goto(BASE + retorn(dades)); act.wait_for_selector("#missatge")
    ok("retorn: la pestanya de l'activitat és ara la Maryam", "no t'han sortit" in (act.text_content("#missatge") or ""), (act.text_content("#missatge") or "")[:80])
    ok("retorn: l'adreça ja no porta el resultat", act.evaluate("location.hash") == "")
    pg.wait_for_timeout(250)
    ok("retorn: la pestanya vella s'aparta", "que t'he obert" in text(pg) and pg.locator("[data-acc=continuaAqui]").count() == 1, text(pg)[:80])
    pg.screenshot(path=SHOTS + "07-pestanya-vella.png")
    m = json.loads(act.evaluate("localStorage.getItem('guia:v1')"))
    d = m["avui"]["done"][-1]  # [0] is the level test (chapter 0, 2 minutes)
    ok("retorn: desat amb les preguntes i el temps", d.get("font") == "web" and len(d["preguntes"]) == 5 and d["durada"] == 300 and m["avui"]["usats"] == 7, json.dumps(d)[:120])
    ok("retorn: és una prova, no una hipòtesi", m["skills"]["alg.eq1.dos-membres"]["st"] == "gap" and m["calib"]["total"] == 1)
    ok("retorn: el rellotge de la conversa", isinstance(m["avui"].get("rellotge", {}).get("visible"), int))
    act.goto("about:blank"); act.goto(BASE + retorn(dades)); act.wait_for_selector("#missatge")
    m2 = json.loads(act.evaluate("localStorage.getItem('guia:v1')"))
    ok("retorn: el mateix resultat no compta dos cops", len(m2["avui"]["done"]) == 2 and "no t'han sortit" in (act.text_content("#missatge") or ""))
    pg.wait_for_timeout(200)
    pg.click("[data-acc=continuaAqui]"); pg.wait_for_timeout(250)
    ok("«Continua aquí»: la conversa on és", "no t'han sortit" in text(pg), text(pg)[:60])
    ok("«Continua aquí»: l'altra pestanya s'aparta", "Continuem a l'altra pestanya" in (act.text_content("#missatge") or ""))
    act.click("[data-acc=enrere]") if act.locator("[data-acc=enrere]").count() else None
    ok("una pestanya apartada no fa res més", act.locator("[data-acc=continuaAqui]").count() == 1)
    tria(pg, "T'ajudo") if pg.locator("#torn button[data-acc=tria]", has_text="T'ajudo").count() else None
    fals = dict(dades, tk="ZZZZZZZZ")
    abans = pg.evaluate("localStorage.getItem('guia:v1')")
    p3 = ctx.new_page(); p3.on("pageerror", lambda e: errs.append("p3: " + str(e)))
    p3.goto(BASE + retorn(fals)); p3.wait_for_selector("#missatge")
    ok("un resultat d'un altre token no compta", json.loads(p3.evaluate("localStorage.getItem('guia:v1')"))["avui"]["done"] == json.loads(abans)["avui"]["done"])
    p3.goto("about:blank"); p3.goto(BASE + "#r1.operacions.no-es-res"); p3.wait_for_selector("#missatge")
    ok("un resultat mal fet: ni compta ni dona error", p3.evaluate("location.hash") == "")
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # Page version 45 (audit v39 B5): the result comes back although the link was opened without «Som-hi» (long
    # press → «obre en una pestanya nova»), or after «← Enrere»; a result that does not count says so.
    desat = lambda pg: json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    def resultat(tk):
        preg = [{"encert": True, "intents": 1, "ajuda": False, "segons": 20, "errors": [], "nivell": i // 2 + 1} for i in range(4)]
        return BASE + "#r1.operacions." + base64.urlsafe_b64encode(json.dumps({"tk": tk, "act": "equacions", "durada": 120, "visible": 110, "pauses": [], "preguntes": preg}).encode()).decode().rstrip("=")
    for cas in ("sense «Som-hi»", "«Som-hi» i «← Enrere»"):
        ctx, pg, errs = nova(b)
        pg.goto(BASE); pg.wait_for_selector("#torn button")
        for f in INICI[:6]:
            tria(pg, f)
        pg.wait_for_selector("a[data-acc=obre]")
        tk = pg.get_attribute("a[data-acc=obre]", "href").split("guia=")[1][:8]
        if cas != "sense «Som-hi»":
            with ctx.expect_page() as np_:
                pg.click("a[data-acc=obre]")
            np_.value.close(); pg.wait_for_timeout(200)
            pg.click("[data-acc=enrere]"); pg.wait_for_selector("a[data-acc=obre]"); pg.wait_for_timeout(200)
            ok(f"retorn {cas}: «← Enrere» torna a l'enllaç", desat(pg).get("pending") is None)
        act = ctx.new_page(); act.on("pageerror", lambda e: errs.append("activitat: " + str(e)))
        act.goto(resultat(tk)); act.wait_for_selector("#missatge"); act.wait_for_timeout(300)
        m = desat(act)
        fets = [d.get("resource") for d in (m.get("avui") or {}).get("done", [])]
        ok(f"retorn {cas}: compta", fets == ["op.equacions.prova"] and m.get("pending") is None and not m.get("ofertes"), str(fets))
        ok(f"retorn {cas}: la conversa continua", act.locator("#torn button", has_text="capítols").count() > 0, text(act)[:80])
        act.goto("about:blank"); act.goto(resultat(tk)); act.wait_for_selector("#missatge"); act.wait_for_timeout(300)
        ok(f"retorn {cas}: el mateix resultat, un altre cop: no compta i ho diu", len(desat(act)["avui"]["done"]) == 1 and "no l'he pogut apuntar" in (act.text_content("#avis") or ""), (act.text_content("#avis") or "")[:80])
        ok(f"retorn {cas}: cap error", not errs, "; ".join(errs[:3]))
        ctx.close()

    b.close()

print("\n".join(results))
print(f"\n{sum(r.startswith('OK') for r in results)} de {len(results)} correctes")
