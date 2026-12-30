"""The teacher's two tools after the changes of versions 87–90 (David, 2026-12-18: «analitzador.html i simulador.html
funcionaran?»): simulador.html lives a whole season of every topic with the real engine (multiple-choice reviews and
warm-ups included), then its codes go into analitzador.html, which must read them all and show each student's report,
the «Preguntes d'opcions» section included when there were any. No error on either page."""
import os, re
from playwright.sync_api import sync_playwright
B = "http://127.0.0.1:8765/"
SH = os.environ.get("CAPTURES", "/tmp/guia-captures/"); os.makedirs(SH, exist_ok=True)
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
TEMES = ["equacions", "percentatges", "sistemes", "fraccions-suma", "fraccions-producte", "potencies", "pitagores", "enters", "recta", "equacions-2"]
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=B[:-1])
    e = []
    codis = []
    for tema in TEMES:
        pg = ctx.new_page()
        pg.on("pageerror", lambda x: e.append(f"simulador {tema}: {x}"))
        pg.on("console", lambda m: e.append(f"simulador {tema} console: {m.text}") if m.type == "error" else None)
        pg.goto(B + f"simulador.html?tema={tema}"); pg.wait_for_selector("[data-acc=final]")
        pg.click("[data-acc=final]"); pg.wait_for_timeout(1500)
        pg.click("[data-acc=copiaFinals]"); pg.wait_for_timeout(300)
        text = pg.evaluate("navigator.clipboard.readText()")
        trobats = re.findall(r"TM2\.[A-Za-z0-9_-]+", text)
        ok(f"simulador «{tema}»: la temporada sencera i 5 codis finals", len(trobats) == 5, str(len(trobats)))
        codis += [f"{tema} {k}: {c}" for k, c in enumerate(trobats)]
        if tema == "equacions": pg.screenshot(path=SH + "simulador.png")
        pg.close()
    # the flexible first activity, on the first day, step by step: each exercise by its page's name and number, of the most
    # there can be; one square per exercise done from the first one on, with its number (also while the student speaks or
    # watches); what they say; and handwriting, but for the problems
    for tema, nom, maxim in (("equacions", "Equació", 8), ("percentatges", "Problema", 8), ("enters", "Operació", 8), ("equacions-2", "Equació", 6),
                             ("sistemes", "Sistema", 5), ("fraccions-suma", "Operació", 7), ("fraccions-producte", "Operació", 5),
                             ("potencies", "Exercici", 8), ("pitagores", "Exercici", 7), ("recta", "Exercici", 7)):
        pg = ctx.new_page()
        pg.on("pageerror", lambda x: e.append(f"simulador {tema}: {x}"))
        pg.goto(B + f"simulador.html?tema={tema}&llavor=4"); pg.wait_for_selector("[data-acc=pas]")
        vistos = []
        for _ in range(70):
            pg.click("[data-acc=pas]")
            vistos += pg.evaluate("""() => [...document.querySelectorAll(".carril .web")].filter((w) => /Primera activitat/.test(w.textContent)).map((w) => ({
                text: w.textContent, compte: (w.querySelector(".web-compte") || {}).textContent || "", quadrets: [...w.querySelectorAll(".fets li")].map((x) => +x.textContent),
                quad: !!w.querySelector(".quad"), diu: (w.querySelector(".torna.triada") || {}).textContent || "" }))""")
        fets = [(int(m.group(1)), v) for v in vistos if (m := re.match(nom + rf" (\d+) de {maxim} · (a mitges, )?nivell \d", v["compte"]))]
        ok(f"simulador «{tema}»: la primera activitat, cada exercici amb el seu nom i el seu número, i un quadret per exercici", len(fets) > 20 and all(n == v["quadrets"][-1] <= maxim and v["quadrets"] == sorted(set(v["quadrets"])) for n, v in fets), str(fets[:3]))
        ok(f"simulador «{tema}»: en obrir-la, quants n'hi haurà", f"Com a màxim, {maxim} exercicis" in {v["compte"] for v in vistos})
        dites = {v["diu"] for v in vistos} - {"", "Torna a la Maryam"}
        ok(f"simulador «{tema}»: el que en diuen, abans i després de l'explicació", bool(dites & {"Això em surt fàcilment", "Això recordo que em costava"}) and bool(dites & {"Ara ho veig clar", "Sí, ara millor", "Encara no ho veig clar", "M'havia despistat"}), str(dites))
        if tema == "pitagores":
            ok("simulador «pitagores»: quatre opcions i un sol intent", not any("segon intent" in v["text"] or "dos intents" in v["text"] for v in vistos) and any("(un intent)" in v["text"] for v in vistos))
            pg.set_viewport_size({"width": 390, "height": 780}); pg.wait_for_timeout(300); pg.screenshot(path=SH + "simulador-primera.png")
        ok(f"simulador «{tema}»: a mà, les equacions i les operacions; els problemes, no", {v["quad"] for _, v in fets} == {nom != "Problema" and tema != "recta"})
        pg.close()
    # the address David remembers: ?simulador=1 on Maryam's own page, with the topic or without it
    pg = ctx.new_page()
    pg.on("pageerror", lambda x: e.append(f"?simulador=1: {x}"))
    pg.goto(B + "?simulador=1"); pg.wait_for_url("**/simulador.html"); pg.wait_for_selector("text=Cinc alumnes amb la Maryam")
    pg.goto(B + "?simulador=1&tema=pitagores&llavor=4"); pg.wait_for_url("**/simulador.html?tema=pitagores&llavor=4"); pg.wait_for_selector("[data-acc=pas]")
    ok("?simulador=1: obre el simulador, amb el tema i la llavor si hi són, i no desa res", pg.evaluate("localStorage.length") == 0)
    pg.close()
    # each topic's five codes on their own: across topics the analyser joins the codes of the same student (by their
    # history, agrupaAlumnes), and the simulated Aran of two topics may share a start
    pg = ctx.new_page()
    pg.on("pageerror", lambda x: e.append(f"analitzador: {x}"))
    pg.on("console", lambda m: e.append(f"analitzador console: {m.text}") if m.type == "error" else None)
    pg.goto(B + "analitzador.html"); pg.wait_for_selector("#codis")
    opc = 0
    for tema in TEMES:
        pg.fill("#codis", "\n".join(c for c in codis if c.startswith(tema + " "))); pg.click("#analitza")
        # the codes are read asynchronously (inflate): wait until the cards stop changing (a slow machine drew 3 of 5)
        fitxes, quiets = -1, 0
        for _ in range(60):
            pg.wait_for_timeout(250)
            ara = pg.locator("details.fitxa").count()
            quiets = quiets + 1 if ara == fitxes and ara > 0 else 0
            fitxes = ara
            if quiets >= 4:
                break
        # (two simulated Aran may share their first session to the millisecond, and then the analyser takes them for
        # the same student, as it is meant to: «N alumnes» says it; 4 is fine, fewer is a fault)
        ok(f"analitzador «{tema}»: els codis llegits, una fitxa per alumne", fitxes in (4, 5), str(fitxes))
        opc += pg.locator("details.fitxa h3", has_text="Preguntes d'opcions").count()
        if tema == "equacions": pg.screenshot(path=SH + "analitzador.png", full_page=False)
    ok("analitzador: la secció «Preguntes d'opcions» on n'hi ha hagut", opc >= 1, str(opc))
    # the teacher's link: made in the analyser, opened by a new student (no topic choice, no level test, the message once)
    pg = ctx.new_page()
    pg.on("pageerror", lambda x: e.append(f"enllaç: {x}"))
    pg.goto(B + "analitzador.html"); pg.wait_for_selector("#enc-tema option", state="attached")
    pg.click("#enllac summary")
    noms = pg.evaluate("""() => [...document.getElementById("enc-tema").options].flatMap((o) => {
      const s = document.getElementById("enc-tema"); s.value = o.value; s.dispatchEvent(new Event("change"));
      return [...document.getElementById("enc-nivell").options].map((x) => x.textContent); })""")
    ok("enllaç: els passos de cada tema, sense les marques de les fórmules", len(noms) > 40 and not any("\\" in n for n in noms), str([n for n in noms if "\\" in n][:2]))
    pg.select_option("#enc-tema", "percentatges"); pg.select_option("#enc-nivell", "3")
    pg.fill("#enc-missatge", "Avui, percentatges.")
    pg.click("#enc-copia"); pg.wait_for_timeout(300)
    url = pg.input_value("#enc-enllac")
    ok("enllaç: l'analitzador el fa", "?encarrec=" in url, url[:60])
    pg.close()
    alumne = b.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
    pg = alumne.new_page()
    pg.on("pageerror", lambda x: e.append(f"enllaç alumne: {x}"))
    pg.goto(url); pg.wait_for_selector("#torn .opcio")
    ok("enllaç: l'adreça el perd en llegir-lo", "encarrec" not in pg.url, pg.url)
    ok("enllaç: el missatge del professor, a l'avís", pg.is_visible("#avis") and "«Avui, percentatges.»" in pg.inner_text("#avis"))
    vistos = []
    for _ in range(4):
        vistos.append(pg.inner_text("#torn"))
        if "Quanta estona" in vistos[-1]: break
        pg.locator("#torn .opcio").first.click(); pg.wait_for_timeout(1300)
    ok("enllaç: ni «Quin tema vols millorar?» ni la prova", "Quanta estona" in vistos[-1] and not any("Quin tema" in v for v in vistos), vistos[-1][:80])
    pg.goto(url); pg.wait_for_selector("#torn .opcio")
    ok("enllaç: la segona vegada, cap missatge", not pg.is_visible("#avis"))
    alumne.close()
    ok("cap error a cap de les dues pàgines", not e, "; ".join(e[:3]))
    b.close()
print("\n".join(R))
raise SystemExit(0 if all(r.startswith("OK") for r in R) else 1)  # npm run a-ma reads the exit code
