# Estil «MS-DOS 1988» (opció B, «Finestres») — registre de decisions

Estat: **en curs**. Fet: la tipografia. Pendent: tot el codi (vegeu «Pla»).

## Decisions de David
- Tipografia: **PxPlus IBM VGA 8×16** (VileR, CC BY-SA 4.0). Ja cobreix `À È Í Ò Ó Ú Ï`, `³ ⁵ ⁷`, `… — ’ “ ” − × ©`; no cal compondre glifs.
- Tinta: gris clar DOS `#AAAAAA`, en una variable `--dos-ink`.
- Control «Estil» al menú modern: dos botons, «Modern» · «MS-DOS 1988».
- Sense dreceres de teclat: ratolí més Tab/Intro.
- «La meva evolució»: llista simple. Escala de la graella: automàtica (s = 1 o 2).

## Font (fet)
- `vendor/fonts/dos-vga.woff2` (4 KB): subconjunt Latin-1 + extres, més 力 als glifs privats U+E000/U+E001 (bitmap del brief §8.3).
- `vendor/fonts/dos-cmap.json`: els punts de codi de la font (per a `tests/dos.js`, sense biblioteca de fonts).
- `vendor/fonts/LICENSE-PxPlus-IBM-VGA-CC-BY-SA-4.0.txt`. Crèdit: © 2016–2020 VileR, int10h.org. La CC BY-SA aplica a la font.
- Es regenera amb `python3 tools/font-dos/construeix.py <PxPlus_IBM_VGA_8x16.ttf>` (cal `fonttools` i `brotli`).
- No cobreix `⋯ ✕ ✦ ☰ ↗`: `clean()` els haurà de convertir (`...`, `x`, `*`, `=`, res).

## Textos nous per a la revisió frase per frase
«Estil», «Modern», «MS-DOS 1988», «Obrint l'activitat…», «Clica amb el ratolí, o Tab i Intro», «Tu: …», «Maryam Mirzakhani» (ítem del menú) i la frase de 力 sense 努: «力 (chikara) és un caràcter japonès que vol dir «força». Doryoku vol dir «esforç»: la força que dediques cada dia per superar-te.» (canvia una frase ja revisada).

## Pla (pendent)
1. `js/ui/estil.js` (`guia:estil`, validació, `try/catch`) i `js/ui/dos.js` (renderitzador pur: `Buf`, `wrap`, `clean`, una funció per tipus de vista), amb `tests/dos.js`.
2. `css/dos.css`, tot sota `html[data-estil="dos"]`, i `@font-face` amb `?v=`.
3. `js/ui/dosPantalla.js` (menú, diàlegs, cursor, redibuix en canviar la mida); canvis mínims a `app.js`; fila «Estil» a `index.html` i `menu.js`; script d'`index.html` i el seu hash al CSP de `_headers`.
4. Convencions de disseny ja decidides: les peces interactives són `<button>`/`<a>` reals amb les mateixes `data-acc`/`data-i` que `vistaHTML`; els caràcters de marc porten `aria-hidden`; els controls reals (`#codi`, `#entrada`) s'incrusten com a blocs absoluts dins la graella; l'activitat (`.capa`) no canvia.
5. `node scripts/bump.mjs`, `npm run test:full`, `npm run lint`, escenari `tests/navegador/estil-dos.py`.
