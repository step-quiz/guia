"""Browser scenarios for index.html (served at http://127.0.0.1:8765/). Prints one line per scenario."""
import os
os.makedirs(os.environ.get("CAPTURES", "/tmp/guia-captures/"), exist_ok=True)
import base64, json, re, sys
from playwright.sync_api import sync_playwright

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
TEMES = ["Equacions", "Percentatges", "Sumar i restar fraccions", "Multiplicar i dividir fraccions", "Potències", "Teorema de Pitàgores"]  # open to a new student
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


with sync_playwright() as p:
    b = p.chromium.launch(args=LNA)

    # 1. First visit and a whole route: equations → repas → «M'he equivocat en bastantes» → close → end and code
    ctx, pg, errs = nova(b, viewport={"width": 1100, "height": 900})
    pg.goto(BASE)
    pg.wait_for_selector("#missatge")
    ok("primera visita: salutació", "Sóc un programa informàtic i m'han posat com a nom Maryam" in text(pg), text(pg)[:80])
    ok("primera visita: negreta", pg.locator("#missatge strong").count() >= 1)
    ok("primera visita: sense «Ja he parlat…» (versió 50: és al menú)", pg.locator("[data-acc=tincCodi]").count() == 0)
    ok("peu amb la versió", pg.text_content(".versio") == "Versió 115")
    pg.screenshot(path=SHOTS + "01-inici.png")
    tria(pg, "Sí, comencem")
    ok("cap «Quin curs fas?»", "curs" not in text(pg), text(pg)[:80])
    ok("professor o professora (versió 49)", "un professor o una professora" in text(pg), text(pg)[:80])
    tria(pg, "Una professora")
    ok("ni Matemàtiques A o B ni calculadora (decisió del David)", "aplicades" not in text(pg) and "calculadora" not in text(pg), text(pg)[:60])
    ok("«Quin tema vols millorar?»: els temes de content/temes.json oberts (versió 69)", "Quin tema vols millorar?" in text(pg) and [x.strip() for x in pg.locator("#torn button[data-acc=tria] .titol").all_text_contents()] == TEMES, text(pg)[:60])
    ok("els temes, en post-its amb el seu exemple escrit a mà", pg.locator("#torn .opcions.nuvol .postit").count() == len(TEMES) and pg.locator("#torn .postit .ma .fr").count() >= 4, str(pg.locator("#torn .postit").count()))
    tria(pg, "Equacions")
    ok("després del tema, la prova (cap torn de temporada)", pg.locator("a[data-acc=obre]").count() == 1 and guardat(pg)["temporada"]["tema"] == "equacions", text(pg)[:80])
    ok("capítol 0: la prova de nivell a step-quiz.net", "prova=nivell" in pg.get_attribute("a[data-acc=obre]", "href"), pg.get_attribute("a[data-acc=obre]", "href"))
    ok("capítol 0: la prova sense «Ara no» (com totes les targetes des de la versió 53)", pg.locator("[data-acc=araNo]").count() == 0)
    ok("capítol 0: la targeta sense cap rètol (versió 54), i cap nombre d'equacions", pg.locator("#torn .etiqueta").count() == 0 and not re.search(r"\d", text(pg)), text(pg)[:80])
    ok("«Enrere»: una icona abans de la pregunta", pg.locator("#torn .pregunta > [data-acc=enrere].enrere-icona + #missatge").count() == 1)
    pg.screenshot(path=SHOTS + "01b-prova.png")
    fes_prova(pg, 2)
    ok("després de la prova, de seguida el capítol 1: «Quanta estona…» (versió 55)", "estona" in text(pg), text(pg)[:80])
    ok("després de la prova: cap diagnòstic més (versió 52)", "Quan veus una equació" not in text(pg))
    pg.screenshot(path=SHOTS + "01c-temps.png")
    # review «Coherència de la conversa» (2026-12-18): a question with 2–4 answers is a poll on Maryam's side (C8)
    ok("«Quanta estona…»: una enquesta (sense rètol visible), tres files amb cercle", pg.locator("#torn .opcions.enquesta[role=group] > .opcio").count() == 3
       and pg.get_attribute("#torn .opcions.enquesta", "aria-label") == "Tria'n una"
       and pg.evaluate("getComputedStyle(document.querySelector('#torn .enquesta > .opcio'), '::before').borderRadius") == "50%"
       and pg.evaluate("getComputedStyle(document.querySelector('#torn .enquesta > .opcio'), '::after').content") == "none")
    mt = model(pg)["temporada"]
    ok("temporada desada: 6 sessions per defecte", (mt["n"], mt["tema"], mt["nivellInicial"], mt["capitols"]) == (1, "equacions", 2, 6), str(mt))
    ok("el capítol 1, a la mateixa sessió: el temps", "estona" in text(pg), text(pg)[:50])
    ok("cap rètol de resum (versió 52)", pg.locator("#capitol").count() == 0)
    tria(pg, "30 minuts")
    ok("«Ja he parlat…» ja no hi és", pg.locator("[data-acc=tincCodi]").count() == 0)
    ok("«Enrere» hi és", pg.locator("[data-acc=enrere]").count() == 1)
    pg.click("[data-acc=enrere]"); pg.wait_for_timeout(80)
    ok("«Enrere» torna al temps", "estona" in text(pg), text(pg)[:50])
    tria(pg, "30 minuts")
    link = pg.locator("a[data-acc=obre]")
    href = link.get_attribute("href")
    ok("el pla: primer, «Mira com es resol»", href.startswith("https://step-quiz.net/resolucio.html?activitat=equacions"), href)
    ok("activitat: s'obre a la mateixa pestanya", link.get_attribute("target") is None)
    pg.screenshot(path=SHOTS + "02-activitat.png")
    # C3: the label is a bubble on the left, «D'acord» an answer on the right; C6: «Enrere» on the name line
    lab = pg.locator("#torn .etiqueta").bounding_box(); bt = pg.locator("a[data-acc=obre]").bounding_box()
    nom = pg.locator("#torn .qui").bounding_box(); en = pg.locator("#torn .enrere-icona").bounding_box()
    msg = pg.locator("#missatge .b").first.bounding_box()
    ok("activitat: el rètol a l'esquerra, «D'acord» a la dreta", lab["x"] < bt["x"] and bt["x"] + bt["width"] > lab["x"] + lab["width"], f"{lab} {bt}")
    ok("«Enrere» a la línia del nom, a la dreta; les bombolles comencen a la vora", abs((en["y"] + en["height"] / 2) - (nom["y"] + nom["height"] / 2)) < 6 and en["x"] > msg["x"] + msg["width"] and msg["x"] < nom["x"] + 4, f"{en} {nom} {msg}")
    obre(pg)
    ok("«Mira com es resol» porta guia= (versió 53)", "guia=" in href, href)
    ok("espera: «prem Torna a la Maryam», i si l'ha tancada, «Ja ho he vist»", "Torna a la Maryam" in text(pg) and pg.locator("[data-acc=anat]").count() == 2
       and "Ja ho he vist" in pg.text_content("#torn") and "Si ja l'has tancada" in (pg.text_content("#torn .nota") or ""), text(pg)[:80])
    ok("espera: el mateix enllaç per tornar-hi", pg.locator("a[data-acc=reobre]").get_attribute("href") == href)
    # David, 2026-12-18 («gairebé no es veu on ha de clicar»): the main button, green like «D'acord», on the right
    ro = pg.locator("a[data-acc=reobre]")
    fons = pg.evaluate("(s => s.backgroundImage !== 'none' ? 'ple' : s.backgroundColor)(getComputedStyle(document.querySelector('a[data-acc=reobre]')))")  # filled, as a colour or a gradient
    rb = ro.bounding_box(); lb = pg.locator("#torn .etiqueta").bounding_box()
    ok("espera: «Torna a obrir l'activitat» és el botó principal, a la dreta", "opcio primari" in (ro.get_attribute("class") or "")
       and fons not in ("rgba(0, 0, 0, 0)", "transparent") and rb["x"] + rb["width"] > lb["x"] + lb["width"], f"{fons} {rb} {lb}")
    pg.screenshot(path=SHOTS + "03-espera.png")
    pg.reload(); pg.wait_for_selector("#missatge")
    ok("recarregar amb l'activitat oberta: torna a l'espera", "Torna a la Maryam" in text(pg))
    pg.locator("#torn [data-acc=anat]").first.click(); pg.wait_for_timeout(100)
    href = pg.get_attribute("a[data-acc=obre]", "href")
    ok("després: la tanda del nivell, amb guia=", "step-quiz.net/equacions.html" in href and len(href.split("guia=")[1]) == 8, href)
    retorn_web(pg, bones(2))
    ok("una tanda fluixa: «Mira com es resol, amb calma»", "t'ha costat" in text(pg), text(pg)[:80])
    while "Com creus que t'ha anat" not in text(pg):
        if pg.locator("a[data-acc=obre]").count() and "guia=" not in pg.get_attribute("a[data-acc=obre]", "href"):
            obre(pg); pg.locator("#torn [data-acc=anat]").first.click(); pg.wait_for_timeout(100)
        elif pg.locator("a[data-acc=obre]").count():
            retorn_web(pg, bones(2))
        elif pg.locator("#torn [data-acc=anat]").count():
            pg.locator("#torn [data-acc=anat]").first.click(); pg.wait_for_timeout(100)
        elif pg.locator("a[data-acc=reobre]").count():
            envelleix(pg)
        elif pg.locator("#torn button[data-acc=tria]").count():
            pg.locator("#torn button[data-acc=tria]").last.click(); pg.wait_for_timeout(100)
        else:
            raise RuntimeError("encallat: " + (pg.text_content("#torn") or "")[:200])
    ok("el segon cop: tancament", "Com creus que t'ha anat" in text(pg), text(pg)[:60])
    ok("tancament: tres respostes; «reptes» ja no hi és (versió 61)", pg.locator("#torn hr.apart").count() == 0 and "reptes" not in (pg.text_content("#torn") or ""))
    tria(pg, "Ho he trobat massa difícil")
    # (version 57, David: the end says only that, and the sessions done; the first day is session 1)
    ok("final: «La sessió d'avui s'ha acabat» i el recompte", text(pg) == "La sessió d'avui s'ha acabat, moltes gràcies!Portes fetes 1 de 6 sessions.", text(pg))
    # (answers alike on the right, no «›»; version 109: no «close the tab», a page the student opened cannot; version 114:
    # «Copia el codi» on every end screen, in the row of the card, enabled once the code is made)
    pg.wait_for_selector("#torn .fi-fila #copia:not([disabled])", timeout=2000)
    ok("final: «Copia el codi» sempre, un sol botó, actiu, a la fila de la targeta", pg.locator("#copia").count() == 1
       and pg.locator("#torn .fi-fila > .fi-copia #copia").count() == 1)
    ok("final: dues respostes iguals, a la dreta, sense «›»", pg.locator("#torn .opcions.final .opcio").count() == 2
       and pg.locator("#torn .opcions.final .opcio").all_text_contents() == ["Vull veure els meus objectius", "Vull fer la següent sessió, avui"]
       and pg.evaluate("getComputedStyle(document.querySelector('#torn .opcions.final')).alignItems") in ("flex-end", "flow-end")
       and pg.evaluate("getComputedStyle(document.querySelector('#torn .opcions.final .opcio'), '::after').content") == "none"
       and len(set(pg.evaluate("[...document.querySelectorAll('#torn .opcions.final .opcio')].map(b => getComputedStyle(b).fontWeight + getComputedStyle(b).backgroundColor)"))) == 1)
    ok("final: «Necessito uns altres reptes», un botó a part (versió 61)", pg.locator("#torn [data-acc=repte]").count() == 1)
    pg.click("#torn [data-acc=repte]"); pg.wait_for_timeout(300)
    ok("final: el repte, contestat i sense botó", pg.locator("#torn [data-acc=repte]").count() == 0
       and ("més difícil" in pg.text_content("#torn") or "tanda d'aquest pas" in pg.text_content("#torn")), (pg.text_content("#torn") or "")[-120:])
    # (version 110, OBSERVACIONS S2: the answer is a Maryam bubble right after the card, before the answers; no plain note;
    # only that bubble enters, the rest of the screen does not blink)
    ok("final: el repte és una bombolla després de la targeta, abans de les respostes",
       pg.locator("#torn .fi-fila + .repte-resp .b").count() == 1 and pg.locator("#torn .repte-resp + .opcions.final").count() == 1
       and pg.locator("#torn p.nota").filter(has_text="Ho tinc apuntat").count() == 0 and pg.locator("#torn p.nota").filter(has_text="D'acord: la propera").count() == 0)
    ok("final: només entra la bombolla nova",
       pg.get_attribute("#torn", "data-nomes-bombolla") is not None
       and pg.evaluate("getComputedStyle(document.querySelector('#torn .fi-fila')).animationName") == "none"
       and pg.evaluate("getComputedStyle(document.querySelector('#torn #missatge .b')).animationName") == "none"
       and pg.evaluate("getComputedStyle(document.querySelector('#torn .repte-resp .b')).animationName") == "guia-entra")
    ok("final: cap botó «tancar la pestanya» ni línia d'estat (versió 109)", pg.locator("#torn [data-acc=tancaPestanya]").count() == 0 and pg.locator("#tancat").count() == 0)
    ok("final: «Vull fer una mica més»", pg.locator("#torn [data-acc=unaMes]").count() == 1)
    ok("final: «Mira els teus èxits», el primer", pg.locator("#torn .opcions .opcio").first.get_attribute("data-acc") == "exits")
    opcio(pg, "exits", "Vull veure els meus objectius"); pg.wait_for_timeout(80)
    ok("«Mira els teus èxits»: la finestra d'èxits", pg.locator("#torn .ex").count() == 1)
    opcio(pg, "torna", "Torna"); pg.wait_for_timeout(80)
    ok("«Torna»: de nou al final", "Portes fetes 1 de 6" in text(pg))
    pg.screenshot(path=SHOTS + "04-final.png", full_page=True)
    # the code, from the menu («El meu codi»)
    peu(pg, "elMeuCodi"); pg.wait_for_selector("#copia:not([disabled])")
    codi = pg.input_value("#codi")
    ok("el codi ric, des del menú, que no es veu", bool(re.fullmatch(r"TM2\.[A-Za-z0-9_-]+", codi)) and pg.locator("#codi").is_hidden(), codi[:30])
    opcio(pg, "torna", "Torna"); pg.wait_for_timeout(80)
    model = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    fets = [d["resource"] for d in model["sessions"][0]["done"]]
    ok("memòria: sessió desada", model["nSessions"] == 1 and model["sessions"][0]["feeling"] == "dificil" and fets[0] == "op.equacions.prova" and model["avui"]["desDe"] == 1, str(fets))
    ok("memòria: el resultat de la web", any(d.get("font") == "web" for d in model["sessions"][0]["done"][1:]))
    pg.reload(); pg.wait_for_selector("#missatge")
    ok("recarregar el mateix dia: el final", "Portes fetes 1 de 6" in text(pg) and pg.locator("#torn [data-acc=unaMes]").count() == 1)
    # «Vull fer una mica més»: a second session the same day, the first one kept
    final = text(pg)
    opcio(pg, "unaMes", "Vull fer la següent sessió, avui"); pg.wait_for_timeout(80)
    m3 = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("«Una mica més»: una sessió nova el mateix dia", text(pg) != final and m3["avui"]["day"] == model["avui"]["day"]
       and "fi" not in m3["avui"] and len(m3["sessions"]) == 1 and m3["convo"] is not None, text(pg)[:60])
    # Another day: the saved session is from yesterday
    model["avui"]["day"] = "2026-01-05"
    if model["avui"].get("fi"): model["avui"]["fi"] = 1767600000000  # it also ENDED that day (2026-01-05; version 39 decides by fi)
    pg.evaluate("m => localStorage.setItem('guia:v1', m)", json.dumps(model))
    pg.reload(); pg.wait_for_selector("#missatge")
    ok("un altre dia: «Hola de nou!»", text(pg).startswith("Hola de nou!"), text(pg)[:90])
    ok("«Hola de nou!»: cap «No sóc jo» (versió 53)", pg.locator("#torn [data-acc=deNou]").count() == 0 and "No sóc jo" not in (pg.text_content("#torn") or ""))
    pg.screenshot(path=SHOTS + "05-hola-de-nou.png")
    opcio(pg, "comencem", "comencem")
    ok("«D'acord, comencem»: continua la temporada", "Continuem amb les equacions" in text(pg), text(pg)[:80])
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # 2. The code on another computer: valid (lower case, spaces), wrong, then continue
    ctx, pg, errs = nova(b)
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    peu(pg, "carregaCodi")
    ok("entrar codi: el camp té el focus", pg.evaluate("document.activeElement.id") == "entrada")
    pg.fill("#entrada", "XXXX-YYYY")
    pg.keyboard.press("Enter"); pg.wait_for_timeout(80)
    ok("codi equivocat: missatge", pg.locator(".error").count() == 1, pg.text_content(".error") if pg.locator(".error").count() else "")
    pg.fill("#entrada", "  " + codi[:200] + "\n" + codi[200:] + "  ")
    pg.click("#torn button[type=submit]"); pg.wait_for_timeout(400)
    ok("codi bo: «Hola de nou!», amb el pla", text(pg).startswith("Hola de nou!") and "vam quedar" in text(pg), text(pg)[:120])
    abans_no = text(pg)
    m2 = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("codi bo: perfil recuperat", m2["profile"] == {"curs": None, "calc": None, "itinerari": None, "docent": "professora"}, str(m2["profile"]))
    # «Començar de nou» from the footer, then «No» and «Sí»
    peu(pg, "deNou"); pg.wait_for_timeout(60)
    ok("començar de nou: pregunta", "Segur" in text(pg))
    opcio(pg, "torna", "No")
    ok("«No»: torna on era", text(pg) == abans_no, text(pg)[:60])
    peu(pg, "deNou"); pg.wait_for_timeout(60)
    opcio(pg, "confirma", "Sí, comença de nou")
    ok("«Sí»: de zero", "m'han posat com a nom Maryam" in text(pg))
    peu(pg, "elMeuCodi"); pg.wait_for_timeout(60)
    ok("«El meu codi»", pg.locator("#codi").count() == 1)
    opcio(pg, "torna", "Torna")
    ok("«Torna» des del codi", "m'han posat com a nom Maryam" in text(pg))
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # 3. Test mode: the violet box of the level test; level 5, then the problems only with the student's yes (D3)
    ctx, pg, errs = nova(b)
    pg.goto(BASE + "#prova"); pg.wait_for_selector("#missatge")
    for f in INICI[:-1]:
        tria(pg, f)
    obre(pg)
    ok("#prova: caixa lila (un botó per nivell de la prova: 0–5), i cap «Com t'ha anat?» (versió 61)", pg.locator(".prova [data-acc=prova]").count() == 6 and pg.locator("#torn [data-acc=anat]").count() == 0)
    pg.screenshot(path=SHOTS + "06-prova.png", full_page=True)
    opcio(pg, "prova", boto_prova(5))
    ok("#prova: nivell 5", guardat(pg)["temporada"]["nivellInicial"] == 5, str(guardat(pg)["temporada"]))
    tria(pg, "30 minuts")
    ok("nivell 5: «Vols que fem problemes amb equacions?»", "Vols que fem problemes amb equacions?" in text(pg), text(pg)[:80])
    tria(pg, "Encara no")
    # (step-quiz.net's resolucio.html counts from 0: nivell=4 is Maryam's level 5, the equations with denominators)
    ok("«Encara no»: equacions amb denominadors", "resolucio.html?activitat=equacions&nivell=4" in (pg.get_attribute("a[data-acc=obre]", "href") or ""), pg.get_attribute("a[data-acc=obre]", "href"))
    ok("«Encara no» desat", guardat(pg)["temporada"]["preguntats"]["6"]["r"] == "no")
    peu(pg, "deNou"); opcio(pg, "confirma", "Sí")
    for f in INICI[:-1]:
        tria(pg, f)
    obre(pg); opcio(pg, "prova", boto_prova(5)); tria(pg, "30 minuts"); tria(pg, "Sí")
    ok("«Sí»: els problemes", "problemes" in (pg.text_content("#torn .etiqueta") or "").lower() or "problemes" in (pg.get_attribute("a[data-acc=obre]", "href") or ""), (pg.text_content("#torn .etiqueta") or "") + " " + (pg.get_attribute("a[data-acc=obre]", "href") or ""))
    peu(pg, "deNou"); opcio(pg, "confirma", "Sí")
    for f in [*INICI[:-1], "@prova0"]:
        tria(pg, f)
    ok("després de la prova, de seguida «Quanta estona…» (versió 55: cap «Continuem ara?» ni «Ho deixem per avui»)", "estona" in text(pg) and "Ho deixem per avui" not in (pg.text_content("#torn") or ""), text(pg)[:80])
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # 4. No storage at all
    ctx, pg, errs = nova(b)
    pg.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });")
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    ok("sense memòria: avís", pg.is_visible("#avis") and "no em deixa guardar" in pg.text_content("#avis"))
    tria(pg, "Sí, comencem")
    ok("sense memòria: la conversa continua", "professor o una professora" in text(pg))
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
    for f in INICI:
        tria(pg, f)
    ok("mòbil: res no surt pels costats", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    pg.screenshot(path=SHOTS + "07-mobil-fosc.png", full_page=True)
    # the hover rule on an answer (since version 53 the cards have no «Ara no»)
    btn = pg.locator("#torn button[data-acc=tria]").nth(1)
    box0 = btn.bounding_box()
    btn.hover(); pg.wait_for_timeout(50)
    sh = btn.evaluate("e => getComputedStyle(e).boxShadow + ' | ' + getComputedStyle(e).borderTopColor")
    ok("hover: vora negra (blanca en fosc), res no es mou", ("rgb(0, 0, 0)" in sh or "rgb(255, 255, 255)" in sh) and btn.bounding_box() == box0, sh)
    pg.mouse.move(0, 0)
    # (since version 55 this view comes right after the test's result, a new page load: the focus starts at the top)
    pg.locator("#torn button[data-acc=tria]").first.focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(80)
    ok("teclat: Retorn tria", "Mira com es resol" in (pg.text_content(".etiqueta") or ""), pg.text_content("#missatge")[:40])
    pg.screenshot(path=SHOTS + "08-mobil-activitat.png", full_page=True)
    ok("la targeta: només «D'acord» (versió 53)", pg.locator("#torn .activitat button, #torn .activitat a").count() == 1 and pg.text_content("a[data-acc=obre]").strip().startswith("D'acord"), pg.text_content("#torn .activitat"))
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()
    b.close()


# 7. A double click on «Som-hi» notes the activity once
with sync_playwright() as p:
    b = p.chromium.launch(args=LNA)
    ctx, pg, errs = nova(b)
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    for f in [*INICI, "15 minuts"]:
        tria(pg, f)
    pg.evaluate("() => { const a = document.querySelector('a[data-acc=obre]'); a.removeAttribute('target'); a.setAttribute('href', '#'); a.click(); a.click(); }")
    pg.wait_for_timeout(150)
    pg.click("[data-acc=enrere]"); pg.wait_for_timeout(80)
    print(("OK " if pg.locator("a[data-acc=obre]").count() == 1 else "XX ") + "doble clic a «Som-hi»: un sol «Enrere» torna a la targeta", "; ".join(errs[:2]))

    # 7. «Torna a la Maryam»: the activity's tab becomes Maryam, the old tab steps aside, nothing counts twice
    ctx, pg, errs = nova(b, viewport={"width": 1000, "height": 800})
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    for f in [*INICI4, "30 minuts"]:
        tria(pg, f)
    # «Mira com es resol» comes back with «Torna a la Maryam» (version 53): no questions, 70 s → the set
    retorn_web(pg, [], act="resolucio", durada=70)
    ok("«Torna a la Maryam» de la resolució: la tanda", "guia=" in (pg.get_attribute("a[data-acc=obre]", "href") or "") and "equacions.html" in pg.get_attribute("a[data-acc=obre]", "href"), text(pg)[:80])
    href = pg.locator("a[data-acc=obre]").get_attribute("href")
    ok("retorn: l'activitat porta guia=", "equacions.html" in href and "&guia=" in href, href)
    tk = href.split("guia=")[1][:8]
    with ctx.expect_page() as np_:  # Ctrl: the student asks for a new tab (two tabs, the old one steps aside)
        pg.click("a[data-acc=obre]", modifiers=["Control"])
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
    # the acknowledgement (version 83, js/voice/acusament.js) is said once, on the first bubble of the view that follows
    # the return; the same turn drawn again later (a second return, another tab) has it no more
    ack = act.locator("#missatge > .b").first.text_content() or ""
    ok("retorn: l'acusament, en negreta i en una bombolla", act.locator("#missatge > .b:first-child strong").count() == 1 and len(ack) > 3, ack)
    despres = (act.text_content("#missatge") or "")[len(ack):]
    ok("retorn: la pestanya de l'activitat és ara la Maryam", bool(despres) and "Torna a la Maryam" not in despres, despres[:80])
    ok("retorn: l'adreça ja no porta el resultat", act.evaluate("location.hash") == "")
    pg.wait_for_timeout(250)
    ok("retorn: la pestanya vella s'aparta", "que t'he obert" in text(pg) and pg.locator("[data-acc=continuaAqui]").count() == 1, text(pg)[:80])
    pg.screenshot(path=SHOTS + "07-pestanya-vella.png")
    m = json.loads(act.evaluate("localStorage.getItem('guia:v1')"))
    d = m["avui"]["done"][-1]  # [0] the level test (chapter 0), [1] «Mira com es resol» (70 s: 2 minutes)
    ok("retorn: desat amb les preguntes i el temps", d.get("font") == "web" and len(d["preguntes"]) == 5 and d["durada"] == 300 and m["avui"]["usats"] == 7
       and m["avui"]["done"][1].get("answer") == "fet" and m["avui"]["done"][1].get("act") == "resolucio", json.dumps(m["avui"]["done"][1])[:120])
    ok("retorn: una evidència mesurada", any(e.get("r") for e in m["skills"]["alg.eq1.un-pas"]["ev"]), json.dumps(m["skills"])[:120])
    ok("retorn: el rellotge de la conversa", isinstance(m["avui"].get("rellotge", {}).get("visible"), int))
    act.goto("about:blank"); act.goto(BASE + retorn(dades)); act.wait_for_selector("#missatge")
    m2 = json.loads(act.evaluate("localStorage.getItem('guia:v1')"))
    ok("retorn: el mateix resultat no compta dos cops", len(m2["avui"]["done"]) == 3 and (act.text_content("#missatge") or "") == despres)
    pg.wait_for_timeout(200)
    pg.click("[data-acc=continuaAqui]"); pg.wait_for_timeout(250)
    ok("«Continua aquí»: la conversa on és", text(pg) == despres, text(pg)[:60])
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

    # 7b. The activity opens in a layer over Maryam's page (review «Propostes de canvis» P2): the opening is saved,
    # the page never leaves, the sibling's «Torna a la Maryam» (its plan B, #r1 inside the frame) hands the result to
    # the page around, which counts it with the activity's token; Maryam inside the frame writes nothing
    ctx, pg, errs = nova(b)
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    for f in [*INICI, "15 minuts"]:
        tria(pg, f)
    while "guia=" not in (pg.get_attribute("a[data-acc=obre]", "href") or ""):
        pg.wait_for_timeout(50)
    href = pg.get_attribute("a[data-acc=obre]", "href")
    tk = href.split("guia=")[1][:8]
    ok("capa: «Som-hi» no obre cap pestanya nova", pg.get_attribute("a[data-acc=obre]", "target") is None)
    veure = "resolucio" in href  # a new level starts with «Mira com es resol», which comes back with no questions
    dades = {"tk": tk, "act": "resolucio" if veure else "equacions", "durada": 300, "visible": 290, "pauses": [],
             "preguntes": [] if veure else bones(4)}
    torna = BASE + "#r1.operacions." + base64.urlsafe_b64encode(json.dumps(dades).encode()).decode().rstrip("=")
    estat = {"torna": False}
    # the sibling's page: «Torna a la Maryam» when the test says so (no opener in a frame: the #r1 address, plan B)
    germa = ("<!doctype html><title>step-quiz.net</title><p id=g>Activitat de prova</p><script>"
             "setInterval(function(){fetch('https://step-quiz.net/torna').then(function(r){return r.text()})"
             ".then(function(t){if(t==='si')location.href=" + json.dumps(torna) + "})},150)</script>")
    pg.route("https://step-quiz.net/**", lambda r: r.fulfill(status=200, content_type="text/html", body=("si" if estat["torna"] else "no") if r.request.url.endswith("/torna") else germa))
    n = len(guardat(pg)["avui"]["done"])
    url = pg.url
    pg.click("a[data-acc=obre]")
    jo = json.loads(pg.evaluate("localStorage.getItem('guia:pestanya')"))["id"]
    pg.wait_for_selector(".capa iframe.capa-marc"); pg.wait_for_timeout(600)
    marc = pg.frame_locator(".capa iframe.capa-marc")
    ok("capa: l'activitat, dins la pàgina de la Maryam, que no marxa", pg.url == url and len(ctx.pages) == 1 and marc.locator("#g").count() == 1, pg.url)
    ok("capa: l'obertura es desa en obrir-la", (guardat(pg).get("pending") or {}).get("token") == tk, str(guardat(pg).get("pending")))
    ok("capa: la pàgina del darrere no pren tecles ni clics", pg.evaluate("[...document.body.children].filter(c => !c.classList.contains('capa') && c.tagName !== 'SCRIPT').every(c => c.inert)"))
    pg.keyboard.press("1"); pg.wait_for_timeout(100)
    ok("capa: una tecla no tria res de darrere", (guardat(pg).get("pending") or {}).get("token") == tk)
    pg.screenshot(path=SHOTS + "07b-capa.png")
    # «Tanca ✕» and «Obre-la de nou»: the layer again, with the same token
    pg.click(".capa-tanca"); pg.wait_for_timeout(300)
    ok("capa: «Tanca» torna a la conversa, sense resultat", pg.locator(".capa").count() == 0 and len(guardat(pg)["avui"]["done"]) == n and pg.locator("a[data-acc=reobre]").count() == 1, text(pg)[:80])
    pg.click("a[data-acc=reobre]")
    pg.wait_for_selector(".capa iframe.capa-marc"); pg.wait_for_timeout(400)
    ok("capa: «Obre-la de nou» la torna a obrir aquí", pg.url == url and (guardat(pg).get("pending") or {}).get("token") == tk)
    estat["torna"] = True
    pg.wait_for_selector(".capa", state="detached", timeout=5000); pg.wait_for_timeout(300)
    d = guardat(pg)["avui"]["done"]
    ok("capa: el resultat compta, amb el testimoni, i la capa es tanca", len(d) == n + 1 and d[-1].get("tk") == tk, f"{n} → {len(d)}; {tk}; " + json.dumps(d[-1])[:160])
    ok("capa: la Maryam de dins no ha escrit res (cap pestanya nova reclamada)", json.loads(pg.evaluate("localStorage.getItem('guia:pestanya')"))["id"] == jo and pg.url == url and pg.locator("#missatge").count() == 1)
    ok("capa: cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()

    # Page version 64: «Percentatges», its own level test, and «Canviar de tema» in the menu (E1)
    ctx, pg, errs = nova(b)
    pg.goto(BASE + "#prova"); pg.wait_for_selector("#missatge")
    for f in INICI[:2]:
        tria(pg, f)
    pg.click("[data-acc=menu]"); pg.wait_for_timeout(60)
    ok("menú: cap «Canviar de tema» abans de triar-ne cap", pg.locator("footer [data-acc=canviaTema]").is_hidden())
    pg.keyboard.press("Escape")
    tria(pg, "Percentatges")
    href = pg.get_attribute("a[data-acc=obre]", "href") or ""
    ok("Percentatges: la seva prova de nivell", "percentatges.html?prova=nivell" in href and "problemes de percentatges" in text(pg) and "Aquest no el sé" in text(pg), href + " " + text(pg)[:80])
    obre(pg)
    ok("Percentatges #prova: un botó per pas que la seva prova prova (0, 1, 2, 3, 4)", pg.locator(".prova [data-acc=prova]").count() == 5 and pg.locator(".prova [data-acc=prova]", has_text=boto_prova(4)).count() == 1)
    opcio(pg, "prova", boto_prova(4)); pg.wait_for_timeout(300)
    mt = guardat(pg)["temporada"]
    ok("Percentatges: pas 4, i de seguida el capítol 1", (mt["tema"], mt["nivellInicial"]) == ("percentatges", 4) and "estona" in text(pg), str(mt))
    peu(pg, "canviaTema"); pg.wait_for_timeout(100)
    ok("«Canviar de tema»: la confirmació, sola a la pantalla", "Segur que vols canviar de tema?" in text(pg) and "de percentatges" in text(pg) and pg.locator("#torn [data-acc=siCanvia]").count() == 1, text(pg)[:100])
    pg.screenshot(path=SHOTS + "20-canvi-tema.png")
    opcio(pg, "torna", "No"); pg.wait_for_timeout(100)
    ok("«No»: tot segueix igual", "estona" in text(pg) and guardat(pg)["temporada"]["tema"] == "percentatges", text(pg)[:60])
    peu(pg, "canviaTema"); pg.wait_for_timeout(100)
    opcio(pg, "siCanvia", "Sí, canvia de tema"); pg.wait_for_timeout(300)
    # more than two topics open: the choice is asked, with every open topic but the one just left
    ok("«Sí, canvia de tema»: la tria, sense el tema que deixa", "Quin tema vols millorar?" in text(pg) and [x.strip() for x in pg.locator("#torn button[data-acc=tria] .titol").all_text_contents()] == [t for t in TEMES if t != "Percentatges"], text(pg)[:80])
    tria(pg, "Equacions"); pg.wait_for_timeout(200)
    m = guardat(pg)
    href = pg.get_attribute("a[data-acc=obre]", "href") or ""
    ok("«Sí, canvia de tema»: la temporada tancada i, de seguida, la prova de l'altre tema", m["historial"][-1]["estat"] == "canvi-tema" and m["temporada"]["tema"] == "equacions" and "equacions.html?prova=nivell" in href, str(m["historial"][-1]) + " " + href)
    pg.click("[data-acc=enrere]"); pg.wait_for_timeout(300)
    pg.click("[data-acc=enrere]"); pg.wait_for_timeout(300)
    ok("«← Enrere» desfà el canvi", guardat(pg)["temporada"]["tema"] == "percentatges" and "estona" in text(pg), text(pg)[:60])
    ok("Percentatges i canvi de tema: cap error", not errs, "; ".join(errs[:3]))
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
        for f in INICI[:-1]:
            tria(pg, f)
        pg.wait_for_selector("a[data-acc=obre]")
        tk = pg.get_attribute("a[data-acc=obre]", "href").split("guia=")[1][:8]
        if cas != "sense «Som-hi»":
            with ctx.expect_page() as np_:
                pg.click("a[data-acc=obre]", modifiers=["Control"])
            np_.value.close(); pg.wait_for_timeout(200)
            pg.click("[data-acc=enrere]"); pg.wait_for_selector("a[data-acc=obre]"); pg.wait_for_timeout(200)
            ok(f"retorn {cas}: «← Enrere» torna a l'enllaç", desat(pg).get("pending") is None)
        act = ctx.new_page(); act.on("pageerror", lambda e: errs.append("activitat: " + str(e)))
        act.goto(resultat(tk)); act.wait_for_selector("#missatge"); act.wait_for_timeout(300)
        m = desat(act)
        fets = [d.get("resource") for d in (m.get("avui") or {}).get("done", [])]
        ok(f"retorn {cas}: compta", fets == ["op.equacions.prova"] and m.get("pending") is None and not m.get("ofertes"), str(fets))
        ok(f"retorn {cas}: la conversa continua", act.locator("#torn button", has_text="15 minuts").count() > 0, text(act)[:80])
        act.goto("about:blank"); act.goto(resultat(tk)); act.wait_for_selector("#missatge"); act.wait_for_timeout(300)
        ok(f"retorn {cas}: el mateix resultat, un altre cop: no compta i ho diu", len(desat(act)["avui"]["done"]) == 1 and "no l'he pogut apuntar" in (act.text_content("#avis") or ""), (act.text_content("#avis") or "")[:80])
        ok(f"retorn {cas}: cap error", not errs, "; ".join(errs[:3]))
        ctx.close()

    b.close()

print("\n".join(results))
print(f"\n{sum(r.startswith('OK') for r in results)} de {len(results)} correctes")
