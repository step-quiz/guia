# operacions × Maryam: «Percentatges» — what the guia needs from `operacions`

**Audience:** a cold-start Claude working in the `step-quiz/operacions` repository (David's own session).
Talk to David in Catalan; every student-facing text is Catalan; this file is English.
**Ground truth:** the code of `operacions` `main`. Read `CLAUDE.md`, `docs/pissarra/MOTOR.md` (§3–§6) and
`docs/pissarra/STATE.md` before writing code. If this file and the code disagree, the code wins: tell David.

---

## 0. Context in five lines

- `guia` (Maryam, `guia.step-quiz.net`) is the students' daily entry point. It opens sibling pages in a new tab with
  `?guia=<token>` and reads the result back (`#r1.<app>.<base64url>` or `postMessage {tipus:"guia-retorn", r1}`).
  The return protocol is `js/guia.js` here, frozen by `tests/contracte-guia.json` (byte copy of guia's; do not edit).
- The new topic «Percentatges» is a ladder of **7 steps** (David's decisions, artifact «Maryam · Estratègia de
  Percentatges»). Each step has an activity that returns results and, where there is one, a «Mira com es resol»
  (`resolucio.html?activitat=…&nivell=…`, scenario B) that Maryam opens before the first set of the step.
- Every change for Maryam lives **behind `?guia=`**: without that parameter each page behaves exactly as before.
- The other agent's branch `claude/wizardly-ptolemy-bt2c7h` adds `?tipus=part` and `?tipus=preu` to
  `percentatges.html` and remaps resolucio levels (3 = `inversPreu`, 4 = `inversPart`). Wait for it to be on `main`
  before touching `js/percentatges/` or `js/resolucio/activitats.js`, or rebase on it.

| Step | Activity (Maryam opens it with `&guia=…`) | «Mira com es resol» |
|---|---|---|
| 1 | `fraccio-decimal-percentatge.html?modalitat=b&nivell=2` | **missing → Part A (David builds it)** |
| 2 | `percentatges.html?tipus=calcul&nivell=2` | `resolucio.html?activitat=percentatges&nivell=1` |
| 3 | `percentatges.html?tipus=variacio&nivell=2` | `…&nivell=2` |
| 4 | `percentatges.html?tipus=part` | `…&nivell=4` |
| 5 | `percentatges.html?tipus=preu` | `…&nivell=3` |
| 6 | `percentatges.html?tipus=encadenats` | `…&nivell=5` |
| 7 | repas Full 6, block `aplicacions_percentatge` | — |

---

## Part A — «Mira com es resol» for step 1: «Fracció, decimal i percentatge» (David, decision C2)

### A.1 What the board must teach

The activity (`js/fraccio-decimal-percentatge/`) gives one of four representations of a rational `v = [n, d]` —
fraction, decimal, percentage or drawing (only when `d ≤ 12`) — and asks for the other three. The board shows the
same task solved, one idea per step, every line true (MOTOR.md §5). **The audience is 2n ESO** (`pct.concepte` is a
2eso skill), so §5 rule 7 applies: at most 2–3 symbols move in a step, one short caption per step.

The central move, and the reason David wants this board (decision D1): **a percentage is hundredths**.
`4 % = 4/100 = 0,04` — the comma moves two places — and never `0,4`. Every exercise whose given or wanted column is
the percentage must make that move visible (the two digits travelling, or a «÷ 100» / «· 100» step with its
«Vull més detall»).

Suggested script for each given column (choose the order of the three targets so that each line follows from one
already written):

| Given | Lines (each one a step) |
|---|---|
| fraction `3/8` | `3/8 = 3 : 8 = 0,375` (detail: the division, or amplifying to a power of 10 when `d` divides one: `3/8 = 375/1000`) → `0,375 = 0,375 · 100 % = 37,5 %` (the comma moves two places) → drawing (if `d ≤ 12`): 8 parts, 3 painted |
| decimal `0,375` | `0,375 = 375/1000` (as many zeros as decimals) → simplify (detail: gcd, both divisions) `= 3/8` → `37,5 %` → drawing |
| percentage `37,5 %` | `37,5 % = 37,5/100` → `= 0,375` (comma two places left: **the ÷100 line**) → `= 375/1000 = 3/8` |
| drawing | count: `3` painted of `8` → `3/8` → as «fraction» |

Levels: mirror the activity's (`generaNombreFD(nivell)`), so «Ara fes-ho tu» keeps the level:

| Board level | Activity level | Numbers |
|---|---|---|
| 1 | 1 | reference fractions (1/2, 1/4, 3/4, 1/5, …, 9/10) |
| 2 | 2 | **any exact decimal, also > 100 % and < 1 %** — this is the one Maryam opens (C3: `nivell=2`) |
| 3 | 3 | periodic decimals (optional: Maryam does not use it; needs periodic notation in `textPla`, see A.5) |

At level 2 make sure the exercises include, across seeds, a percentage < 10 % with one significant digit
(`4 %`, `0,5 %`): it is exactly the case of the ÷100 error (D1).

### A.2 The procedure: `js/fraccio-decimal-percentatge/resolucio.js`

Pure module (no DOM), exported under a **unique name**, e.g. `ResolucioFD` (`tests/harness.js` loads every module in
one scope; two `Resolucio` would clash — see the list of `Resolucio??` names in `activitats.js`). Interface
(MOTOR.md §4):

```js
export const ResolucioFD = (() => {
    const NIVELLS = Object.freeze([1, 2, 3]);           // or [1, 2] if level 3 is left out
    function exercici(nivell = 2) {                     // a new exercise, seeded by resolucio.js (llavor.js)
        const n = Math.min(Math.max(Number(nivell) || 2, 1), NIVELLS.length);
        const v = generaNombreFD(n);                    // the activity's own generator
        const donada = /* pick among fraccio | decimal | percentatge | dibuix (only if figuraFD(v)) */;
        return { nivell: n, v, donada };
    }
    function passos(ex, { oberts = new Set() } = {}) { /* guio(files) + historial(g, { pinta, oberts, objectiu: true }) */ }
    const files = () => 1;                              // or more rows if the drawing is a row of its own
    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
```

- Randomness only through `js/utils.js` (`pick`, `randInt`): `resolucio.js` wraps `exercici()` and `passos()` with
  `ambLlavor()` so `&exercici=<n>` reproduces the exercise; no state between exercises (`tests/llavor.test.js`).
- Reuse the activity's maths: `generaNombreFD`, `valorsFD`, `texDecimalFD`, `percentFD`, `figuraFD`
  (`math-engine.js`), `racional`, `expansioDecimal` (`js/algebra/racionals.js`), `svgFiguraFraccio`
  (`js/passos/figura-fraccio.js`) for the drawing row (an `<svg …>` row cross-fades; its `<text data-k>` travel).
- Captions in second person singular («Divideix 3 entre 8.», «Multiplica per 100: la coma es mou dos llocs a la
  dreta.»); never «calculem/fem/tenim» (the tests reject it). Student texts go to David for review.
- Step 1 should state the exercise («Escriu 0,375 com a fracció, com a percentatge i amb un dibuix.»); if it does
  not, give the registry entry a `mostra(ex)` (A.3) so the portal and the level dropdown have a sample.

### A.3 Register it: `js/resolucio/activitats.js`

```js
'fraccio-decimal-percentatge': Object.freeze({
    tema: 'nombres',
    nom: 'Fracció, decimal i percentatge',
    frase: '…',                                         // David's text (portal tooltip)
    pagina: 'fraccio-decimal-percentatge.html',
    nivells: Object.freeze([
        [1, 'Fraccions de referència'],
        [2, 'Decimals exactes'],
        [3, 'Decimals periòdics'],
    ]),
    // «Ara fes-ho tu»: the same level; modalitat=b (writing) is what Maryam practises
    enllac: nivell => `fraccio-decimal-percentatge.html?modalitat=b&nivell=${nivell}`,
    carrega: () => import('../fraccio-decimal-percentatge/resolucio.js').then(m => m.ResolucioFD),
}),
```

Add `ResolucioFD` to the list of exported names in the header comment. Nothing else lists the boards: the portal,
`tests/check-repo.js` §9 and `tests/pissarra.test.js` §6 pick it up (page and procedure exist, registry complete,
each level's sample renders in KaTeX).

### A.4 The link from the activity (scenario A → B)

In `js/fraccio-decimal-percentatge/fraccio-decimal-percentatge.js`, `generaPregunta`, as `percentatges.js` does:

```js
generaPregunta({ nivell }) {
    const pregunta = generaPreguntaFD(nivell, MODALITAT);
    const n = Math.min(3, Math.max(1, nivell || 1));
    pregunta.enllac = { href: `resolucio.html?activitat=fraccio-decimal-percentatge&nivell=${n}`, text: TEXTOS_FD.enllac };
    return pregunta;
},
```

with `TEXTOS_FD.enllac` in the style of `TEXTOS_PE.enllac` («Mira com es resol un problema com aquest ↗»; David reviews the text). `joc-passos.js` draws it under the
question (new tab). Check what `nivell` is in progressive mode (`?nivell=0` or absent) and clamp it.

### A.5 Guia mode: nothing to build

`resolucio.js` already handles `?guia=<token>` for every registered activity: `body.mode-guia`, one example of
the level asked, no «← Resolucions», level dropdown, «Ara fes-ho tu», «Projectar», «Un altre exercici» or «Ara
busca l'errada», and «Torna a la Maryam» (`js/guia.js` `botoTornada`) half a second after the last step's animation.
The return carries no questions; Maryam reads it as «Ja ho he vist». **Do not change `js/guia.js` or the contract.**
Check it by hand: `resolucio.html?activitat=fraccio-decimal-percentatge&nivell=2&guia=ABCD1234` (any token
`js/guia-pur.js` `testimoniValid` accepts: 8 characters 0-9 A-Z).

### A.6 Tests

1. `tests/fraccio-decimal-percentatge-pissarra.test.js` with the common battery `tests/pissarra-activitat.js`
   `provaActivitat(nom, opcions)` (model: `tests/percentatges-pissarra.test.js`): load the modules with
   `loadModule([...], { seed })`, generate thousands of exercises of every level and every given column, and give a
   `veritat(linia, ex)` that is **independent of the procedure**: parse the row with `textPla` (`js/pissarra/comprova.js`)
   and check with BigInt rationals that every `a = b = c` chain equals `v` (a percentage `p %` counts as `p/100`).
   Also: KaTeX renders every row, captions in second person, the last step has `final`, every detail view passes
   `comprovaDetall`. Register the file in `tests/run-all.js`.
2. If level 3 is kept, `textPla` must read the periodic notation the procedure writes (`0,\overline{3}`); a TeX
   command `textPla` does not know makes the test fail on purpose — extend it with its own unit test.
3. Browser (`tests/navegador/prova-pissarra.js`, Playwright): the scenario-B checks iterate over the registry; run
   them and check the new board at 1366×700 and 375×740, with and without `&guia=`.
4. `node tests/run-all.js`, ESLint and Prettier as in `CLAUDE.md` (all green), then a ZIP for David.

### A.7 Tell the guia when it is live

When `resolucio.html?activitat=fraccio-decimal-percentatge&nivell=2` works on `step-quiz.net`, the guia adds the
resource `op.resolucio.fdp2` (content/resources.json) and step 1 uses it. Until then step 1 simply has no «Mira com
es resol» (the guia's plan already allows a step without one).

---

## Part B — what the guia session will change in `operacions` (one ZIP, independent of Part A)

For coordination only: **David's session does not do this**. The guia session (Claude in `step-quiz/guia`) will
deliver it as an `operacions` ZIP **after the other agent's branch is on `main`**, and after showing David the plan.
Files it will touch, so Part A can avoid them: `percentatges.html`, `js/percentatges/{percentatges,math-engine,
errors,strings}.js`, a new `js/percentatges/prova-nivell.js`, `tests/percentatges.test.js` (new sections appended
**after** §3: the seeded RNG 2026 must not be consumed earlier), a new `tests/percentatges-prova.test.js`. Part A
touches `js/fraccio-decimal-percentatge/`, `js/resolucio/activitats.js` and its own test: no overlap except the
registry, where both only add lines.

1. **Level test** `percentatges.html?prova=nivell&guia=…` (decision B1, David: «la prova de nivell NO pot tenir 12
   problemes»): at most **4 problems**, one each of steps 2, 3, 5, 6 (`calcul`, `variacio`, `preu`, `encadenats`),
   easiest first, and a button «Aquest no el sé» that ends the test at once. Modelled on
   `js/equacions/prova-nivell.js` (`PER_NIVELL`, `continua`, `assolit`): `acabaPregunta(…, { darrera })`,
   `marcaPregunta` (`js/guia.js`), `body.prova-maryam`. A wrong answer also ends it (one problem per step: a miss is
   the stop). Each returned question carries its step, so the guia places the student; the guia's chapter 1 then
   repeats the last step passed.
2. **Micro-activity «percentatge → decimal → índex»** (decision D1), Maryam-only (`?tipus=decimal&guia=…`, not listed
   on `index.html`): short questions `4 % = ?` (→ `0,04`), `augmentar un 4 %: × ?` (→ `1,04`), `rebaixar un 4 %:
   × ?` (→ `0,96`), and back (`× 1,07` → `+7 %`). Distractors are the ÷100 errors (`0,4`, `1,4`, `0,6`).
3. **«Almenys un % d'una xifra»** (decision C3): in guia mode, every set of `calcul` and `variacio` at `nivell=2`
   contains at least one percentage of one digit (`4 %`, `8 %`).
4. **The ÷100 error code** (decision D4): a distractor-diagnosed `errorType` for the factor written without the
   hundredths (`× 1,4` for +4 %, `× 0,6` for −4 %), next to the existing `DECIMAL_5` (`5 % = 0,5`), so the guia can
   map both onto one ÷100 code. `anotaError` (`js/guia.js`) already sends every `errorType` back.
5. Tests for each point, the contract file untouched, `run-all`, ESLint, Prettier.
