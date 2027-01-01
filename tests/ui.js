// Tests of the screen without a browser: the narrator (marks, escaping), every view of js/ui/screen.js, the
// templates (none missing, none unused, the copies in index.html identical), the versions and the activity links.
// Run by tests/run-all.js.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const load = (f) => import(pathToFileURL(path.join(ROOT, "js", f)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");

module.exports = (async () => {
  const N = await load("voice/narrator.js");
  const { T } = await load("voice/templates.ca.js");
  const { vistaHTML, tx } = await load("ui/screen.js");
  const { VERSIO } = await load("versio.js");
  const L = await load("io/launch.js");
  const { COLORS, PER_DEFECTE, llegeixColor, aplicaColor } = await load("ui/colors.js");
  const { grups } = await load("ui/imant.js");
  const { WEBS } = await load("webs.js");
  const D = JSON.parse(read("content", "dialogs", "primer-dia.json"));
  const errors = [];
  const check = (name, fn) => { try { fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } };

  check("marques", () => {
    assert.strictEqual(N.html("a\\bb\\bc"), "a<strong>b</strong>c");
    assert.strictEqual(N.html("a\\b\\ub\\bc\\u d"), "a<strong><u>b</u></strong><u>c</u> d");
    assert.strictEqual(N.html("u\\nd"), "u<br>d");
    assert.strictEqual(N.html("com \\m3x − 4 = x + 6\\m, què"), 'com <span class="quad">3x − 4 = x + 6</span>, què', "\\m: paper quadriculat");
    assert.strictEqual(N.html("\\mx < 2\\m"), '<span class="quad">x &lt; 2</span>', "dins de \\m també s'escapa");
    assert.strictEqual(N.pla("com \\m2x + 3\\m"), "com 2x + 3");
    assert.strictEqual(N.html("u\\n\nd"), "u<br>d", "\\n i un salt real compten com un sol salt");
    assert.strictEqual(N.html("u\nd"), "u<br>d");
    assert.strictEqual(N.html("<i>x</i> & 'y'"), "&lt;i&gt;x&lt;/i&gt; &amp; &#39;y&#39;");
    assert.strictEqual(N.html("\\bsense tancar"), "<strong>sense tancar</strong>");
    assert.strictEqual(N.pla("\\bHola\\b\\nquè tal"), "Hola què tal");
    assert.strictEqual(N.omple("L'últim {x}: {y}", { x: "<b>", y: "ok" }), "L'últim &lt;b&gt;: ok");
  });
  check("tots els textos del diàleg es poden mostrar", () => {
    for (const [id, n] of Object.entries(D.nodes)) {
      for (const t of [n.text, ...(n.options || []).map((o) => o.text), ...(n.results || []).map((r) => r.sim)]) {
        const h = N.html(t);
        if (/\\[nbu]|undefined/.test(h)) throw new Error(`${id}: «${t}» → ${h}`);
      }
    }
  });

  const VISTES = [
    { tipus: "carregant" },
    { tipus: "error", detall: "content/x.json: 404" },
    { tipus: "torn", text: "Hola!\\n\\bComencem?\\b", opcions: [{ text: "Sí", apart: false }, { text: "Ara no", apart: true }], enrere: true },
    { tipus: "activitat", text: "Ara faràs unes quantes operacions.", label: "Nombres enters · 5 operacions · uns 10 minuts <b>", href: "https://step-quiz.net/enters.html?a=1&guia=ABCD2345", enrere: false },
    { tipus: "espera", label: "Repàs", href: "https://repas.step-quiz.net/full.html?full=5&guia=X", returns: true, opcions: [{ text: T.anatTotes }], prova: [{ text: "Tots bé" }], enrere: true },
    { tipus: "espera", label: "Llibre", href: "https://llibre.step-quiz.net/2eso.html#ud4", returns: false, opcions: [{ text: "Ho he fet" }], prova: null, enrere: false },
    { tipus: "final", text: "Gràcies! La propera sessió treballarem x." },
    { tipus: "codi" },
    { tipus: "exits", estetica: "esports", curs: "2026-27", nomError: "passar a l'altre costat <b>", exits: { aconseguits: [{ tipus: "forca", n: 3 }, { tipus: "victoria", n: 9 }, { tipus: "superacio", codi: "X" }, { tipus: "esforc", min: 37, max: 12 }], objectiu: { tipus: "objectiu", fet: 3, total: 5 } } },
    { tipus: "exits", estetica: "videojocs", exits: { aconseguits: [], objectiu: { tipus: "objectiu", fet: 0, total: 3 } } },
    { tipus: "entraCodi" },
    ...["versio", "illegible"].map((error) => ({ tipus: "entraCodi", error, valor: "abc\"<" })),
    { tipus: "benvinguda", dema: "les equacions <amb> parèntesis" },
    { tipus: "benvinguda", dema: null },
    { tipus: "segur" },
    { tipus: "canviTema", deTema: "d'equacions <b>" },
    { tipus: "codiAntic", codi: "2026-11-09", local: "2026-12-01" },
    { tipus: "codiAntic", diferent: true, codi: "2026-12-02", local: "2026-12-01" },
    { tipus: "altra", retorn: true },
    { tipus: "altra", retorn: false },
  ];
  // The answers' widths (js/ui/imant.js; it had no test while it lived in js/app.js: audit v39 C1)
  check("amplades de les respostes: les semblants s'igualen a la més ampla", () => {
    assert.deepStrictEqual(grups([100, 90, 40, 35]), [100, 100, 40, 40], "dos grups");
    assert.deepStrictEqual(grups([100, 60]), [100, 60], "massa diferents");
    assert.deepStrictEqual(grups([50]), [50]);
    assert.deepStrictEqual(grups([100, 79, 77]), [100, 100, 77], "el llindar és 0,78 de la més ampla");
  });
  check("l'enllaç a l'activitat: la mateixa pestanya si torna un resultat; si no, una de nova sense opener", () => {
    const fes = (returns) => vistaHTML({ tipus: "activitat", text: "x", label: "Llibre", href: "https://llibre.step-quiz.net/", returns, enrere: false });
    assert.ok(fes(false).includes('rel="noopener"') && !fes(false).includes('rel="opener"'), "un recurs que no torna res");
    assert.ok(!fes(true).includes("target=") && !fes(true).includes("rel="), "un recurs que torna un resultat");
  });
  check("vistes", () => {
    for (const v of VISTES) {
      const h = vistaHTML(v);
      if (/undefined|NaN|\{\w+\}|\[object/.test(h)) throw new Error(`${v.tipus}: ${h.slice(0, 200)}`);
      if (/<b>|<amb>|"</.test(h)) throw new Error(`${v.tipus}: un valor no s'ha escapat`);
      if (/&amp;(#\d+|[a-z]+);/.test(h)) throw new Error(`${v.tipus}: un valor s'ha escapat dues vegades`);
      if (!/id="missatge"|class="codi"/.test(h)) throw new Error(`${v.tipus}: no hi ha missatge de la Maryam`);
    }
    assert.throws(() => vistaHTML({ tipus: "inventada" }));
    assert.throws(() => tx("noExisteix"));
    assert.ok(vistaHTML(VISTES[2]).includes('<hr class="apart">'));
    assert.ok(vistaHTML(VISTES[3]).includes('href="https://step-quiz.net/enters.html?a=1&amp;guia=ABCD2345"'));
    assert.ok(!vistaHTML(VISTES[5]).includes('class="prova"'));
    assert.ok(vistaHTML(VISTES[4]).includes(N.esc(T.siTancada)) && !vistaHTML(VISTES[5]).includes(N.esc(T.siTancada)), "«Si ja l'has tancada…» només on hi ha botó de tornada");
    // «Canviar de tema» (version 64): the question alone, «Sí, canvia de tema» and «No»
    const canvi = vistaHTML({ tipus: "canviTema", deTema: "de percentatges" });
    assert.ok(canvi.includes("El que has fet de percentatges queda desat") && canvi.includes('data-acc="siCanvia"') && canvi.includes('data-acc="torna"'));
    const altra = VISTES.filter((v) => v.tipus === "altra").map(vistaHTML);
    assert.ok(altra[0].includes(N.esc(T.altraRetorn)) && altra[1].includes(N.esc(T.altra)) && altra.every((h) => h.includes('data-acc="continuaAqui"')));
    // the answer to «Necessito uns altres reptes» (version 110): a bubble after the card and before the answers, never a
    // plain note; the button only while it can still be asked
    for (const [r, k] of [["fet", "repteFet"], ["no", "repteNo"]]) {
      const h = vistaHTML({ tipus: "final", text: "Gràcies!", episodi: { n: 1, de: 6, tema: "Potències", simple: true }, repte: r });
      const [card, bombolla, respostes] = ['class="fi-ep', 'class="repte-resp"', '<div class="opcions final">'].map((s) => h.indexOf(s));
      assert.ok(card > 0 && card < bombolla && bombolla < respostes, `repte ${r}: targeta, bombolla, respostes`);
      assert.ok(h.includes(`<p class="b"><span>${N.esc(T[k])}</span></p>`) && !h.includes(`<p class="nota">${N.esc(T[k])}`), `repte ${r}: el text és una bombolla`);
      assert.ok(!h.includes('data-acc="repte"'), `repte ${r}: ja no hi ha el botó`);
    }
    const pot = vistaHTML({ tipus: "final", text: "Gràcies!", repte: "pot" });
    assert.ok(pot.includes('data-acc="repte"') && !pot.includes("repte-resp"), "repte «pot»: el botó, cap bombolla");
    // the end of a session (version 109): two answers, «veure els objectius» and «la següent sessió, avui»; no «close the tab»
    const final = vistaHTML(VISTES.find((v) => v.tipus === "final"));
    const respostesFinal = [...final.match(/<div class="opcions final">[\s\S]*?<\/div>/)[0].matchAll(/data-acc="(\w+)"/g)].map((m) => m[1]);
    assert.deepStrictEqual(respostesFinal, ["exits", "unaMes"]);
    assert.ok(!final.includes("tancaPestanya") && !final.includes('id="tancat"'), "el final no té el botó de tancar la pestanya");
  });

  // «Copia el codi» on every end screen (version 114): one button, in the row of the completion card; the reminder
  // note only when Maryam gives it, and then still one button
  check("final: «Copia el codi» sempre, un sol botó, a la fila de la targeta", () => {
    const ep = { n: 1, de: 6, tema: "Potències", simple: true };
    const variants = [{}, { episodi: ep }, { episodi: ep, recorda: { docent: "el teu professor" } }, { recorda: { docent: "el teu professor" } }, { episodi: ep, repte: "pot" }, { episodi: ep, repte: "fet" }, { episodi: ep, encallat: "el teu professor" }];
    for (const extra of variants) {
      const h = vistaHTML({ tipus: "final", text: "Gràcies!", ...extra });
      const clau = JSON.stringify(Object.keys(extra));
      assert.strictEqual((h.match(/id="copia"/g) || []).length, 1, `un sol #copia ${clau}`);
      assert.strictEqual((h.match(/data-acc="copia"/g) || []).length, 1, `un sol data-acc=copia ${clau}`);
      const fila = h.match(/<div class="fi-fila">[\s\S]*?<\/section><\/div><\/div>/);
      assert.ok(fila && fila[0].includes('id="copia"'), `el botó és dins de .fi-fila ${clau}`);
      assert.strictEqual(fila[0].includes("avis-codi"), !!extra.recorda, `la nota només amb el recordatori ${clau}`);
      assert.strictEqual(fila[0].includes('class="fi-ep'), !!extra.episodi, `la targeta només amb episodi ${clau}`);
      assert.ok(h.indexOf('class="fi-fila"') < h.indexOf('<div class="opcions final">'), `la fila va abans de les respostes ${clau}`);
    }
  });

  check("plantilles", () => {
    const fonts = ["js/ui/screen.js", "js/app.js", "js/vistes.js", "js/ui/menu.js", "js/ui/progres.js", "js/voice/acusament.js", "js/ui/dos.js", "js/ui/franja.js"].map((f) => read(f)).join("\n");
    const usades = new Set([...fonts.matchAll(/tx\("(\w+)"\s*[,)]/g), ...fonts.matchAll(/\bT\.(\w+)/g)].map((m) => m[1]));
    for (const e of ["versio", "illegible"]) usades.add("codi_" + e); // tx("codi_" + error)
    for (const [id] of COLORS) usades.add("color_" + id); // T["color_" + id] (js/app.js, the swatches)
    for (const m of ["auto", "clar", "fosc"]) usades.add("mode_" + m); // T["mode_" + m] (js/ui/menu.js, «Mode»)
    for (const k of ["Res1", "Res2", "Be1", "Be2", "Mig1", "Mig2", "Mal1", "Mal2"]) usades.add("ack" + k); // js/voice/acusament.js
    for (const t of ["forca", "victoria", "superacio", "esforc", "objectiu"]) usades.add("ex_" + t); // T["ex_" + tipus]
    for (const id of ["escenari", "cinema", "magia", "esports", "manga", "videojocs"]) { usades.add("est_" + id); if (id !== "manga") usades.add("sub_" + id); } // manga has no subtitle
    for (const v of ["Serie", "Simple"]) usades.add("compte" + v); // the end of a session (js/vistes.js)
    for (const v of ["Serie", "Simple"]) usades.add("allargada" + v); // a season that grew (js/vistes.js, A6, v98)
    usades.add("premiMaryamDos"); usades.add("premiKanjiTextDos"); for (const k of ["dosObrint", "dosAjuda", "dosTu", "estilNom", "estil_dos"]) usades.add(k); // js/ui/dos.js, menu.js // T["estil_" + e] (js/ui/menu.js, «Estil»)
    usades.add("copia"); // the code's button (screen.codi)
    for (const v of ["Serie", "Simple"]) for (const s of ["", "Sense"]) usades.add("sessions" + v + s); // the menu (js/ui/menu.js)
    const html = read("index.html");
    for (const k of usades) if (!(k in T)) throw new Error(`falta el text ${k}`);
    for (const [k, v] of Object.entries(T)) {
      if (typeof v !== "string" || !v.trim()) throw new Error(`${k}: text buit`);
      if (!usades.has(k) && !html.includes(v)) throw new Error(`${k}: no es fa servir enlloc`);
    }
    // index.html carries a copy of the texts that must show before (or without) the JavaScript.
    for (const k of ["titol", "marca", "carregant", "vigia", "antic", "senseJs", "elMeuCodi", "deNou"])
      if (!html.includes(T[k])) throw new Error(`index.html no diu «${T[k]}» (${k})`);
  });

  check("versió", () => {
    const html = read("index.html");
    const vs = [...html.matchAll(/(?:src|href)="([^"]+)\?v=(\d+)"/g)];
    assert.ok(vs.length >= 2, "index.html ha de portar ?v= a l'estil i al mòdul principal");
    for (const [, f, v] of vs) {
      if (+v !== VERSIO) throw new Error(`${f}?v=${v}, però VERSIO = ${VERSIO}`);
      if (!fs.existsSync(path.join(ROOT, f))) throw new Error(`${f} no existeix`);
    }
    if (!html.includes(T.versio.replace("{n}", VERSIO))) throw new Error(`el peu d'index.html ha de dir «${T.versio.replace("{n}", VERSIO)}»`);
  });

  check("enllaços a les activitats", () => {
    const bytes = () => Uint8Array.from([0, 1, 2, 3, 31, 32, 63, 255]);
    const t = L.token(bytes);
    assert.strictEqual(t, "0123Z0ZZ"); // each byte keeps its 5 lowest bits: 32 → 0, 63 and 255 → 31
    assert.strictEqual(L.adreca({ url: "https://a.net/x.html?n=1", returns: true }, t), "https://a.net/x.html?n=1&guia=0123Z0ZZ");
    assert.strictEqual(L.adreca({ url: "https://a.net/x.html", returns: true }, t), "https://a.net/x.html?guia=0123Z0ZZ");
    assert.strictEqual(L.adreca({ url: "https://a.net/x.html?f=5#b", returns: true }, t), "https://a.net/x.html?f=5&guia=0123Z0ZZ#b");
    assert.strictEqual(L.adreca({ url: "https://llibre.net/2eso.html#ud4", returns: false }, t), "https://llibre.net/2eso.html#ud4");
    // the sentence review (?frases=1): the same address with its mode, before the #fragment
    assert.strictEqual(L.ambFrases("https://a.net/x.html?f=5&guia=0123Z0ZZ#b"), "https://a.net/x.html?f=5&guia=0123Z0ZZ&frases=1#b");
    assert.strictEqual(L.ambFrases("https://a.net/x.html"), "https://a.net/x.html?frases=1");
    // page version 50: the GitHub Pages copies. A Maryam served from step-quiz.github.io opens the siblings' copies
    // there; anywhere else, the addresses as they are
    const gh = "step-quiz.github.io";
    assert.strictEqual(L.adreca({ url: "https://step-quiz.net/equacions.html?nivell=2", returns: true }, t, gh), "https://step-quiz.github.io/operacions/equacions.html?nivell=2&guia=0123Z0ZZ");
    assert.strictEqual(L.adreca({ url: "https://repas.step-quiz.net/full.html?full=5#b", returns: true }, t, gh), "https://step-quiz.github.io/repas/full.html?full=5&guia=0123Z0ZZ#b");
    assert.strictEqual(L.adreca({ url: "https://llibre.step-quiz.net/2eso.html#ud4", returns: false }, t, gh), "https://step-quiz.github.io/llibre/2eso.html#ud4");
    assert.strictEqual(L.adreca({ url: "https://step-quiz.net/equacions.html", returns: true }, t, "guia.step-quiz.net"), "https://step-quiz.net/equacions.html?guia=0123Z0ZZ");
    assert.strictEqual(L.mirall("https://step-quiz.net.exemple.com/x", gh), "https://step-quiz.net.exemple.com/x", "només els tres llocs, amb la barra");
    assert.strictEqual(L.mirall("https://step-quiz.net/x", "altre.github.io"), "https://step-quiz.net/x");
  });

  // A browser once asked for «/js/engine/exits.js» without ?v= and used a copy cached for months: so every module
  // names the version of what it imports by itself (there is no import map).
  check("cada import entre mòduls porta la versió d'ara (?v=)", () => {
    const tots = [];
    const recorre = (d) => {
      for (const f of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
        const r = d + "/" + f.name;
        if (f.isDirectory()) recorre(r); else if (f.name.endsWith(".js")) tots.push(r);
      }
    };
    recorre("js");
    for (const f of tots) {
      const src = fs.readFileSync(path.join(ROOT, f), "utf8");
      for (const m of src.matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g)) {
        // step-quiz.net's generators (vendor/operacions/, js/simulacio/enunciats.js) are served «no-cache», never
        // immutable, and import one another without ?v=: the same address here, or the browser loads them twice
        if (path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])).startsWith("vendor/"))
          assert.ok(!m[1].includes("?"), `${f}: ${m[1]} no ha de portar ?v= (vendor/ es demana sempre de nou)`);
        else assert.ok(m[1].endsWith(`.js?v=${VERSIO}`), `${f}: ${m[1]} sense ?v=${VERSIO}`);
      }
    }
  });
  // No import map (every import names its version itself, so a map would never match
  // anything); every module of the page is still preloaded at once (no waterfall of requests).
  // The modules of the page = what js/main.js imports, and what those import, and so on (page version 44: not every
  // file under js/, since the upload workflow never deletes a file, so one no longer used may stay a while).
  check("cap mapa d'importacions; modulepreload: tots els mòduls de la pàgina, amb la versió d'ara", () => {
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const an = fs.readFileSync(path.join(ROOT, "analitzador.html"), "utf8");
    assert.ok(!/type="importmap"/.test(html) && !/type="importmap"/.test(an), "sobra un mapa d'importacions");
    const tots = [];
    // loaded only when needed, with import(): the sentence review (?frases=1, never a student's) and the teacher's rule of a
    // repeated slip (the day a student opens the class's link with an example in it)
    const TARD = ["js/frases.js", "js/analisi/errades.js"];
    const segueix = (f) => {
      if (tots.includes(f) || TARD.includes(f)) return;
      tots.push(f);
      const src = fs.readFileSync(path.join(ROOT, f), "utf8");
      for (const m of src.matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"'?]+)/g)) segueix(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
    };
    segueix("js/main.js");
    const app = fs.readFileSync(path.join(ROOT, "js/app.js"), "utf8");
    for (const f of TARD) assert.ok(app.includes(`await import("./${f.slice(3)}?v=${VERSIO}")`) && !new RegExp(`^\\s*import\\s[^(]*${f.slice(3)}`, "m").test(app), `${f}: només amb import()`);
    const pre = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((x) => x[1]);
    // relative, never "/js/…": the GitHub copy serves the page under /guia/, where "/js/" is another site's
    assert.deepEqual(pre.slice().sort(), tots.map((f) => `${f}?v=${VERSIO}`).sort(), "modulepreload ≠ els mòduls de js/");
    assert.ok(an.includes(`js/analisi/pagina.js?v=${VERSIO}"`) && an.includes(`css/analitzador.css?v=${VERSIO}"`), "analitzador: ?v=");
  });

  // simulador.html (the five Aran, for the teacher): its own tree of modules, every one preloaded, the version of now
  // on its own and vendor/'s without it; the footer's version (js/simulacio/pagina.js writes it again)
  check("simulador.html: els mòduls, la versió i el peu", () => {
    const html = fs.readFileSync(path.join(ROOT, "simulador.html"), "utf8");
    const tots = [];
    // `export … from` loads a module too: a barrel's module may be reached only through it
    const segueix = (f) => {
      if (tots.includes(f)) return;
      tots.push(f);
      const src = fs.readFileSync(path.join(ROOT, f), "utf8");
      for (const m of src.matchAll(/^\s*(?:import|export)\s[^;]*?from\s+["'](\.{1,2}\/[^"'?]+)/gms))
        segueix(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
    };
    segueix("js/simulacio/pagina.js");
    const pre = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((x) => x[1]);
    const esperat = tots.map((f) => (f.startsWith("vendor/") ? f : `${f}?v=${VERSIO}`));
    assert.deepEqual(pre.slice().sort(), esperat.sort(), "simulador.html: modulepreload ≠ els mòduls de js/simulacio/pagina.js");
    for (const [, f, v] of html.matchAll(/(?:src|href)="([^"]+)\?v=(\d+)"/g)) {
      assert.strictEqual(+v, VERSIO, `simulador.html: ${f}?v=${v}`);
      assert.ok(fs.existsSync(path.join(ROOT, f)), `simulador.html: ${f} no existeix`);
    }
    assert.ok(html.includes(`js/simulacio/pagina.js?v=${VERSIO}"></script>`), "simulador.html: el mòdul de la pàgina");
    assert.ok(html.includes(`Versió ${VERSIO}<`), `simulador.html: el peu ha de dir «Versió ${VERSIO}»`);
  });

  // Version 38 (audit S2): the Content-Security-Policy of _headers lets in only the site's own scripts and the inline
  // scripts of the pages by their hash; an inline handler (onclick=…) would be blocked, so none may exist.
  check("_headers: la CSP té el hash de cada script en línia; cap onclick=… a l'HTML", () => {
    const cap = fs.readFileSync(path.join(ROOT, "_headers"), "utf8");
    const csp = (cap.match(/^\s+Content-Security-Policy: (.*)$/m) || [])[1];
    assert.ok(csp, "_headers sense Content-Security-Policy");
    const scriptSrc = csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src ")) || "";
    assert.ok(scriptSrc.includes("'self'") && !scriptSrc.includes("unsafe-inline"), "script-src: 'self' i hashes, mai 'unsafe-inline'");
    for (const linia of cap.split("\n")) assert.ok(!/^\s+#/.test(linia), "un comentari dins d'un bloc de _headers: " + linia);
    const esperats = new Set();
    for (const f of ["index.html", "analitzador.html", "simulador.html", "404.html"]) {
      const html = fs.readFileSync(path.join(ROOT, f), "utf8");
      for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
        const h = `'sha256-${crypto.createHash("sha256").update(m[1], "utf8").digest("base64")}'`;
        esperats.add(h);
        assert.ok(csp.includes(h), `${f}: un script en línia ha canviat; posa ${h} a la CSP de _headers (i treu el hash vell)`);
      }
      assert.ok(!/<[^>]+\son[a-z]+\s*=/i.test(html), `${f}: un atribut on…= (la CSP no el deixaria funcionar)`);
    }
    // and nothing else: no hash twice, none left over from a script that changed (review «Auditoria v101–v136», C1)
    const llistats = scriptSrc.split(/\s+/).filter((x) => x.startsWith("'sha256-"));
    assert.strictEqual(new Set(llistats).size, llistats.length, "script-src: un hash repetit a la CSP de _headers");
    for (const x of llistats) assert.ok(esperats.has(x), `script-src: ${x} no és de cap script en línia; treu-lo de _headers`);
    // the mock of the first day has a policy of its own (/prototip/*), with exactly its inline scripts
    const proto = (cap.match(/^\/prototip\/\*\n(?:  .*\n)*?  Content-Security-Policy: (.*)$/m) || [])[1] || "";
    const maq = fs.readFileSync(path.join(ROOT, "prototip", "maqueta.html"), "utf8");
    const deMaq = [...maq.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
      (m) => `'sha256-${crypto.createHash("sha256").update(m[1], "utf8").digest("base64")}'`
    );
    const aProto = proto.split(/[\s;]+/).filter((x) => x.startsWith("'sha256-"));
    assert.deepStrictEqual([...aProto].sort(), [...deMaq].sort(), "_headers /prototip/*: els hashes han de ser els dels scripts de prototip/maqueta.html (python3 prototip/construeix.py els canvia)");
  });

  // The activity's layer (P2, js/io/marc.js): the CSP lets frames come only from Maryam herself (the inner page that
  // hands the result over) and from every sibling that returns, by its own origin and its GitHub copy's
  check("_headers: frame-src, la Maryam i cada web que torna (la capa de l'activitat)", () => {
    const cap = fs.readFileSync(path.join(ROOT, "_headers"), "utf8");
    const csp = (cap.match(/^\s+Content-Security-Policy: (.*)$/m) || [])[1] || "";
    const fs_ = (csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("frame-src ")) || "").split(/\s+/).slice(1);
    const esperat = new Set(["'self'"]);
    for (const w of WEBS.filter((x) => x.retorna)) {
      esperat.add(w.origen);
      if (w.mirall) esperat.add(new URL(w.mirall).origin);
    }
    assert.deepEqual(fs_.slice().sort(), [...esperat].sort(), "frame-src de _headers ≠ 'self' i els webs que tornen (js/webs.js)");
    // and who may frame Maryam: herself (the inner page above) and the teachers' tour of step-quiz.net (operacions tour.html)
    const fa = (csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("frame-ancestors ")) || "").split(/\s+/).slice(1);
    assert.deepEqual(fa, ["'self'", "https://step-quiz.net"], "frame-ancestors de _headers: només ella mateixa i el tour de step-quiz.net");
  });

  check("els 16 colors de l'alumne", () => {
    const lum = (h) => {
      const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    assert.strictEqual(COLORS.length, 16);
    assert.strictEqual(new Set(COLORS.map(([, h]) => h)).size, 16, "colors repetits");
    assert.strictEqual(COLORS[0][1], PER_DEFECTE, "el violeta, el primer i per defecte");
    for (const [id, h] of COLORS) {
      const cr = 1.05 / (lum(h) + 0.05); // white text on the colour
      if (cr < 4.5) throw new Error(`${id} ${h}: el text blanc hi fa ${cr.toFixed(2)}:1`);
      if (!T["color_" + id]) throw new Error(`falta el nom del color ${id}`);
    }
    const mem = {};
    const ls = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => (mem[k] = v), removeItem: (k) => delete mem[k] };
    const estil = {};
    const arrel = { style: { setProperty: (k, v) => (estil[k] = v), removeProperty: (k) => delete estil[k] } };
    assert.strictEqual(llegeixColor(ls), PER_DEFECTE);
    aplicaColor("#15803D", arrel, ls);
    assert.strictEqual(llegeixColor(ls), "#15803D");
    assert.strictEqual(estil["--v"], "#15803D");
    aplicaColor(PER_DEFECTE, arrel, ls);
    assert.ok(!("--v" in estil) && !("guia:color" in mem), "el violeta treu la tria: el mode fosc té el seu violeta");
    mem["guia:color"] = "red";
    assert.strictEqual(llegeixColor(ls), PER_DEFECTE, "un valor estrany → violeta");
    assert.strictEqual(llegeixColor(null), PER_DEFECTE, "sense emmagatzematge → violeta");
    const boom = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); } };
    assert.strictEqual(aplicaColor("#15803D", arrel, boom), "#15803D", "si no es pot desar, el color s'aplica igual");
  });

  check("cap identificador «claude»", () => {
    const tots = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tots(path.join(d, e.name)) : [path.join(d, e.name)]));
    for (const f of tots(path.join(ROOT, "js")).filter((f) => f.endsWith(".js")))
      if (/\b(let|const|var|function|class)\s+claude\b/.test(fs.readFileSync(f, "utf8"))) throw new Error(path.relative(ROOT, f));
  });

  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exitCode = 1;
  } else console.log(`Pantalla correcta: ${VISTES.length} vistes, ${Object.keys(T).length} textos, versió ${VERSIO} a tot arreu.`);
})();
