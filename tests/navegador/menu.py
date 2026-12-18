"""The menu (page version 50, David 2026-12-13): ☰ left of «Mates PRO» folds and unfolds everything (no «Menú»
button, no day icon); «Dades» with «Carregar un codi»; «Sèries» is an on/off switch; Color and Avatar one at a time;
Escape; an item of «Dades» folds the menu; a click anywhere outside folds it too, and still does what it was for.
Page version 52: no «Els meus èxits»; the season's length 6/9/12 under «Dades», off before the level test; its name
follows «Sèries» and the topic since version 53."""
import json, os
os.makedirs(os.environ.get("CAPTURES", "/tmp/guia-captures/"), exist_ok=True)
from playwright.sync_api import sync_playwright
B = "http://127.0.0.1:8765/"
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
SH = os.environ.get("CAPTURES", "/tmp/guia-captures/")
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 900, "height": 900}, reduced_motion="reduce"); e = []
    pg.on("pageerror", lambda x: e.append(str(x)))
    pg.goto(B); pg.wait_for_selector("#missatge")
    vis = lambda s: pg.locator(s).is_visible()
    ok("☰ a la capçalera, a l'esquerra de «Mates PRO»", vis(".cap .bandera [data-acc=menu]") and pg.locator(".bandera > *").first.get_attribute("data-acc") == "menu")
    ok("cap icona del dia, cap botó «Menú»", pg.locator(".bandera-icona").count() == 0 and pg.locator(".peu [data-acc=menu]").count() == 0 and "Menú" not in pg.text_content("footer.peu"))
    ok("☰ té nom i estat", pg.get_attribute("[data-acc=menu]", "aria-expanded") == "false" and pg.get_attribute("[data-acc=menu]", "aria-label") == "Menú")
    ok("cap «Ja he parlat…» a la conversa", pg.locator("#torn [data-acc=tincCodi]").count() == 0)
    pg.click("[data-acc=menu]")
    ok("☰ desplega els dos grups", vis("#menu") and pg.text_content("#g-feina") == "Dades" and pg.text_content("#g-aparenca") == "Aparença")
    ok("les opcions (cap «Canviar de tema» sense tema, versió 64)", [t.strip() for t in pg.locator("#menu .fila > button:visible").all_text_contents()] == ["El meu codi", "Carregar un codi", "Color", "✦Avatar", "Sèries"],
       str([t.strip() for t in pg.locator("#menu .fila > button").all_text_contents()]))
    ses = pg.locator("#menu [data-acc=sessions]")
    ok("«Començar de nou», el primer, abans de «Dades», sol", pg.locator("#menu > *").first.get_attribute("data-acc") == "deNou")
    ok("«Nombre de sessions» («Sèries» apagat per a un alumne nou), sense tema encara: 6, 9, 12, apagades abans de la prova", pg.text_content("#g-sessions") == "Nombre de sessions"
       and ses.all_text_contents() == ["6", "9", "12"] and all(ses.nth(i).is_disabled() for i in range(3)), str(ses.all_text_contents()))
    ok("cap «Els meus èxits» al menú", pg.locator("#menu [data-acc=exits]").count() == 0)
    sw = "[data-acc=series]"
    ok("«Sèries» és un interruptor, apagat per a un alumne nou", pg.get_attribute(sw, "role") == "switch" and pg.get_attribute(sw, "aria-checked") == "false")
    pg.click(sw); pg.wait_for_timeout(100)
    ok("«Sèries» encès, sense tema: «Nombre d'episodis per temporada»", pg.text_content("#g-sessions") == "Nombre d'episodis per temporada", pg.text_content("#g-sessions"))
    pg.locator("#menu").screenshot(path=SH + "menu-obert.png")
    pg.click(sw); pg.wait_for_timeout(100)
    ok("«Sèries» apagat: paraules senzilles", pg.get_attribute(sw, "aria-checked") == "false" and json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))["vocab"] == "simple" and vis("#menu"))
    pg.click(sw); pg.wait_for_timeout(100)
    ok("i encès altra vegada", pg.get_attribute(sw, "aria-checked") == "true" and json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))["vocab"] == "serie")
    pg.click("[data-acc=premi][data-i='1']"); pg.wait_for_timeout(50)
    ok("el botó daurat «Maryam»: la dedicatòria", "Maryam Mirzakhani (1977–2017)" in (pg.text_content("#premi-text") or "") and vis("#premi-text"))
    pg.click("[data-acc=premi][data-i='0']"); pg.wait_for_timeout(50)
    ok("el botó daurat 力: què vol dir", "força" in (pg.text_content("#premi-text") or ""))
    pg.click("[data-acc=premi][data-i='0']"); pg.wait_for_timeout(50)
    ok("un segon clic l'amaga", not vis("#premi-text"))
    ok("el mode, amb icones i el nom per als lectors de pantalla", pg.locator("#mode svg").count() == 3 and pg.get_attribute("#mode [data-i='1']", "aria-label") == "Mode: Clar")
    pg.click("footer [data-acc=colors]")
    ok("Color obre els colors", vis("#colors") and not vis("#estils") and pg.locator("#colors .mostra").count() == 16)
    pg.click("footer [data-acc=estils]")
    ok("Avatar tanca Color i obre els avatars", vis("#estils") and not vis("#colors") and pg.locator("#estils .estil").count() == 6)
    pg.click("footer [data-acc=estils]")
    ok("un segon clic a Avatar el plega", not vis("#estils") and vis("#menu"))
    pg.click("footer [data-acc=colors]"); pg.click("[data-acc=menu]")
    ok("☰ ho plega tot", not vis("#menu") and pg.locator("#colors").is_hidden() and pg.get_attribute("footer [data-acc=colors]", "aria-expanded") == "false")
    pg.click("[data-acc=menu]"); pg.click("footer [data-acc=estils]"); pg.locator("#estils .estil").first.focus(); pg.keyboard.press("Escape")
    ok("Escape ho plega i el focus torna a ☰", not vis("#menu") and pg.evaluate("document.activeElement.dataset.acc") == "menu")
    # a click outside folds it, and the click still counts (the student's answer is taken)
    pg.click("[data-acc=menu]"); pg.wait_for_timeout(50)
    abans = pg.text_content("#missatge")
    pg.locator("#torn button[data-acc=tria]").first.click(); pg.wait_for_timeout(1600)
    ok("un clic fora (una resposta) plega el menú i compta", not vis("#menu") and pg.text_content("#missatge") != abans, pg.text_content("#missatge")[:60])
    pg.click("[data-acc=menu]"); pg.click("main", position={"x": 5, "y": 5}); pg.wait_for_timeout(50)
    ok("un clic en blanc també el plega", not vis("#menu"))
    pg.click("[data-acc=menu]"); pg.click("footer [data-acc=carregaCodi]"); pg.wait_for_selector("#entrada")
    ok("«Carregar un codi» obre el camp i plega el menú", not vis("#menu") and pg.evaluate("document.activeElement.id") == "entrada")
    # a season under way (the first day handed over to chapter 1): 6 by default; 9 changes it; never below the chapters done
    pg.evaluate("""() => { const m = JSON.parse(localStorage.getItem('guia:v1'));
      m.temporada = { n: 1, tema: 'equacions', inici: '2026-12-01', zero: { day: '2026-12-01' }, capitols: 6, nivellInicial: 2,
        nivellFinal: null, maxim: 6, fets: Array.from({ length: 7 }, (_, i) => ({ day: '2026-12-0' + (i + 2), minuts: 20, talls: 0 })) };
      localStorage.setItem('guia:v1', JSON.stringify(m)); }""")
    pg.reload(); pg.wait_for_selector("#missatge"); pg.click("[data-acc=menu]"); pg.wait_for_timeout(50)
    ok("amb 7 capítols fets: el 6 apagat, el 9 i el 12 no", ses.nth(0).is_disabled() and not ses.nth(1).is_disabled() and not ses.nth(2).is_disabled())
    ok("el 6, marcat", ses.nth(0).get_attribute("aria-pressed") == "true")
    ok("amb el tema: «Nombre d'episodis de la temporada «Equacions»»", pg.text_content("#g-sessions") == "Nombre d'episodis de la temporada «Equacions»", pg.text_content("#g-sessions"))
    pg.click(sw); pg.wait_for_timeout(100)
    ok("«Sèries» apagat: «Nombre de sessions»", pg.text_content("#g-sessions") == "Nombre de sessions", pg.text_content("#g-sessions"))
    pg.click(sw); pg.wait_for_timeout(100)
    pg.locator("#menu").screenshot(path=SH + "menu-sessions.png")
    ses.nth(1).click(); pg.wait_for_timeout(80)
    ok("9: desat, marcat, i el menú es queda obert", json.loads(pg.evaluate("localStorage.getItem('guia:v1')"))["temporada"]["capitols"] == 9
       and ses.nth(1).get_attribute("aria-pressed") == "true" and ses.nth(0).get_attribute("aria-pressed") == "false" and vis("#menu"))
    pg.click("[data-acc=menu]")
    pg.set_viewport_size({"width": 380, "height": 800}); pg.wait_for_timeout(100); pg.click("[data-acc=menu]")
    box = pg.locator("#menu").bounding_box()
    ok("al mòbil, el menú baixa des de dalt", box is not None and box["y"] < 200, str(box))
    pg.screenshot(path=SH + "menu-mobil.png")
    pg.click("[data-acc=menu]")
    pg.set_viewport_size({"width": 900, "height": 900}); pg.wait_for_timeout(100)
    pg.screenshot(path=SH + "menu-plegat.png")
    ok("cap error", not e, str(e[:2]))
    # With motion allowed (David, 2026-12-18): the last exchange above the question at 20 % (F1) once the turn has come in.
    # Versions 80–87 showed it at full strength: the entrance animation of .hist held opacity 1 (fill «both»).
    am = b.new_page(viewport={"width": 900, "height": 900})
    am.goto(B); am.wait_for_selector("#torn button[data-acc=tria]"); am.wait_for_timeout(2500)
    am.locator("#torn button[data-acc=tria]").first.click(); am.wait_for_selector("#torn .hist"); am.wait_for_timeout(3500)
    op = am.evaluate("[...document.querySelectorAll('#torn .hist .b')].map(x => +getComputedStyle(x).opacity * +getComputedStyle(x.parentNode).opacity)")
    ok("amb moviment, l'intercanvi anterior al 20 %", len(op) == 2 and all(abs(x - 0.2) < 0.01 for x in op), str(op))
    am.close()
    b.close()
print("\n".join(R))
