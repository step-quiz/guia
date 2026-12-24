"""(PILOT, version 90: the plain words for everyone, so the texts below are the plain ones.)
Browser checks of the series, step 4 (page version 30): no chapter line since version 52, the end of a session (new chapter,
director's cut, not a chapter), the chapter's animation per avatar (once; never with reduced motion), a stopped
season. Serve the repo at http://127.0.0.1:8765/ first."""
import os
os.makedirs(os.environ.get("CAPTURES", "/tmp/guia-captures/"), exist_ok=True)
import datetime, json, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/"
OUT = os.environ.get("CAPTURES", "/tmp/guia-captures/")
avui = datetime.date.today()
dia = lambda k: (avui + datetime.timedelta(days=k)).isoformat()
res = []
def ok(nom, cond, detall=""):
    res.append(bool(cond)); print(("OK " if cond else "FALLA ") + nom + (f" — {detall}" if detall else ""))

def model(fets=3, ultim=-1, minuts=20, avui_cap=None, vocab="serie", node="tancament"):
    t = {"n": 1, "tema": "equacions", "inici": dia(-20), "zero": {"day": dia(-20)}, "capitols": 9, "nivellInicial": 2,
         "nivellFinal": None, "maxim": 6,
         # the priority of D2 (page version 52) answered the last chapter's day: not asked again in these scenarios
         "prioritat": {"r": "tema", "day": dia(ultim)}, "fets": [{"day": dia(ultim - i), "minuts": 20, "talls": 0} for i in range(fets)][::-1]}
    m = {"schema": 2, "profile": {"curs": "3eso", "calc": "si", "itinerari": None, "docent": "professor"}, "vocab": vocab, "temporada": t, "historial": [],
         "goal": {"kind": "obert"}, "skills": {}, "calib": {"agree": 0, "total": 0},
         "sessions": [{"day": dia(-1), "minutes": 30, "done": [], "dialog": "primer-dia"}], "nSessions": 1,
         "avui": {"day": dia(0), "inici": 1, "minutes": 30, "feeling": None, "challenge": None, "usats": 10, "repetides": [],
                  "done": [{"resource": "op.equacions.n1", "font": "web", "visible": minuts * 60, "pauses": [], "minut": 12, "preguntes": [{"bona": True, "codis": []}]}],
                  "rellotge": {"visible": 60, "pauses": []}},
         "pending": None, "convo": {"dialog": "primer-dia", "node": node, "path": [node]}, "dema": None}
    return m

def obre(b, m, estetica="escenari", reduce=False, mobil=False):
    ctx = b.new_context(viewport={"width": 390, "height": 800} if mobil else {"width": 1200, "height": 800}, reduced_motion="reduce" if reduce else "no-preference")
    ctx.add_init_script(f"if (!sessionStorage.getItem('x')) {{ sessionStorage.setItem('x','1'); localStorage.setItem('guia:v1', {json.dumps(json.dumps(m))}); localStorage.setItem('guia:estetica', '{estetica}'); }}")
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE)
    pg.wait_for_selector("#torn .opcio")
    pg.wait_for_timeout(1000)
    return ctx, pg, errs

def acaba(pg):
    pg.click("#torn [data-acc=tria][data-i='0']")
    pg.wait_for_selector("#torn .opcions.final", state="attached")  # the end of the session (no code box since v89, C7)
    pg.wait_for_timeout(150)

with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. A new chapter: the line, the end text, the animation once
    ctx, pg, errs = obre(b, model())
    ok("cap rètol de resum (versió 52)", pg.locator("#capitol").count() == 0)
    acaba(pg)
    pg.wait_for_timeout(700)
    ok("capítol nou: el text final (versió 57)", pg.text_content("#missatge") == "La sessió d'avui s'ha acabat, moltes gràcies!Portes fetes 4 de 9 sessions.", pg.text_content("#missatge")[:90])
    ok("capítol nou: l'animació", pg.locator(".festa .an").count() > 0, str(pg.locator(".festa .an").count()))
    pg.screenshot(path=OUT + "c1-capitol-nou.png")
    m = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("desat: el capítol i els minuts", len(m["temporada"]["fets"]) == 4 and m["sessions"][-1].get("minutsActius", 0) >= 20, json.dumps(m["avui"].get("capitol")))
    pg.wait_for_timeout(3600)
    ok("l'animació se'n va", pg.locator(".festa").count() == 0)
    pg.reload(); pg.wait_for_selector("#torn .opcions.final", state="attached"); pg.wait_for_timeout(800)
    ok("tornar a carregar: sense animació", pg.locator(".festa").count() == 0)
    ok("cap error a la pàgina", not errs, "; ".join(errs))
    ctx.close()
    # 2. The director's cut: the same day again
    m2 = model(fets=4, ultim=0)
    ctx, pg, errs = obre(b, m2)
    acaba(pg); pg.wait_for_timeout(700)
    ok("director's cut: el mateix recompte", "Portes fetes 4 de 9 sessions." in pg.text_content("#missatge"), pg.text_content("#missatge")[:110])
    ok("director's cut: sense animació", pg.locator(".festa").count() == 0)
    ctx.close()
    # 3. Too short
    ctx, pg, errs = obre(b, model(minuts=5, vocab="simple"))
    acaba(pg); pg.wait_for_timeout(700)
    ok("massa curta: no compta, i ho diu", "Aquesta sessió ha estat curta: la completem el proper dia." in pg.text_content("#missatge") and "Portes fetes" not in pg.text_content("#missatge") and pg.locator(".festa").count() == 0, pg.text_content("#missatge")[:80])
    ctx.close()
    # 4. Reduced motion: no animation
    ctx, pg, errs = obre(b, model(), reduce=True)
    acaba(pg); pg.wait_for_timeout(500)
    ok("menys moviment: sense animació", pg.locator(".festa").count() == 0 and "4 de 9 sessions" in pg.text_content("#missatge"))
    ctx.close()
    # 5. Every avatar, desktop and phone
    for est, t in [("escenari", 900), ("cinema", 1000), ("magia", 700), ("esports", 1400), ("manga", 600), ("videojocs", 800)]:
        for mobil in (False, True):
            ctx, pg, errs = obre(b, model(), estetica=est, mobil=mobil)
            acaba(pg); pg.wait_for_timeout(t)
            n = pg.locator(".festa .an").count()
            pg.screenshot(path=OUT + f"c5-{est}{'-mobil' if mobil else ''}.png")
            ok(f"animació {est}{' (mòbil)' if mobil else ''}", n > 0 and not errs, f"{n} peces {'; '.join(errs)}")
            ctx.close()
    # 6. A stopped season (A6): the welcome back, then Maryam asks
    m6 = model(fets=2, ultim=-16, node="fi")
    m6["avui"] = {"day": dia(-16), "inici": 1, "fi": 2, "done": [], "minutes": 15}
    ctx = b.new_context(viewport={"width": 1200, "height": 800})
    ctx.add_init_script(f"if (!sessionStorage.getItem('x')) {{ sessionStorage.setItem('x','1'); localStorage.setItem('guia:v1', {json.dumps(json.dumps(m6))}); }}")
    pg = ctx.new_page(); pg.goto(BASE); pg.wait_for_selector("#torn .opcio"); pg.wait_for_timeout(1000)
    pg.click("#torn .opcio"); pg.wait_for_timeout(1500)
    ok("temporada aturada: la Maryam pregunta", "Fa dies que no treballem" in pg.text_content("#missatge"), pg.text_content("#missatge")[:80])
    pg.screenshot(path=OUT + "c6-aturada.png")
    ctx.close()
    # 7. The chapter's plan (page version 32): another day, a season under way at level 2 → level 3
    m7 = model(fets=2, ultim=-2, node="fi")
    m7["avui"] = {"day": dia(-2), "inici": 1, "fi": 2, "done": [], "minutes": 15}
    # the algebraic language mastered: else it takes the day's last set (D2, page version 52), not «el pas següent»
    m7["skills"] = {"alg.traduir": {"st": "mastered", "hyp": None, "self": None, "ev": [], "errs": {}}}
    ctx = b.new_context(viewport={"width": 1200, "height": 800})
    ctx.route(__import__("re").compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    ctx.add_init_script(f"if (!sessionStorage.getItem('x')) {{ sessionStorage.setItem('x','1'); localStorage.setItem('guia:v1', {json.dumps(json.dumps(m7))}); }}")
    pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "#prova"); pg.wait_for_selector("#torn .opcio"); pg.wait_for_timeout(1000)
    pas = lambda sel: (pg.click(sel), pg.wait_for_timeout(2600))
    pas("#torn .opcio")  # «Hola de nou» → continue
    ok("pla: el capítol comença amb «Continuem…»", "Continuem amb" in pg.text_content("#missatge"), pg.text_content("#missatge")[:60])
    pas("#torn [data-acc=tria][data-i='0']")  # Som-hi
    pas("#torn [data-acc=tria][data-i='1']")  # 30 minuts
    ok("pla: un pas nou comença amb «Mira com es resol»", "Mira com es resol" in pg.text_content("#torn .etiqueta") and "resolucio.html?activitat=equacions&nivell=2" in pg.get_attribute("#torn [data-acc=obre]", "href"), pg.get_attribute("#torn [data-acc=obre]", "href"))
    pg.screenshot(path=OUT + "c7-veure.png")
    with ctx.expect_page() as nova:
        pg.click("#torn [data-acc=obre]")
    nova.value.close(); pg.wait_for_timeout(2600)
    ok("pla: «Ja ho he vist»", "Ja ho he vist" in pg.text_content("#torn"))
    pas("#torn [data-acc=anat][data-i='0']")
    ok("pla: després, la tanda del nivell", "Equacions amb la incògnita als dos costats" in pg.text_content("#torn .etiqueta") and "equacions.html?nivell=2" in pg.get_attribute("#torn [data-acc=obre]", "href"), pg.text_content("#torn .etiqueta"))
    with ctx.expect_page() as nova:
        pg.click("#torn [data-acc=obre]")
    nova.value.close(); pg.wait_for_timeout(2600)
    pas("#torn [data-acc=prova][data-i='0']")  # the test box: 4 of 5 or more
    ok("pla: ha anat bé", "Aquest pas ja et surt" in pg.text_content("#missatge"), pg.text_content("#missatge")[:60])
    pas("#torn [data-acc=tria][data-i='0']")
    ok("pla: el pas següent", "Equacions amb parèntesis" in pg.text_content("#torn .etiqueta"), pg.text_content("#torn")[:80])
    pg.screenshot(path=OUT + "c7-seguent.png")
    ok("pla: cap error", not errs, "; ".join(errs))
    ctx.close()
    # 8. The end of the season (page version 33): chapter 9 of 9 starts with the final test; then the new things
    m8 = model(fets=8, ultim=-1, node="fi")
    # levels 3 and 4 shown by sets: since page version 62 only those are announced (audit E2)
    dom = {"st": "mastered", "hyp": None, "self": None, "ev": [{"day": dia(-9), "r": "ok"}, {"day": dia(-8), "r": "ok"}], "errs": {}}
    m8["skills"] = {"alg.eq1.dos-membres": dom, "alg.eq1.parentesis": dom}
    m8["avui"] = {"day": dia(-1), "inici": 1, "fi": 2, "done": [], "minutes": 15}
    ctx = b.new_context(viewport={"width": 1200, "height": 800})
    ctx.route(__import__("re").compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    ctx.add_init_script(f"if (!sessionStorage.getItem('x')) {{ sessionStorage.setItem('x','1'); localStorage.setItem('guia:v1', {json.dumps(json.dumps(m8))}); }}")
    pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "#prova"); pg.wait_for_selector("#torn .opcio"); pg.wait_for_timeout(1000)
    pas = lambda sel: (pg.click(sel), pg.wait_for_timeout(2600))
    pas("#torn .opcio"); pas("#torn [data-acc=tria][data-i='0']"); pas("#torn [data-acc=tria][data-i='1']")
    ok("final: la prova final", "Última sessió" in pg.text_content("#missatge") and "prova=nivell" in pg.get_attribute("#torn [data-acc=obre]", "href"), pg.text_content("#torn")[:80])
    ok("final: la targeta de la prova, sense rètol (versió 54)", pg.locator("#torn .etiqueta").count() == 0)
    with ctx.expect_page() as nova:
        pg.click("#torn [data-acc=obre]")
    nova.value.close(); pg.wait_for_timeout(2600)
    pas("#torn [data-acc=prova][data-i='1']")
    ok("final: les coses noves, sense cap nivell", "Això ja ho saps fer:" in pg.text_content("#missatge") and "nivell" not in pg.text_content("#missatge"), pg.text_content("#missatge")[:140])
    pg.screenshot(path=OUT + "c8-acabada.png")
    pas("#torn [data-acc=tria][data-i='0']"); pas("#torn [data-acc=tria][data-i='0']")
    m = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("final: la temporada a l'historial", m["temporada"] is None and m["historial"][-1]["estat"] == "acabada", json.dumps(m["historial"][-1])[:160])
    ok("final: sense rètol", pg.locator("#capitol").count() == 0)
    ok("final: cap error", not errs, "; ".join(errs))
    ctx.close()
    # 9. The progress bar (version 35)
    for mobil, fosc in ((False, False), (True, True)):
        ctx = b.new_context(viewport={"width": 390, "height": 800} if mobil else {"width": 1200, "height": 800}, color_scheme="dark" if fosc else "light")
        ctx.add_init_script(f"if (!sessionStorage.getItem('x')) {{ sessionStorage.setItem('x','1'); localStorage.setItem('guia:v1', {json.dumps(json.dumps(model()))}); }}")
        pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(BASE); pg.wait_for_selector("#torn .opcio"); pg.wait_for_timeout(1200)
        w = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.progres-ple')).width) / parseFloat(getComputedStyle(document.querySelector('.progres-barra')).width)")
        ok(f"barra de progrés{' (mòbil, fosc)' if mobil else ''}", pg.is_visible("#progres") and abs(w - 21/30) < 0.05 and pg.locator(".progres-punts .pp").count() == 1 and pg.is_visible(".progres-marca") and pg.is_visible(".progres-icona") and pg.get_attribute("#progres", "aria-valuetext") == "21 de 30 min", f"{pg.get_attribute('#progres', 'aria-valuetext')} · {w:.2f}")
        box = pg.locator("#progres").bounding_box(); cap = pg.locator(".bandera").bounding_box()
        ok("barra: no tapa la bandera", box["x"] > cap["x"] + cap["width"] or box["y"] > cap["y"] + cap["height"], f"{box} {cap}")
        pg.screenshot(path=OUT + f"c9-progres{'-mobil' if mobil else ''}.png")
        ok("barra: cap error", not errs, "; ".join(errs))
        ctx.close()
    # 10. A session begun yesterday and finished today (version 39, audit v38 B1): the end screen, with the code
    m = model(); m["avui"]["day"] = dia(-1); m["avui"]["inici"] = int(datetime.datetime.now().timestamp() * 1000) - 20 * 60000  # across midnight, working
    ctx, pg, errs = obre(b, m)
    acaba(pg)
    ok("sessió d'ahir acabada avui: pantalla final", pg.is_visible("#torn [data-acc=unaMes]") and "Hola de nou" not in pg.text_content("#missatge"), pg.text_content("#missatge")[:80])
    ok("sessió d'ahir: cap error", not errs, "; ".join(errs))
    ctx.close()
    # 11. A code older than this computer's work (version 39): Maryam asks before replacing it
    m = model(); m["convo"] = None; m["avui"] = None; m["nSessions"] = 5
    ctx = b.new_context()
    ctx.add_init_script(f"if (!sessionStorage.getItem('x')) {{ sessionStorage.setItem('x','1'); localStorage.setItem('guia:v1', {json.dumps(json.dumps(m))}); }}")
    pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(2000)
    vell = pg.evaluate("""async () => { const v = document.querySelector('script[src*="main.js"]').src.split('?')[1];
      const C = await import('/js/io/codiric.js?' + v); const M = await import('/js/engine/model.js?' + v);
      const m = M.nouModel(); m.nSessions = 2; m.sessions = [{ day: '2026-11-09', minutes: 15, done: [] }];
      return C.codificaRic(m); }""")
    pg.click("[data-acc=menu]"); pg.click("[data-acc=carregaCodi]"); pg.wait_for_selector("#entrada"); pg.fill("#entrada", vell); pg.click("form.entra button[type=submit]")
    pg.wait_for_selector("[data-acc=usaCodi]"); pg.wait_for_timeout(500)
    ok("codi més antic: pregunta abans", "9/11/2026" in pg.text_content("#missatge") and "perdràs" in pg.text_content("#missatge"), pg.text_content("#missatge")[:140])
    # The options are inert while they fade in (0.9 s, audit v39 P1): Playwright's click waits for them by itself.
    pg.click("#torn [data-acc=torna]"); pg.wait_for_timeout(2000)
    ok("codi més antic, «No»: no canvia res", json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))["nSessions"] == 5
       and pg.locator("[data-acc=usaCodi]").count() == 0)
    pg.reload(); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(2000)
    pg.click("[data-acc=menu]"); pg.click("[data-acc=carregaCodi]"); pg.wait_for_selector("#entrada"); pg.fill("#entrada", vell); pg.click("form.entra button[type=submit]")
    pg.wait_for_selector("[data-acc=usaCodi]"); pg.click("[data-acc=usaCodi]"); pg.wait_for_timeout(1200)
    ok("codi més antic, «Sí»: el fa servir", json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))["nSessions"] == 2)
    ok("codi més antic: cap error", not errs, "; ".join(errs))
    ctx.close()
    # A conversation left halfway yesterday (audit v39 D1): closed on its own day; today starts with «Hola de nou!»
    m = model(); m["avui"]["day"] = dia(-1); m["avui"]["inici"] = 1000; m["avui"]["rellotge"] = {"visible": 900, "pauses": []}
    ctx, pg, errs = obre(b, m)
    desat = json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))
    ok("conversa d'ahir a mitges: es tanca al seu dia", desat.get("convo") is None and desat["nSessions"] == 2 and desat["sessions"][-1]["day"] == dia(-1)
       and desat["sessions"][-1]["fi"] == 1000 + 900000, json.dumps(desat["sessions"][-1])[:120])
    ok("conversa d'ahir a mitges: avui, «Hola de nou!»", "Hola de nou" in pg.text_content("#missatge"), pg.text_content("#missatge")[:80])
    ok("conversa d'ahir a mitges: cap error", not errs, "; ".join(errs))
    ctx.close()
    # 12–13. By the sessions themselves, not their number (version 42, audit v39 B4). This computer: one session that
    # began at 111. A code with one session that began at 222 (another computer): it asks, with its own words. A code
    # with the session 111 and one more: it simply replaces this computer's work (nothing is lost).
    m = model(); m["convo"] = None; m["avui"] = None; m["sessions"][0]["inici"] = 111; m["nSessions"] = 1
    for nom, inicis, pregunta in (("un altre ordinador", [222], True), ("el codi continua aquesta feina", [111, 333], False)):
        ctx = b.new_context()
        ctx.add_init_script(f"if (!sessionStorage.getItem('x')) {{ sessionStorage.setItem('x','1'); localStorage.setItem('guia:v1', {json.dumps(json.dumps(m))}); }}")
        pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(BASE); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(2000)
        codi = pg.evaluate("""async (inicis) => { const v = document.querySelector('script[src*="main.js"]').src.split('?')[1];
          const C = await import('/js/io/codiric.js?' + v); const M = await import('/js/engine/model.js?' + v);
          const m = M.nouModel(); m.nSessions = inicis.length; m.sessions = inicis.map((inici) => ({ day: '2026-11-09', inici, minutes: 15, done: [] }));
          return C.codificaRic(m); }""", inicis)
        pg.click("[data-acc=menu]"); pg.click("[data-acc=carregaCodi]"); pg.wait_for_selector("#entrada"); pg.fill("#entrada", codi); pg.click("form.entra button[type=submit]")
        pg.wait_for_timeout(1500)
        desat = lambda: [s.get("inici") for s in json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))["sessions"]]
        if pregunta:
            ok(f"{nom}: pregunta abans", "no té tota la feina" in pg.text_content("#missatge") and desat() == [111], pg.text_content("#missatge")[:140])
            pg.click("[data-acc=usaCodi]"); pg.wait_for_timeout(1200)
            ok(f"{nom}, «Sí»: el fa servir", desat() == [222], str(desat()))
        else:
            ok(f"{nom}: sense preguntar", pg.locator("[data-acc=usaCodi]").count() == 0 and desat() == [111, 333], str(desat()))
        ok(f"{nom}: cap error", not errs, "; ".join(errs))
        ctx.close()
    b.close()
print(f"\n{sum(res)} de {len(res)} correctes")
sys.exit(0 if all(res) else 1)  # npm run a-ma reads the exit code
