# AUDIT-v140 — guia («Maryam») + operacions + repas: findings, simulation of the committed insecure student, proposals

**Audience.** The Claude session that maintains `step-quiz/guia` (author of CHANGELOG v101–v140). You know the code; this
file adds only what an external audit found on 2026-12-21 (evening, after v140). Talk to David in Catalan; this file is
English on purpose (his rule for `.md`). The code is ground truth: every claim cites `file:line` at the HEADs of §1.1;
re-check before acting.

**Status: proposals only.** No file of any repository was changed. David answers in the review artifact (§1.4).
Implement only what he approves, one step per ZIP, with the usual gate (CLAUDE.md, PLAN.md §1–§2).

---

## 0. TL;DR

1. **Engineering quality is high.** guia: full tier 38/38 green as the upload gate runs it (`CAPITOLS_RAPID=1`), golden
   6 064 sessions byte-identical, ESLint 0 errors (60 warnings). Strict CSP, pure engine, strict return parsing.
   No correctness bug found in `js/engine/`.
2. **David's question** («el possible progrés d'un alumne amb dificultats i inseguretat, però amb el compromís de
   treballar i d'enviar regularment codis al professor») was answered by simulation on the real v140 engine
   (`tools/aran` harness, new persona **Aran-6**, N = 40 per persona, 2027-01-11 → 2027-06-18). Commitment halves
   Maryam's path time (level 2 at a median 23 days vs 47.5 for Aran-4; level 3 at 60 vs 109). Three structural brakes:
   - **Quiet-day lock-in.** «Ho he trobat massa difícil» → `diaTranquil` for 14 days; the close is weekly
     (`VALORACIO_DIES` = 7) → the insecure student is permanently in quiet mode: `seguent` 0.078/session vs 0.301 with
     an honest close; level 4 reached in the term by 17 % vs 57 %. A data-driven exit (ALT4) restores most of it (47 %).
   - **Season churn.** One chapter a day ⇒ a 6/9-chapter season every ≈ 11 days ⇒ 13.5 seasons, 12.5 final tests
     (≈ 10 active minutes each, after choosing 30–45) and 5.8 «sense novetats» closes per term; the effort strip resets
     with every season.
   - **The teacher only sees deficits.** With per-equation `nivell` (as operacions sends it), the student is in «Per a
     dilluns» on 56 % of Fridays, always as «Encallat…», never for constancy. `encallatNivell` is day-blind and, for a
     progressing student, 18 % of its lines name a level Maryam already counts as known.
3. **Tested and rejected:** relaxing the mastery rule (practice sets at 60–79 % → `learn` instead of `gap`). Faster path,
   but Maryam ends believing 3.0 levels against 1.57 real, and «Ho deixem per avui» rises to 0.40/session. Keep
   `valorDelSet` (`js/engine/conversation.js:945–951`) as it is.
4. **Live walk** (guia.step-quiz.net v140): red «Intents esgotats» on a non-final failed question of the level test;
   silent clear on a non-catalogued wrong answer (`operacions/js/equacions/equacions.js:416–417`); the operacions home
   link (`a.home-icon-link`) is live inside Maryam's layer; `resolucio.html` loads a CC badge from `licensebuttons.net`.
5. **20 proposals**, ids P1–P3, A1–A3, D1–D3, I1–I4, C1–C5, E1–E2 (§6), mirrored 1:1 in the review artifact.

---

## 1. Scope and method

### 1.1 Snapshot

| repo | HEAD | committed (UTC) | note |
|---|---|---|---|
| guia | `c46d9a7` | 2026-12-21 20:51 | page version 140 (`js/versio.js`) |
| operacions | `9cc23fd` | 2026-12-21 10:38 | equals `guia/vendor/operacions/ORIGEN.txt` |
| repas | `3190f29` | 2026-12-19 15:02 | |

Shallow clones. Node 22.23.5, Python 3, Chromium 158 (Playwright for Python). Live site: cloud Chromium, fresh profile.

### 1.2 What was read

guia: CLAUDE.md, README, HANDOUT, PLAN, ARCHITECTURE and the annexes `learner-model-series.md`,
`learner-model-chapters.md`, `learner-model-memory.md`, `continuation-code.md`, `learner-model-analyser.md`,
`engine-decisions.md`; `docs/REVISIO-PROPOSTES.md`, `docs/FASE2-GENER.md`, `tools/aran/README.md`. Code:
`js/engine/{mastery,model,base,passos,desviacions,repas,franja,temps}.js`, `conversation.js` (retorn, ajuntaPreguntes,
valorDelSet, efectesDe), `js/analisi/informe.js` (informe, perADilluns, encallatNivell), `js/io/codiric.js`,
`js/vistes.js` (benvinguda, vistaFinal), `js/ui/screen.js`, `js/ui/franja.js`, `js/simulacio/{persones,aran}.js`,
`tools/aran/aran.mjs`, `_headers`, `content/dialogs/capitol.json` (node texts). operacions: CLAUDE.md, COM-TREBALLAR.md,
PENDING.md, `js/guia.js`, `js/guia-pur.js`, `js/equacions/equacions.js`, `css/shared.css`, `equacions.html`,
`resolucio.html`, `tests/run-all.js`. repas: CLAUDE.md, `docs/HANDOVER.md`, `js/guia.js` header, `tests/executa.sh`.

### 1.3 Not done

Lint of operacions and repas; the full operacions browser suites (§2.3); `npm run a-ma` in guia; device checks (screen
reader, real phone). No real student data exists: every persona number is invented (same caveat as the header of
`js/simulacio/persones.js`).

### 1.4 The review artifact (where David answers)

- Title «Maryam · Auditoria v140», https://claude.ai/artifact/6xETeWEypXiV6p5TDBhaCq, slug
  `3033e533-5d8c-4fdd-a916-8c00630fa632` (David's, private). Hand-built page, capability `{db: {}}` (default rules).
- db: `respostes/<id>` = `{decisio: "si"|"no"|"despres"|"parlem"|null, comentari: string, quan: ISO string}` written
  by the page; `replica/<id>` = `{text: string}` written by Claude with `db_write`, rendered under the point as plain
  text (`textContent`). Ids: `P1 P2 P3 A1 A2 A3 D1 D2 D3 I1 I2 I3 I4 C1 C2 C3 C4 C5 E1 E2`.
- The page also holds the headline, 4 key figures, persona cards, three weekly charts, the metrics table, the audit table
  and the method note, all in Catalan. «Copia les respostes» exports every answer as text (fallback when the db is
  unavailable).
- Checked before handing over: `read_declaration` → `{db: {}}`; `db_list respostes|replica` → empty; a probe `set` +
  `delete` of `replica/_prova` succeeded. Page logic tested with a stubbed `window.claude` (Playwright): writes, toggling
  a decision off (→ `null`), 900 ms debounce on comments plus flush on blur, counter, «Sense resposta» filter, replica
  rendered as text (HTML not interpreted), `use("db")` → `null` and no `window.claude` (banner + local-only mode),
  `set` rejecting `invalid_argument`, light/dark, 390 px wide (no horizontal overflow). The script never names an
  identifier `claude` (`window["claude"]` only).
- On «Revisa artifact»: `db_list` both collections; answer every point in `replica/<id>` (one `db_write` at a time,
  `ifVersion` on existing docs); do what David approved, in the order of §8; any new student or teacher sentence goes to
  a sentence-by-sentence review artifact first; record decisions as usual (CHANGELOG, HANDOUT, PLAN, `docs/temes/` when
  a topic is touched). At the time of writing, no answer is stored yet.

---

## 2. Verification results

### 2.1 guia tests

- `npm test` (fast tier): 35 of 38, all ✓, ≈ 10 s.
- `CAPITOLS_RAPID=1 npm run test:full`: `✓ Nivell COMPLET acabat: 38 tests (recorregut de capitols.mjs abreujat:
  CAPITOLS_RAPID)`, exit 0. It includes `Golden correcte: 6064 sessions de 292 inicis idèntiques byte a byte a la
  fixture (versió 134; nodes 81 of 86 visited)` and `Promeses correctes: 292 inicis, 30330 sessions`.
- In that mode `tests/capitols.mjs` prints `Capítols correctes: 0 camins … sense bucles`: the walk of every path is
  skipped (`tests/capitols.mjs:116–117`, `for (const minuts of process.env.CAPITOLS_RAPID ? [] : [15, 30, 45])`) but
  the success line at `:807` still asserts "no loops" (→ C1).

### 2.2 guia lint

`npx --yes eslint@9 .` → **0 errors, 60 warnings**: 37 `no-shadow`, 17 `no-use-before-define`, 6 `complexity`, the six
in tests: `tests/resources.js:13` (103), `tests/dialogs.js:82` (49) and `:155` (36), `tests/temes.js:64` (44) and
`:145` (40), `tests/promeses.mjs:127` (39). npm prints `eslint@9.39.5: This version is no longer supported` (→ C3).

Shadowing hazards in served code (→ C3):

| where | shadows | risk |
|---|---|---|
| `js/app.js:489` `const capa` (the festa `div`) | `let capa` at `js/app.js:267` (the open activity layer) | a later edit in that function that means the layer gets the festa div |
| `js/engine/passos.js:195` `const darrera` (in `PASSOS.exit`) | imported `darrera` from `base.js` (`passos.js:9`) | same name, different meaning (a done entry vs a function) |
| `js/app.js:635` `nova` | `js/app.js:134` | |
| `js/ui/dos.js:263` `html` | `js/ui/dos.js:7` | |
| `js/simulacio/enunciats.js:241` `signe` | `:61` | |
| `js/simulacio/pagina.js:483` `marca` | `:375` | |

`no-use-before-define` (hoisted functions/consts, harmless): `js/analisi/informe.js:41,54,136`, `js/app.js:241,242,620`,
`js/engine/conversation.js:504,949`, `js/engine/passos.js:79,84`, `js/ui/dosPantalla.js:71`, `js/ui/menu.js:65,83,99,108`.

### 2.3 operacions tests

- `node tests/run-all.js` ran for more than 25 minutes in the sandbox and was killed inside
  `tests/navegador/prova-pissarra.js` (≈ 66 of its 83 entries done): **3 364 ✓, 0 ✗** up to that point.
- Then, one by one: `tests/logaritmes-tria.test.js` 2/2; `js/derivades/run-tests.js` 351 ✓; `tests/docs_vs_codi.py`
  ok; the Maryam browser suites `tests/navegador/prova-guia.js` 13/13, `prova-nivell.js` 26/26,
  `prova-resolucio-guia.js` 16/16, `prova-percentatges-guia.js` 9/9.
- Not run: the rest of `prova-pissarra.js`, `prova-activitats.js`, `prova-mostres.js`,
  `prova-esvaiment-percentatges.js`, `prova-estudi-funcio.js`, `prova-binomial.js`, `prova-complexos-polar.js`,
  `prova-logaritmes.js`, `prova-logaritmes-equacions.js`, `prova-inequacions-no-lineals.js`.
- The browser suites request `licensebuttons.net` (refused by the sandbox proxy): the boards load a third-party image
  (→ C4).

### 2.4 repas tests

`pip install sympy`, `npm install --no-save jsdom`, `sh tests/executa.sh` → `✓ Tot en verd.`, exit 0. Skipped by
design: the checks against the `llibre` repository (not cloned beside it).

---

## 3. Live walk (guia.step-quiz.net, v140, fresh profile, 1040 × 992)

Path: «Sí, comencem» → «Un professor» → post-it «Equacions» → level test → 30 minuts → «Mira com es resol» → practice
card → menu.

| step | observed | note |
|---|---|---|
| greeting | three bubbles, «Sí, comencem» | fine |
| topics | six post-its; Sistemes hidden (`requereix`) | fine |
| test intro | «Et proposo unes quantes equacions. Si no et surten, no et preocupis. Només vull saber per on començar a ajudar.» → `https://step-quiz.net/equacions.html?prova=nivell&totaloperations=16&maxintents=2&totalsessions=1&guia=P3VP7836` | token visible in the address (accepted risk, §7) |
| Q1 `36 = 4x`, answered `32` twice | 1st wrong: **no message**, input cleared, attempts 2→1; 2nd wrong: **red «Intents esgotats»** + «Següent» | → A2, A1 |
| Q2 `−6 = −3x` (the spare), answered `−2` twice | 1st wrong: hint «Recorda: quan divideixis, aplica la regla dels signes.»; 2nd wrong ends the test: neutral «Ja està, gràcies!» + «Torna a la Maryam» | RESERVA_PROVA behaves as specified |
| inside the layer | the operacions home icon (`a.home-icon-link`, `operacions/equacions.html:254–260`, «Tornar a l'inici») is visible and active | → A3 |
| back in Maryam | no comment on the test; straight to «Quanta estona…»; header `Equacions · Sessió 1 de 6` | consistent with B1/B4 |
| p = 0 path | «Avui comencem un pas nou. En primer lloc, mira com es resol.» → `resolucio.html?activitat=equacions&nivell=1&formes=un-pas` (25 = 5x, 3 steps, «Torna a la Maryam» on the last) → «Molt bé, has vist un exemple de com es resol.» + «Ara tu resoldràs unes quantes equacions. Si no et surten no passa res: practicant és com s'aprèn.» | good; the board loads the CC badge from `licensebuttons.net` (→ C4) |
| progress bar | «Temps de feina d'avui · 1 de 30 min», mark «A partir d'aquí, la sessió ja compta com a capítol» | fine |
| menu | Dades (El meu codi, Carregar un codi, Canviar de tema, Començar de nou); Aparença (Color, Avatar, Auto/Clar/Fosc, switch «Estil MS-DOS 1988»); golden «力» and «Maryam» | «La meva evolució» is reachable only from the end screen (`js/ui/screen.js:179`, `veureExits`) |
| «力» | «力 (chikara) és un caràcter japonès que vol dir «força». 努力 (doryoku) vol dir «esforç» …» | fine |

---

## 4. Static audit

### 4.1 Keep (strengths)

- Pure, deterministic engine with the day and clock injected through `ctx`; golden traces and pinning fixtures
  (`tests/*-fixat.*`, `tests/fixtures/registre.json`); the three-repository contract as test vectors
  (`tests/contracte-guia.json`, run by operacions and repas too).
- Topics are data: 7 topics, guarded by `tests/temes.js`, `tests/temes-temporada.mjs`, `tests/coherencia.mjs`.
- Security for a static site: `_headers` CSP with script hashes, `object-src 'none'`, `base-uri 'none'`,
  `form-action 'none'`, a narrow `frame-src`; no inline handlers (`tests/ui.js`); escaping in the analyser; the CSV
  formula guard (`informe.js`, `csv`); strict return parsing (`js/io/retorn.js`), token-bound returns and a fixed
  destination in operacions (`js/guia-pur.js`, `destiDe`/`origenDe`); an 8 MB inflate cap, type validation and own-keys
  only in `js/io/codiric.js` (`descodificaRic`, `modelValid`).
- Privacy: no backend, no names in codes; the analyser keeps names in the teacher's browser.
- The pedagogy line shows in the data: exit set (`PASSOS.exit`), «Has millorat!» (`millora`), spaced review, `aLAtzar`,
  `embranzida`, `baixa`/`corregit`. Aran-6 ends 81 % of its sessions on a success.
- Scale for one term: a committed student's rich code is ≈ 1.9 k characters after week 1 and ≈ 7.4 k in June
  (simulated; no error tags or samples, so real codes are somewhat larger); model JSON ≈ 216 KB in memory at term end,
  ≈ 51 KB stored after `escurca`; `copia` ≈ 1.3 ms in Node.

### 4.2 Defects and hazards (each mapped to a proposal)

| # | where | what | → |
|---|---|---|---|
| 1 | `js/engine/passos.js:291–297`, `js/engine/conversation.js:436–437` | quiet-day lock-in for students who answer «massa difícil» at the weekly close | P1 |
| 2 | `js/engine/passos.js` `PASSOS.final`, `js/engine/tanca.js:77–91` | season churn for daily students (6/9 chapters ≈ 11 days); the final-test session lasts ≈ 10 active minutes | P2 |
| 3 | `js/engine/franja.js:9–10,14–23` | strip computed per season; full at chapter ≈ 4; reset by every new season | P3 |
| 4 | operacions `js/equacions/equacions.js:115–117` (comment), `js/seguent.js:72` | with `?guia=`, red «Intents esgotats» on every non-final failed test question and every failed set question | A1 |
| 5 | operacions `js/equacions/equacions.js:416–417` | a non-catalogued wrong answer → empty diagnosis, 200 ms shake, input cleared | A2 |
| 6 | operacions `css/shared.css:620–626` vs `equacions.html:254–260` (`.home-icon-link` in 55 pages) | escape link live inside Maryam's layer | A3 |
| 7 | `js/analisi/informe.js:863–948` (`perADilluns`) | no positive reason; `rapid` needs ≥ 85 % over ≥ 20 equations and a level gained | D1 |
| 8 | `js/analisi/informe.js:610–634` (`encallatNivell`, `ENCALLAT_EQUACIONS` = 10, `ENCALLAT_SEGUIDES` = 3) | day-blind; ignores whether the level is known | D2 |
| 9 | `docs/FASE2-GENER.md` §3 «Discarded — do not propose again: … D5 (a teacher's code sent to Maryam)» vs `docs/REVISIO-PROPOSTES.md` «Approved, still to do: 5. D1 teacher instruction codes `TE1.` / link `#e1.`» | the documents contradict each other; no teacher → student channel exists | D3 |
| 10 | `tests/capitols.mjs:116–117,807` | «0 camins … sense bucles» when the walk is skipped | C1 |
| 11 | `tools/aran/aran.mjs` `fesActivitat` (no `app`, no per-equation `nivell`); `:368` hard-codes an old wording of `T.aprenent` | the analyser's level signals are never exercised by the Monte-Carlo tool; traces show a sentence Maryam no longer says | C2 |
| 12 | `package.json` `lint` → `eslint@9` (unsupported); §2.2 shadowing | | C3 |
| 13 | operacions root `OPERACIONS-fraccions-maryam.zip` (tracked despite `.gitignore` `*.zip`, served by Cloudflare); `resolucio.html:113` and `index.html` load the CC badge from `licensebuttons.net` | | C4 |
| 14 | 908 KB of Markdown in guia; the cold-start read (HANDOUT 38.5 + CLAUDE 12 + PLAN 25.8 + ARCHITECTURE 12.9 KB) is 89 KB ≈ 25 k tokens; HANDOUT §0 holds 49 version entries | | C5 |

### 4.3 Repositories at a glance

| | guia | operacions | repas |
|---|---|---|---|
| JavaScript | 11 372 lines in 50 files under `js/` | 235 `.js` files under `js/` | 19 modules (5 048 lines) + 4.6 MB of generated `data/fullN.js` |
| Markdown | 908 KB (CHANGELOG 188 KB, OPTIMIZATION 93 KB, HANDOUT 38.5 KB) | 626 KB (PROJECTS-TECHNICAL-REFERENCE 170 KB, README 108 KB, CONTRIBUTING 77 KB) | 429 KB |
| notable | — | Batxillerat pages load Google Fonts (not pages Maryam opens) | `analitzador-repas.html` is 1.9 MB: line 1351 inlines the whole bank (≈ 1.68 MB) |

---

## 5. Simulation: the committed, insecure student with difficulties

### 5.1 Personas

All are built on **Aran-4** of `js/simulacio/persones.js` (p0 L1 .45 L2 .30 L3 .15 L4 .10 L5 .05 L6 .05 ENT .50 DIST .25
LLA .30; sostre L1 .85 L2 .75 L3 .60 L4 .45 L5 .30 L6 .25 ENT .85 DIST .60 LLA .60; lr .025, lrEx .04, ret .97, cons .12,
seg 40, `depen: {ENT: [L1, L2, L3]}`). Source: Appendix A.

| persona | from | differences |
|---|---|---|
| Aran-4 | repository | dies [1,3,5], assist .85, minuts 15 (.7) / 30 (.3), persisteix .7 |
| **Aran-6** | Aran-4 | dies [1..5], assist .95, minuts 30 (.7) / 45 (.3), persisteix 1, unaMes 0, noMira 0; triaDia «Un repàs»; problemes «Encara no»; close: avg ≥ .8 → «m'he bloquejat» .6 / «massa difícil» .4, else «massa difícil»; never «Necessito uns altres reptes» |
| Aran-6s | Aran-6 | honest close: ≥ .8 «M'ha anat bé», ≥ .5 «m'he bloquejat», else «massa difícil» |
| Aran-6q | Aran-6 | minuts 15 |
| Aran-6+ | Aran-6 | sostre L1 .92 L2 .90 L3 .85 L4 .80 L5 .70 L6 .60 ENT .92 DIST .85 LLA .85; lr .035, lrEx .06, ret .985, cons .2 |

### 5.2 Harness

- `tools/aran/aran.mjs` copied and patched (Appendix B): exports `Alumne`, `visita`, `vies`, `resumAlumne`; new
  `alumneFotos(nom, seed, onDay)` (= `alumne()` plus a per-day callback with `(day, st, al, sessions)`); returns carry
  `app` (`op.*` → `operacions`, `repas.*` → `repas`), and every `op.equacions.*` question carries `nivell` = the ladder
  level of its resource (what operacions does with `?guia=`, `marcaPregunta`, `js/equacions/equacions.js:199`). The
  student-side metrics are identical with and without this last patch (checked on every student metric of Aran-6 and
  Aran-6+); only the analyser's outputs change.
- Driver (Appendix C): N = 40 per persona, seeds `11·100000 + i`, term 2027-01-11 → 2027-06-18 (school days of
  `content/calendari.json`), engine through `GUIA=<checkout>`. On each Friday visit: `informe(copia(m), {R, errors,
  passos, skills, cal, pausaConversa, temes, avui: d})` and `perADilluns([{nom, inf}])` (a one-student class, so
  `absent` never fires), plus `nivellConegut`, the hidden real level and `pb` per family.
- Engine variants, each a copy of the checkout (diffs below):

```diff
# ALT1 — practice sets at 60–79 % are "learn", not "gap"   (js/engine/conversation.js, valorDelSet)
-  return score >= 0.8 ? "ok" : pas === "consolida" ? "learn" : "gap";
+  return score >= 0.8 ? "ok" : pas === "consolida" || score >= 0.6 - 1e-9 ? "learn" : "gap";

# ALT3 — no quiet day when the feeling's own session had ≥ 80 % of ≥ 5 questions   (js/engine/passos.js, diaTranquil)
-  return !!(dia && s && s.day && s.feeling === "dificil" && dies(s.day, dia) <= DIES_TRANQUIL);
+  if (!(dia && s && s.day && s.feeling === "dificil" && dies(s.day, dia) <= DIES_TRANQUIL)) return false;
+  const ps = (s.done || []).filter((d) => Array.isArray(d.preguntes) && !d.atzar).flatMap((d) => d.preguntes);
+  return !(ps.length >= 5 && ps.filter((p) => p.bona).length / ps.length >= 0.8);

# ALT4 — the quiet days end with the first LATER session that had a set ≥ 80 %   (js/engine/passos.js, diaTranquil)
-  return !!(dia && s && s.day && s.feeling === "dificil" && dies(s.day, dia) <= DIES_TRANQUIL);
+  if (!(dia && s && s.day && s.feeling === "dificil" && dies(s.day, dia) <= DIES_TRANQUIL)) return false;
+  const bona = (d) => Array.isArray(d.preguntes) && d.preguntes.length >= 3 && !d.atzar && !d.exit &&
+    d.preguntes.filter((p) => p.bona).length / d.preguntes.length >= 0.8 - 1e-9;
+  const despres = (model.sessions || []).filter((x) => x && x.day > s.day);
+  return !despres.some((x) => (x.done || []).some(bona));
```

### 5.3 Metric definitions

| metric | definition |
|---|---|
| `visites` | visits in the term (sessions, director's cuts included) |
| `minutsVisita`, `minutsSetmana` | active minutes per visit (`minutsActius`); `inf.temps.setmana` on Fridays (last 7 days) |
| `realFi`, `pbFi_Lk` | hidden real level at term end = highest n with pb(L1..Ln) ≥ 0.8; pb = p + (1 − p)·0.5·p (first or second attempt) |
| `maryamFi` | `nivellConegut(m, EQ, nivellPartida(t))` at term end: levels mastered by sets **or assumed by the test** |
| `dominaNk_dies_mediana`, `dominaNk_pct` | first calendar day (from 2027-01-11) on which `nivellConegut(m, EQ)` ≥ k (mastered by sets, any season); median over the students who got there; share who got there |
| `pctVisitesAmbSetOk` | visits with sets (not the level test, not at random, reviews and exit sets included) having ≥ 1 set ≥ 80 % |
| `pctVisitesAcabenBe` | visits whose last set is ≥ 80 %, or ended with `exitBe` |
| `ratxaSenseOk`, `…Max` | per student, longest run of visits with sets and none ≥ 80 %; mean and max |
| `temporades`, `acabades`, `acabadesSenseNovetats`, `diesTemporada` | seasons started; closed as `acabada`; of those with `novetats` empty; mean calendar length |
| `visitesProvaFinal`, `minutsVisitaProvaFinal` | visits showing `capitol:final`; their mean active minutes |
| `franjaPlenaCapitol` | chapters done in the season when `franja(m)` first reached 1 |
| `perVisita_<node>` | how often each `capitol.json` node was shown, per visit |
| `pctDivendresPerADilluns` | share of the student's Friday rows where `perADilluns` listed them |

### 5.4 Results (N = 40 per column; Aran-4/6/6s/6q/ALT1/ALT3/ALT4/6+ without per-equation `nivell`, which does not affect these numbers)

| metric | Aran-4 | Aran-6 | Aran-6s | Aran-6q | Aran-6 ALT1 | Aran-6 ALT3 | Aran-6 ALT4 | Aran-6+ |
|---|---|---|---|---|---|---|---|---|
| `visites` | 54 | 101.78 | 101.78 | 101.78 | 101.78 | 101.78 | 101.78 | 101.78 |
| `minutsVisita` | 15.23 | 22.91 | 25.23 | 12.93 | 25.27 | 23.39 | 25.08 | 25.29 |
| `minutsSetmana` | 39.27 | 107.42 | 118.41 | 60.58 | 118.51 | 109.6 | 117.57 | 118.45 |
| `realFi` | 1.6 | 2 | 2 | 1.95 | 1.57 | 2 | 2 | 5 |
| `maryamFi` | 2.1 | 2.7 | 2.9 | 2.75 | 3 | 2.42 | 2.48 | 5.5 |
| `pbFi_L1` | 0.86 | 0.89 | 0.87 | 0.87 | 0.83 | 0.88 | 0.88 | 0.93 |
| `pbFi_L2` | 0.8 | 0.84 | 0.84 | 0.83 | 0.82 | 0.84 | 0.84 | 0.93 |
| `pbFi_L3` | 0.65 | 0.72 | 0.72 | 0.71 | 0.72 | 0.72 | 0.72 | 0.9 |
| `dominaN1_dies_mediana` | 15 | 8 | 8 | 7 | 3.5 | 8 | 8 | 3.5 |
| `dominaN2_dies_mediana` | 47.5 | **23** | 16 | 24.5 | 14.5 | 23 | 16.5 | 12.5 |
| `dominaN3_pct` | 0.57 | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 |
| `dominaN3_dies_mediana` | 109 | **60** | 49 | 61.5 | 31 | 58.5 | 50 | 23.5 |
| `dominaN4_pct` | 0.0 | **0.17** | 0.57 | 0.23 | 0.8 | 0.15 | 0.47 | 1.0 |
| `dominaN4_dies_mediana` | — | 137 | 127 | 122 | 101.5 | 128 | 127 | 39 |
| `pctVisitesAmbSetOk` | 0.75 | 0.89 | 0.86 | 0.69 | 0.77 | 0.88 | 0.86 | 0.96 |
| `pctVisitesAcabenBe` | 0.72 | 0.81 | 0.81 | 0.82 | 0.8 | 0.81 | 0.78 | 0.91 |
| `pctPreguntesBones` | 0.65 | 0.68 | 0.65 | 0.65 | 0.61 | 0.67 | 0.65 | 0.78 |
| `ratxaSenseOk` (max) | 2.7 (6) | 2.15 (5) | 2.05 (5) | 4.12 (7) | 3.05 (6) | 2.02 (5) | 1.98 (4) | 1.18 (2) |
| `temporades` | 7.33 | 13.45 | 13.43 | 12.95 | 13.12 | 13.57 | 13.85 | 14.1 |
| `acabades` | 6.47 | 12.53 | 12.5 | 12.03 | 12.3 | 12.65 | 12.97 | 13.22 |
| `acabadesSenseNovetats` | 2.7 | 5.78 | 5 | 5.7 | 5.92 | 5.67 | 4.78 | 4.05 |
| `diesTemporada` | 20.48 | 10.72 | 10.79 | 11.21 | 11.07 | 10.64 | 10.41 | 10.09 |
| `visitesProvaFinal` | 6.5 | 12.5 | 12.5 | 12.0 | 12.3 | 12.7 | 13.0 | 13.2 |
| `minutsVisitaProvaFinal` | 8.33 | 10.4 | 10.5 | 9.69 | 9.89 | 10.24 | 10.47 | 15.75 |
| `franjaPlenaCapitol` | 6.25 | 4.42 | 4.22 | 7.38 | 4.17 | 4.42 | 4.17 | 4.62 |
| `perVisita_deixem` | 0.367 | 0.252 | 0.301 | 0.407 | 0.404 | 0.262 | 0.27 | 0.095 |
| `perVisita_be` | 0.43 | 0.576 | 0.512 | 0.328 | 0.432 | 0.573 | 0.541 | 0.75 |
| `perVisita_beSeguent` | 0.019 | 0.02 | 0.075 | 0 | 0.007 | 0.035 | 0.089 | 0.034 |
| `perVisita_provat` | 0.07 | 0.058 | 0.225 | 0 | 0.026 | 0.101 | 0.252 | 0.036 |
| `perVisita_seguent` | 0.089 | **0.078** | 0.301 | 0 | 0.033 | 0.136 | 0.342 | 0.07 |
| `perVisita_practica2` | 0.083 | 0.487 | 0.336 | 0.002 | 0.351 | 0.463 | 0.352 | 0.623 |
| `perVisita_reveure` | 0.427 | 0.42 | 0.449 | 0.409 | 0.558 | 0.425 | 0.423 | 0.256 |
| `perVisita_exitBe` | 0.351 | 0.36 | 0.398 | 0.44 | 0.427 | 0.371 | 0.363 | 0.215 |
| `perVisita_exitMal` | 0.035 | 0.042 | 0.049 | 0.06 | 0.086 | 0.042 | 0.058 | 0.017 |
| `perVisita_dades` | 0 | 0.02 | 0 | 0.027 | 0.009 | 0.021 | 0.009 | 0.042 |
| `perVisita_comprovaMal` | 0.022 | 0.022 | 0.026 | 0.025 | 0.017 | 0.019 | 0.026 | 0.01 |
| `perVisita_desvia` | 0.034 | 0.04 | 0.047 | 0.055 | 0.032 | 0.032 | 0.045 | 0.015 |
| `perVisita_embranzida` | 0.047 | 0.049 | 0.068 | 0.054 | 0.029 | 0.056 | 0.066 | 0.011 |
| `perVisita_repasBe` | 0.034 | 0.041 | 0.039 | 0.014 | 0.037 | 0.042 | 0.047 | 0.068 |
| `perVisita_repasMal` | 0.055 | 0.076 | 0.079 | 0.019 | 0.076 | 0.073 | 0.073 | 0.029 |
| `perVisita_final` | 0.12 | 0.123 | 0.123 | 0.118 | 0.121 | 0.124 | 0.127 | 0.13 |
| `perVisita_tancament` | 0.388 | 0.216 | 0.216 | 0.216 | 0.216 | 0.216 | 0.216 | 0.216 |
| `pctDivendresPerADilluns` (no `nivell`) | 0.26 | 0.17 | 0.34 | 0.34 | 0.28 | 0.2 | 0.28 | 0.05 |

Weekly curves (week index from 2027-01-11; `maryam` = `nivellConegut(m, EQ, nivellPartida)`, `real` = hidden level;
means of 40):

| week | 0 | 2 | 4 | 6 | 8 | 12 | 16 | 20 | 22 |
|---|---|---|---|---|---|---|---|---|---|
| Aran-4 maryam / real | 0.62 / 0.03 | 0.74 / 0.38 | 0.92 / 0.59 | 1.24 / 0.84 | 1.53 / 0.91 | 1.79 / 0.82 | 1.88 / 1.16 | 2.14 / 1.46 | 2.03 / 1.65 |
| Aran-6 maryam / real | 0.82 / 0.63 | 1.31 / 1.13 | 1.70 / 1.41 | 2.03 / 1.70 | 2.15 / 1.93 | 2.20 / 2.00 | 2.40 / 2.00 | 2.41 / 2.00 | 2.70 / 2.00 |
| Aran-6+ maryam / real | 1.13 / 0.84 | 2.08 / 2.33 | 3.00 / 3.16 | 4.03 / 3.89 | 4.75 / 4.20 | 5.35 / 4.90 | 5.47 / 5.00 | 5.24 / 5.00 | 5.46 / 5.00 |

### 5.5 Teacher side (with per-equation `nivell`, as operacions sends it)

| | Aran-6 | Aran-6+ |
|---|---|---|
| Friday rows | 835 | 835 |
| listed in «Per a dilluns» | **56 %** (469) | 19 % (155) |
| reasons | «Encallat al nivell 4» 317, «… 3» 76, «… 5» 28, «Dos dies seguits amb «Ho deixem per avui»» 26, «… 2» 16, «… 1» 6 | «Encallat al nivell 5» 40, `rapid` 32 (3.8 % of Fridays), «… 4» 27, «Dos dies…» 18, «… 3» 16, «… 6» 13, «… 2» 5, «… 1» 3, «Les darreres sessions…» 1 |
| «Encallat al nivell N» with N ≤ `nivellConegut(m, EQ, nivellPartida)` that Friday | 3 % (12 of 443) | **18 %** (19 of 104) |

Without per-equation `nivell` (the stock `tools/aran`), the same Aran-6 appears on 17 % of Fridays: `encallatNivell` and
`vaRapid` never fire, so the stock tool under-reports the analyser by a factor > 3 (→ C2).

### 5.6 Other measurements

- After a session that showed «Ho deixem per avui», the next session with sets shows it again: Aran-4 45 %, Aran-6 38 %,
  Aran-6+ 16 %; it has at least one set ≥ 80 %: 76 %, 85 %, 94 %.
- Rich code size, Aran-6 seed 1100000, Fridays: 01-15 1 936 characters; 02-05 2 887; 02-26 3 082; 03-19 3 931; 04-16
  5 324; 05-07 5 638; 05-28 5 871; 06-11 7 355. Model JSON 15 k → 216 k; `escurca` 15 k → 51 k; `copia` 0.17 → 1.26 ms.
- Runtime: ≈ 1.6 s per Aran-6 student-term on one core (≈ 65 s for N = 40).

### 5.7 Mechanisms

1. **Mastery is a per-day-boundary event.** `mastery.estat`: mastered ⇔ "ok" on ≥ 2 distinct days after the last
   `gap`; `valorDelSet` makes every practice set < 80 % a `gap` (`conversation.js:950`). So the run of ok sets must
   contain the last set of a practice day and the first set of the next practice day. With independent questions of
   per-question success b and 5-question sets, q = P(set ≥ 4/5) = 5b⁴(1 − b) + b⁵ and P(mastery at a given boundary)
   = q², whatever the number of sets per day: b = .7 → q = .528, q² = .28 (≈ 3.6 practice days); b = .6 → q = .337,
   q² = .11 (≈ 9 days); b = .5 → q = .1875, q² = .035 (≈ 28 days). Extra sets in a day add practice (learning) but no
   evidence, and a later weak set resets the run.
2. **Days, not minutes.** Hence Aran-6q (15 min) reaches level 2 at 24.5 days and level 3 at 61.5, like Aran-6 (23, 60)
   with 57 % of the time. What minutes do buy is resilience: with 15 minutes the plan is one set, so a weak set is a
   whole session without a success (69 % of visits with an ok set vs 89 %; longest run without one: up to 7 visits).
3. **Quiet-day lock-in.** `diaTranquil` reads the latest session with a `feeling`; `TREU_TRANQUIL` = {seguent,
   consolida, calc, escalfa}; `DIES_TRANQUIL` = 14 > `VALORACIO_DIES` = 7. An insecure student who answers «massa
   difícil» at most weekly closes is quiet forever. `seguent` gives the next level's first ok day during the current
   level's sessions; without it each level costs at least one extra practice day. ALT3 barely helps (level 4: 15 %)
   because the insecure student's «massa difícil» days are mostly < 80 % anyway; ALT4 (exit on the first later good set)
   recovers level 2 at 16.5 days, level 3 at 50, level 4 for 47 %, at the cost of more «Bon intent!» (`provat`
   0.252/visit vs 0.058) and `deixem` 0.27 vs 0.252.
4. **Season churn.** A chapter is a day with ≥ 15 active minutes or the plan done (`planFet`); a season is 6/9/12
   chapters, grown once by 3 (`allarga`, `ALLARGA_CAPITOLS` = 3, `ALLARGA_DIES` = 28). A daily student finishes one every
   ≈ 11 days; each ends with the final test (`PASSOS.final`), after which the session goes straight to `tancament`, so
   the student who chose 30–45 minutes works ≈ 10. The next session asks the topic again (`startNoSeason` → `triaTema`;
   no new level test thanks to `jaSap`). 46 % of Aran-6's seasons close «sense novetats».
5. **Strip.** `franja(model)` sums `minutsActius` of the season's sessions, ≤ `MINUTS_DIA` = 30 a day, full at `META`
   = 90: a daily student fills it by chapter 4–5 and loses it ≈ 11 days later.
6. **Teacher signals.** `perADilluns` reasons: `encallatNivell` → `deixemDosDies` → `encallat` → `rebutjades` ≥ 3 →
   absent ≥ 7 days → `acabat` → `vaRapid`; at most 6 lines (`PER_A_DILLUNS`). No reason rewards constancy, and
   `encallatNivell` counts equations (10 since the last 3 good in a row) regardless of days, so a student doing 15 a day
   enters it with one bad day; it also scans every unsummarised session, so a level the engine already masters (or
   assumed) can still be named.
7. **ALT1 rejected.** Treating 60–79 % as `learn` advances the ladder before consolidation: level 3 at 31 days, level 4
   for 80 %, but `realFi` 1.57 (vs 2.0) with `maryamFi` 3.0, `pctVisitesAmbSetOk` .77 (vs .89), `deixem` .404 (vs .252).
   The current rule is protective for this student.

### 5.8 Caveats

- All persona numbers are invented; use the results for structural comparisons on the same seeds, not for learning
  efficacy. Differences below ≈ 10 % between columns are within noise at N = 40.
- Aran-4's `sostre` (L3 .60 → pb ≤ .72) caps its real level at 2 whatever the engine does; that is why `realFi` is 2 in
  every Aran-6 column. Aran-6+ removes the cap.
- `maryamFi` and the weekly `maryam` include levels assumed by the test (`nivellPartida`).
- A one-student class hides the `absent` reason and any competition for the 6 lines of «Per a dilluns».
- The simulated student never opens «Mira com es resol» during a set, never says «Ara no», and sends no error tags
  (HANDOUT §1c, finding 4), so «On s'equivoca», «Errors de la classe» and «Per comentar a classe» stay empty.

### 5.9 Answer to David's question (what the committed, insecure student with difficulties can expect)

- **Path.** With Maryam v140, steps 1–2 of the equations ladder are dominated in ≈ 1 month (median 23 days), step 3
  («equacions de 1r grau completes») in ≈ 2 months (60 days); step 4 (parèntesis) is reached within the term by 17 % if
  insecure, 57 % if the close matches the data, 47 % with P1. If the student can learn (Aran-6+), the whole ladder up to
  step 5–6 is within one term.
- **Experience.** 89 % of sessions contain a set well done, 81 % end on a success, the longest dry run averages ≈ 2
  sessions; «Ho deixem per avui» ≈ once every 4 sessions, and the promise «segur que et sortirà millor» fails 38 % of
  the time; 13.5 «Temporada acabada!», 5.8 of them with nothing new.
- **Teacher.** Codes arrive every Friday (≈ 2–7 k characters); «Per a dilluns» names the student on 56 % of Fridays,
  always as stuck; no positive line and no channel back to the student.
- **Unknown.** Real learning. The January pilot with the paper test at the start and the end (already planned,
  `docs/FASE2-GENER.md` §3) is the only way to know; calibrate the personas with its codes (M5).

---

## 6. Proposals (ids = review-artifact ids)

Format: problem · design · files · tests and fixtures · docs · delivery · open questions. "Golden" = `npm run golden`
(rewrite with `node tests/golden.mjs --escriu` only for a meant change, with its `tests/fixtures/registre.json` entry and
the number of changed cases in the CHANGELOG).

### P1 — End the quiet period when the data say it went well

- Problem: §5.7.3. Evidence: `seguent` .078 vs .301; level 4 17 % vs 57 %.
- Design: keep `DIES_TRANQUIL` = 14 as the maximum; `diaTranquil(model)` returns false as soon as a session after the
  feeling's session has a set ≥ 80 % (≥ 3 questions, not `atzar`, not `exit`; consider also excluding `repas`/`escalfa`
  sets so that only the ladder's own practice counts). ALT4 (§5.2) is a working draft; ALT3 alone is not enough.
- Files: `js/engine/passos.js` (`diaTranquil`); nothing in dialogs or texts.
- Tests: new cases in `tests/coherencia.mjs` (it already checks «dia tranquil») or `tests/temporada.mjs`: feeling
  `dificil` + later good set → not quiet; + only weak sets → quiet; + 15 days → not quiet. Golden changes (meant):
  rewrite + registre; `tests/aran-fixat.mjs` probably changes too (simulation hashes).
- Docs: `docs/architecture/learner-model-chapters.md` («A quiet day»), CHANGELOG, HANDOUT §0, PLAN.
- Delivery: one guia ZIP (engine behaviour change, bump). Provide the `tools/aran` before/after table (Aran-6, seed 11,
  N = 40) as for S10.
- Ask David: the 80 % threshold; whether `repas` sets count.

### P2 — Season length and the final test for daily students

- Problem: §5.7.4 (13.5 seasons, 12.5 final tests of ≈ 10 active minutes, 5.8 «sense novetats» per term).
- Design (minimal part of E1 + P1 of `docs/FASE2-GENER.md` §4): (a) `PASSOS.final` offers nothing while the last level
  test of the topic (chapter 0 or final) is younger than 15 days; when the season's last chapter is reached without a
  final test, `nivellFinal` = max(`nivellPartida(t)`, `nivellConegut(m, escala, nivellPartida(t))`) (the analyser's
  gain then rests on sets; `novetats` already requires mastered levels); (b) `allarga`: a season without a level gained
  keeps growing by 3 chapters until one is mastered or it reaches 12 chapters (today once, `t.allargada`, and only
  younger than 28 days).
- Files: `js/engine/passos.js` (`PASSOS.final`), `js/engine/tanca.js` (`allarga`, `tancaSessio`), possibly
  `conversation.js` (the `{temporada: {final}}` effect when no test was taken).
- Tests: `tests/temporada.mjs`, `tests/capitols.mjs`, `tests/temes-temporada.mjs` (whole seasons per topic), the B1
  «tema acabat» loop checks; golden rewrite; Aran contracts (no loop, Aran-1 still finishes).
- Docs: `learner-model-series.md` (season, `allarga`), `learner-model-chapters.md` («The end of the season»),
  `continuation-code.md` if `historial` gains a field (e.g. `senseProva: true`), analyser docs (gain basis).
- Risk: this touches David's B2 (the final test closes every season) and E2; he must re-decide explicitly.

### P3 — Effort strip as rolling constancy

- Problem: §5.7.5.
- Design: `franja(model, cal, avui)` = (number of school days among the last 10 school days with ≥ 10 active minutes)
  / 10, independent of the season; `exits.lectiu(cal, d)` gives school days; `MINIM` kept for the first day. Same motifs
  and CSS (`--ple`).
- Files: `js/engine/franja.js` (signature change), its call site in `js/app.js`, `js/simulacio/` if it draws the strip.
- Tests: unit cases (3 days a week → 0.6; daily → 1; holidays skipped); `tests/navegador/franja.py` (3 widths × 6
  avatars × 3 states) and `tests/navegador/pinta-fixat.py` may need new snapshots.
- Docs: `docs/architecture/screen.md` (§12, the strip), the header of `js/engine/franja.js`, CHANGELOG.
- Ask David: it replaces his D7–D10 (90 minutes, 30 a day, per season); also the spoken % (his open check D2).

### A1 — No red «Intents esgotats» with `?guia=` (operacions)

- Problem: live walk (§3); HANDOUT §1 item 7 lists it as not asked yet.
- Design: with `MODE_GUIA`, `acabaPregunta` / `js/seguent.js` (title at `:72`) use a neutral strip and a neutral title
  (draft «Passem a la següent»), in the level test and in sets; colours from `css/seguent.css` under `.amb-maryam`.
- Tests: operacions `tests/guia.test.js`, `tests/navegador/prova-guia.js`, `tests/navegador/prova-nivell.js`.
- Delivery: operacions ZIP only (no contract change); texts to David's sentence review first.

### A2 — A generic hint when the wrong answer is not catalogued (operacions)

- Problem: `js/equacions/equacions.js:416–417`: `diagnosi` undefined → `textContent = ''`.
- Design: with `MODE_GUIA`, `els.diagnosi.textContent = mostra ? paraulesMaryam(diagnosi[1]) : TEXT_GENERIC` (draft
  «Encara no. Mira el pas amb calma i torna-ho a provar.»), never stating the result (the permanent rule «pista primer,
  solució al darrer intent»). Extend to every controller Maryam opens (`js/passos/joc-passos.js` and the others listed
  in `PENDING.md` §2c), one ZIP per family if David prefers.
- Tests: `tests/guia.test.js` (message present with `?guia=`, absent without), `tests/intents-guia.test.js`.
- Delivery: operacions ZIP(s); text to sentence review.

### A3 — Hide the operacions home link inside the layer (operacions)

- Design: add `.amb-maryam .home-icon-link { display: none; }` to `css/shared.css:620–626` (55 pages use
  `.home-icon-link`; check the pages without `css/shared.css`), and a check in `tests/guia.test.js` beside the existing
  four selectors.

### D1 — «Per reconèixer» in the analyser

- Design: pure `perReconeixer(files)` in `js/analisi/informe.js`, at most 3 students: last 7 days with ≥ 4 distinct
  school days or ≥ 90 active minutes, **and** an improvement (a level newly mastered by sets in those 7 days, or
  `millora` on the same resource); action «Digues-li que has vist la seva feina.» A separate list under «Per a dilluns»
  (`js/analisi/pagina.js`), so it is never crowded out by the 6 deficit lines.
- Tests: `tests/informe.mjs` + new pinned cases in `tests/informe-fixat.mjs` (meant fixture change).
- Docs: `learner-model-analyser.md`; teacher texts to sentence review.

### D2 — `encallatNivell`: days and known levels

- Design: count only levels practised on ≥ 2 distinct days since the last 3-in-a-row, and skip levels with every skill
  `mastered` (or ≤ `nivellPartida`) in the student's model: `informe()` has the model; pass a set of known levels to
  `encallatNivell(sessions, passos, coneguts)`.
- Tests: `tests/informe-fixat.mjs` (117 pinned cases: rewrite deliberately, registre), `tests/informe.mjs`.
- Evidence: §5.5 (18 % for Aran-6+).

### D3 — The teacher's note (a minimal D1 of «Propostes de canvis»)

- Design: the analyser offers, per student, a short note (one of a list David writes, or free text, ≤ 200 characters),
  delivered as `https://guia.step-quiz.net/#e1.<base64url(JSON {v:1, n:<note id>, t:<text>, k:<fingerprint>})>` where
  `k` = the student's first session `inici` (as `mateixAlumne`), so a note only shows in the right browser. Maryam
  shows it once, before «Hola de nou!» (a view of its own, text by `textContent`/narrator escaping), and records
  `{n, rebuda: day}` in the model (new field in `nouModel`, `modelValid`, `codiric`), so the next Friday's code tells
  David it was read. No assignments, no personal data, strict parsing like `js/io/retorn.js` (size cap, types).
- Files: `js/io/` (new parser), `js/app.js` (start-up), `js/vistes.js`, `js/ui/screen.js`, `js/voice/templates.ca.js`,
  `js/analisi/pagina.js`; `_headers` unchanged.
- Tests: parser (malformed, oversized, wrong fingerprint), round trip in `tests/codiric.mjs`, a view in `tests/vistes.mjs`,
  `tests/ui.js` texts; browser scenario.
- Docs: fix the contradiction (`docs/FASE2-GENER.md` §3 D5 → «superseded by D1 of `docs/REVISIO-PROPOSTES.md`,
  2026-12-18»), `continuation-code.md`, a new short section in `return-protocol.md`.

### I1 — «Fa tres setmanes… i ara»

- Design: pure `milloraLlarga(model, R, prova, avui)`: for the newest practice resource with ≥ 5 questions in the
  last 7 days and ≥ 5 questions 14–28 days earlier, compare first-or-second-attempt `bona` rates; only when the recent
  one is ≥ 20 points higher. Shown as one template line on the end view of the weekly close and at the season end
  (`vistes`/`templates`, no dialog node, so golden is unaffected), never a level number.
- Tests: unit cases; `tests/pantalles-fixat.mjs` (meant change).

### I2 — «El meu camí» (X6, approved and pending)

- Design: mock-up first (David asked for it); then a menu entry and a pure `cami(model, escala)` → the ladder's steps by
  `nom` with states (resolt amb tandes / suposat / ara / encara no), no numbers; `exits`' looks reused.

### I3 — The student sets the week's goal

- Design: at the first session of an ISO week, a turn «Quants dies vols fer Matemàtiques aquesta setmana?» (2/3/4/5,
  rule `cal`, `saltaSiUna`-style skipping when already set); `model.objectius[<YYYY-Www>] = n`; the «objectiu»
  achievement uses it instead of `SESSIONS_SETMANA` = 3 (`js/engine/exits.js`, David's decision, to re-decide); the
  analyser shows goal vs done.
- Cost: a dialog change → golden rewrite; one extra question a week.

### I4 — The bad-day sentences, for the insecure student

- Current texts (`content/dialogs/capitol.json`): `deixem` «{millora}Ho deixem per avui. A la propera sessió hi
  tornarem, i segur que et sortirà millor.»; `provat` «Bon intent! Aquest pas el treballarem en un altre capítol.»;
  `exitMal` «Avui ha estat un dia on no t'han sortit bé les coses, però a la propera sessió hi tornarem amb calma.
  Ànims!»; `malament` «{millora}Aquesta tanda t'ha costat. Llegeix amb calma què et demana cada problema i torna-ho a
  provar.» («problema» for an equation set); `reveure`; `acabada.senseNovetats` «Temporada acabada! Has treballat molt i
  ho tinc tot apuntat. A la propera temporada continuaràs millorant.».
- Design: a sentence-by-sentence review artifact with drafts that name the work done and the next strategy instead of
  promising results (e.g. «Avui has practicat {fetes} equacions. La propera sessió començarem amb un exemple resolt.»);
  any new placeholder goes through `diu` and `tests/diu.mjs`; golden changes only if node texts are part of the traces.

### C1 — `tests/capitols.mjs` success line

- With `process.env.CAPITOLS_RAPID`, print «recorregut omès (CAPITOLS_RAPID): el fa la comprovació nocturna» instead of
  «0 camins … sense bucles» (`:807`).

### C2 — `tools/aran`: per-equation `nivell`, `app`, and the welcome text

- Patch `fesActivitat` as in Appendix B (≈ 6 lines); replace the hard-coded old `T.aprenent` text at `:368` by the
  templates (`T.holaDeNou`, `T.aprenent` = «Avui comencem una temporada nova.»). Student-side results unchanged; analyser
  results become comparable with real codes.

### C3 — Lint maintenance

- Pin a supported ESLint major in `package.json` (check `npm view eslint version` and the flat config in
  `eslint.config.mjs`); rename the shadowing identifiers of §2.2 (`js/app.js:489` → e.g. `festaEl`, `passos.js:195` →
  `ultima`, …). AST-level renames: golden, `pantalles-fixat`, `dos-fixat`, `pinta-fixat` identical; behaviour-preserving
  ZIP (stream R rules).

### C4 — operacions hygiene

- Delete `OPERACIONS-fraccions-maryam.zip` in the GitHub web UI (steps for David); serve the CC badge locally (copy the
  88×31 image, or draw it as guia does) in `resolucio.html:113` and `index.html`; optionally a `tests/check-repo.js`
  rule: no external host in the pages Maryam opens.

### C5 — Documentation weight

- HANDOUT §0 → the last 3 versions only (the rest is in CHANGELOG); PLAN's finished phases to `docs/arxiu/`;
  `tests/estat.js` warns when HANDOUT > 15 KB. This file itself should go to `docs/` (or `docs/arxiu/` once the review
  is applied) and be referenced from HANDOUT §1 in one line.

### E1 — Aran-6 in the repository, with contracts (M1 + M2, small)

- Add Aran-6 (Appendix A) to `js/simulacio/persones.js`; a short test (N = 5, seed fixed, < 10 s ≈ 5 × 1.6 s) with
  contracts: ≥ 85 % of visits with a set ≥ 80 %; level 2 mastered in ≤ 30 calendar days; never three consecutive visits
  with `deixem` without a change of plan; with P1, no quiet day after a later good set. Decide whether it runs in the
  fast tier or only in the full tier and the nightly.

### E2 — One file per topic (T5, approved and pending)

- `content/temes.json` is 26 KB and `content/resources.json` 104 KB for 7 topics; at 15–20 topics ≈ 70 KB and ≈ 300 KB,
  each new topic editing two large shared files. Do T5 before topic 8: `content/temes/<id>.json` with its resources, a
  JSON Schema for editors (validation stays in `tests/temes.js`, no dependency), `scripts/nou-tema.mjs`; loaders in
  `js/app.js`, `js/analisi/pagina.js`, `js/simulacio/`, `tools/aran`, and the tests that read the two files.

---

## 7. Considered and not proposed

- **Relaxing mastery** (ALT1): rejected by the data (§5.7.7).
- **ALT3 alone**: insufficient (§5.7.3).
- **More minutes**: no effect on the path (§5.7.2).
- **Code size and copy cost**: no problem within a term (§5.6).
- **`?v=` on every import**: kept; David chose immutable caching for the first-screen time, and «version in the path»
  (T6) was rejected.
- **Forged returns**: a student can craft a `#r1.` return with the token in the address; accepted risk for a formative
  tool with no grades.
- **p = 0 students**: no exit set and no repeated level (known limit of A1/A3, HANDOUT §1 item 001); the planned answer
  is B1 (guided set, block 3). A2 (fading worked examples for equations) was postponed by David until after the pilot.
- **Not re-proposed** (David rejected or discarded them): C4 (the class's current topic driving content), B5
  (find-the-error items), F1 («a classe, ara»), T6, X1 (.ics), X3 (installable app), X4 (comparison group), E7 (another
  topic's question at the end), P9 (error-specific advice in the chapters). D5 is superseded by D1 (see D3).

---

## 8. Suggested order (if approved)

1. Quick, no behaviour change: C1, C2, C3 (a «Sense versió» ZIP for C1/C2, a behaviour-preserving ZIP for C3), C5
   (docs), C4 (operacions + David on the GitHub web).
2. operacions UX for the first contact: A3, then A1 and A2 (texts to sentence review first). operacions ZIP first; guia
   needs only doc lines and, if a generator changes, `node scripts/operacions.mjs ../operacions`.
3. Engine: P1 (one ZIP, golden rewrite, Aran table), then P2 (bigger; needs David's re-decision of B2), then P3.
4. Analyser: D2, then D1 (fixtures rewritten deliberately).
5. Features: D3 (design note first), I1, I2 (mock-up first), I3; I4 as a text review.
6. E1 alongside P1 (the contracts measure P1); E2 before the next topic.

---

## Appendix A — personas (`personas6.mjs`)

```js
import { PERSONES } from "./aran6.mjs";
const A4 = PERSONES["Aran-4"];
const comu = { ...A4, dies: [1, 2, 3, 4, 5], assist: 0.95, minuts: [[30, 0.7], [45, 0.3]], persisteix: 1, unaMes: 0, noMira: 0 };
PERSONES["Aran-6"] = {
  ...comu,
  nom: "Constant, insegur, amb dificultats",
  resum: "Poca base, insegur, però treballa cada dia i envia el codi cada divendres.",
  triaDia: [[0, 1]], // «Un repàs»
  problemes: [[1, 1]], // «Encara no»
  // insecure: even after a good day, «m'he bloquejat» or «massa difícil»; never asks for challenges
  tanca: (avg) => (avg >= 0.8 ? [[1, 0.6], [2, 0.4]] : [[2, 1]]),
};
PERSONES["Aran-6s"] = { ...PERSONES["Aran-6"], tanca: (avg) => (avg >= 0.8 ? [[0, 1]] : avg >= 0.5 ? [[1, 1]] : [[2, 1]]) };
PERSONES["Aran-6q"] = { ...PERSONES["Aran-6"], minuts: [[15, 1]] };
PERSONES["Aran-6+"] = {
  ...PERSONES["Aran-6"],
  sostre: { L1: 0.92, L2: 0.9, L3: 0.85, L4: 0.8, L5: 0.7, L6: 0.6, ENT: 0.92, DIST: 0.85, LLA: 0.85 },
  lr: 0.035, lrEx: 0.06, ret: 0.985, cons: 0.2,
};
```

## Appendix B — harness patch to `tools/aran/aran.mjs`

(The first hunk used an absolute path in the sandbox; in the repository import `../../js/simulacio/persones.js`.)

```diff
-import { PERSONES, VEL } from "./persones.mjs";
+import { PERSONES, VEL } from "../../js/simulacio/persones.js";
+export { PERSONES };
@@
-class Alumne {
+export class Alumne {
@@ fesActivitat, practice sets
     const n = PREGUNTES(resource);
-    for (let i = 0; i < n; i++)
-      preguntes.push(al.pregunta(Array.isArray(fam) ? fam[i % fam.length] : fam, null, atzar));
+    // as operacions does with ?guia= (marcaPregunta): every equation carries its level of Maryam's ladder
+    const nv = /^op\.equacions\./.test(resource) ? NIVELL_DE.get(resource) : null;
+    for (let i = 0; i < n; i++) {
+      const q = al.pregunta(Array.isArray(fam) ? fam[i % fam.length] : fam, null, atzar);
+      if (nv && nv.n >= 1) q.nivell = nv.n;
+      preguntes.push(q);
+    }
   }
   const s = preguntes.reduce((x, q) => x + q.segons, 0);
-  return { font: "web", preguntes, durada: s + 20, visible: s + 15, pauses: [] };
+  const app = /^op\./.test(resource) ? "operacions" : /^repas\./.test(resource) ? "repas" : undefined;
+  return { font: "web", ...(app ? { app } : {}), preguntes, durada: s + 20, visible: s + 15, pauses: [] };
@@
-function visita(st, day, { unaMes = false } = {}) {
+export function visita(st, day, { unaMes = false } = {}) {
@@
-function vies(al) {
+export function vies(al) {
@@ new, before alumne()
+export function alumneFotos(nom, llavor, onDay) {
+  U = mulberry32(llavor);
+  const al = new Alumne(nom);
+  const st = { al, m: nouModel(), ara: Date.UTC(2027, 0, 11, 16, 0, 0) };
+  const real0 = al.nivellReal();
+  const sessions = [];
+  const dies = vies(al);
+  for (const d of dies) {
+    st.ara = Math.max(st.ara, Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), 16 + Math.floor(U() * 4), Math.floor(U() * 60)));
+    const r = visita(st, d);
+    sessions.push(r);
+    if (al.P.unaMes && esFi(st.m) && U() < al.P.unaMes) sessions.push(visita(st, d, { unaMes: true }));
+    if (onDay) onDay(d, st, al, sessions);
+  }
+  return { nom, llavor, real0, sessions, model: st.m, al };
+}
@@
-function resumAlumne(a) {
+export function resumAlumne(a) {
```

## Appendix C — driver (`persona.mjs`, run as `GUIA=<guia checkout> PERSONES=Aran-6 node persona.mjs 40 11 > out.json`)

```js
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { PERSONES, alumneFotos } from "./aran6.mjs"; // the patched tools/aran/aran.mjs
const REPO = process.env.GUIA;
const VERSIO = (await import(pathToFileURL(`${REPO}/js/versio.js`).href)).VERSIO;
const mod = (p) => import(pathToFileURL(`${REPO}/${p}`).href + `?v=${VERSIO}`);
const T = await mod("js/engine/temporada.js");
const { franja } = await mod("js/engine/franja.js");
const { informe, perADilluns } = await mod("js/analisi/informe.js");
const { diaSetmana, entre } = await mod("js/engine/dies.js");
const { copia } = await mod("js/engine/model.js");
const json = (p) => JSON.parse(fs.readFileSync(`${REPO}/${p}`, "utf8"));
const res = json("content/resources.json");
const er = json("content/errors.json");
const ctxInf = {
  R: new Map(res.resources.map((r) => [r.id, r])), errors: er.errors, passos: er.passos,
  skills: json("content/skills.json").skills, cal: json("content/calendari.json"),
  pausaConversa: res.pausaConversa, temes: new Map(json("content/temes.json").temes.map((t) => [t.id, t])),
};
const EQ = ctxInf.temes.get("equacions");
import "./personas6.mjs";
const [N = 40, SEED = 11] = process.argv.slice(2).map(Number);
const noms = (process.env.PERSONES || "Aran-4,Aran-6,Aran-6s").split(",");
const out = { versio: VERSIO, N, SEED, persones: {} };
const okSet = (x) => x.n && x.bones / x.n >= 0.8 - 1e-9;
for (const nom of noms) {
  const alumnes = [];
  for (let i = 0; i < N; i++) {
    const setmanes = [];
    let franjaPlena = null;
    const dominat = {}; // level n → first day nivellConegut(m, EQ) ≥ n
    const a = alumneFotos(nom, SEED * 100000 + i, (d, st, al) => {
      const m = st.m;
      const nc = T.nivellConegut(m, EQ);
      for (let n = 1; n <= nc; n++) if (!dominat[n]) dominat[n] = d;
      if (franja(m) >= 1 && franjaPlena === null && m.temporada) franjaPlena = m.temporada.fets.length;
      if (diaSetmana(d) === 5) {
        const inf = informe(copia(m), { ...ctxInf, avui: d });
        const pd = perADilluns([{ nom, inf }]);
        setmanes.push({
          d, real: al.nivellReal(),
          maryam: T.nivellConegut(m, EQ, m.temporada ? T.nivellPartida(m.temporada) : 0),
          pb: { L1: al.pb("L1"), L2: al.pb("L2"), L3: al.pb("L3"), L4: al.pb("L4") },
          minutsSetmana: inf.temps.setmana,
          tipus: pd.length ? pd[0].tipus : null, perADilluns: pd.length ? pd[0].tipus + ": " + pd[0].motiu : null,
        });
      }
    });
    const visites = a.sessions.map((s) => {
      const sets = s.acts.filter((x) => x.n && x.resource !== EQ.prova && !x.atzar);
      const claus = s.pantalles.filter((p) => p.clau).map((p) => p.clau);
      const darrer = sets.at(-1);
      return {
        d: s.day, sets: sets.length, setsOk: sets.filter(okSet).length, claus, minuts: s.minutsActius,
        acabaBe: darrer ? okSet(darrer) || (s.acts.at(-1) && s.acts.at(-1).bones >= 2 && claus.includes("capitol:exitBe")) : null,
        bones: sets.reduce((k, x) => k + x.bones, 0), preguntes: sets.reduce((k, x) => k + x.n, 0),
      };
    });
    const hist = a.model.historial || [];
    alumnes.push({
      i, real0: a.real0, realFi: a.al.nivellReal(), setmanes, visites, franjaPlena, dominat,
      pbFi: { L1: a.al.pb("L1"), L2: a.al.pb("L2"), L3: a.al.pb("L3"), L4: a.al.pb("L4") },
      temporades: hist.map((h) => ({ estat: h.estat, ini: h.nivellInicial, fi: h.nivellFinal, fets: h.fets, dies: entre(h.inici, h.fi), novetats: (h.novetats || []).length })),
      temporadaAra: a.model.temporada ? { fets: a.model.temporada.fets.length, de: a.model.temporada.capitols } : null,
      maryamFi: T.nivellConegut(a.model, EQ, a.model.temporada ? T.nivellPartida(a.model.temporada) : 0),
    });
  }
  out.persones[nom] = alumnes;
}
console.log(JSON.stringify(out));
```

The aggregator computes §5.3's metrics from this JSON (medians of `dominat` as calendar days from 2027-01-11 over the
students who reached the level; per-visit node counts from `claus`; Friday shares from `setmanes`).

## Appendix D — a trace excerpt (Aran-6, seed 1100000, first two weeks)

```
2027-01-11 45' (28' active) · chapter 1/6 · test 3/5 → placed at level 1
  practica  «Equacions d'un pas» 4/5 → «Molt bé! Aquest pas ja et surt.»
  seguent   «Equacions de dos passos» 3/5 → «Bon intent! …»
  practica2 «Equacions d'un pas» 1/5 → (gap: level 1 not mastered)
  acompanyaDespres «Llenguatge algebraic» 3/5 → close: «Ho he trobat massa difícil» → quiet days start
01-12 «dos passos» 4/5 (be), then practica2 3/5 (gap)        — ok then gap: the day's last evidence resets
01-13 4/5, 4/5                                              — 1 ok day since the last gap
01-14 2/5 → reveure → 3/5 → «Has millorat! … Ho deixem per avui … segur que et sortirà millor»
01-15 2/5 → reveure → 4/5 (be)                                — 1 ok day again; season grows to 9 chapters (allarga)
01-18 4/5, then 2/5 (gap) → close «massa difícil»
01-19 2/5 → reveure → 3/5 → deixem
01-20 comprova «Nombres enters» 1/5 → comprovaMal → detour; desvia2 5/5
01-21 45' chosen, 8' active: final test 4/6 → «Temporada acabada! Has treballat molt i ho tinc tot apuntat. …»
01-22 «Quin tema vols millorar?» → Equacions → season 2 starts at level 0 (level 1 never mastered by sets)
```

## Appendix E — commands

```
# guia
npm test
CAPITOLS_RAPID=1 npm run test:full
npx --yes eslint@9 . -f json -o /tmp/eslint.json
# operacions
node tests/run-all.js            # > 25 min with the browser suites
node tests/navegador/prova-guia.js; node tests/navegador/prova-nivell.js
node tests/navegador/prova-resolucio-guia.js; node tests/navegador/prova-percentatges-guia.js
# repas
pip install --break-system-packages sympy; npm install --no-save jsdom; sh tests/executa.sh
# simulation (two processes use both cores)
GUIA=/path/to/guia PERSONES=Aran-4,Aran-6 node persona.mjs 40 11 > base-a.json
GUIA=/path/to/guia PERSONES=Aran-6s,Aran-6q node persona.mjs 40 11 > base-b.json
GUIA=/path/to/guia-alt4 PERSONES=Aran-6 node persona.mjs 40 11 > alt4.json
```
