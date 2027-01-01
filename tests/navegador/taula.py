"""The table of the week in the teacher's analyser (David, 2027-01-01), with the invented class of its own button: a row a
student, who has not sent the code, the week before, a report and the way back, what is pasted (the sheet with hostile
names, loose codes, nothing), a phone's width and the printer."""
import re
from playwright.sync_api import sync_playwright
from comu import BASE, nova
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
def obre(pg):
    pg.goto(BASE + "analitzador.html"); pg.wait_for_selector("#prova")
def files(pg): return pg.locator("#taula tbody tr")
def diu(pg, sel, text): pg.locator(sel, has_text=text).first.wait_for()  # (the page's policy allows no wait_for_function)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx, pg, errs = nova(b, viewport={"width": 1280, "height": 900})
    obre(pg); pg.click("#analitza"); diu(pg, "#estat", "cap codi")
    ok("sense res enganxat, ho diu", not pg.is_visible("#resultat"))
    pg.click("#prova"); pg.wait_for_selector("#taula tbody tr")
    ok("la classe inventada: una fila per alumne, i avisa que és inventada", files(pg).count() == 20 and "Classe inventada" in pg.inner_text(".exemple"), str(files(pg).count()))
    ok("la setmana, sempre la mateixa", pg.inner_text("#taula-titol") == "Setmana del 18 al 24 de gener" and "dilluns 25/01" in pg.inner_text("#classe .peu"))
    ok("qui no ha enviat el codi, i per què", all(x in pg.inner_text(".falten") for x in ("4 alumnes", "Carla M (l'últim, del 14/01)", "Jana R (cap)", "Marc O (el del 20/01 no es pot llegir)")), pg.inner_text(".falten"))
    caps = pg.locator("#taula thead th").all_inner_texts()
    ok("les columnes de la maqueta", caps == ["Alumne", "Aquesta setmana", "On és", "On s'encalla", "Si no dius res, obrirà"], str(caps))
    txell = files(pg).filter(has_text="Txell V").inner_text().replace("\xa0", " ")
    ok("una fila: de quantes vegades, què va escriure i què obrirà", re.search(r"\d+ de \d+ vegades", txell) and re.search(r"De .+ = .+ va passar a .+ = .+\.", txell) and "nombres enters" in txell, txell.replace("\n", " / ")[:200])
    ok("tot el que hi havia, plegat a sota", pg.locator("details.seccio").count() == 7 and pg.locator("details.seccio[open]").count() == 0)
    pg.click("#set-abans")
    ok("la setmana d'abans, i el focus no es perd", pg.inner_text("#taula-titol") == "Setmana de l'11 al 17 de gener" and pg.is_disabled("#set-abans") and pg.evaluate("document.activeElement.id") == "taula-titol")
    pg.click("#set-despres")
    pg.click("#taula >> text=Txell V"); pg.wait_for_timeout(150)
    vist = pg.evaluate("(() => { const d = document.querySelector(location.hash); return [d.open, Math.round(d.getBoundingClientRect().top)]; })()")
    ok("el nom obre la fitxa", vist[0] and -2 <= vist[1] < 400, str(vist))
    pg.click("details.fitxa[open] .torna a"); pg.wait_for_timeout(150)
    ok("i d'allà es torna a la seva fila", "Txell V" in pg.evaluate("document.querySelector(location.hash).innerText") and pg.evaluate("document.querySelector(location.hash).getBoundingClientRect().top") < 900)
    pg.emulate_media(media="print")
    ok("a la impressora, la taula sense el que és plegat", pg.is_visible("#taula") and not pg.is_visible("#sec-xifres") and not pg.is_visible(".entrada"))
    pg.emulate_media(media="screen")
    ok("cap error", not errs, "; ".join(errs[:3]))

    # the sheet as a CSV, with a name and an address nobody should run, and no table left from before
    codi = re.search(r"TM2\.[\w-]+", pg.input_value("#codis")).group(0)
    hostil = '<img src=x onerror="window.__x=1">'
    pg.fill("#codis", "Nom,Correu,Codi\n\"" + hostil.replace('"', '""') + "\",a@example.org," + codi + "\n,b@example.org,\n"); pg.click("#analitza"); diu(pg, "#estat", "1 alumne.")
    ok("un nom amb codi a dins surt com a text", hostil in files(pg).inner_text() and not pg.evaluate("window.__x") and pg.locator("#resultat img").count() == 0)
    ok("ja no és la classe inventada", pg.locator(".exemple").count() == 0 and "b (cap)" in pg.inner_text(".falten"))
    pg.fill("#codis", f"Anna: {codi}\nBiel: TM2.eJxxxx"); pg.click("#analitza"); pg.wait_for_selector(".illegibles")
    ok("els codis solts, com sempre", "Anna" in files(pg).inner_text() and "Biel" in pg.inner_text(".illegibles") and pg.locator(".falten").count() == 0)
    pg.fill("#codis", "TM2.eJxxxx"); pg.click("#analitza"); diu(pg, "#resultat", "Cap codi llegible")
    ok("cap codi bo: cap taula", pg.locator("#taula").count() == 0)
    pg.click("#esborra"); ok("esborrar-ho tot", not pg.is_visible("#resultat") and pg.input_value("#codis") == "")
    ok("cap error amb el que s'enganxa", not errs, "; ".join(errs[:3]))
    ctx.close()

    ctx, pg, errs = nova(b, viewport={"width": 360, "height": 780}, is_mobile=True, has_touch=True)
    obre(pg); pg.click("#prova"); pg.wait_for_selector("#taula tbody tr")
    ok("al mòbil no cal desplaçar-se de costat", pg.evaluate("document.documentElement.scrollWidth") <= 360, str(pg.evaluate("document.documentElement.scrollWidth")))
    cap = pg.evaluate("getComputedStyle(document.querySelector('#taula td[data-cap]'), '::before').content")
    ok("cada alumne és una fitxa, amb el nom de cada columna", not pg.is_visible("#taula thead") and "Aquesta setmana" in cap, cap)
    for s in ("paper", "comentar", "dilluns", "retorn", "errors", "xifres", "fitxes"): pg.click(f"#sec-{s} > summary")
    ok("ni amb tot obert", pg.evaluate("document.documentElement.scrollWidth") <= 360)
    ok("cap error al mòbil", not errs, "; ".join(errs[:3]))
    ctx.close()

    ctx, pg, errs = nova(b, viewport={"width": 1280, "height": 900})
    pg.route("**/classe-inventada.tsv", lambda r: r.abort())
    obre(pg); pg.click("#prova"); diu(pg, "#estat", "classe inventada")
    ok("si la classe inventada no es pot carregar, ho diu", "No he pogut" in pg.inner_text("#estat"))
    b.close()
print("\n".join(R))
raise SystemExit(0 if all(r.startswith("OK") for r in R) else 1)  # npm run a-ma reads the exit code
