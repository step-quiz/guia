"""The effort strip (#franja, js/ui/franja.js) at 3 widths × the 6 avatars, in three states of the page (first screen,
an activity card, the ☰ menu open): a 17 px band on the right edge, full height, filled from the bottom to the given
fraction, with its avatar's motif and the percentage in its spoken name; it takes no clicks and covers no control. Hidden in the «MS-DOS 1988» look.
Review «Auditoria v101–v136», V3. Served at http://127.0.0.1:8765/ by tests/navegador/servidor.py (real CSP)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comu import BASE, INICI, LNA, nova, tria
from playwright.sync_api import sync_playwright

AMPLADES = [(360, 740), (768, 1024), (1280, 800)]
AVATARS = ["escenari", "cinema", "magia", "esports", "manga", "videojocs"]
PLE = 0.6
results = []


def ok(name, cond, extra=""):
    line = ("OK " if cond else "XX ") + name + (f" — {extra}" if extra else "")
    print(line, flush=True)
    results.append(line)


# the strip at a known fraction, through the page's own module (same URL, so the same instance as js/app.js)
PINTA = """async (ple) => {
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/js/ui/franja.js'));
  const m = await import(url);
  m.pintaFranja(ple);
}"""

MESURA = """() => {
  const f = document.getElementById('franja');
  if (!f) return null;
  const r = f.getBoundingClientRect(), d = f.firstElementChild.getBoundingClientRect(), cs = getComputedStyle(f);
  const fd = getComputedStyle(f.firstElementChild);
  const tapa = [...document.querySelectorAll('button, a[href], input, select, textarea, [role=switch], [tabindex]:not([tabindex="-1"])')]
    .filter((e) => e.offsetParent !== null && !e.closest('[inert]'))
    .map((e) => [e, e.getBoundingClientRect()])
    .filter(([e, b]) => b.width && b.height && b.right > r.left + 0.5 && b.left < r.right && b.bottom > r.top && b.top < r.bottom)
    .map(([e]) => e.outerHTML.slice(0, 60));
  return { x: r.left, w: r.width, top: r.top, h: r.height, vw: innerWidth, vh: innerHeight, ple: d.height, baix: d.bottom,
           visible: cs.display !== 'none' && cs.visibility !== 'hidden' && !f.hidden, clics: cs.pointerEvents,
           motiu: fd.backgroundImage !== 'none' || (fd.backgroundColor !== 'rgba(0, 0, 0, 0)' && fd.backgroundColor !== 'transparent'),
           role: f.getAttribute('role'), nom: f.getAttribute('aria-label'), avatar: document.documentElement.dataset.avatar,
           desborda: document.documentElement.scrollWidth > innerWidth, tapa };
}"""


def comprova(pg, w, h, estat):
    for av in AVATARS:
        pg.evaluate(f"localStorage.setItem('guia:estetica', '{av}')")
        pg.reload(); pg.wait_for_selector("#missatge"); pg.wait_for_timeout(150)
        if estat == "menú":
            pg.click("[data-acc=menu]"); pg.wait_for_timeout(80)
        pg.evaluate(PINTA, PLE); pg.wait_for_timeout(50)
        m = pg.evaluate(MESURA)
        nom = f"{w}×{h} {estat} {av}"
        if not m:
            ok(nom + ": hi ha la franja", False); continue
        forma = m["visible"] and abs(m["x"] - (m["vw"] - 17)) < 0.6 and abs(m["w"] - 17) < 0.6 and m["top"] == 0 and abs(m["h"] - m["vh"]) < 0.6
        ple = abs(m["ple"] - PLE * m["vh"]) < 1.5 and abs(m["baix"] - m["vh"]) < 0.6
        ok(nom + ": 17 px a la dreta, alçada sencera, plena des de baix", forma and ple,
           f"x {m['x']} w {m['w']} h {m['h']} ple {m['ple']:.1f}/{PLE * m['vh']:.1f}")
        ok(nom + ": el motiu de l'avatar, sense clics, amb nom", m["avatar"] == av and m["motiu"] and m["clics"] == "none"
           and m["role"] == "img" and m["nom"] == "Esforç acumulat: 60 %", f"{m['avatar']} {m['clics']} {m['role']} «{m['nom']}»")
        ok(nom + ": no tapa cap control ni fa desbordar", not m["tapa"] and not m["desborda"], "; ".join(m["tapa"][:3]))


with sync_playwright() as p:
    b = p.chromium.launch(args=LNA)
    for w, h in AMPLADES:
        ctx, pg, errs = nova(b, viewport={"width": w, "height": h})
        pg.goto(BASE); pg.wait_for_selector("#missatge")
        comprova(pg, w, h, "primera pantalla")
        for f in [*INICI, "15 minuts"]:
            tria(pg, f)
        pg.wait_for_selector("a[data-acc=obre]")
        comprova(pg, w, h, "activitat")
        comprova(pg, w, h, "menú")
        ok(f"{w}×{h}: cap error a la pàgina", not errs, "; ".join(errs[:3]))
        ctx.close()

    # the MS-DOS look hides it (E1)
    ctx, pg, errs = nova(b, viewport={"width": 1280, "height": 800})
    pg.goto(BASE); pg.wait_for_selector("#missatge")
    pg.evaluate("localStorage.setItem('guia:estil', 'dos')"); pg.reload(); pg.wait_for_selector("#dos-titol")
    pg.evaluate(PINTA, PLE); pg.wait_for_timeout(50)
    ok("MS-DOS 1988: la franja no es veu", pg.evaluate("!document.getElementById('franja') || getComputedStyle(document.getElementById('franja')).display === 'none'"))
    ok("MS-DOS 1988: cap error a la pàgina", not errs, "; ".join(errs[:3]))
    ctx.close()
    b.close()

print(f"\n{sum(r.startswith('OK') for r in results)} de {len(results)} correctes")
sys.exit(0 if all(r.startswith("OK") for r in results) else 1)
