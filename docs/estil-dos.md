# The «MS-DOS 1988» look (option B, «Finestres») — decision record

Status: **done (version 113); checked in Chromium (`tests/navegador/estil-dos.py`, 29 checks), not with a screen reader nor
on a real phone**. Done: typeface, `estil.js`, `dos.js`, `dosPantalla.js`, `css/dos.css`, the «Estil» row, wiring in
`app.js`/`index.html`/`_headers`, `tests/dos.js`, `tests/navegador/estil-dos.py`. (Translated from Catalan on
2026-12-21: every `.md` of the repository is English, `CLAUDE.md`.)

## David's decisions
- Typeface: **PxPlus IBM VGA 8×16** (VileR, CC BY-SA 4.0). It covers `À È Í Ò Ó Ú Ï`, `³ ⁵ ⁷`, `… − × ©` (it does **NOT**
  cover `— – ’ ‘ “ ”`: `clean()` converts them); no glyph needs composing.
- Ink: DOS light grey `#AAAAAA`, in a variable `--dos-ink`.
- The «Estil» control in the modern menu: two buttons, «Modern» · «MS-DOS 1988».
- No keyboard shortcuts: mouse, plus Tab/Enter.
- «La meva evolució»: a plain list. Grid scale: automatic (s = 1 or 2).

## Font (done)
- `vendor/fonts/dos-vga.woff2` (4 KB): Latin-1 subset plus extras, and 力 in the private-use glyphs U+E000/U+E001 (the
  brief's bitmap, §8.3).
- `vendor/fonts/dos-cmap.json`: the font's code points (for `tests/dos.js`, with no font library).
- `vendor/fonts/LICENSE-PxPlus-IBM-VGA-CC-BY-SA-4.0.txt`. Credit: © 2016–2020 VileR, int10h.org. CC BY-SA applies to the font.
- Rebuilt with `python3 tools/font-dos/construeix.py <PxPlus_IBM_VGA_8x16.ttf>` (needs `fonttools` and `brotli`).
- It does not cover `⋯ ✕ ✦ ☰ ↗`: `clean()` converts them (`...`, `x`, `*`, `=`, nothing).

## New texts for the sentence-by-sentence review (reviewed 2026-12-20, below)
«Estil», «Modern», «MS-DOS 1988», «Obrint l'activitat…», «Clica amb el ratolí, o Tab i Intro», «Tu: …», «Maryam
Mirzakhani» (menu item) and the 力 sentence without 努: «力 (chikara) és un caràcter japonès que vol dir «força». Doryoku vol
dir «esforç»: la força que dediques cada dia per superar-te.» (it changes a sentence already reviewed).

## The plan as built (version 113)
1. `js/ui/estil.js` (`guia:estil`, validation, `try/catch`) and `js/ui/dos.js` (pure renderer: `Buf`, `wrap`, `clean`, one
   function per kind of view), with `tests/dos.js`.
2. `css/dos.css`, all under `html[data-estil="dos"]`, and `@font-face` with `?v=`.
3. `js/ui/dosPantalla.js` (menu, dialogs, cursor, redraw on resize); small changes to `app.js`; the «Estil» row in
   `index.html` and `menu.js`; `index.html`'s inline script and its hash in the CSP of `_headers`.
4. Design conventions: the interactive pieces are real `<button>`/`<a>` with the same `data-acc`/`data-i` as `vistaHTML`;
   frame characters carry `aria-hidden`; the real controls (`#codi`, `#entrada`) are embedded as absolute blocks inside
   the grid; the activity (`.capa`) does not change.
5. `node scripts/bump.mjs`, `npm run test:full`, `npm run lint`, scenario `tests/navegador/estil-dos.py`.

## Departures from the brief (version 113)
- `dosHTML` draws only the window (`#torn`); the menu bar, the day line and the status bar are blocks of their own
  (`barraHTML`, `liniaHTML`, `peuHTML`) made by `dosPantalla.js`. `#avis` stays, with a DOS look.
- The 力 sentence without 努 is a new key, `premiKanjiTextDos`; the modern one (`premiKanjiText`) does not change.
- New strings to review: `estilNom`, `estil_modern`, `estil_dos`, `premiMaryamDos`, `premiKanjiTextDos`, `dosObrint`,
  `dosAjuda`, `dosTu`.

## Verification (version 113)
- `tests/dos.js` (fast tier): geometry, font coverage, parity of actions with the modern look, accessibility, `estil.js`,
  scope of the CSS.
- «Obrint l'activitat…» is an opaque box only as large as the dialog (it does not cover whole rows).
- `exemplePla`: `\br` is a space.
- The DOS footer shortens the licence (David's decision, 2026-12-20: it stays short).
- Not verified: screen reader, real phone, return from the activity layer.

## Review of decisions (2026-12-20)
David answered the 12 points «keep»: short DOS footer (M1), the 16×16 力 glyph as it is (M2), `\br` → space (M3), the eight
new texts unchanged (M4: `estilNom`, `estil_modern`, `estil_dos`, `premiMaryamDos`, `premiKanjiTextDos`, `dosObrint`,
`dosAjuda`, `dosTu`) and the black backdrop of the dialogs (M5). No code change.

## Pending (David, 2026-12-21)
The «Estil» row becomes one Apple-style switch, «Estil MS-DOS 1988» (off = modern, the default; on = MS-DOS 1988; the
track in the student's colour, not green): point U2 of the review «Auditoria v101–v136», `PLAN.md` §7.
