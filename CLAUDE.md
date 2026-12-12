# CLAUDE.md — guia

## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## This repository

**Guia (tutor «Maryam»)** — the single daily entry point for students to all Step Quiz sites (`step-quiz.net`,
`repas`, `llibre`, `calc`, `cb`, `recu`). Every day the student says how much time they have (15 / 30 / 45 min) and
gets one thing at a time: a short conversation, activities from the sibling sites, a short close. Memory lives in the
browser, portable by a continuation code. Phase 1 has no AI; the code is built so that phase 2 can add it.

**Read first:** `HANDOUT.md` (cold-start briefing: state, open work, next step), then `ARCHITECTURE.md` (design
reference; the code is ground truth). The site is `index.html` + `css/` + `js/` (ES modules: serve it with
`python3 -m http.server`); `content/skills.json` is the skill graph (algebraic language → linear equation → linear
systems); `content/dialogs/primer-dia.json` is the first-day conversation, and `prototip/maqueta.html` is built from it
(`python3 prototip/construeix.py`).
- **Versioning:** any change to a served `.js`/`.css` bumps `VERSIO` (`js/versio.js`), every `?v=` in `index.html`,
  `analitzador.html` **and every import between modules in `js/`** (`from "./x.js?v=N"`, since version 36: a phone
  that ignored the import map used a stale cached module), and the footer «Versió N». `tests/ui.js` checks it all.
  One command: `sed -i 's/?v=OLD/?v=NEW/g; s/Versió OLD/Versió NEW/g' index.html analitzador.html $(grep -rl '?v=' js)`.
  A changed inline `<script>` in an HTML file needs its new `sha256` in the CSP of `_headers` (`tests/ui.js` gives it).
- **Student texts:** the dialog's in `content/dialogs/`, the screen's in `js/voice/templates.ca.js` (and the three
  copies in `index.html` that must show without JavaScript). Every text Claude changes on its own goes to David's
  «Per revisar» list (`HANDOUT.md` §4).

- **Axioms:** never overwhelming (one question per screen); Maryam converses and routes, she never asks maths
  questions of her own: every measurement happens in a sibling site and comes back (`ARCHITECTURE.md` §3.3, §3.5);
  deterministic engine, replaceable narrator; no backend, no personal data; the engine is pure (no DOM) and tested
  with node.
- **Process:** propose before implementing and wait for David's OK. Many open points → review artifact; texts for
  students → sentence-by-sentence review artifact (see his preferences).
- **Questions to David:** always with the multiple-choice dialog (AskUserQuestion).
- **Hover (UI rule, as in the siblings):** every clickable control reacts on hover with a thick pure-black border and
  a light-grey background, without moving anything (a 1–1.5 px `box-shadow` over the border).
- **Sibling sites** are changed only behind `?guia=` (return protocol, `ARCHITECTURE.md` §7): without that parameter
  they must behave exactly as before.

Tests (from the repository root):

```
node tests/run-all.js
```
