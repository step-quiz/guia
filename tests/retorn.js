// Tests of what comes back from the sibling sites (js/io/retorn.js), of the page's clock (js/io/rellotge.js) and of
// the mapping in content/errors.json (ARCHITECTURE.md §7). Run by tests/run-all.js.
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const load = (f) => import(pathToFileURL(path.join(ROOT, "js", f)).href);

module.exports = (async () => {
  const T = await load("io/retorn.js");
  const { PAUSES_MAX } = await load("io/rellotge.js");
  const { creaRellotge, suma, PAUSA_MIN } = await load("io/rellotge.js");
  const C = await load("engine/conversation.js");
  const { nouModel } = await load("engine/model.js");
  const rd = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
  const E = rd("content", "errors.json").errors;
  const CAT = rd("content", "resources.json");
  const R = new Map(CAT.resources.map((r) => [r.id, r]));
  const D = rd("content", "dialogs", "primer-dia.json");
  const idx = T.index(E);
  const errors = [];
  const check = (name, fn) => { try { fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } };

  const bo = {
    tk: "ABCD2345",
    act: "equacions",
    durada: 431,
    visible: 402,
    pauses: [75],
    preguntes: [
      { encert: true, intents: 1, segons: 40, errors: [] },
      { encert: true, intents: 2, ajuda: false, segons: 95, errors: ["AILLAR_SIGNE"] },
      { encert: false, intents: 3, ajuda: true, segons: 140, errors: ["AILLAR_SIGNE", "DIVIDIR_SIGNE"], id: "q-3.b" },
    ],
  };

  check("anada i tornada", () => {
    const h = T.escriu("operacions", bo);
    assert.ok(/^#r1\.operacions\.[A-Za-z0-9_-]+$/.test(h), "base64url sense farciment");
    const r = T.llegeix(h);
    assert.strictEqual(r.error, undefined, r.error);
    assert.deepStrictEqual(r, {
      app: "operacions", tk: "ABCD2345", act: "equacions", durada: 431, visible: 402, pauses: [75],
      preguntes: [
        { encert: true, intents: 1, ajuda: false, segons: 40, errors: [] },
        { encert: true, intents: 2, ajuda: false, segons: 95, errors: ["AILLAR_SIGNE"] },
        { encert: false, intents: 3, ajuda: true, segons: 140, errors: ["AILLAR_SIGNE", "DIVIDIR_SIGNE"], id: "q-3.b" },
      ],
    });
    const m = T.llegeix(T.escriu("repas", { ...bo, act: "full5.primer_grau", preguntes: [{ encert: true, intents: 1 }] }));
    assert.deepStrictEqual(m.preguntes, [{ encert: true, intents: 1, ajuda: false, segons: null, errors: [] }], "el que falta pren el valor per defecte");
    const pn = T.llegeix(T.escriu("operacions", { ...bo, preguntes: [{ encert: true, intents: 1, nivell: 3 }] }));
    assert.strictEqual(pn.preguntes[0].nivell, 3, "la prova de nivell: cada pregunta porta el seu nivell");
    const pr = T.llegeix(T.escriu("repas", { ...bo, preguntes: [{ encert: true, intents: 1, pistes: 2, opcions: true }, { encert: false, intents: 3, pistes: 0, opcions: false, resolucio: true }] }));
    assert.deepStrictEqual(pr.preguntes.map((p) => [p.pistes, p.opcions, p.resolucio]), [[2, true, undefined], [undefined, undefined, true]], "repas: només es guarda el que hi és");
    const mo = { eq: "3(x − 2) = x + 4", etiqueta: "PARENTESI_SUMA", escrit: 1, bo: -6 };
    const pm = T.llegeix(T.escriu("operacions", { ...bo, preguntes: [{ encert: false, intents: 3, mostres: [mo] }, { encert: true, intents: 1, mostres: [] }] }));
    assert.deepStrictEqual(pm.preguntes.map((p) => p.mostres), [[mo], undefined], "els exemples d'errades: només si n'hi ha");
    const pNR = T.llegeix(T.escriu("operacions", { ...bo, preguntes: [{ encert: false, intents: 1, norecorda: true, nivell: 2 }, { encert: true, intents: 1, norecorda: false }] }));
    assert.deepStrictEqual(pNR.preguntes.map((p) => p.norecorda), [true, undefined], "«No recordo res»: només si és cert");
    assert.strictEqual(T.llegeix(T.escriu("operacions", { ...bo, preguntes: [{ encert: false, intents: 1, norecorda: "sí" }] })).error, "preguntes", "norecorda ha de ser booleà");
  });

  check("no és un retorn", () => {
    for (const h of ["", "#", "#prova", "#r2.repas.e30", "r1.repas.e30", null, undefined]) assert.strictEqual(T.llegeix(h), null, String(h));
  });

  check("retorns que s'han de rebutjar", () => {
    const amb = (canvi) => T.escriu("operacions", { ...bo, ...canvi });
    const p0 = bo.preguntes[0];
    const casos = [
      ["#r1.operacions", "forma"],
      ["#r1.calc.e30", "app"],
      ["#r1.repas.%%%", "illegible"],
      ["#r1.repas." + Buffer.from("no és JSON").toString("base64url"), "illegible"],
      ["#r1.repas." + Buffer.from([0xff, 0xfe, 0x41]).toString("base64url"), "illegible"],
      ["#r1.repas." + Buffer.from("[1,2]").toString("base64url"), "forma"],
      [amb({ tk: "abcd2345" }), "token"],
      [amb({ tk: "ABC" }), "token"],
      [amb({ act: "" }), "act"],
      [amb({ act: "a b" }), "act"],
      [amb({ durada: -1 }), "temps"],
      [amb({ visible: 1.5 }), "temps"],
      [amb({ pauses: "75" }), "temps"],
      [amb({ pauses: [75, -2] }), "temps"],
      [amb({ preguntes: {} }), "preguntes"],
      [amb({ preguntes: Array(101).fill(p0) }), "preguntes"],
      [amb({ preguntes: [{ intents: 1 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, intents: 0 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, ajuda: "sí" }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, segons: -5 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, errors: ["aillar_signe"] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, errors: Array(21).fill("A") }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, id: "<b>" }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, nivell: 0 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, nivell: "2" }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, pistes: 21 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, pistes: 1.5 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, opcions: 1 }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: Array(3).fill({ eq: "x = 2", etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }) }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "x = 2", etiqueta: "PAS_AILLAR", escrit: 1.5, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "", etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "x".repeat(81), etiqueta: "PAS_AILLAR", escrit: 1, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, mostres: [{ eq: "x = 2", etiqueta: "pas", escrit: 1, bo: 2 }] }] }), "preguntes"],
      [amb({ preguntes: [{ ...p0, resolucio: "sí" }] }), "preguntes"],
    ];
    for (const [h, e] of casos) assert.deepStrictEqual(T.llegeix(h), { error: e }, h.slice(0, 40));
  });

  // Every field family of the strict validator, at its limits: the case just inside is read, the one just outside is
  // refused with the family's code; plus the confusions of type and the order of the codes (form, token, act, time,
  // questions). Written before `falla` was split and checked by mutating each condition (js/io/retorn.js).
  check("límits i tipus de cada família de camps", () => {
    const DIA = 86400;
    const b64 = (txt) => "#r1.repas." + Buffer.from(txt).toString("base64url");
    const amb = (canvi) => T.escriu("operacions", { ...bo, ...canvi });
    const p0 = bo.preguntes[0];
    const ambP = (canvi) => amb({ preguntes: [{ ...p0, ...canvi }] });
    const mo = { eq: "3(x − 2) = x + 4", etiqueta: "PARENTESI_SUMA", escrit: 1, bo: -6 };
    const ambM = (canvi) => ambP({ mostres: [{ ...mo, ...canvi }] });
    const pas = (h, que) => assert.strictEqual(T.llegeix(h).error, undefined, `${que}: s'havia d'acceptar`);
    const no = (h, e, que) => assert.deepStrictEqual(T.llegeix(h), { error: e }, `${que}: s'havia de rebutjar amb «${e}»`);
    const lletres = (n) => "A".repeat(n);

    // form: only an object is a payload (null is an object for typeof, and has no fields to read)
    for (const t of ["null", "5", '"abc"', "true", "[]"]) no(b64(t), "forma", `JSON ${t}`);
    pas(b64(JSON.stringify(bo)), "un objecte");

    // token: eight capitals or digits, a string
    pas(amb({ tk: "ZZ099AAB" }), "tk de 8");
    no(amb({ tk: 12345678 }), "token", "tk numèric");
    no(amb({ tk: "ABCD23456" }), "token", "tk de 9");
    no(amb({ tk: "ABCD234-" }), "token", "tk amb un signe");
    no(amb({ tk: null }), "token", "tk null");

    // act: a string of \w . - from 1 to 40
    pas(amb({ act: "full5.primer_grau-2" }), "act amb . _ -");
    pas(amb({ act: "a".repeat(40) }), "act de 40");
    no(amb({ act: "a".repeat(41) }), "act", "act de 41");
    no(amb({ act: 5 }), "act", "act numèric");
    no(amb({ act: null }), "act", "act null");

    // time: whole seconds from 0 to a day; at most PAUSES_MAX pauses
    for (const k of ["durada", "visible"]) {
      pas(amb({ [k]: 0 }), `${k} 0`);
      pas(amb({ [k]: DIA }), `${k} un dia`);
      no(amb({ [k]: DIA + 1 }), "temps", `${k} més d'un dia`);
      no(amb({ [k]: "5" }), "temps", `${k} en text`);
      no(amb({ [k]: null }), "temps", `${k} null`);
    }
    pas(amb({ pauses: [] }), "cap pausa");
    pas(amb({ pauses: [0, DIA] }), "pauses als límits");
    no(amb({ pauses: [DIA + 1] }), "temps", "una pausa de més d'un dia");
    no(amb({ pauses: [1.5] }), "temps", "una pausa fraccionària");
    no(amb({ pauses: ["7"] }), "temps", "una pausa en text");
    no(amb({ pauses: null }), "temps", "pauses null");
    pas(amb({ pauses: Array(PAUSES_MAX).fill(60) }), "PAUSES_MAX pauses");
    no(amb({ pauses: Array(PAUSES_MAX + 1).fill(60) }), "temps", "una pausa de més");

    // questions: a list of at most 100
    pas(amb({ preguntes: [] }), "cap pregunta");
    pas(amb({ preguntes: Array(100).fill(p0) }), "100 preguntes");
    no(amb({ preguntes: null }), "preguntes", "preguntes null");
    for (const x of [null, 5, "q", [], true]) no(amb({ preguntes: [p0, x] }), "preguntes", `una pregunta ${JSON.stringify(x)}`);
    no(amb({ preguntes: [p0, p0, { ...p0, intents: 0 }] }), "preguntes", "la tercera és la mal feta");

    // a question: encert, intents
    no(ambP({ encert: "true" }), "preguntes", "encert en text");
    no(ambP({ encert: 1 }), "preguntes", "encert 1");
    no(ambP({ encert: undefined }), "preguntes", "sense encert");
    pas(ambP({ intents: 20 }), "intents 20");
    no(ambP({ intents: 21 }), "preguntes", "intents 21");
    no(ambP({ intents: "1" }), "preguntes", "intents en text");
    no(ambP({ intents: 1.5 }), "preguntes", "intents fraccionari");
    // the optional ones: present and wrong, or null
    pas(ambP({ ajuda: true, segons: 0 }), "ajuda i segons 0");
    pas(ambP({ segons: DIA }), "segons un dia");
    no(ambP({ segons: DIA + 1 }), "preguntes", "segons més d'un dia");
    no(ambP({ segons: "9" }), "preguntes", "segons en text");
    no(ambP({ segons: null }), "preguntes", "segons null");
    no(ambP({ ajuda: null }), "preguntes", "ajuda null");
    pas(ambP({ id: "a.b-c_1" }), "id amb . - _");
    pas(ambP({ id: "a".repeat(40) }), "id de 40");
    no(ambP({ id: "a".repeat(41) }), "preguntes", "id de 41");
    no(ambP({ id: 5 }), "preguntes", "id numèric");
    no(ambP({ id: "" }), "preguntes", "id buit");
    pas(ambP({ nivell: 1 }), "nivell 1");
    pas(ambP({ nivell: 9 }), "nivell 9");
    no(ambP({ nivell: 10 }), "preguntes", "nivell 10");
    no(ambP({ nivell: null }), "preguntes", "nivell null");
    pas(ambP({ pistes: 0 }), "pistes 0");
    pas(ambP({ pistes: 20 }), "pistes 20");
    no(ambP({ pistes: -1 }), "preguntes", "pistes -1");
    no(ambP({ pistes: "2" }), "preguntes", "pistes en text");
    pas(ambP({ opcions: false, resolucio: true }), "opcions i resolucio");
    no(ambP({ opcions: null }), "preguntes", "opcions null");
    no(ambP({ resolucio: 0 }), "preguntes", "resolucio 0");

    // errors: a list of at most 20 tags of 1 to 40 capitals, digits and _
    pas(ambP({ errors: [] }), "cap errada");
    pas(ambP({ errors: Array(20).fill("A1_B") }), "20 errades");
    no(ambP({ errors: Array(21).fill("A1_B") }), "preguntes", "21 errades");
    pas(ambP({ errors: [lletres(40)] }), "etiqueta de 40");
    no(ambP({ errors: [lletres(41)] }), "preguntes", "etiqueta de 41");
    no(ambP({ errors: [""] }), "preguntes", "etiqueta buida");
    no(ambP({ errors: ["1A"] }), "preguntes", "etiqueta que no comença per lletra");
    no(ambP({ errors: [5] }), "preguntes", "etiqueta numèrica");
    no(ambP({ errors: [null] }), "preguntes", "etiqueta null");
    no(ambP({ errors: [["AB"]] }), "preguntes", "etiqueta que és una llista d'un sol text (es llegiria com a text)");
    no(ambP({ errors: "AB" }), "preguntes", "errors en text");
    no(ambP({ errors: null }), "preguntes", "errors null");
    no(ambP({ errors: { length: 1 } }), "preguntes", "errors que no és una llista");

    // samples: a list of at most 2, each with exactly eq, etiqueta, escrit, bo
    pas(ambP({ mostres: [mo, mo] }), "2 mostres");
    pas(ambP({ mostres: [] }), "cap mostra");
    no(ambP({ mostres: "x" }), "preguntes", "mostres en text");
    no(ambP({ mostres: {} }), "preguntes", "mostres que no és una llista");
    no(ambP({ mostres: null }), "preguntes", "mostres null");
    for (const x of [null, 5, "m", [], true]) no(ambP({ mostres: [mo, x] }), "preguntes", `una mostra ${JSON.stringify(x)}`);
    pas(ambM({ eq: "x".repeat(80) }), "eq de 80");
    no(ambM({ eq: 5 }), "preguntes", "eq numèrica");
    no(ambM({ eq: "a\nb" }), "preguntes", "eq amb un salt de línia");
    no(ambM({ eq: "a\u0000b" }), "preguntes", "eq amb un caràcter de control");
    no(ambM({ eq: "<b>" }), "preguntes", "eq amb <");
    no(ambM({ eq: "a > b" }), "preguntes", "eq amb >");
    pas(ambM({ etiqueta: lletres(40) }), "etiqueta de mostra de 40");
    no(ambM({ etiqueta: lletres(41) }), "preguntes", "etiqueta de mostra de 41");
    no(ambM({ etiqueta: 7 }), "preguntes", "etiqueta de mostra numèrica");
    no(ambM({ etiqueta: ["PAS_AILLAR"] }), "preguntes", "etiqueta de mostra que és una llista d'un sol text");
    for (const k of ["escrit", "bo"]) {
      pas(ambM({ [k]: 1e6 }), `${k} 1e6`);
      pas(ambM({ [k]: -1e6 }), `${k} -1e6`);
      pas(ambM({ [k]: 0 }), `${k} 0`);
      no(ambM({ [k]: 1e6 + 1 }), "preguntes", `${k} més de 1e6`);
      no(ambM({ [k]: -1e6 - 1 }), "preguntes", `${k} menys de -1e6`);
      no(ambM({ [k]: "3" }), "preguntes", `${k} en text`);
      no(ambM({ [k]: 0.5 }), "preguntes", `${k} fraccionari`);
      no(ambM({ [k]: undefined }), "preguntes", `mostra sense ${k}`);
    }
    no(ambM({ extra: 1 }), "preguntes", "una mostra amb una cinquena clau");
    no(ambP({ mostres: [{ eq: "x = 2", etiqueta: "PAS_AILLAR", escrit: 1 }] }), "preguntes", "una mostra de tres claus");

    // what is not checked: other keys of the payload and of a question are ignored, and not passed on
    const ig = T.llegeix(amb({ prova: "nivell", altra: [1], preguntes: [{ ...p0, rar: true }] }));
    assert.strictEqual(ig.error, undefined, "claus desconegudes: s'ignoren");
    assert.deepStrictEqual(Object.keys(ig).sort(), ["act", "app", "durada", "pauses", "preguntes", "tk", "visible"]);
    assert.deepStrictEqual(Object.keys(ig.preguntes[0]).sort(), ["ajuda", "encert", "errors", "intents", "segons"]);

    // the order of the codes when several things are wrong: form, token, act, time, questions
    const mal = { tk: "x", act: "a b", durada: -1, pauses: "p", preguntes: {} };
    no(amb(mal), "token", "token abans que act");
    no(amb({ ...mal, tk: "ABCD2345" }), "act", "act abans que temps");
    no(amb({ ...mal, tk: "ABCD2345", act: "equacions" }), "temps", "temps abans que preguntes");
    no(amb({ ...mal, tk: "ABCD2345", act: "equacions", durada: 1, pauses: [] }), "preguntes", "preguntes al final");
    no(amb({ visible: DIA + 1, preguntes: {} }), "temps", "visible abans que preguntes");
    no(amb({ pauses: [-1], preguntes: {} }), "temps", "pauses abans que preguntes");
    no(b64(JSON.stringify([{ ...bo, tk: "x" }])), "forma", "una llista amb un token dolent: forma");

    // what is read at the limits stays whole
    const gran = T.llegeix(amb({ durada: DIA, visible: DIA, pauses: [DIA], preguntes: [{ encert: true, intents: 20, ajuda: true, segons: DIA, id: "a".repeat(40), nivell: 9, pistes: 20, opcions: true, resolucio: true, errors: [lletres(40)], mostres: [mo, { ...mo, escrit: -1e6, bo: 1e6 }] }] }));
    assert.deepStrictEqual(gran.preguntes[0], { encert: true, intents: 20, ajuda: true, segons: DIA, errors: [lletres(40)], id: "a".repeat(40), nivell: 9, pistes: 20, opcions: true, resolucio: true, mostres: [mo, { ...mo, escrit: -1e6, bo: 1e6 }] });
  });

  check("quan una pregunta és «ben feta» (a la primera o a la segona, sense ajuda)", () => {
    assert.strictEqual(T.INTENTS_BONA, 2);
    assert.ok(T.bona({ encert: true, intents: 1, ajuda: false }));
    assert.ok(T.bona({ encert: true, intents: 2, ajuda: false }), "a la segona");
    assert.ok(!T.bona({ encert: true, intents: 3, ajuda: false }), "a la tercera");
    assert.ok(!T.bona({ encert: true, intents: 1, ajuda: true }), "amb «Mira com es resol» o una pista (B5)");
    assert.ok(!T.bona({ encert: false, intents: 1, ajuda: false }));
  });

  check("correspondència d'errors (content/errors.json)", () => {
    // operacions: "<pàgina>:<ETIQUETA>", and the page is one that a resource opens
    const pagines = new Set(CAT.resources.filter((r) => r.app === "operacions").map((r) => new URL(r.url).pathname.replace(/^\/|\.html$/g, "")));
    for (const [codi, e] of Object.entries(E)) {
      for (const app of T.APPS) assert.ok(Array.isArray(e[app]), `${codi}: falta la llista «${app}»`);
      for (const k of e.operacions) {
        const m = /^([a-z0-9-]+):([A-Z][A-Z0-9_]*)$/.exec(k);
        assert.ok(m, `${codi}: «${k}» ha de ser pàgina:ETIQUETA`);
        assert.ok(pagines.has(m[1]), `${codi}: cap recurs obre la pàgina ${m[1]}`);
      }
      for (const t of e.repas) assert.ok(/^[A-Z][A-Z0-9_]*$/.test(t), `${codi}: etiqueta de repas «${t}»`);
    }
    assert.deepStrictEqual(idx.repas.SIGNE_TERME_INDEPENDENT, ["EQ_TRANSPOSICIO_SIGNE"]);
    assert.deepStrictEqual(idx.repas.PARENTESI_NO_DISTRIBUIT, ["ENT_MENYS_PARENTESI", "ALG_DISTRIB_INCOMPLETA"]);
    assert.deepStrictEqual(idx.operacions["equacions:AILLAR_SIGNE"], ["EQ_TRANSPOSICIO_SIGNE"]);
    assert.deepStrictEqual(idx.operacions["expressions-algebraiques:DIST_MENYS"], ["ENT_MENYS_PARENTESI"]);
    // every code a dialog branches on can come back from the site its activity opens (else that branch is dead)
    for (const [id, n] of Object.entries(D.nodes)) {
      if (n.type !== "activity") continue;
      const r = R.get(n.activity.resource);
      for (const x of n.results.filter((x) => "code" in x.when)) {
        const pag = r.app === "operacions" ? new URL(r.url).pathname.replace(/^\/|\.html$/g, "") + ":" : "";
        const pot = Object.entries(idx[r.app] || {}).some(([k, codis]) => k.startsWith(pag) && codis.includes(x.when.code));
        assert.ok(pot, `${id}: la branca ${x.when.code} no pot arribar mai de ${r.id}`);
      }
    }
  });

  check("traducció", () => {
    const r = T.tradueix(T.llegeix(T.escriu("operacions", { ...bo, preguntes: [...bo.preguntes, { encert: false, intents: 3, errors: ["DESCONEGUT"] }] })), idx);
    assert.strictEqual(r.font, "web");
    assert.deepStrictEqual(r.preguntes.map((p) => p.bona), [true, true, false, false]);
    assert.deepStrictEqual(r.preguntes.map((p) => p.codis), [[], ["EQ_TRANSPOSICIO_SIGNE"], ["EQ_TRANSPOSICIO_SIGNE", "EQ_SIGNE_COEFICIENT"], []]);
    assert.deepStrictEqual(r.preguntes[3].errors, ["DESCONEGUT"], "una etiqueta sense codi es guarda igualment");
    const q = T.tradueix(T.llegeix(T.escriu("repas", { ...bo, act: "full5.primer_grau", preguntes: [{ encert: false, intents: 2, errors: ["AILLAR_SIGNE", "SIGNE_TERME_INDEPENDENT"] }] })), idx);
    assert.deepStrictEqual(q.preguntes[0].codis, ["EQ_TRANSPOSICIO_SIGNE"], "les etiquetes d'un web no valen per a l'altre");
  });

  check("de punta a punta: el botó, la lectura, la traducció i el motor", () => {
    const temes = new Map(rd("content", "temes.json").temes.map((t) => [t.id, t]));
    const dialegs = { [D.id]: D, capitol: rd("content", "dialogs", "capitol.json") };
    const ctx = { day: "2026-12-11", ara: 0, temes, R, dialegs };
    let m = C.inicia(D, nouModel(), ctx);
    for (const i of [0, 0, 0]) m = C.tria(D, m, i, ctx); // inici, the teacher, then «Equacions»
    assert.strictEqual(m.convo.node, "provaNivell");
    // the level test of chapter 0 (since version 52 the first day's only activity): 2 equations a level, levels 1–2
    // passed, the second of level 3 wrong after two attempts → «Gràcies! Ja sé per on començar.»
    m = C.obre(D, R, m, "ABCD2345");
    const ps = [1, 1, 1, 2, 2, 2, 3].map((n) => ({ encert: true, intents: 1, errors: [], nivell: n })).concat([{ encert: false, intents: 2, errors: ["AILLAR_SIGNE"], nivell: 3 }]);
    const ret = T.llegeix(T.escriu("operacions", { tk: "ABCD2345", act: "equacions", prova: "nivell", durada: 300, visible: 290, pauses: [], preguntes: ps }));
    assert.strictEqual(ret.tk, m.pending.token);
    m = C.retorn(D, R, m, T.tradueix(ret, idx), ctx);
    // (since version 55 straight on to chapter 1: «Quanta estona…»)
    assert.deepStrictEqual([m.convo.dialog, m.convo.node, m.temporada && m.temporada.nivellInicial], ["capitol", "temps", 2]);
    assert.strictEqual(m.pending, null);
  });

  check("rellotge", () => {
    const s = (x) => x * 1000;
    const r = creaRellotge(0, true);
    r.toca(s(30));
    r.toca(s(130)); // 100 s without touching anything: a pause
    r.visible(s(200), false); // 70 s more, then hidden
    assert.deepStrictEqual(r.foto(s(500)), { visible: 200, pauses: [100, 70] }, "amagada, no compta");
    r.visible(s(800), true);
    assert.deepStrictEqual(r.foto(s(900)), { visible: 300, pauses: [100, 70, 100] }, "la pausa que dura ja compta");
    r.toca(s(910));
    r.toca(s(950)); // 40 s: not a pause
    assert.deepStrictEqual(r.foto(s(960)), { visible: 360, pauses: [100, 70, 110] });
    r.visible(s(960), true); // no change: nothing happens
    const h = creaRellotge(0, false);
    assert.deepStrictEqual(h.foto(s(100)), { visible: 0, pauses: [] }, "una pàgina que s'obre amagada");
    h.visible(s(100), true);
    assert.deepStrictEqual(h.foto(s(130)), { visible: 30, pauses: [] });
    assert.strictEqual(PAUSA_MIN, 60);
    assert.deepStrictEqual(suma(null, { visible: 5, pauses: [60] }), { visible: 5, pauses: [60] });
    assert.deepStrictEqual(suma({ visible: 10, pauses: [70] }, { visible: 5, pauses: [60] }), { visible: 15, pauses: [70, 60] });
  });

  // Which results count (audit v39 B5 + D3): T.accepta(model, actual, R, ret)
  check("quins resultats compten", () => {
    const res = "op.equacions.n2";
    const actual = { node: "n", resource: res };
    const ret = { tk: "TOKEN234", app: "operacions", act: "equacions" };
    const amb = (extra) => ({ ...nouModel(), convo: { dialog: "d", node: "n", path: ["n"] }, ...extra });
    const fa = (m, x = {}, a = actual) => T.accepta(m, a, R, { ...ret, ...x });
    // «Som-hi» noted the token: as before
    assert.deepStrictEqual(fa(amb({ pending: { token: "TOKEN234", resource: res, node: "n" } })), { ok: true, obre: false });
    // opened without «Som-hi» (long press, a new tab) or after «← Enrere»: the link drawn for this activity counts
    const ofert = amb({ ofertes: [{ token: "ALTRE234", resource: res, node: "n" }, { token: "TOKEN234", resource: res, node: "n" }] });
    assert.deepStrictEqual(fa(ofert), { ok: true, obre: true });
    // not a token drawn here, or drawn for another activity or another turn
    assert.strictEqual(fa(amb({ ofertes: [{ token: "ALTRE234", resource: res, node: "n" }] })).motiu, "token");
    assert.strictEqual(fa(amb({ ofertes: [{ token: "TOKEN234", resource: "op.enters", node: "n" }] })).motiu, "token");
    assert.strictEqual(fa(amb({ ofertes: [{ token: "TOKEN234", resource: res, node: "altre" }] })).motiu, "token");
    // «Som-hi» with another token: the other links no longer count
    assert.strictEqual(fa(amb({ pending: { token: "ALTRE234", resource: res, node: "n" }, ofertes: ofert.ofertes })).motiu, "token");
    // the right site and the right page (D3)
    assert.strictEqual(fa(ofert, { app: "repas" }).motiu, "app");
    assert.strictEqual(fa(ofert, { act: "enters" }).motiu, "act");
    // no activity on now
    assert.strictEqual(fa(ofert, {}, null).motiu, "cap");
  });

  if (errors.length) {
    console.error(errors.map((e) => "✗ " + e).join("\n"));
    process.exitCode = 1;
  } else console.log("Retorns correctes: lectura, rebuig de retorns mal fets, límits de cada família de camps, traducció dels errors, «ben feta» i rellotge.");
})();
