// What a result does to the learner model (`efectesDe` of js/engine/conversation.js): the effects of the dialog's
// result that holds, completed with what only the result itself can say. Hand-made cases, every branch of the function
// at both sides of each limit, written before it was split into one function per rule. Run by tests/run-all.js.
import assert from "node:assert";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const { efectesDe } = await import(pathToFileURL(path.join(ROOT, "js", "engine", "conversation.js")).href + `?v=${VERSIO}`);

const errors = [];
const check = (name, fn) => {
  try {
    fn();
  } catch (e) {
    errors.push(`${name}: ${e.message}`);
  }
};

/** A node of the chapters' plan for a step. */
const pla = (pas) => ({ type: "pla", regles: [{ regla: "pla", args: { pas }, sortides: {} }] });
const SET = { returns: true, skills: ["s1"] };
const fa = (n, { e, a = SET, r = { score: 1 }, res = {}, m = null } = {}) => efectesDe({ effects: e }, n, a, r, res, m);
const ev = (pas, score, a) => fa(pla(pas), { r: { score }, a: { ...SET, ...a } }).ev.s1;

check("el que no és un pla o no té res a dir: els efectes del diàleg tal com són", () => {
  const e = { tomorrow: "x" };
  const hit = { effects: e };
  assert.strictEqual(efectesDe(hit, { type: "activity" }, SET, { score: 1 }, {}, null), e, "un node que no és un pla");
  assert.strictEqual(efectesDe(hit, pla("practica"), { ...SET, returns: false }, { score: 1 }, {}, null), e, "no torna");
  assert.strictEqual(efectesDe(hit, pla("practica"), { skills: ["s1"] }, { score: 1 }, {}, null), e, "returns no hi és");
  assert.strictEqual(efectesDe(hit, pla("practica"), SET, {}, {}, null), e, "sense nota");
  assert.strictEqual(efectesDe(hit, pla("practica"), SET, { score: "1" }, {}, null), e, "una nota en text");
  assert.strictEqual(efectesDe(hit, pla("practica"), { returns: true }, { score: 1 }, {}, null), e, "sense skills");
  assert.strictEqual(efectesDe(hit, pla("practica"), { returns: true, skills: [] }, { score: 1 }, {}, null), e, "skills buit");
  assert.strictEqual(efectesDe({}, pla("practica"), { returns: true }, { score: 1 }, {}, null), undefined, "sense efectes ni res a dir");
});

check("un set del nivell: ok a partir del 80 %, per sota fluix", () => {
  assert.strictEqual(ev("practica", 0.8), "ok");
  assert.strictEqual(ev("practica", 1), "ok");
  assert.strictEqual(ev("practica", 0.7999), "gap");
  assert.strictEqual(ev("practica", 0), "gap");
  assert.strictEqual(ev("seguent", 0.8), "ok");
  assert.strictEqual(ev("prova", 0.5), "gap");
  assert.strictEqual(ev("consolida", 0.8), "ok");
  assert.strictEqual(ev("consolida", 0.7999), "learn", "el full de repàs no treu mai un nivell");
  assert.strictEqual(ev("consolida", 0), "learn");
});

check("els repassos: 3 de 3 ok, 2 de 3 hold, menys gap (amb la tolerància de 1e-9)", () => {
  for (const pas of ["repas", "repasAra", "mRepas", "embranzida"]) {
    assert.strictEqual(ev(pas, 1), "ok", pas);
    assert.strictEqual(ev(pas, 1 - 1e-10), "ok", `${pas}: just sota 1`);
    assert.strictEqual(ev(pas, 1 - 1e-8), "hold", `${pas}: un xic més avall`);
    assert.strictEqual(ev(pas, 0.8), "hold", `${pas}: el 80 % és hold, no ok`);
    assert.strictEqual(ev(pas, 2 / 3), "hold", pas);
    assert.strictEqual(ev(pas, 2 / 3 - 1e-10), "hold", `${pas}: just sota 2/3`);
    assert.strictEqual(ev(pas, 2 / 3 - 1e-8), "gap", `${pas}: un xic més avall`);
    assert.strictEqual(ev(pas, 0), "gap", pas);
  }
});

check("les preguntes d'opcions confirmen un nivell i mai el fan dominat ni el treuen", () => {
  for (const pas of ["practica", "repas", "consolida", "embranzida"]) {
    assert.strictEqual(ev(pas, 1, { opcions: true }), "hold", `${pas}: tot bé`);
    assert.strictEqual(ev(pas, 1 - 1e-10, { opcions: true }), "hold", `${pas}: just sota 1`);
    assert.strictEqual(ev(pas, 1 - 1e-8, { opcions: true }), "learn", `${pas}: una de fallada`);
    assert.strictEqual(ev(pas, 0, { opcions: true }), "learn", pas);
  }
});

check("cada habilitat del set rep el mateix; les que ja hi eren es conserven i s'hi sobreescriu", () => {
  const out = fa(pla("practica"), { a: { returns: true, skills: ["s1", "s2"] }, r: { score: 0.9 }, e: { ev: { s0: "learn", s2: "gap" }, tomorrow: "x" } });
  assert.deepStrictEqual(out, { ev: { s0: "learn", s2: "ok", s1: "ok" }, tomorrow: "x" });
  assert.deepStrictEqual(Object.keys(out), ["ev", "tomorrow"], "ev no canvia de lloc");
  assert.deepStrictEqual(fa(pla("practica"), { r: { score: 0.9 }, e: { tomorrow: "x" } }), { tomorrow: "x", ev: { s1: "ok" } });
  assert.deepStrictEqual(fa(pla("practica"), { r: { score: 0.9 } }), { ev: { s1: "ok" } }, "sense efectes del diàleg");
  const dins = { ev: { s1: "gap" } };
  fa(pla("practica"), { r: { score: 0.9 }, e: dins });
  assert.deepStrictEqual(dins, { ev: { s1: "gap" } }, "no toca l'objecte del diàleg");
});

check("l'embranzida feta malament abaixa l'inici (baixa) si el nivell no passava de l'inici; un repàs, mai", () => {
  const T = (t) => ({ temporada: t });
  const baixa = (pas, o) => {
    const x = fa(pla(pas), { r: { score: 0.5 }, a: { ...SET, nivell: 4, ...o.a }, m: o.m, e: o.e });
    return x.temporada && x.temporada.baixa;
  };
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 4 }) }), true, "el nivell és el de l'inici");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 5 }) }), true, "per sota de l'inici");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 3 }) }), undefined, "per sobre de l'inici");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 6, corregit: 3 }) }), undefined, "l'inici corregit mana: 4 > 3");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 2, corregit: 4 }) }), true, "l'inici corregit mana: 4 ≤ 4");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 4, corregit: 0 }) }), undefined, "corregit 0 és un nombre");
  assert.strictEqual(baixa("embranzida", { m: T({}) }), undefined, "sense inici el nivell parteix de 0");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 4 }), a: { nivell: 3 } }), true, "nivell 3");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 4 }), a: { nivell: "4" } }), undefined, "nivell en text");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 4 }), a: { nivell: 4.5 } }), undefined, "nivell fraccionari");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 4 }), a: { nivell: undefined } }), undefined, "sense nivell");
  assert.strictEqual(baixa("embranzida", { m: {} }), undefined, "sense temporada");
  assert.strictEqual(baixa("embranzida", { m: null }), undefined, "sense model");
  assert.strictEqual(baixa("embranzida", { m: null, a: { nivell: 0 } }), undefined, "sense model, nivell 0");
  assert.strictEqual(baixa("embranzida", { m: {}, a: { nivell: 0 } }), undefined, "sense temporada, nivell 0");
  assert.strictEqual(baixa("embranzida", { m: T({}), a: { nivell: 0 } }), true, "amb temporada sense inici, nivell 0");
  assert.strictEqual(baixa("embranzida", { m: T({ nivellInicial: 4 }), a: { opcions: true } }), undefined, "preguntes d'opcions");
  assert.strictEqual(baixa("repasAra", { m: T({ nivellInicial: 4 }) }), undefined);
  assert.strictEqual(baixa("mRepas", { m: T({ nivellInicial: 4 }) }), undefined);
  assert.strictEqual(baixa("repas", { m: T({ nivellInicial: 4 }) }), undefined, "un repàs només obre aquell pas");
  assert.strictEqual(baixa("practica", { m: T({ nivellInicial: 4 }) }), undefined, "un set normal no ho fa");
  assert.strictEqual(baixa("consolida", { m: T({ nivellInicial: 4 }) }), undefined);
  // not when it was only «hold» or «ok»
  const bo = fa(pla("repas"), { r: { score: 0.7 }, a: { ...SET, nivell: 4 }, m: T({ nivellInicial: 4 }) });
  assert.deepStrictEqual(bo, { ev: { s1: "hold" } });
  // it joins the effects' own temporada and does not repeat itself
  assert.deepStrictEqual(fa(pla("embranzida"), { r: { score: 0.5 }, a: { ...SET, nivell: 4 }, m: T({ nivellInicial: 4 }), e: { temporada: { x: 1 } } }), { ev: { s1: "gap" }, temporada: { x: 1, baixa: true } });
  const ja = { temporada: { baixa: true, x: 1 } };
  const out = fa(pla("embranzida"), { r: { score: 0.5 }, a: { ...SET, nivell: 4 }, m: T({ nivellInicial: 4 }), e: ja });
  assert.deepStrictEqual(out, { temporada: { baixa: true, x: 1 }, ev: { s1: "gap" } });
  assert.strictEqual(out.temporada, ja.temporada, "ja hi era: res no es copia");
  assert.deepStrictEqual(Object.keys(fa(pla("embranzida"), { r: { score: 0.5 }, a: { ...SET, nivell: 4 }, m: T({ nivellInicial: 4 }) })), ["ev", "temporada"]);
});

check("un resultat que diu l'alumne: l'evidència passa a ser hipòtesi", () => {
  const alumne = { font: "alumne" };
  const h = (e, extra) => fa(extra && extra.n ? extra.n : { type: "activity" }, { e, res: alumne, ...(extra || {}) });
  assert.deepStrictEqual(h({ ev: { a: "ok", b: "gap", c: "learn", d: "hold", f: "gapx" } }), { hyp: { a: "claims", b: "suspect", c: "claims", d: "claims", f: "suspect" } });
  assert.deepStrictEqual(h({ ev: { a: "ok" }, hyp: { z: "suspect" }, tomorrow: "x" }), { hyp: { z: "suspect", a: "claims" }, tomorrow: "x" });
  assert.deepStrictEqual(h({ tomorrow: "x" }), { tomorrow: "x" });
  assert.deepStrictEqual(h(undefined), {}, "sense efectes: un objecte buit");
  assert.deepStrictEqual(fa(pla("practica"), { res: alumne, r: { score: 0.9 } }), { hyp: { s1: "claims" } }, "després de la nota del set");
  assert.deepStrictEqual(fa(pla("practica"), { res: alumne, r: { score: 0.1 } }), { hyp: { s1: "suspect" } });
  assert.deepStrictEqual(fa(pla("practica"), { res: { font: "web" }, r: { score: 0.9 } }), { ev: { s1: "ok" } }, "un web no és l'alumne");
  assert.deepStrictEqual(fa(pla("embranzida"), { res: alumne, r: { score: 0.5 }, a: { ...SET, nivell: 4 }, m: { temporada: { nivellInicial: 4 } } }), { hyp: { s1: "suspect" }, temporada: { baixa: false } }, "el que diu l'alumne no baixa cap nivell");
  assert.deepStrictEqual(fa(pla("comprova"), { res: alumne, r: { score: 0 }, e: { temporada: { comprova: "desvia" } } }).temporada, { comprova: "be" }, "ni comença cap desviament");
  assert.strictEqual("temporada" in fa(pla("mRepas"), { res: alumne, r: { score: 0 }, e: { temporada: { acabat: false } } }), false, "ni treu el «tema acabat»");
});

check("capítol 0 i final de temporada: el nivell que ha arribat la prova", () => {
  const z = (e, o = {}) => fa({ type: "activity" }, { e, ...o });
  assert.deepStrictEqual(z({ temporada: { zero: "prova" } }, { r: { nivell: 3 } }), { temporada: { zero: 3 } });
  assert.deepStrictEqual(z({ temporada: { zero: "prova" } }, { r: { nivell: 0 } }), { temporada: { zero: 0 } });
  assert.deepStrictEqual(z({ temporada: { zero: "prova" } }, { r: {} }), { temporada: { zero: 0 } }, "sense nivell");
  assert.deepStrictEqual(z({ temporada: { zero: "prova" } }, { r: { nivell: "3" } }), { temporada: { zero: 0 } });
  assert.deepStrictEqual(z({ temporada: { zero: "prova" } }, { r: { nivell: 2.5 } }), { temporada: { zero: 0 } });
  assert.deepStrictEqual(z({ temporada: { zero: "prova", x: 1 }, tomorrow: "t" }, { r: { nivell: 3 } }), { temporada: { zero: 3 }, tomorrow: "t" }, "la temporada es reemplaça sencera");
  assert.deepStrictEqual(z({ temporada: { zero: 2 } }, { r: { nivell: 3 } }), { temporada: { zero: 2 } }, "un nombre ja posat");
  assert.deepStrictEqual(z({ temporada: { zero: "altra" } }, { r: { nivell: 3 } }), { temporada: { zero: "altra" } });
  assert.deepStrictEqual(z({ temporada: { zero: "prova" } }, { r: { nivell: 3 }, res: { font: "alumne" } }), { temporada: { zero: 3 } }, "el zero no distingeix qui ho diu");
  assert.deepStrictEqual(z({ temporada: { final: "prova" } }, { r: { nivell: 5 } }), { temporada: { final: 5 } });
  assert.deepStrictEqual(z({ temporada: { final: "prova" } }, { r: { nivell: 0 } }), { temporada: { final: 0 } });
  assert.deepStrictEqual(z({ temporada: { final: "prova" } }, { r: {} }), { temporada: { final: 0 } });
  assert.deepStrictEqual(z({ temporada: { final: "prova" } }, { r: { nivell: 4.5 } }), { temporada: { final: 0 } });
  assert.deepStrictEqual(z({ temporada: { final: "prova" } }, { r: { nivell: 5 }, res: { font: "alumne" } }), { temporada: { final: null } }, "el que diu l'alumne no val");
  assert.deepStrictEqual(z({ temporada: { final: "prova", x: 1 } }, { r: { nivell: 5 } }), { temporada: { final: 5 } }, "la temporada es reemplaça sencera");
  assert.deepStrictEqual(z({ temporada: { final: "altra" } }, { r: { nivell: 5 } }), { temporada: { final: "altra" } });
  assert.deepStrictEqual(z({ temporada: { zero: "prova", final: "prova" } }, { r: { nivell: 3 } }), { temporada: { zero: 3 } }, "el primer ho deixa en un sol camp");
  assert.deepStrictEqual(z({ temporada: { baixa: true } }, { r: { nivell: 3 } }), { temporada: { baixa: true } });
  assert.deepStrictEqual(z({ tomorrow: "x" }, { r: { nivell: 3 } }), { tomorrow: "x" });
  assert.strictEqual(z(undefined, { r: { nivell: 3 } }), undefined);
  assert.strictEqual(z({ temporada: null }, { r: { nivell: 3 } }).temporada, null);
  // after the set's own evidence
  assert.deepStrictEqual(fa(pla("practica"), { e: { temporada: { zero: "prova" } }, r: { score: 1, nivell: 2 } }), { temporada: { zero: 2 }, ev: { s1: "ok" } });
});

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exitCode = 1;
} else console.log("Efectes dels resultats correctes: nota del set, repassos, opcions, baixa, hipòtesi, capítol 0 i final.");
