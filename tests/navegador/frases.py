"""«?frases=1», the sentence review on the page itself (js/frases.js; David, 2026-12-25): a box under every sentence, kept at
once, «Copiar les frases» always at the top left (also over an activity's layer) → JSON in the clipboard. A student never
loads it. The sibling here is a stub that speaks the same protocol; the real one: operacions tests/navegador/prova-frases.js."""
import json, re, sys
from playwright.sync_api import sync_playwright
from comu import *  # noqa: F401,F403
from comu import BASE, tria

R = []
def ok(n, c, x=""):
    R.append(bool(c)); print(("OK " if c else "XX ") + n + ("" if c else f" — {x}"), flush=True)

# an activity in the layer: it gives its changes and takes Maryam's list; «canvia» changes one sentence
GERMANA = """<!doctype html><meta charset="utf-8"><p id="a">Una activitat.</p><script>
const x = (nova) => ({ "operacions · Una frase.": { web: "operacions", lloc: "a.html", original: "Una frase.", nova } });
onmessage = (e) => { if (e.data && e.data.tipus === "frases-ok") document.body.dataset.llista = JSON.stringify(e.data.canvis); };
parent.postMessage({ tipus: "frases", web: "operacions", nou: true, canvis: {} }, "*");
const canvia = (nova) => parent.postMessage({ tipus: "frases", web: "operacions", nou: false, canvis: nova ? x(nova) : {} }, "*");
</script>"""

def casella(pg, frase):
    return pg.locator(f'.frases-casella[data-frases="{frase}"] textarea').first
def boto(pg):
    return pg.inner_text(".frases-barra button")

with sync_playwright() as p:
    b = p.chromium.launch()
    for nom, mida in (("mòbil", dict(viewport={"width": 390, "height": 760}, has_touch=True, is_mobile=True)), ("ordinador", dict(viewport={"width": 1280, "height": 800}))):
        ctx = b.new_context(reduced_motion="reduce", **mida)
        ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE.rstrip("/"))
        ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.fulfill(body=GERMANA, content_type="text/html"))
        pg = ctx.new_page(); e = []
        pg.on("pageerror", lambda x: e.append(str(x)))
        demanats = []
        pg.on("request", lambda r: demanats.append(r.url))
        pg.goto(BASE); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(300)
        ok(f"{nom}: un alumne no en carrega res", not [u for u in demanats if "frases" in u] and pg.locator("[data-frases]").count() == 0)
        pg.goto(BASE + "?frases=1"); pg.wait_for_selector(".frases-casella"); pg.wait_for_timeout(500)
        frases = pg.eval_on_selector_all(".frases-casella", "cs => cs.map((c) => [c.dataset.frases, c.firstChild.value])")
        ok(f"{nom}: cada frase, la seva casella, amb la frase d'ara", ["Hola!", "Soc un programa informàtic i m'han posat com a nom Maryam.", "Sí, comencem"] == [f for f, _ in frases if f[:4] in ("Hola", "Soc ", "Sí, ")] and all(f == v for f, v in frases), str(frases))
        sota = pg.evaluate("""() => { const c = document.querySelector('.frases-casella[data-frases="Hola!"]'); const r = document.createRange(); r.selectNodeContents(c.previousSibling); const a = r.getBoundingClientRect(), q = c.getBoundingClientRect(); return q.top - a.bottom; }""")
        ok(f"{nom}: just a sota", -1 <= sota <= 16, str(sota))
        q = pg.evaluate("() => { const r = document.querySelector('.frases-barra button').getBoundingClientRect(); return [r.left, r.top, document.documentElement.scrollWidth - innerWidth]; }")
        ok(f"{nom}: el botó, a dalt a l'esquerra, i res no surt de la pantalla", q[0] <= 8 and q[1] <= 8 and q[2] <= 0, str(q))
        casella(pg, "Hola!").click(); casella(pg, "Hola!").fill("Hola, bon dia"); pg.keyboard.press("1"); pg.keyboard.press("Enter")
        casella(pg, "Comencem?").fill("")
        ok(f"{nom}: les tecles de dins d'una casella no contesten res", "Comencem" in pg.inner_text("#missatge") and boto(pg) == "Copiar les frases (2)", boto(pg))
        pg.click(".frases-barra button"); pg.wait_for_timeout(200)
        j = json.loads(pg.evaluate("navigator.clipboard.readText()"))
        ok(f"{nom}: el JSON, només amb les canviades", j["canviades"] == [
            {"web": "guia", "lloc": "primer-dia:inici #missatge", "original": "Hola!", "nova": "Hola, bon dia1"},
            {"web": "guia", "lloc": "primer-dia:inici #missatge", "original": "Comencem?", "nova": ""}] and isinstance(j["versio"], int), str(j))
        pg.reload(); pg.wait_for_selector(".frases-casella"); pg.wait_for_timeout(500)
        ok(f"{nom}: es desen soles", casella(pg, "Hola!").input_value() == "Hola, bon dia1" and boto(pg) == "Copiar les frases (2)")
        pg.locator('.frases-casella[data-frases="Comencem?"] .frases-torna').click()
        ok(f"{nom}: i es pot tornar a la frase d'ara", casella(pg, "Comencem?").input_value() == "Comencem?" and boto(pg) == "Copiar les frases (1)")
        # the topics, the last exchange (faded, no box) and the activity in the layer
        for t in ("Sí, comencem", "Un professor", "Percentatges"):
            pg.locator("#torn button", has_text=t).first.click(); pg.wait_for_timeout(450)
        ok(f"{nom}: l'historial, sense caselles; dues frases, dues caselles", pg.locator(".hist .frases-casella").count() == 0 and casella(pg, "Et proposo 8 problemes, com a màxim.").count() == 1 and casella(pg, "Si algun no et surt, no et preocupis: jo t'ajudaré.").count() == 1)
        pg.locator("a[data-acc=obre]").click(); pg.wait_for_selector(".capa-marc"); pg.wait_for_timeout(500)
        f = pg.frames[-1]
        ok(f"{nom}: l'activitat s'obre en el mateix mode i rep la llista", re.search(r"[?&]frases=1$", f.url) and f.evaluate("document.body.dataset.llista") == "{}", f.url)
        f.evaluate("canvia('Una altra frase.')"); pg.wait_for_timeout(200)
        a_sobre = pg.evaluate("() => { const r = document.querySelector('.frases-barra button').getBoundingClientRect(); return !!document.elementFromPoint(r.left + 9, r.top + 9).closest('.frases-barra'); }")
        ok(f"{nom}: el que canvia l'activitat, a la mateixa llista; el botó, per sobre de la capa", boto(pg) == "Copiar les frases (2)" and a_sobre, boto(pg))
        pg.click(".frases-barra button"); pg.wait_for_timeout(200)
        ok(f"{nom}: un sol JSON", [x["web"] for x in json.loads(pg.evaluate("navigator.clipboard.readText()"))["canviades"]] == ["guia", "operacions"])
        pg.click(".capa-tanca"); pg.wait_for_timeout(400); pg.locator("a[data-acc=reobre]").click(); pg.wait_for_timeout(700)
        ok(f"{nom}: en tornar-la a obrir, la Maryam li dona els seus canvis", "Una altra frase." in (pg.frames[-1].evaluate("document.body.dataset.llista") or ""))
        # what was copied is done when a newer version of the page comes; a change the page already says, too
        pg.evaluate("""() => { const d = JSON.parse(localStorage.getItem("frases:v1")); for (const x of Object.values(d)) x.copiada = 1; d["guia · Vell"] = { web: "guia", lloc: "", original: "Vell", nova: "Nou" }; localStorage.setItem("frases:v1", JSON.stringify(d)); }""")
        pg.goto(BASE + "?frases=1"); pg.wait_for_selector(".frases-casella"); pg.wait_for_timeout(400)
        ok(f"{nom}: el que es va copiar abans d'aquesta versió ja està fet", boto(pg) == "Copiar les frases (1)", boto(pg))
        pg.goto(BASE); pg.wait_for_timeout(500); segueix = pg.locator(".frases-casella").count() > 0
        pg.goto(BASE + "?frases=0"); pg.wait_for_timeout(500)
        ok(f"{nom}: la pestanya hi continua fins a ?frases=0", segueix and pg.locator("[data-frases]").count() == 0)
        # with the violet box too: the activity in the layer, not in another tab, and the box under it to go on
        pg.evaluate("localStorage.clear()"); pg.goto(BASE + "?frases=1&prova=1"); pg.wait_for_selector(".frases-casella"); pg.wait_for_timeout(400)
        for t in ("Sí, comencem", "Un professor", "Percentatges"):
            pg.locator("#torn button", has_text=t).first.click(); pg.wait_for_timeout(450)
        pg.locator("a[data-acc=obre]").click(); pg.wait_for_selector(".capa-marc"); pg.wait_for_timeout(500)
        ok(f"{nom}: amb «prova=1», l'activitat també a la capa", len(ctx.pages) == 1 and re.search(r"[?&]frases=1$", pg.frames[-1].url), str(len(ctx.pages)))
        pg.click(".capa-tanca"); pg.wait_for_timeout(400); pg.locator(".prova [data-acc=prova]").nth(3).click(); pg.wait_for_timeout(500)
        ok(f"{nom}: i en tancar-la, la caixa violeta per continuar", casella(pg, "Quanta estona vols dedicar avui a fer Matemàtiques?").count() == 1, pg.inner_text("#missatge")[:200])
        ok(f"{nom}: cap error", not e, str(e[:3])); ctx.close()
    b.close()
print(f"{sum(R)} de {len(R)}")
sys.exit(0 if all(R) else 1)
