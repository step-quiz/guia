"""The footer menu (page version 15): ☰ folds and unfolds everything; Color and Estil one at a time; Escape; an item of
«La meva feina» folds the menu."""
import os
os.makedirs(os.environ.get("CAPTURES", "/tmp/guia-captures/"), exist_ok=True)
from playwright.sync_api import sync_playwright
B = "http://127.0.0.1:8765/"
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 900, "height": 900}, reduced_motion="reduce"); e = []
    pg.on("pageerror", lambda x: e.append(str(x)))
    pg.goto(B); pg.wait_for_selector("#missatge")
    vis = lambda s: pg.locator(s).is_visible()
    ok("plegat: només ☰ Menú i la versió", vis("footer [data-acc=menu]") and not vis("#menu") and vis(".versio"))
    ok("☰ té nom i estat", pg.get_attribute("footer [data-acc=menu]", "aria-expanded") == "false" and pg.text_content("footer [data-acc=menu]").strip() == "Menú")
    pg.click("footer [data-acc=menu]")
    ok("☰ desplega els dos grups", vis("#menu") and pg.text_content("#g-feina") == "La meva feina" and pg.text_content("#g-aparenca") == "Aparença")
    ok("sis opcions, «Avatar» amb text", [t.strip() for t in pg.locator("#menu .fila > button").all_text_contents()] == ["Els meus èxits", "El meu codi", "Començar de nou", "Color", "✦Avatar", "Paraules"])
    ok("cap «Amaga»", "Amaga" not in pg.text_content("footer"))
    pg.click("footer [data-acc=colors]")
    ok("Color obre els colors", vis("#colors") and not vis("#estils") and pg.locator("#colors .mostra").count() == 16)
    pg.click("footer [data-acc=estils]")
    ok("Estil tanca Color i obre els estils", vis("#estils") and not vis("#colors") and pg.locator("#estils .estil").count() == 6)
    pg.click("footer [data-acc=estils]")
    ok("un segon clic a Estil el plega", not vis("#estils") and vis("#menu"))
    pg.click("footer [data-acc=colors]"); pg.click("footer [data-acc=menu]")
    ok("☰ ho plega tot", not vis("#menu") and pg.locator("#colors").is_hidden() and pg.get_attribute("footer [data-acc=colors]", "aria-expanded") == "false")
    pg.click("footer [data-acc=menu]"); pg.click("footer [data-acc=estils]"); pg.locator("#estils .estil").first.focus(); pg.keyboard.press("Escape")
    ok("Escape ho plega i el focus torna a ☰", not vis("#menu") and pg.evaluate("document.activeElement.dataset.acc") == "menu")
    pg.click("footer [data-acc=menu]"); pg.click("footer [data-acc=exits]"); pg.wait_for_selector(".ex")
    ok("«Els meus èxits» obre la finestra i plega el menú", not vis("#menu"))
    pg.set_viewport_size({"width": 380, "height": 800}); pg.click("footer [data-acc=menu]"); pg.click("footer [data-acc=colors]")
    pg.screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "menu-mobil.png", full_page=True)
    pg.set_viewport_size({"width": 900, "height": 900}); pg.click("footer [data-acc=colors]"); pg.wait_for_timeout(50)
    pg.locator("footer.peu").screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "menu-obert.png")
    pg.click("footer [data-acc=menu]"); pg.locator("footer.peu").screenshot(path=os.environ.get("CAPTURES", "/tmp/guia-captures/") + "menu-plegat.png")
    ok("cap error", not e, str(e[:2]))
    b.close()
print("\n".join(R))
