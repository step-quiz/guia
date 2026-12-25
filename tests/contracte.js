// Tests of the contract with the sibling sites (ARCHITECTURE.md §7.5): tests/contracte-guia.json is what
// scripts/contracte.mjs computes with guia's code now, and every vector holds for guia's own reader, clock, «ben
// feta» and level test. operacions and repas run the same file against their own copies. Run by tests/run-all.js.
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const load = (f) => import(pathToFileURL(path.join(ROOT, f)).href);

module.exports = (async () => {
  const G = await load("scripts/contracte.mjs");
  const T = await load("js/io/retorn.js");
  const { creaRellotge } = await load("js/io/rellotge.js");
  const { nivellDeProva } = await load("js/engine/temporada.js");
  const { WEBS, GUIA, MIRALL } = await load("js/webs.js");
  const { ORIGENS } = await load("js/pestanyes.js");
  const errors = [];
  const check = (name, fn) => {
    try {
      fn();
    } catch (e) {
      errors.push(`${name}: ${e.message}`);
    }
  };
  const fitxer = fs.readFileSync(G.FITXER, "utf8");
  const c = JSON.parse(fitxer);

  check("el fitxer és el que dona el codi d'ara", () => {
    assert.ok(
      fitxer === G.text(c) && JSON.stringify(c) === JSON.stringify(JSON.parse(G.text(c))),
      "tests/contracte-guia.json has been edited by hand"
    );
  });
  const ara = await G.genera();
  check("i el codi d'ara dona el fitxer", () =>
    assert.ok(
      G.text(ara) === fitxer,
      "guia's code no longer gives tests/contracte-guia.json: run `node scripts/contracte.mjs`, then copy the " +
        "file to operacions and repas (tests/contracte-guia.json)"
    )
  );

  for (const r of c.rellotges)
    check(`rellotge: ${r.nom}`, () => {
      const k = creaRellotge(r.inici, r.visible);
      for (const [op, t, ...a] of r.passos) {
        if (op === "toca") k.toca(t);
        else if (op === "visible") k.visible(t, a[0]);
        else if (op === "toques") for (let i = 0; i < a[1]; i++) k.toca(t + i * a[0]);
        else if (op === "foto") assert.deepStrictEqual(k.foto(t), a[0], `foto at ${t}`);
        else throw new Error(`unknown step ${op}`);
      }
    });

  for (const r of c.retorns)
    check(`retorn: ${r.nom}`, () => {
      assert.strictEqual(T.escriu("operacions", r.dades), `#r1.operacions.${r.base64url}`);
      for (const app of T.APPS) assert.deepStrictEqual(T.llegeix(`#r1.${app}.${r.base64url}`), { app, ...r.lectura });
    });
  for (const r of c.rebutjats)
    check(`rebutjat: ${r.nom}`, () => assert.deepStrictEqual(T.llegeix(`#r1.repas.${r.base64url}`), { error: r.error }));

  check("els testimonis", () => {
    const amb = (tk) => T.llegeix(T.escriu("operacions", { ...c.retorns[0].dades, tk }));
    for (const tk of c.testimonis.valids) assert.ok(!amb(tk).error, tk);
    for (const tk of c.testimonis.invalids) assert.strictEqual(amb(tk).error, "token", String(tk));
  });

  check("la confiança en la paraula: el text de l'adreça", () => {
    for (const { text, paraula: p } of c.paraules) assert.strictEqual(text, [p.a, p.b, p.dites, p.certes, p.mitges].join("_"));
  });

  check("«ben feta» i la prova de nivell", () => {
    for (const b of c.bona) assert.strictEqual(!!T.bona(b.pregunta), b.bona, JSON.stringify(b.pregunta));
    for (const p of c.proves)
      assert.strictEqual(nivellDeProva(p.preguntes.map((q) => ({ ...q, bona: !!T.bona(q) }))), p.nivell, p.nom);
    const k = c.constants;
    assert.strictEqual(k.PROVA_NIVELLS * k.PROVA_PER_NIVELL + k.PROVA_RESERVA, k.PROVA_PREGUNTES); // + the spare (version 101)
  });

  // what the siblings send must reach a Maryam that hears it: each sibling that returns, from its own host and from the
  // GitHub copy, to the Maryam of that domain, whose ORIGENS accept that origin for that app
  check("on envien els germans, la Maryam els escolta", () => {
    const per = new Map(c.mirall.map((v) => [v.host, v]));
    for (const w of WEBS.filter((x) => x.retorna)) {
      const casa = per.get(new URL(w.origen).hostname);
      assert.ok(casa, `${w.app}: cap vector per a ${w.origen}`);
      assert.deepStrictEqual([casa.desti, casa.origen], [GUIA.origen + "/", GUIA.origen], `${w.app}: des de casa seva`);
      assert.ok((ORIGENS[w.origen] || []).includes(w.app), `${w.app}: la Maryam no escolta ${w.origen}`);
      if (!w.mirall) continue;
      const copia = per.get(MIRALL);
      assert.ok(copia && w.mirall.startsWith("https://" + MIRALL + "/"), `${w.app}: la còpia de GitHub`);
      assert.deepStrictEqual([copia.desti, copia.origen], [GUIA.mirall + "/", new URL(GUIA.mirall).origin]);
      assert.ok((ORIGENS["https://" + MIRALL] || []).includes(w.app), `${w.app}: la Maryam de GitHub no l'escolta`);
    }
    for (const v of c.mirall) if (v.host !== MIRALL) assert.strictEqual(v.desti, GUIA.origen + "/", `${v.host}: a guia.step-quiz.net`);
  });

  if (errors.length) {
    console.error(errors.map((e) => "✗ contracte: " + e).join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      `Contracte amb els germans: ${c.rellotges.length} rellotges, ${c.retorns.length} retorns, ` +
        `${c.rebutjats.length} rebutjats, ${c.proves.length} proves de nivell (tests/contracte-guia.json al dia).`
    );
})();
