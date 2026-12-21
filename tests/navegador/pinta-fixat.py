"""Freezes `pinta` of js/app.js: what it leaves in the page for each view it draws, so that the refactor of task L2
(`pinta`, complexity 42) can be proved to change nothing.

How: the page is loaded for real (served at http://127.0.0.1:8765/); the browser's copy of js/app.js is the one of the
server plus ONE appended line (a route of Playwright, the file on disk is never touched) that exposes `pinta` and the
module's state to the test. Then `pinta` is called with seeded views, in sequences (the end screen's «pot» → «fet» is
one, the festa's twice-in-a-row guard is another). The timers are caught and fired by hand, `Date.now` is fixed, so a
run is deterministic. After each call (and again after its timers) a snapshot is hashed: the attributes of #torn, the
whole page body (version number normalised; minus the avatar's random gesture, `gest`), which controls are inert, the focus, the scrolling, the delays the timers were asked for, the storage
keys `pinta` writes, the festa's layer. Four looks: modern/MS-DOS 1988 × motion/reduced motion.

Like tests/golden.mjs it is NOT in tests/run-all.js (browser, by hand). Run it with the server started in the same
shell command:
    (python3 tests/navegador/servidor.py . 8765 > /tmp/serv.log 2>&1 &); sleep 1.5
    python3 tests/navegador/pinta-fixat.py            # compare with tests/fixtures/pinta.json
    python3 tests/navegador/pinta-fixat.py --escriu   # rewrite the fixture
`APP_JS=<path>` serves another copy of app.js (the equivalence and mutation runs of a refactor).
"""
import hashlib, json, os, random, re, sys
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8765/"
FIXTURE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fixtures", "pinta.json")
with open(os.path.join(os.path.dirname(FIXTURE), "registre.json"), encoding="utf-8") as _f:
    VERSIO_FIXTURE = json.load(_f)["fixtures"]["pinta.json"]["versio"]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
AHORA = 1_800_000_000_000  # the fixed «now» of the page while the views are drawn

HOOK = """
;window.__pinta = {
  pinta,
  estat: () => ({ quiet, celebrat, vista: vista && vista.tipus }),
  posa: (v) => { vista = v; },
  modelAmb: (m) => { model = { ...model, avui: { ...(model && model.avui), day: avui(), ...m } }; },
};
"""

R = random.Random(20261220)
pick = R.choice
sino = lambda p=0.5: R.random() < p

LINIES = ["Hola!", "Quin <b>tema</b> & «més»?", "Segona línia", "Comencem?", "Un text llarg " * 5, "Última"]


def text(n):
    return "<br>".join(pick(LINIES) + str(i) for i in range(n))


def opcions(n):
    return [dict(text=pick(LINIES[:4]) + str(i), **({"apart": True} if sino(0.2) else {})) for i in range(n)]


def torn():
    v = dict(tipus="torn", text=text(pick([1, 1, 2, 3, 4, 7, 9])), opcions=opcions(pick([0, 1, 2, 3, 4, 6])))
    if sino(0.3):
        v["enrere"] = True
    if sino(0.4):
        v["anterior"] = dict(text=pick(LINIES), resposta=pick(["Sí", "<b>no</b>"]))
    return v


def final(**kw):
    v = dict(tipus="final", text=text(pick([1, 2, 3])))
    if sino(0.5):
        v["episodi"] = dict(n=pick([0, 1, 3]), de=pick([1, 3, 6]), tema="Potències", simple=pick([True, False]))
    if sino(0.4):
        v["recorda"] = dict(docent="el teu professor", des=pick([1, 2]), sessio=pick(["2026-12-14", "2026-12-15"]))
    v.update(kw)
    return v


def espera(**kw):
    v = dict(tipus="espera", label="Repàs", href="https://step-quiz.net/enters.html?a=1&guia=ABCD2345",
             returns=pick([True, False]), opcions=opcions(pick([0, 1, 2])))
    v.update(kw)
    return v


def sequencies():
    S = []
    # plain turns, one after the other (the kept avatar, the bubbles' count, the options' timing)
    S.append(("torns", [(torn(), {}) for _ in range(14)]))
    S.append(("torns-sensefocus", [(torn(), {"focus": False}) for _ in range(4)]))
    # the end screen: «pot» → «fet» / «no» (only the new bubble enters), «pot» → «pot», «fet» → «fet», other order
    for primer, segon in [("pot", "fet"), ("pot", "no"), ("pot", "pot"), ("fet", "fet"), ("no", "fet"), (None, "fet")]:
        S.append((f"final-{primer}-{segon}", [(final(repte=primer), {}), (final(repte=segon), {})]))
    S.append(("final-festa", [(final(festa="2026-12-14"), {}), (final(festa="2026-12-14"), {}), (final(festa="2026-12-15"), {}),
                               (torn(), {})]))
    S.append(("final-festa-sensefocus", [(final(festa="2026-12-16", recorda=dict(docent="x", des=1, sessio="s1")), {"focus": False})]))
    S.append(("final-recorda", [(final(recorda=dict(docent="x", des=3, sessio="sA")), {}), (final(recorda=dict(docent="x", des=3, sessio="sA")), {}),
                                 (final(recorda=dict(docent="x", des=4, sessio="sB")), {}), (final(recorda=dict(docent="x", des=4, sessio="sC")), {})]))
    S.append(("final-reiteratius", [(final(), {}) for _ in range(3)]))
    # the waiting screen with and without «aviat» (the delayed redraw), the code views (the rich code is awaited)
    S.append(("espera", [(espera(), {}), (espera(aviat=AHORA + 120000), {}), (espera(aviat=AHORA - 5000), {}), (espera(sensAnat=True), {})]))
    S.append(("codi", [(dict(tipus="codi"), {}), (torn(), {}), (dict(tipus="codi"), {"focus": False})]))
    S.append(("altres", [(dict(tipus=t), {}) for t in ["carregant", "segur", "altra", "canviTema", "entraCodi", "benvinguda", "exits", "codiAntic"]]))
    S.append(("error", [(dict(tipus="error", detall="content/x.json: 404 <b>"), {}), (torn(), {}), (dict(tipus="error"), {})]))
    S.append(("activitat", [(dict(tipus="activitat", text=text(2), label="Nombres enters", href="https://step-quiz.net/enters.html?a=1&guia=ABCD2345", returns=True), {})]))
    # a view the renderer refuses: `pinta` has already set `vista` and the motion attribute by then
    # the first drawing of the page (data-llest not yet set, the watchdog's notice up, a retry noted) and the day's bar
    PRIMER = dict(__primer=True)
    S.append(("primera-torn", [(PRIMER, {}), (torn(), {}), (torn(), {})]))
    S.append(("primera-error", [(PRIMER, {}), (dict(tipus="error", detall="x"), {}), (torn(), {})]))
    S.append(("barra", [(dict(__model=dict(minutes=30, fi=True)), {}), (torn(), {}), (final(), {}), (dict(__model=dict(minutes=0)), {}), (torn(), {})]))
    S.append(("desconeguda", [(torn(), {}), (dict(tipus="inventada"), {}), (torn(), {})]))
    return S


SNAP = r"""(estable) => {
  // the rich code settles on its own promise: before it has, #copia's `disabled` is a race, so it is left out
  const cp0 = document.getElementById('copia');
  const ctrlCopia = cp0 && cp0.disabled;
  if (!estable && cp0) cp0.removeAttribute('disabled');
  // the avatar's wink (js/ui/gest.js) is put in and taken out by its own random clock: not part of what `pinta` does
  const GEST = /<span class="gest"[^>]*><i><\/i><\/span>/g;
  // the effort strip (#franja, js/ui/franja.js, version 135) is appended to <body> by `progres`, not by `pinta`
  const FRANJA = /<div id="franja"[^>]*>[\s\S]*?<\/div><\/div>/g;
  // the answers' widths (js/ui/imant.js) are measured in px: they follow the machine's system font, not `pinta`
  const AMPLE = /(class="opcio[^"]*"[^>]*?) style="width: [\d.]+px;"/g;
  const arrel = document.getElementById('torn');
  const attrs = {};
  for (const a of arrel.attributes) attrs[a.name] = a.value;
  const ctrl = [...arrel.querySelectorAll('[data-acc]')].map((c) => (c.tagName + (c.id ? '#' + c.id : '') + ':' + (c.inert ? 'I' : 'o')));
  const ae = document.activeElement;
  const ls = {};
  for (const k of ['guia:recordat']) { try { const x = JSON.parse(localStorage.getItem(k)); if (x) { delete x.darrer; ls[k] = x; } } catch (e) {} }
  const ss = {};
  for (const k of ['guia:festa', 'guia:reintent']) { try { ss[k] = sessionStorage.getItem(k); } catch (e) {} }
  const capa = arrel.querySelector('.festa');
  const copia = document.getElementById('copia');
  const vigia = document.getElementById('vigia');
  const r = {
    attrs, ctrl,
    arrel: arrel.innerHTML.replace(GEST, '').replace(AMPLE, '$1'),
    body: document.body.innerHTML.replace(AMPLE, '$1').replace(/ discreta"/g, '"').replace(/Versió \d+/g, 'Versió N').replace(/\?v=\d+/g, '?v=N').replace(/<script[\s\S]*?<\/script>/g, '').replace(GEST, '').replace(FRANJA, ''),
    arrelEnfocat: ae ? (ae.id || ae.tagName) : null,
    llest: document.documentElement.getAttribute('data-llest'),
    vigiaAmagat: vigia ? vigia.hidden : null,
    capa: capa ? { cls: capa.className, aria: capa.getAttribute('aria-hidden'), top: capa.style.top || null, fills: capa.childElementCount } : null,
    copia: copia ? { disabled: estable ? copia.disabled : null } : null,
    ls, ss,
    estat: window.__pinta.estat(),
    log: window.__log.splice(0),
  };
  if (!estable && cp0 && ctrlCopia) cp0.setAttribute('disabled', '');
  return r;
}"""

INSTALA = """([AHORA]) => {
  Date.now = () => AHORA;
  // the festa's confetti and the avatar's wink draw with Math.random: a seeded one, restarted before every call
  window.__llavor = (a) => { Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  window.__log = [];
  window.__cua = [];
  const st = window.setTimeout.bind(window);
  window.setTimeout = (f, d, ...r) => { window.__log.push(['timeout', Math.round(d || 0)]); window.__cua.push(f); return window.__cua.length; };
  window.__dispara = () => { const c = window.__cua.splice(0); for (const f of c) { try { f(); } catch (e) { window.__log.push(['error-timer', String(e.message)]); } } return c.length; };
  Element.prototype.scrollIntoView = function (o) { window.__log.push(['scroll', this.tagName + (this.id ? '#' + this.id : '') + '.' + (this.className || ''), JSON.stringify(o)]); };
  const f0 = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (o) { window.__log.push(['focus', this.id || this.tagName]); return f0.call(this, o); };
}"""

CRIDA = """([v, opts]) => {
  let err = null;
  window.__llavor(20261220);
  try { window.__pinta.pinta(v, opts); } catch (e) { err = String(e.message); }
  return err;
}"""


def hash_(x):
    return hashlib.sha1(json.dumps(x, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]


def corre(b, estil, moviment, resultat, detall):
    ctx = b.new_context(viewport={"width": 390, "height": 844}, reduced_motion="no-preference" if moviment else "reduce")
    ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    ctx.add_init_script(f"localStorage.setItem('guia:estil', '{estil}')")

    def servei(route):
        resp = route.fetch()
        cos = resp.text()
        if os.environ.get("APP_JS"):
            cos = open(os.environ["APP_JS"], encoding="utf8").read()
        route.fulfill(response=resp, body=cos + HOOK)

    ctx.route(re.compile(r"/js/app\.js"), servei)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.wait_for_timeout(0)
    pg.goto(BASE)
    pg.wait_for_selector("#missatge")
    pg.wait_for_function("window.__pinta && document.documentElement.hasAttribute('data-llest')")
    pg.wait_for_timeout(300)
    pg.evaluate(INSTALA, [AHORA])
    pg.evaluate("window.__log.length = 0")
    nom = f"{estil}-{'mov' if moviment else 'quiet'}"
    for sid, passos in sequencies():
        # every sequence starts from the same place: a fresh turn (the previous sequence's last view is not carried over)
        pg.evaluate("window.__pinta.posa(null)")
        pg.evaluate("sessionStorage.clear(); localStorage.removeItem('guia:recordat')")
        pg.evaluate("window.__dispara()")
        pg.evaluate("window.__log.length = 0")
        for k, (v, opts) in enumerate(passos):
            clau = f"{nom}/{sid}/{k}"
            if "__primer" in v:
                pg.evaluate("() => { document.documentElement.removeAttribute('data-llest'); document.getElementById('vigia').hidden = false; sessionStorage.setItem('guia:reintent', '1'); }")
                continue
            if "__model" in v:
                pg.evaluate("m => window.__pinta.modelAmb(m)", v["__model"])
                continue
            err = pg.evaluate(CRIDA, [v, opts])
            a = pg.evaluate(SNAP, False)
            pg.wait_for_timeout(350)  # the rich code's promise (it must have settled)
            b2 = pg.evaluate(SNAP, True)
            n = pg.evaluate("window.__dispara()")
            pg.evaluate("document.getElementById('torn').dispatchEvent(new PointerEvent('pointermove'))")
            c = pg.evaluate(SNAP, True)
            # the listener is `once`: a second pointermove must not touch the class any more
            d = pg.evaluate("() => { const t = document.getElementById('torn'); t.classList.add('quiet-hover'); t.dispatchEvent(new PointerEvent('pointermove')); return t.classList.contains('quiet-hover'); }")
            resultat[clau] = hash_([err, a, b2, n, c, d])
            detall[clau] = {"err": err, "timers": n, "attrs": a["attrs"], "log": a["log"], "ctrl_inert": sum(1 for x in a["ctrl"] if x.endswith(":I")), "estat": a["estat"]}
            if os.environ.get("DUMP"):
                detall[clau]["full"] = [a, b2, c]
            if os.environ.get("PINTA_DUMP"):
                detall[clau]["snap"] = [a, b2, c]
    if errs:
        resultat[f"{nom}/pageerrors"] = hash_(errs)
        detall[f"{nom}/pageerrors"] = errs
    ctx.close()


def main():
    resultat, detall = {}, {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--disable-features=LocalNetworkAccessChecks"])
        for estil in ["modern", "dos"]:
            for moviment in [True, False]:
                corre(b, estil, moviment, resultat, detall)
        b.close()
    if "--escriu" in sys.argv:
        with open(FIXTURE, "w", encoding="utf8") as f:
            json.dump(resultat, f, indent=1, sort_keys=True)
            f.write("\n")
        with open("/tmp/pinta-detall.json", "w", encoding="utf8") as f:
            json.dump(detall, f, indent=1, sort_keys=True, ensure_ascii=False)
        print(f"Fixture escrit: {len(resultat)} instantànies.")
        return 0
    fix = json.load(open(FIXTURE, encoding="utf8"))
    dif = sorted(k for k in set(fix) | set(resultat) if fix.get(k) != resultat.get(k))
    if dif:
        with open("/tmp/pinta-detall.json", "w", encoding="utf8") as f:
            json.dump(detall, f, indent=1, sort_keys=True, ensure_ascii=False)
        print(f"✗ pinta-fixat: {len(dif)} instantània(es) diferent(s) de la fixture (versió {VERSIO_FIXTURE})\n  " + "\n  ".join(dif[:8]))
        return 1
    print(f"Pinta fixada correcta: {len(fix)} instantànies idèntiques a la fixture (versió {VERSIO_FIXTURE}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
