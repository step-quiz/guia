"""The table of the week in the teacher's analyser (David, 2027-01-01), with the invented class of its own button: a row a
student in his five soft colours, the same table on a phone, what is behind a row, the week before, a report and the way
back, what is pasted (the sheet with hostile names, loose codes, nothing) and the printer."""
import re
from playwright.sync_api import sync_playwright
from comu import BASE, nova
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
def obre(pg):
    pg.goto(BASE + "analitzador.html"); pg.wait_for_selector("#prova")
def files(pg): return pg.locator("#taula tr.resum")
def diu(pg, sel, text): pg.locator(sel, has_text=text).first.wait_for()  # (the page's policy allows no wait_for_function)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx, pg, errs = nova(b, viewport={"width": 1280, "height": 900})
    obre(pg); pg.click("#analitza"); diu(pg, "#estat", "cap codi")
    ok("sense res enganxat, ho diu", not pg.is_visible("#resultat"))
    pg.click("#prova"); pg.wait_for_selector("#taula tr.resum")
    ok("la classe inventada: una fila per alumne, també els que no han enviat res", files(pg).count() == 22 and "Classe inventada" in pg.inner_text(".sub"), str(files(pg).count()))
    ok("la setmana, sempre la mateixa", pg.inner_text("#taula-titol") == "Setmana del 18 al 24 de gener" and "hi han entrat 17 de 22" in pg.inner_text(".sub"))
    caps = [x for x in pg.locator("#taula thead th").all_inner_texts()]
    ok("les columnes", caps == ["Alumne", "Dies", "Min", "Pas", "% bé", "Què passa", "Va escriure", "Si no dius res, obrirà"], str(caps))
    fila = lambda nom: files(pg).filter(has_text=nom)
    color = lambda nom, c: pg.evaluate("e => getComputedStyle(e).backgroundColor", fila(nom).locator(c).element_handle())
    cs = {"vermell": color("Quim B", ".c-dies"), "taronja": color("Farid B", ".c-dies"), "blanc": color("Joel F", ".c-dies"), "verd": color("Aina P", ".c-dies"), "lila": color("Jana R", ".c-dies")}
    ok("cinc colors, i la clau els diu en el mateix ordre", len(set(cs.values())) == 5 and pg.locator(".clau span").all_inner_texts() == ["Actua", "Vigila", "Normal", "Va bé", "No se sap"], str(cs))
    clau = [pg.evaluate("e => getComputedStyle(e).backgroundColor", h) for h in pg.locator(".clau span").element_handles()]
    ok("amb els mateixos colors que les cel·les", clau[0] == cs["vermell"] and clau[1] == cs["taronja"] and clau[3] == cs["verd"] and clau[4] == cs["lila"], str(clau))
    txell = fila("Txell V").inner_text().replace("\xa0", " ")
    ok("una fila: xifres, què passa i què va escriure", re.search(r"Signe en passar \d+/\d+", txell) and " → " in txell and "nombres enters" in txell, txell.replace("\n", " ").replace("\t", " | "))
    alt = pg.evaluate("Math.max(...[...document.querySelectorAll('#taula tr.resum')].map(r => r.getBoundingClientRect().height))")
    ok("cap fila de més de dues línies", alt < 64, str(alt))
    ok("el detall, amagat", pg.locator("#taula .darrere:visible").count() == 0)
    ok("tot el que hi havia, plegat a sota", pg.locator("details.seccio").count() == 7 and pg.locator("details.seccio[open]").count() == 0)
    pg.click("#set-abans")
    ok("la setmana d'abans, i el focus no es perd", pg.inner_text("#taula-titol") == "Setmana de l'11 al 17 de gener" and pg.is_disabled("#set-abans") and pg.evaluate("document.activeElement.id") == "taula-titol")
    pg.click("#set-despres")
    fila("Txell V").locator(".c-min, .c-minuts").click()
    obert = pg.locator("#taula .darrere:visible")
    ok("tocar qualsevol lloc de la fila n'obre el detall", obert.count() == 2 and "la passada" in obert.nth(0).inner_text() and "No canvia el signe" in obert.nth(1).inner_text() and fila("Txell V").locator("button").get_attribute("aria-expanded") == "true")
    fila("Txell V").locator("button").click(); tancat = pg.locator("#taula .darrere:visible").count(); fila("Txell V").locator("button").press("Enter")
    ok("tornar-hi el tanca, i també va amb el teclat", tancat == 0 and obert.count() == 2)
    pg.click("text=La fitxa sencera >> visible=true"); pg.wait_for_timeout(150)
    vist = pg.evaluate("(() => { const d = document.querySelector(location.hash); return [d.open, Math.round(d.getBoundingClientRect().top)]; })()")
    ok("i del detall, la fitxa", vist[0] and -2 <= vist[1] < 400, str(vist))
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
    ok("un nom amb codi a dins surt com a text", hostil in files(pg).nth(0).inner_text() and not pg.evaluate("window.__x") and pg.locator("#resultat img").count() == 0)
    ok("ja no és la classe inventada", "Classe inventada" not in pg.inner_text("#classe") and re.search(r"b\s.*Cap codi", files(pg).nth(1).inner_text(), re.S))
    pg.fill("#codis", f"Anna: {codi}\nBiel: TM2.eJxxxx"); pg.click("#analitza"); pg.wait_for_selector(".illegibles")
    ok("els codis solts, com sempre", "Anna" in files(pg).nth(0).inner_text() and "Biel" in pg.inner_text(".illegibles"))
    pg.fill("#codis", "TM2.eJxxxx"); pg.click("#analitza"); diu(pg, "#resultat", "Cap codi llegible")
    ok("cap codi bo: cap taula", pg.locator("#taula").count() == 0)
    pg.click("#esborra"); ok("esborrar-ho tot", not pg.is_visible("#resultat") and pg.input_value("#codis") == "")
    ok("cap error amb el que s'enganxa", not errs, "; ".join(errs[:3]))
    ctx.close()

    ctx, pg, errs = nova(b, viewport={"width": 360, "height": 780}, is_mobile=True, has_touch=True)
    obre(pg); pg.click("#prova"); pg.wait_for_selector("#taula tr.resum")
    ok("al mòbil no cal desplaçar-se de costat", pg.evaluate("document.documentElement.scrollWidth") <= 360, str(pg.evaluate("document.documentElement.scrollWidth")))
    caps = [x.inner_text() for x in pg.locator("#taula thead th").all() if x.is_visible()]
    ok("la mateixa taula, amb sis columnes", caps == ["Alumne", "Dies", "Min", "Pas", "% bé", "Què passa"], str(caps))
    h = pg.evaluate("document.querySelector('#taula').clientHeight"); ok("la classe sencera en dues pantalles", h < 2 * 780, str(h))
    files(pg).nth(0).tap(); pg.locator("details.regles").nth(0).locator("summary").tap()
    ok("el detall i les regles hi caben", pg.evaluate("document.documentElement.scrollWidth") <= 360 and pg.evaluate("document.querySelector('#taula').scrollWidth <= document.querySelector('#taula').clientWidth") and "Obrirà" in pg.locator("#taula .darrere:visible").nth(1).inner_text())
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
