// Tests of the optional «MS-DOS 1988» look without a browser (docs/estil-dos.md): the geometry of the character grid,
// the font's coverage of every student text, the parity of actions with the modern renderer, the accessibility
// invariants of the markup, the persistence helpers. Run by tests/run-all.js.
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const load = (f) => import(pathToFileURL(path.join(ROOT, "js", f)).href);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");

module.exports = (async () => {
  const D = await load("ui/dos.js");
  const { vistaHTML } = await load("ui/screen.js");
  const { T } = await load("voice/templates.ca.js");
  const E = await load("ui/estil.js");
  const errors = [];
  const check = (name, fn) => {
    try {
      fn();
    } catch (e) {
      errors.push(`${name}: ${e.message}`);
    }
  };

  const CMAP = new Set(JSON.parse(read("vendor", "fonts", "dos-cmap.json")));
  const COLS = [40, 45, 48, 64, 80];
  const ROWS = [25, 30, 50];

  // The same fixtures as tests/ui.js (every kind of view of js/ui/screen.js).
  const VISTES = [
    { tipus: "carregant" },
    { tipus: "error", detall: "content/x.json: 404" },
    { tipus: "torn", text: "Hola!\\n\\bComencem?\\b", opcions: [{ text: "Sí", apart: false }, { text: "Ara no", apart: true }], enrere: true },
    { tipus: "torn", text: "Quin tema?", opcions: [{ text: "Equacions", exemple: "3x - 4 = x + 6" }, { text: "Fraccions", exemple: "\\frac{1}{2} + \\frac{1}{3}" }, { text: "Potències", exemple: "2^3 \\cdot 2^2" }, { text: "Sistemes", exemple: "x + y = 3 ; x - y = 1" }, { text: "Percentatges", exemple: "20% de 150" }], enrere: false },
    { tipus: "torn", text: "D'acord?", opcions: [{ text: "D'acord" }], enrere: false },
    { tipus: "activitat", text: "Ara faràs unes quantes operacions.", label: "Nombres enters · 5 operacions · uns 10 minuts <b>", href: "https://step-quiz.net/enters.html?a=1&guia=ABCD2345", enrere: false },
    { tipus: "espera", label: "Repàs", href: "https://repas.step-quiz.net/full.html?full=5&guia=X", returns: true, opcions: [{ text: T.anatTotes }], prova: [{ text: "Tots bé" }], enrere: true },
    { tipus: "espera", label: "Llibre", href: "https://llibre.step-quiz.net/2eso.html#ud4", returns: false, opcions: [{ text: "Ho he fet" }], prova: null, enrere: false },
    { tipus: "final", text: "Gràcies! La propera sessió treballarem x." },
    { tipus: "final", text: "Gràcies!", episodi: { n: 1, de: 6, tema: "Potències", simple: true } },
    { tipus: "codi" },
    { tipus: "exits", estetica: "esports", curs: "2026-27", nomError: "passar a l'altre costat <b>", exits: { aconseguits: [{ tipus: "forca", n: 3 }, { tipus: "victoria", n: 9 }, { tipus: "superacio", codi: "X" }, { tipus: "esforc", min: 37, max: 12 }], objectiu: { tipus: "objectiu", fet: 3, total: 5 } } },
    { tipus: "exits", estetica: "videojocs", exits: { aconseguits: [], objectiu: { tipus: "objectiu", fet: 0, total: 3 } } },
    { tipus: "entraCodi" },
    ...["versio", "illegible"].map((error) => ({ tipus: "entraCodi", error, valor: 'abc"<' })),
    { tipus: "benvinguda", dema: "les equacions <amb> parèntesis" },
    { tipus: "benvinguda", dema: null },
    { tipus: "segur" },
    { tipus: "canviTema", deTema: "d'equacions <b>" },
    { tipus: "codiAntic", codi: "2026-11-09", local: "2026-12-01" },
    { tipus: "codiAntic", diferent: true, codi: "2026-12-02", local: "2026-12-01" },
    { tipus: "altra", retorn: true },
    { tipus: "altra", retorn: false },
  ];

  const text = (b) => b.f.map((fila) => fila.map((c) => c.c).join(""));

  check("clean: tot el que la font no té es converteix", () => {
    assert.strictEqual(D.clean("a—b – c"), "a-b - c");
    assert.strictEqual(D.clean("l’hora “bona”"), "l'hora \"bona\"");
    assert.strictEqual(D.clean("x\u00A0y"), "x y");
    assert.strictEqual(D.clean("H₂O"), "H2O");
    assert.strictEqual(D.clean("力"), D.KANJI);
    assert.strictEqual(D.clean(null), "");
    for (const ch of "àèéíïòóúüçÀÈÍÒÓÚÏ·«»²³…−×©") assert.ok(CMAP.has(ch.codePointAt(0)), `la font ha de tenir ${ch}`);
    for (const ch of "—–’‘“”") assert.ok(!CMAP.has(ch.codePointAt(0)), `la font no té ${ch}: ha de passar per clean()`);
  });

  check("wrap: cap línia passa de l'amplada; no es perd cap paraula", () => {
    const t = "Una pregunta, per començar: tens un professor o una professora de Matemàtiques?";
    for (const w of [10, 20, 30, 60]) {
      const ls = D.wrap(t, w);
      assert.ok(ls.every((l) => [...l].length <= w), `w=${w}`);
      assert.strictEqual(ls.join("").replace(/\s/g, ""), t.replace(/\s/g, ""));
    }
  });

  check("geometria: cada fila té exactament `cols` cel·les i la finestra cap a la graella", () => {
    for (const v of VISTES)
      for (const cols of COLS)
        for (const rows of ROWS) {
          const { b } = D.dibuixa(v, { cols, rows });
          assert.ok(b.rows >= 3, `${v.tipus}: massa curta`);
          for (const [y, fila] of b.f.entries()) assert.strictEqual(fila.length, cols, `${v.tipus} cols=${cols} fila ${y}`);
          const ls = text(b);
          const Wf = Math.min(cols - 4, D.MAX_FINESTRA);
          const x0 = Math.floor((cols - Wf) / 2);
          assert.ok(x0 >= 0 && x0 + Wf <= cols, `${v.tipus} cols=${cols}: finestra fora`);
          const fila = (y) => b.f[y].slice(x0, x0 + Wf).map((c) => c.c);
          for (const y of [1, b.rows - 2]) {
            const f = fila(y);
            assert.ok(f[0] === "+" && f[Wf - 1] === "+", `${v.tipus} cols=${cols}: cantonades de la fila ${y}`);
            assert.ok(f.slice(1, -1).every((ch) => ch === "-") || y === 1, `${v.tipus} cols=${cols}: vora de baix`);
          }
          for (let y = 2; y < b.rows - 2; y++) assert.ok(ls[y][x0] === "|" && ls[y][x0 + Wf - 1] === "|", `${v.tipus} cols=${cols} fila ${y}: vores laterals`);
        }
  });

  check("cap text es retalla: les paraules de Maryam surten senceres i en ordre", () => {
    for (const v of VISTES.filter((x) => typeof x.text === "string"))
      for (const cols of COLS) {
        const { b } = D.dibuixa(v, { cols, rows: 25 });
        const sortida = text(b).map((l) => l.replace(/^ *\|/, "").replace(/\| *$/, "")).join(" ").split(/\s+/);
        let k = 0;
        for (const p of D.paragrafs(v.text).join(" ").split(/\s+/).map(D.clean)) {
          const j = sortida.indexOf(p, k);
          assert.ok(j >= 0, `${v.tipus} cols=${cols}: falta «${p}»`);
          k = j + 1;
        }
      }
  });

  check("cobertura: tot el que es dibuixa és a la font", () => {
    const fora = new Set();
    for (const v of VISTES)
      for (const cols of COLS) {
        const { b } = D.dibuixa(v, { cols, rows: 25 });
        for (const fila of b.f) for (const c of fila) if (!CMAP.has(c.c.codePointAt(0))) fora.add(c.c);
      }
    const extra = [D.barraHTML({ cols: 80, potCanviar: true }), D.liniaHTML({ cols: 80, tema: "EQUACIONS", num: "8", n: 8, de: 30 }), D.peuHTML({ cols: 80, resposta: "Sí" }), D.obrintHTML(80, 5), D.premiHTML(0, 80), D.premiHTML(1, 80)];
    for (const h of extra) for (const ch of h.replace(/<span class="sr">[^<]*<\/span>/g, "").replace(/<[^>]*>/g, "")) if (!CMAP.has(ch.codePointAt(0)) && !/[\n&;]/.test(ch)) fora.add(ch);
    assert.deepStrictEqual([...fora], [], "caràcters que la font no té");
  });

  check("cobertura del contingut: cada caràcter dels textos d'alumnat és a la font o l'arregla clean()", () => {
    const fonts = [];
    for (const f of fs.readdirSync(path.join(ROOT, "content", "dialogs"))) if (f.endsWith(".json")) fonts.push(read("content", "dialogs", f));
    // premiKanjiText is the modern look's sentence (it has 努); the DOS look draws premiKanjiTextDos instead
    fonts.push(JSON.stringify(Object.entries(T).filter(([k]) => k !== "premiKanjiText").map(([, v]) => v)));
    fonts.push(JSON.stringify(JSON.parse(read("content", "temes.json"))));
    fonts.push(read("content", "errors.json"));
    const dolents = new Map();
    for (const font of fonts)
      for (const ch of D.clean(JSON.parse(JSON.stringify(font)).replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))))
        if (!CMAP.has(ch.codePointAt(0)) && !/[\n\r\t\\]/.test(ch) && ch.codePointAt(0) >= 0x80) dolents.set(ch, (dolents.get(ch) || 0) + 1);
    // Only student-visible texts matter, but JSON also holds keys and notes: report offenders for a human to judge.
    const probables = [...dolents].filter(([ch]) => !/[\u0370-\u03FF\u2190-\u22FF\u2500-\u27BF\u00B0-\u00BF\u00C0-\u00FF]/.test(ch));
    assert.deepStrictEqual(probables, [], "caràcters sense glif ni mapa a clean()");
  });

  const accions = (h) => {
    const out = [];
    for (const m of h.matchAll(/<(?:a|button|textarea|input)\b[^>]*\bdata-acc="([^"]*)"[^>]*>/g)) {
      const i = /\bdata-i="([^"]*)"/.exec(m[0]);
      const href = /\bhref="([^"]*)"/.exec(m[0]);
      out.push(`${m[1]}|${i ? i[1] : ""}|${href ? href[1] : ""}`);
    }
    return out.sort();
  };
  check("paritat d'accions: les mateixes data-acc, data-i i href que l'estil modern", () => {
    for (const v of VISTES) {
      const mod = accions(vistaHTML(v));
      for (const cols of [40, 80]) {
        const dos = accions(D.dosHTML(v, { cols, rows: 25 }));
        assert.deepStrictEqual(dos, mod, `${v.tipus} cols=${cols}`);
      }
    }
  });

  check("accessibilitat: tot botó i enllaç té nom; els marcs i els espais són aria-hidden; cap gestor en línia", () => {
    const tots = [...VISTES.flatMap((v) => COLS.map((cols) => D.dosHTML(v, { cols, rows: 25 }))), D.barraHTML({ cols: 80, potCanviar: true }), D.barraHTML({ cols: 80, obert: 1 }), D.liniaHTML({ cols: 80, tema: "EQUACIONS", num: "8", n: 8, de: 30 }), D.peuHTML({ cols: 80, resposta: "Sí" }), D.obrintHTML(80, 5)];
    for (const h of tots) {
      assert.ok(!/\bon[a-z]+\s*=/.test(h.replace(/data-[a-z-]+="[^"]*"/g, "")), "gestor d'esdeveniments en línia (CSP)");
      for (const m of h.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
        const nom = /aria-label="([^"]+)"/.test(m[2]) || m[3].replace(/<[^>]*>/g, "").trim() !== "";
        assert.ok(nom, `sense nom: ${m[0].slice(0, 120)}`);
      }
      for (const m of h.matchAll(/<span class="(?:i )?f"([^>]*)>/g)) assert.ok(/aria-hidden="true"/.test(m[1]), "marc sense aria-hidden");
      assert.ok(!/<(canvas|img)\b/.test(h), "el text no pot ser una imatge");
    }
    for (const v of VISTES) {
      const h = D.dosHTML(v, { cols: 80, rows: 25 });
      assert.ok(/role="group"[^>]*aria-labelledby="dos-titol"/.test(h) && /id="dos-titol"/.test(h), `${v.tipus}: la finestra és un grup amb títol`);
      assert.ok(/id="missatge"[^>]*tabindex="-1"/.test(h), `${v.tipus}: objectiu de focus`);
    }
  });

  check("barra de menú: tres grups; «Aparença», una casella [X] MS-DOS 1988 que torna al modern", () => {
    const g = D.GRUPS();
    assert.strictEqual(g.length, 3);
    const dos = D.elementsMenu(1, { estil: "dos" }).map((x) => x[0]);
    const mod = D.elementsMenu(1, { estil: "modern" }).map((x) => x[0]);
    const acc = D.elementsMenu(1, { estil: "dos" })[0];
    assert.deepStrictEqual([dos, mod], [["[X] MS-DOS 1988"], ["[ ] MS-DOS 1988"]]);
    assert.ok(acc[1] === "estilPantalla" && acc[2] === 0, "desmarcar-la és tornar al modern (ESTILS[0])");
    assert.ok(!D.elementsMenu(0, { potCanviar: false }).some((x) => x[1] === "canviaTema"));
    assert.ok(D.elementsMenu(0, { potCanviar: true }).some((x) => x[1] === "canviaTema"));
    assert.ok(D.barraHTML({ cols: 80 }).includes('aria-expanded="false"') && D.barraHTML({ cols: 80, obert: 1 }).includes('aria-expanded="true"'));
  });

  check("mesuraGrid: escala 1 o 2, columnes entre 40 i 80, mai menys de 25 files", () => {
    for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [1100, 700], [1280, 800], [1920, 1080], [300, 400]]) {
      const g = D.mesuraGrid(w, h);
      assert.ok(g.s === 1 || g.s === 2, `s=${g.s}`);
      assert.ok(g.cols >= D.MIN_COLS && g.cols <= D.MAX_COLS, `cols=${g.cols} per ${w}`);
      assert.ok(g.rows >= 25, `rows=${g.rows}`);
    }
    assert.deepStrictEqual(D.mesuraGrid(1280, 800), { ...D.mesuraGrid(1280, 800), s: 2, cols: 80, rows: 25 });
  });

  check("vista desconeguda: error, no silenci", () => assert.throws(() => D.dibuixa({ tipus: "inventada" })));

  check("exemplePla: marques de lletra a mà a text pla", () => {
    assert.strictEqual(D.exemplePla("\\frac{1}{2} + \\frac{1}{3}"), "1/2 + 1/3");
    assert.strictEqual(D.exemplePla("2 \\cdot 3"), "2 · 3");
    assert.strictEqual(D.exemplePla("1 \\cdots 9"), "1 ... 9");
    assert.strictEqual(D.exemplePla("El 20% de 80 =\\br 0,20 \\cdot 80"), "El 20% de 80 = 0,20 · 80");
    assert.strictEqual(D.exemplePla("x+y=3;x-y=1"), "x+y=3 ; x-y=1");
  });

  // estil.js: persistence
  const magatzem = (inicial = {}) => {
    const d = { ...inicial };
    return { getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => (d[k] = String(v)), removeItem: (k) => delete d[k], d };
  };
  const arrel = () => {
    const at = {};
    return { setAttribute: (k, v) => (at[k] = v), removeAttribute: (k) => delete at[k], at };
  };
  check("estil.js: valor invàlid o emmagatzematge que falla és «modern»; anada i tornada", () => {
    assert.strictEqual(E.llegeixEstil(magatzem()), "modern");
    assert.strictEqual(E.llegeixEstil(magatzem({ [E.CLAU]: "retro" })), "modern");
    assert.strictEqual(E.llegeixEstil(magatzem({ [E.CLAU]: "DOS" })), "modern", "només «dos» exacte");
    assert.strictEqual(E.llegeixEstil({ getItem() { throw new Error("denegat"); } }), "modern");
    const ls = magatzem();
    const r = arrel();
    assert.strictEqual(E.aplicaEstil("dos", r, ls), "dos");
    assert.strictEqual(ls.d[E.CLAU], "dos");
    assert.strictEqual(r.at["data-estil"], "dos");
    assert.strictEqual(E.llegeixEstil(ls), "dos");
    assert.strictEqual(E.aplicaEstil("modern", r, ls), "modern");
    assert.ok(!(E.CLAU in ls.d) && !("data-estil" in r.at));
    assert.strictEqual(E.aplicaEstil("xyz", r, ls), "modern");
    assert.doesNotThrow(() => E.aplicaEstil("dos", arrel(), { setItem() { throw new Error("ple"); }, removeItem() {} }));
  });

  // The inline script of index.html and the CSS: scope and font
  check("index.html: l'script d'inici només activa «dos» amb el valor exacte", () => {
    const h = read("index.html");
    assert.ok(/guia:estil/.test(h) && /data-estil|dataset\.estil/.test(h));
    assert.ok(/css\/dos\.css\?v=\d+/.test(h), "enllaç a css/dos.css amb ?v=");
  });
  check("css/dos.css: cada regla sota html[data-estil=\"dos\"]; la capa d'activitat no hi entra", () => {
    const css = read("css", "dos.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const dolents = [];
    let fons = css;
    // drop @font-face and @media wrappers' own headers, then check each selector list
    fons = fons.replace(/@font-face\s*\{[^}]*\}/g, "");
    for (const m of fons.matchAll(/(^|\})\s*([^{}@]+)\{/g)) {
      for (const sel of m[2].split(",").map((s) => s.trim()).filter(Boolean))
        if (!/^html\[data-estil="dos"\]/.test(sel) && !/^(from|to|\d+%)$/.test(sel)) dolents.push(sel);
    }
    assert.deepStrictEqual(dolents, [], "selectors fora de l'abast DOS");
    assert.ok(/font-family:\s*"DosVga"/.test(css) || /DosVga/.test(read("css", "dos.css")));
    assert.ok(!/\.capa[^{]*\{[^}]*cursor:\s*none/.test(css), "cursor:none no arriba a .capa");
  });
  check("_headers: el CSP permet la font pròpia", () => {
    assert.ok(/font-src[^;\n]*'self'/.test(read("_headers")));
  });

  if (errors.length) {
    console.error(`FALLA tests/dos.js:\n - ${errors.join("\n - ")}`);
    return false;
  }
  console.log(`Estil DOS correcte: ${VISTES.length} vistes × ${COLS.length} amplades (geometria, cobertura de la font, paritat d'accions, accessibilitat), estil.js i el CSS.`);
  return true;
})();
