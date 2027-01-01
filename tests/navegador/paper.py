"""The class exercise on paper (David, 2027-01-01), in the teacher's analyser: three invented students with wrong answers,
the equation for everybody, the printed sheets (two papers each, and the solutions at the end) and the screen left as it was."""
import re
from playwright.sync_api import sync_playwright
from comu import BASE, nova
R = []
def ok(n, c, x=""): R.append(("OK " if c else "XX ") + n + (f" — {x}" if x else ""))
CODIS = """async () => {
  const v = document.querySelector('script[type=module]').src.match(/v=(\\d+)/)[1];
  const { codificaRic } = await import(`./js/io/codiric.js?v=${v}`), { nouModel } = await import(`./js/engine/model.js?v=${v}`);
  const q = (e) => ({ encert: !e, intents: e ? 2 : 1, ajuda: false, errors: e ? [e[1], e[2]] : [], codis: [], bona: !e, nivell: 4, ...(e ? { mostres: [{ eq: e[0], etiqueta: e[2], escrit: e[3], bo: e[4] }] } : {}) });
  const un = (nom, k, e) => { const m = nouModel(); m.nSessions = 1;
    m.sessions = [{ day: "2027-01-21", inici: 1e12 + k, minutes: 15, feeling: "be", rellotge: { visible: 300, pauses: [] },
      done: [{ resource: "op.equacions.n3", app: "operacions", act: "equacions", visible: 500, pauses: [], preguntes: [q(e), q()] }] }];
    return codificaRic(m).then((c) => `${nom}: ${c}`); };
  return (await Promise.all([un("Carla <i>", 1, ["3(x + 2) = 21", "PAS_PARENTESI", "PARENTESI_UN_TERME", 2, 6]), un("Aina", 2, ["(x + 5)/2 + 2 = 10", "PAS_DENOMINADOR", "DEN_UN_TERME", 2, 4]), un("Biel", 3, null)])).join("\\n"); }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx, pg, errs = nova(b, viewport={"width": 1280, "height": 900})
    pg.add_init_script("window.__prem = 0; window.print = () => { window.__prem++ }")
    pg.goto(BASE + "analitzador.html"); pg.wait_for_selector("#codis")
    pg.fill("#codis", pg.evaluate(CODIS)); pg.click("#analitza"); pg.click("#sec-paper > summary"); pg.wait_for_selector("#pap-imprimeix")
    eq = lambda: pg.inner_text("#pap-que .tria .eq")
    ok("la secció hi és, amb un pas i una equació per a tothom", pg.input_value("#pap-pas") == "4" and re.match(r"\d\(x \+ \d\)", eq()), eq())
    pg.click("#pap-que summary")
    files = pg.locator("#pap-que tbody tr").all_inner_texts()
    ok("les solucions: per nom, amb la seva equació i l'errada de debò", len(files) == 3 and files[0].startswith("Aina") and "va escriure 2 (era 6)" in files[2] and "cap errada guardada" in files[1], str(files))
    abans = eq(); pg.click("#pap-altra")
    ok("«Una altra»: en canvia l'equació, i les solucions continuen obertes", eq() != abans and pg.is_visible("#pap-que table"))
    pg.select_option("#pap-pas", "1"); pg.fill("#pap-sense", "99"); pg.press("#pap-sense", "Tab")
    ok("un altre pas i, com a màxim, 30 papers sense nom", re.match(r"^\d*x = \d+$", eq()) and pg.input_value("#pap-sense") == "30" and pg.locator("#pap-que tbody tr").count() == 33, eq())
    pg.fill("#pap-sense", "1"); pg.press("#pap-sense", "Tab")
    pg.click("#pap-imprimeix")
    ok("s'imprimeix: un paper per alumne i un de més", pg.evaluate("window.__prem") == 1 and pg.locator("#papers .paper").count() == 4)
    noms = pg.locator("#papers .paper .nom b").all_text_contents()
    ok("cada paper, amb el seu nom i les dues equacions", noms == ["Aina", "Biel", "Carla <i>", ""] and pg.locator("#papers .paper .eq").count() == 8, str(noms))
    ok("a la pantalla, els papers no es veuen", not pg.is_visible("#papers") and pg.is_visible("#pap-imprimeix"))
    full = len(re.findall(rb"/Type\s*/Page[^s]", pg.pdf(prefer_css_page_size=True)))
    ok("dos papers per full i, a part, les solucions", full == 3, f"{full} fulls")
    pg.click("#pap-imprimeix"); pg.emulate_media(media="print")  # (making the PDF was a whole print: afterprint came)
    ok("en imprimir, només els papers", pg.is_visible("#papers .paper") and not pg.is_visible("main") and not pg.is_visible(".cap"))
    pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
    ok("i després, l'analitzador s'imprimeix com sempre", not pg.is_visible("#papers") and pg.is_visible("main"))
    pg.emulate_media(media="screen"); pg.set_viewport_size({"width": 390, "height": 800})
    ok("en una pantalla estreta no cal desplaçar-se de costat", pg.evaluate("document.documentElement.scrollWidth") <= 390)
    ok("cap error a la pàgina", not errs, "; ".join(errs[:3]))
    b.close()
print("\n".join(R))
raise SystemExit(0 if all(r.startswith("OK") for r in R) else 1)  # npm run a-ma reads the exit code
