# Architecture annex — The screen and the DOS style

Sections: §12, «DOS style». Part of [`ARCHITECTURE.md`](../../ARCHITECTURE.md) (the core: purpose, deployment, layers and the map of the annexes).
The text below was moved verbatim from `ARCHITECTURE.md` (task D1): the section numbers are the ones that the code, the tests and the other documents cite.

## 12. The screen — `index.html` [D1, A4]

`index.html` + `css/guia.css` + `js/app.js` (wiring), `js/vistes.js` (what to show), `js/ui/screen.js` (views →
HTML), `js/voice/` (marks, sentences).
It needs a web server (ES modules and `fetch` do not work from `file://`): Cloudflare Pages, or locally
`python3 -m http.server` in the repository root and http://localhost:8000.

- **The topics' choice is a cloud of post-its** (David's decision; `js/ui/postit.js`, `css/guia.css` `.nuvol`,
  `.postit`): a turn whose options all carry an `exemple` gets `nuvol` (the session's day) from `vistes`. Each note
  shows the title and the example in handwriting; reading order is the grid's, each note moved ≤ `MOU` px and turned
  ≤ `GIR`° from the day (the same all day); orange and green alternate, their shades from the day (`colors`).

- **The layout** (review UX/UI v81, version 82). From 1024 px, or from 760 px when the window is not taller than 5:4
  (computers, tablets lying flat): «Mates PRO» and the menu in a left column, Maryam's column (680 px) to its right.
  Phones, and tablets held upright under 1024 px: the header above and Maryam's column centred; the open menu comes
  down over the page. At the top of Maryam's column, the **day's line** (`#linia`, `js/ui/progres.js`): the topic and
  the episode («EQUACIONS · EPISODI 1 DE 6»), the bar of today's minutes (a mark at 15 minutes, a yellow dot per
  activity finished, as a video's timeline) and «12 de 30 min»; it scrolls with the page. From 1100 px the cloud of
  post-its leaves the column and takes four notes a row. On phones the licence line is at the end of the page, not
  fixed. The hover rule works only with a real pointer (`@media (hover: hover)`); a finger gets the same look while it
  presses (`:active`), and touch screens get 44 px targets (`@media (pointer: coarse)`). Keys 1–9 choose the n-th
  answer, post-it or activity button, Enter the only one; the numbers show once the keyboard has chosen
  (`#torn.teclat`, `data-n`). The turn's choreography: message 0.25 s, 0.2 s idle, options 0.25 s; a choice: the
  others 0.3 s out, the chosen one 0.15 s.
- **The student's world** (`html[data-avatar]`, «Avatar» in the menu) tints three things of the conversation: Maryam's
  circle, the day's bar and the main button (only «on»: hover, pressed, chosen; at rest every answer, the main one
  included, is a 10 % light grey with an edge in the student's colour); the end of a session shows a card «Episodi N completat» («Sessió N
  completada» with «Sèries» off) with the topic and one mark per episode, in the world's look (`.fi-ep`). Since
  version 109 the end offers two answers alike, on the right: «Vull veure els meus objectius», «Vull fer la següent
  sessió, avui» (version 89 to 108 also had «Vull tancar aquesta pestanya: ja hem acabat»; removed because a browser
  closes only a tab a script opened, and the student opens this page, so `window.close()` never worked). Since version
  110 (offered only when a set went well that day and the student did not say it was hard: `vistes.anatBe`, version 165) the answer to «Necessito uns altres reptes» (`repteFet`/`repteNo`) is a continuation bubble (`.repte-resp`, no tail)
  between the card and the answers; after the click `pinta` marks `#torn[data-nomes-bombolla]` and only that bubble
  enters (the rest of the screen is the same, so it does not blink). Since version 114 «Copia el codi» is on every end
  screen (it reverses review decision C7, which kept it in the menu and showed it at the end only with the reminder):
  one button (`#copia`, enabled once the code is made), in the same row as the card (`.fi-fila`: card + `.fi-copia`,
  `flex-wrap`, so it goes under the card on a narrow column); when `recorda` is set the reminder note sits above that
  same button, never a second one. The DOS view keeps parity (`js/ui/dos.js`). The avatar's
  footer motif is off since version 82 (David),
  kept commented in `css/guia.css`.
- **Maryam writes in chat bubbles** (David's review «Bombolles i acusaments», 2026-12-17; version 83). Her text is
  split at each line break into WhatsApp-like bubbles (`screen.bombolles`, `css/guia.css` `.text .b`): white on the
  page's ground, the first with a tail, at most 85 % of the column and as wide as its words; between two bubbles
  «escrivint…» (three dots) for 0.3 s, each bubble 0.55 s after the one before, the options 0.2 s after the last
  (`coreografia.entraOpcions`, `#torn[data-bombolles]`, at most 6 timed). Above the question, the last exchange,
  faded to 20 % (`--hist-opacitat`, on the bubbles: the turn's entrance animation would undo a fade on `.hist`) and
  never clickable (`.hist`): Maryam's last bubble and the answer the student chose, on the right in the accent colour
  (`app.js` `anterior`, in memory only). **Left is Maryam's, right is the student's** (review «Coherència de la
  conversa», version 89): every answer button on the right, one weight (400), one corner (12 px), no chevrons (the
  chosen one shows ✓); a question with 2–4 answers is a **poll** as in WhatsApp (`screen.esEnquesta`,
  `.opcions.enquesta`: a white card on Maryam's side, a row with a circle for each answer; `aria-label` «Tria'n una»,
  no visible caption); a single answer («D'acord») and longer lists stay buttons on the right.
- **The acknowledgement** (same review, A1–A4; `js/voice/acusament.js`). Coming back from an activity, Maryam's next
  message starts with one line in bold (so a bubble of its own): by the share of questions done well (80 %, 50 %),
  «Mira com es resol» seen, a sheet done, the student's own answer, or «No l'he pogut fer»; two variants alternate by
  day. When the next turn already judges the result (`valora: true` in the dialogs; `tests/dialogs.js` requires the
  field on every turn a result leads to), only the figure («4 de 5 bé.»), or nothing; the level test gets none. Said
  once: the same turn drawn again (another tab, a second return) has it no more.
- **One thing at a time.** Each view is Maryam's message (avatar «M», her name, the text with its marks) and what the
  student can do: buttons for the options (an `apart` option below a dashed rule), an activity card, the code.
  «Enrere» undoes the last step of this visit: an icon (a circle with ◀◀, `.enrere-icona`,
  named «Enrere» for screen readers) at the right end of Maryam's name line (version 89; still just before the
  question in the DOM, `screen.missatge`).
  The licence line at the bottom is plain text, a little smaller, no pill. An activity has one button, «D'acord» (the link), and no «Ara no»: its label is a bubble of Maryam's on the left and
  «D'acord» an answer on the right (version 89, no card). Opening it in this tab: no waiting screen, the page fades to
  80 % black in 0.3 s and goes; Maryam's pages come in from 80 % black in 0.2 s (version 91, `.vel`, `body::after`;
  reduced motion: none). «Hola de nou!» has no «No sóc jo». **The golden buttons** of the menu (力, «Maryam») open a
  modal window in the middle, about a quarter of the screen, black and gold in the avatar's look, the page behind at
  15 % (version 90, `menu.triaPremi`, `#premi-finestra`). **Pilot** (version 90): no «Sèries» switch and no choice of
  6/9/12 in the menu (commented out in `index.html`); every student sees the plain words (`PILOT_SIMPLE`).
- **A worked example comes back:** a resource with `tornada: true` (operacions' `resolucio.html`, `act:
  "resolucio"`) gets `guia=<token>` like one that returns (`launch.adreca`) but sends no questions; the page shows one
  example and «Torna a la Maryam» at its last step; `conversation.retorn` takes that return as `{ answer: "fet" }` with
  its real minutes. The waiting view says «prem «Torna a la Maryam»» and offers the dialog's own answers («Ja ho he
  vist», «No ho he pogut veure») for a tab already closed. With `neta: true` (the boards of Equacions and 2n grau) the first one of the
  season is a simple equation (`&neta=1`).
- **The menu** (David's decision): ☰ is in the header, left of «Mates PRO», where the day's
  icon was; there is no «Menú» button. Groups «Dades»
  («El meu codi», «Carregar un codi», «Començar de nou», «Canviar de tema» (§4.1) and «Sessions de la temporada» 6 · 9 · 12:
  the season's length, 6 by default, off before the level test and never below the chapters done, `ACCIONS.sessions`,
  `menu.pintaSessions`, its buttons drawn from `temporada.DURADES`, the only list of the three lengths; its name follows «Sèries» and the topic's `titol`: «Nombre d'episodis de la
  temporada «Equacions»» / «Nombre de sessions per millorar «Equacions»», and with no topic yet «Nombre d'episodis per
  temporada» / «Nombre de sessions»; «Els meus èxits» is offered by the end screen, not the menu) and «Aparença» («Color», «Avatar», and the
  switch «Sèries»: on, the series' words; off, the plain ones; `role="switch"`; «Mode» Auto · Clar · Fosc: light, dark or
  the system's, localStorage `guia:mode`, applied before the first paint by `index.html`, `colors.aplicaMode`). «Carregar un codi» is always there,
  so the conversation does not offer «Ja he parlat amb la Maryam en un altre ordinador». A click anywhere outside
  the menu folds it, and the click still does what it was for. On phones the open menu comes down from the top, over
  the page.
- **Where it starts.** First visit: the dialog's first turn (a code: the menu's «Carregar un codi»). A conversation left halfway, even on another day: the same turn. An opened activity: the
  waiting view. Today's conversation finished: its end and the code. A finished conversation from another day, or a
  code just typed: «Hola de nou!», yesterday's plan, «D'acord, comencem» (`triaDialeg`: a chapter when a season of
  this school year is under way — then the line «podem tornar a fer la conversa del primer dia» is left out —, else
  the first-day dialog); no «No sóc jo» («Començar de nou» is in the menu).
- **Activities.** «Som-hi» is a plain link (new tab) to the resource's address with `guia=<token>`; the click notes
  `pending`. The waiting view: «Quan acabis, prem «Torna a la Maryam» a l'activitat i continuarem.», «Torna a obrir
  l'activitat», and, under «Si ja l'has tancada, digues-me com t'ha anat:», the fallback (A2): «Les he fet totes bé»
  (score 1), «N'he fet bé la majoria» (0.8), «M'he equivocat en bastantes» (0.4), all sent with `font: "alumne"`, or
  «No l'he pogut fer» (= «Ara no»). Results that branch on an error code cannot be reached this way: a low score goes
  to `noMatch` (`obert`). The result itself comes back with the button (§7.2): the activity's tab becomes Maryam.
- **Two tabs.** The last tab opened or used is Maryam; another one shows «Ja pots continuar a l'altra pestanya que
  t'he obert.» (or «Continuem a l'altra pestanya.» when it was not a return) and «Continua aquí», and writes nothing. For a
  resource that does not return (`llibre`), the options are the results' `sim` («Ho he fet», «No he pogut»).
- **`#prova`** (or `?prova=1`): the waiting view adds the mock's violet box with every result's `sim`, sent as a
  measured result, to walk every branch. Not visible without it.
- **`?simulador=1`** (version 163): the simulator for teachers (`simulador.html`), with `?tema=` and `?llavor=`.
- **The sentence review, `?frases=1`** (David, 2026-12-25; `js/frases.js`, `css/frases.css`, loaded only then): under each sentence
  on the screen, a box with it. `repassa` finds the text blocks that are visible (`blocs`: the nearest box, or the whole of what can be pressed), cuts their
  text into sentences (`frasesDe`) and puts a box after each one, in its place; a `MutationObserver` does it again when the page changes.
  Whatever happens in a box stays in it (`escolta`, on `window`, before the page's own listeners): the keys 1–9 answer nothing. A change is
  kept in `localStorage` «frases:v1»; it leaves the list when the page says the new text, or once copied and a newer version comes. «Copiar les
  frases» (top left, over the layer too) → JSON in the clipboard (`HANDOUT.md` §3). The mode lasts while the tab lives (`sessionStorage`
  «guia:frases»), until `?frases=0`. With `&prova=1` too, an activity opens in the layer (not in another tab): one list, one button; the violet box is
  under it. The siblings have the same file; what goes between them: §7.1. Tests:
  `tests/navegador/frases.py`.
- **Memory.** The model is saved after every step (`store.js`); without storage, a notice says so and the day still
  works. Codes: under «El meu codi», with «Copia el codi» (also on every end screen, version 114).
- **Robustness.** If the first view is not drawn within 6 s (a file that did not load, an old browser that fails on
  the modules), the page reloads once by itself, then a notice asks to reload (`#vigia`, with the phase reached);
  `nomodule` browsers get their own notice; content that cannot be loaded shows «No he pogut carregar la conversa»
  with the technical reason underneath. A saved conversation the engine cannot go on
  with (e.g. a planned activity renamed in a later `resources.json`) is forgotten — `convo` and `pending` only, as
  when its turn no longer exists — and «Hola de nou!» is shown; a step the engine refuses redraws the turn as it was,
  with a notice, instead of a blank screen.
- **Accessibility.** Real buttons and links, 44 px+ targets, visible focus, focus moved to Maryam's message after each
  step, light and dark themes (`prefers-color-scheme`, or `data-theme` from the menu's «Mode» or a host page), reduced motion respected.
- **Published** at `guia.step-quiz.net` (Cloudflare Pages, set up by David), not yet announced to students (until
  the siblings have their step-4 ZIPs). The same files are also published as a claude.ai artifact («Guia: la Maryam (previsualització)»,
  `HANDOUT.md` §4).

## DOS style («MS-DOS 1988»)
Optional look (`guia:estil`, `html[data-estil="dos"]`): `js/ui/estil.js` (persistence), `js/ui/dos.js` (pure renderer: same views and `data-acc` as `screen.js`, drawn on an 8×16 character grid), `js/ui/dosPantalla.js` (shell: menu bar, status bar, block cursor, dialogs, «Obrint l'activitat…»), `css/dos.css` (all rules scoped; the activity layer `.capa` is untouched). Tests: `tests/dos.js`. Decisions: `docs/estil-dos.md`.

**Effort strip.** `js/engine/franja.js` (pure: of the last 10 school days, those with ≥ 10 active minutes, today's
session included; a worked day off school counts too; empty until an activity is done, then 5 % at least; independent of the season; never correctness) → `js/ui/franja.js`
(a fixed 17 px element whose spoken name carries the percentage, drawn from `pintaProgres`' caller in `js/app.js`);
motifs by `html[data-avatar]` in `css/guia.css`.
