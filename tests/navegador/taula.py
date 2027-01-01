"""The table of the week in the teacher's analyser (David, 2027-01-01), with the invented class of its own button: a row a
student in his five soft colours, the instruction proposed for each one and the others to choose from, the same table on a
phone in two views, the student week by week behind a row, the week before, a report and the way back, the table copied for a
spreadsheet, what is pasted (the sheet with hostile names, loose codes, nothing) and the printer."""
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
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE.rstrip("/"))
    obre(pg); pg.click("#analitza"); diu(pg, "#estat", "cap codi")
    ok("sense res enganxat, ho diu", not pg.is_visible("#resultat"))
    pg.click("#prova"); pg.wait_for_selector("#taula tr.resum")
    ok("la classe inventada: una fila per alumne, també els que no han enviat res", files(pg).count() == 22 and "Classe inventada" in pg.inner_text(".sub"), str(files(pg).count()))
    ok("la setmana, sempre la mateixa", pg.inner_text("#taula-titol") == "Setmana del 25 al 31 de gener" and "hi han entrat 17 de 22" in pg.inner_text(".sub"))
    caps = [x for x in pg.locator("#taula > table > thead th").all_inner_texts()]
    ok("les columnes", caps == ["Alumne", "Dies", "Min", "Pas", "% bé", "Què passa", "Va escriure", "Si no dius res, obrirà", "Indicació"], str(caps))
    fila = lambda nom: files(pg).filter(has_text=nom)
    color = lambda nom, c: pg.evaluate("e => getComputedStyle(e).backgroundColor", fila(nom).locator(c).element_handle())
    cs = {"vermell": color("Quim B", ".c-dies"), "taronja": color("Farid B", ".c-dies"), "blanc": color("Iris C", ".c-dies"), "verd": color("Aina P", ".c-dies"), "lila": color("Jana R", ".c-dies")}
    ok("cinc colors, i la clau els diu en el mateix ordre", len(set(cs.values())) == 5 and pg.locator(".clau span").all_inner_texts() == ["Actua", "Vigila", "Normal", "Va bé", "No se sap"], str(cs))
    clau = [pg.evaluate("e => getComputedStyle(e).backgroundColor", h) for h in pg.locator(".clau span").element_handles()]
    ok("amb els mateixos colors que les cel·les", clau[0] == cs["vermell"] and clau[1] == cs["taronja"] and clau[3] == cs["verd"] and clau[4] == cs["lila"], str(clau))
    omar = fila("Omar D").inner_text().replace("\xa0", " ")
    ok("una fila: xifres, què passa i què va escriure", re.search(r"Signe en passar \d+/\d+", omar) and " → " in omar and "Equacions de dos passos" in omar, omar.replace("\n", " ").replace("\t", " | "))
    alt = pg.evaluate("Math.max(...[...document.querySelectorAll('#taula tr.resum')].map(r => r.getBoundingClientRect().height))")
    ok("cap fila de més de tres línies", alt < 84, str(alt))
    ok("i tota la taula hi cap, sense desplaçar-la de costat", pg.evaluate("(() => { const t = document.querySelector('#taula'); return t.scrollWidth <= t.clientWidth; })()"))
    # the instruction: the proposed one already chosen, the others under it
    tria = lambda nom: fila(nom).locator("select")
    diu_ = lambda nom: tria(nom).evaluate("s => s.selectedOptions[0].text")
    ok("la proposta de cadascú, ja triada", [diu_(x) for x in ("Hamza E", "Bilal R", "Elia V", "Iris C", "Rania K", "Carla M")] == ["L'exemple", "Cap", "Més difícils", "Que parli amb tu", "Base: signes (· :)", "Demana-li el codi"], str([diu_(x) for x in ("Hamza E", "Bilal R", "Elia V", "Iris C", "Rania K", "Carla M")]))
    grups = tria("Gina T").evaluate("s => [...s.children].map(g => [g.label, [...g.children].map(o => o.text)])")
    ok("amb el que pot triar en lloc seu", [g[0] for g in grups] == ["La proposta", "O bé"] and grups[0][1] == ["L'exemple"] and {"Cap", "L'exemple: signe en passar", "Base: parèntesis", "Més difícils", "Que parli amb tu"} <= set(grups[1][1]), str(grups))
    ok("en vermell, només amb qui ha de parlar ell", color("Iris C", ".c-indicacio") == cs["vermell"] and color("Hamza E", ".c-indicacio") == cs["blanc"])
    tria("Hamza E").select_option(label="Que parli amb tu")
    ok("en tria una altra: queda marcada, i agafa el seu color", "canviada" in tria("Hamza E").get_attribute("class") and color("Hamza E", ".c-indicacio") == cs["vermell"] and pg.locator("#taula .darrere:visible").count() == 0)
    # the table for the spreadsheet, with his choice and the colours
    pg.click("#copia-taula"); diu(pg, "#copiada", "Copiada")
    copia = pg.evaluate("async () => { const [x] = await navigator.clipboard.read(); const t = async (m) => (await x.getType(m)).text(); return [await t('text/plain'), await t('text/html')]; }")
    linies = [l.split("\t") for l in copia[0].split("\n")]
    ok("la taula copiada: el títol, les columnes i una fila per alumne", linies[0] == ["Setmana del 25 al 31 de gener"] and linies[1] == caps and len(linies) == 24, str(linies[:2]))
    ok("amb la indicació que ha triat", next(l for l in linies if l[0] == "Hamza E")[-1] == "Que parli amb tu" and next(l for l in linies if l[0] == "Jana R")[-1] == "Demana-li el codi")
    ok("i amb els colors", re.search(r"F7C2BC|247, 194, 188", copia[1], re.I) and copia[1].count("<tr") == 24)
    ok("el detall, amagat", pg.locator("#taula .darrere:visible").count() == 0)
    ok("tot el que hi havia, plegat a sota", pg.locator("details.seccio").count() == 7 and pg.locator("details.seccio[open]").count() == 0)
    pg.click("#set-abans")
    ok("la setmana d'abans, amb les seves propostes", pg.inner_text("#taula-titol") == "Setmana del 18 al 24 de gener" and "canviada" not in (tria("Hamza E").get_attribute("class") or ""))
    pg.click("#set-abans")
    ok("fins a la primera, i el focus no es perd", pg.inner_text("#taula-titol") == "Setmana de l'11 al 17 de gener" and pg.is_disabled("#set-abans") and pg.evaluate("document.activeElement.id") == "taula-titol")
    pg.click("#set-despres"); pg.click("#set-despres")
    ok("i en tornar, el que havia triat hi és", diu_("Hamza E") == "Que parli amb tu" and "canviada" in tria("Hamza E").get_attribute("class"))
    # a code that arrives late: he pastes the sheet again, and what he had chosen stays
    pg.evaluate("document.querySelector('#taula').dataset.vella = '1'")
    pg.click("#analitza"); pg.wait_for_selector("#taula:not([data-vella]) tr.resum")
    ok("si torna a analitzar el full, també", diu_("Hamza E") == "Que parli amb tu" and "canviada" in tria("Hamza E").get_attribute("class") and diu_("Omar D") == "Base: signes (+ −)")
    tria("Hamza E").select_option(label="L'exemple")
    ok("i pot tornar a la proposta", "canviada" not in tria("Hamza E").get_attribute("class") and color("Hamza E", ".c-indicacio") == cs["blanc"])
    fila("Khadija A").locator(".c-minuts").click()
    obert = pg.locator("#taula .darrere:visible")
    evo = [[x.inner_text() for x in tr.locator("th, td").all()] for tr in obert.locator(".evolucio tr").all()]
    ok("tocar la fila n'obre el detall: setmana a setmana", obert.count() == 1 and evo[0] == ["Setmana del", "11/01", "18/01", "25/01"] and [l[0] for l in evo[1:5]] == ["Dies", "Min", "Pas", "% bé"] and evo[5][0] == "Signe en passar", str(evo))
    colors = [pg.evaluate("e => getComputedStyle(e).backgroundColor", h) for h in obert.locator(".evolucio tr").nth(5).locator("td").element_handles()]
    ok("una errada que va marxant: del vermell al taronja", colors[0] == cs["vermell"] and colors[-1] == cs["taronja"], str(colors))
    ok("amb el que va escriure i el que obrirà", " → " in obert.inner_text() and "Obrirà" in obert.inner_text() and fila("Khadija A").locator("button").get_attribute("aria-expanded") == "true")
    fila("Khadija A").locator("button").click(); tancat = obert.count(); fila("Khadija A").locator("button").press("Enter")
    ok("tornar-hi el tanca, i també va amb el teclat", tancat == 0 and obert.count() == 1)
    pg.click("text=La fitxa sencera >> visible=true"); pg.wait_for_timeout(150)
    vist = pg.evaluate("(() => { const d = document.querySelector(location.hash); return [d.open, Math.round(d.getBoundingClientRect().top)]; })()")
    ok("i del detall, la fitxa", vist[0] and -2 <= vist[1] < 400, str(vist))
    pg.click("details.fitxa[open] .torna a"); pg.wait_for_timeout(150)
    ok("i d'allà es torna a la seva fila", "Khadija A" in pg.evaluate("document.querySelector(location.hash).innerText") and pg.evaluate("document.querySelector(location.hash).getBoundingClientRect().top") < 900)
    pg.emulate_media(media="print")
    ok("a la impressora, la taula sense el que és plegat", pg.is_visible("#taula") and not pg.is_visible("#sec-xifres") and not pg.is_visible(".entrada") and not pg.is_visible("#copia-taula"))
    pg.set_viewport_size({"width": 718, "height": 900})
    ok("i en un full dret, com va i les indicacions alhora", [x.inner_text() for x in pg.locator("#taula > table > thead th").all() if x.is_visible()] == ["Alumne", "Dies", "Min", "Pas", "% bé", "Què passa", "Indicació"])
    pg.set_viewport_size({"width": 1280, "height": 900})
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
    vistes = lambda: [x.inner_text() for x in pg.locator("#taula > table > thead th").all() if x.is_visible()]
    ok("la mateixa taula, amb sis columnes", vistes() == ["Alumne", "Dies", "Min", "Pas", "% bé", "Què passa"], str(vistes()))
    h = pg.evaluate("document.querySelector('#taula').clientHeight"); ok("la classe sencera en dues pantalles", h < 2 * 780, str(h))
    cap = lambda: pg.evaluate("(() => { const t = document.querySelector('#taula'); return document.documentElement.scrollWidth <= 360 && t.scrollWidth <= t.clientWidth; })()")
    pg.tap("[data-vista=ind]")
    ok("i les indicacions, en una altra vista", vistes() == ["Alumne", "Què passa", "Indicació"] and pg.get_attribute("[data-vista=ind]", "aria-pressed") == "true" and cap(), str(vistes()))
    pg.locator("#taula select").nth(0).select_option(label="Que parli amb tu"); pg.tap("#set-abans")
    ok("que no es perd en canviar de setmana", vistes() == ["Alumne", "Què passa", "Indicació"]); pg.tap("#set-despres")
    files(pg).nth(0).locator(".c-passa").tap()
    for d in pg.locator("details.regles").all(): d.locator("summary").tap()
    ok("el detall i les regles hi caben", cap() and "Obrirà" in pg.locator("#taula .darrere:visible").inner_text() and pg.locator(".propostes tbody tr").count() >= 10)
    pg.tap("[data-vista=va]"); ok("i es pot tornar a com va", "Dies" in vistes() and "Indicació" not in vistes() and cap())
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
