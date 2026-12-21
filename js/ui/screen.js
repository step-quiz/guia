/**
 * js/ui/screen.js — one screen, one thing (ARCHITECTURE.md axiom 1): Maryam's message and what the student can do.
 * Pure: a view (a plain object built by js/app.js) in, an HTML string out; tests/ui.js renders every kind.
 * Clickable elements carry data-acc (the action) and data-i (which option); js/app.js listens to them.
 *
 * Views: carregant · error {detall} · torn {text, opcions[{text, apart, exemple}], enrere, nuvol?}: with nuvol (the
 *        session's day) the options are topics, drawn as post-its (js/ui/postit.js)
 *        activitat {text, label, href, returns, enrere} · espera {label, href, returns, opcions[{text}], prova[{text}]|null, enrere}
 *        final {text, episodi?{tema, n, de, simple, estetica}} · codi {} · exits {exits, estetica, nomError} · entraCodi {error, valor} · segur
 *        codiAntic {codi, local, diferent}: the last day of the code typed and of this computer's work, when the code
 *        lacks work done here (diferent: it also has work this computer lacks: another computer's)
 *        benvinguda {dema, capitol}: capitol = the next session is a chapter (then «we will do the first-day talk again»
 *        is not true and is left out)
 *        altra {retorn}: Maryam goes on in another tab (retorn: that tab is the activity's, after «Torna a la Maryam»)
 *        canviTema {deTema}: «Canviar de tema», confirmed or not (deTema: the topic's words, «d'equacions»)
 * Texts of the dialog go through html (marks, escaping); templates through tx (escaped, {vars} filled).
 */
import { esc, html, omple } from "../voice/narrator.js?v=133";
// One-letter names (C, T, D, R, P): glossary at the top of js/app.js.
import { T } from "../voice/templates.ca.js?v=133";
import { ESTETIQUES } from "./estetiques.js?v=133";
import { TIPUS } from "../engine/exits.js?v=133";
import { postits } from "./postit.js?v=133";

export const tx = (k, vars) => {
  if (!(k in T)) throw new Error(`pantalla: falta el text ${k}`);
  return omple(esc(T[k]), vars);
};

const boto = (acc, contingut, { i, cls } = {}) =>
  `<button type="button" class="${cls || "opcio"}" data-acc="${acc}"${i === undefined ? "" : ` data-i="${i}"`}>${contingut}</button>`;

// Maryam's icon: 力 (lì, «effort»), two strokes drawn as a path — no CJK font is needed or downloaded.
export const ICONA =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 8.2H18.6V16.8Q18.6 20.6 14.6 19.9' +
  'M11.4 3.2V9.4Q10.9 16.4 4 20.2" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" ' +
  'stroke-linejoin="round"/></svg>';

// `abans` (David's decision): the «back» icon, just before the question
// Maryam's words in chat bubbles (David's review «Bombolles i acusaments», 2026-12-17: B1 WhatsApp, C1, C2): one bubble
// per line of her text; between two bubbles, «escrivint…» (three dots, css/guia.css .esc) while the next one comes.
const ESCRIVINT = '<span class="esc" aria-hidden="true"><span><i></i><i></i><i></i></span></span>';
export const bombolles = (contingut) =>
  String(contingut)
    .split("<br>")
    .filter((l) => l.trim() !== "")
    .map((l) => `<p class="b">${l}</p>`)
    .join(ESCRIVINT);
// B5: the last exchange (Maryam's last bubble and the student's answer), faded, above the question; never clickable
const anterior = (a) =>
  a
    ? `<div class="hist" aria-hidden="true" inert><p class="b">${a.text}</p><p class="b jo">${esc(a.resposta)}</p></div>`
    : "";
const missatge = (contingut, abans = "", ant = null) =>
  `<div class="maryam"><p class="qui"><span class="avatar">${ICONA}</span>${tx("maryam")}</p>${anterior(ant)}` +
  `<div class="pregunta">${abans}<div class="text" id="missatge" tabindex="-1">${bombolles(contingut)}</div></div></div>`;

// A question of Maryam's with 2–4 answers is a poll, as in WhatsApp (David's review «Coherència de la conversa», C8,
// 2026-12-18): one white card on her side, «Tria'n una», a row with a circle for each answer; no counts. A single
// answer («D'acord») and longer lists are answers on the student's side (C1). `enquesta` gives the class and the
// group's name for the buttons' container.
const POLL_MIN = 2,
  POLL_MAX = 4;
const esEnquesta = (n) => n >= POLL_MIN && n <= POLL_MAX;
const contenidor = (n) =>
  esEnquesta(n) ? `<div class="opcions enquesta" role="group" aria-label="${tx("triaUna")}">` : `<div class="opcions">`;
const opcions = (llista, acc) =>
  (llista.some((o) => o.apart) || acc === "prova" ? `<div class="opcions">` : contenidor(llista.length)) +
  `${llista.map((o, i) => (o.apart ? '<hr class="apart">' : "") + boto(acc, html(o.text), { i })).join("")}</div>`;

// «Enrere» as an icon before the question (David's decision): a circle with ◀◀; its name for screen readers
const ICONA_ENRERE =
  '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11.6 8.2v7.6L6.4 12zM17.6 8.2v7.6L12.4 12z" fill="currentColor"/></svg>';
// The end of an episode (review UX/UI v81, E5): a card in the look of the student's world (css/guia.css .fi-ep): the
// topic, «Episodi N completat» («Sessió N completada» with «Sèries» off) and one mark per episode of the season.
const fiEpisodi = (ep) => {
  if (!ep) return "";
  const cls = (ESTETIQUES.find(([e]) => e === ep.estetica) || ESTETIQUES[0])[1];
  const marques = Array.from({ length: ep.de }, (_, k) => `<i${k < ep.n ? ' class="f"' : ""}></i>`).join("");
  const titol = ep.simple ? tx("fiSessio", { n: ep.n }) : tx("fiEpisodi", { n: ep.n });
  return (
    `<section class="fi-ep ${cls}" aria-label="${titol}">` +
    `<p class="k">${esc(ep.tema)}</p><p class="t">${titol}</p>` +
    `<div class="eps" aria-hidden="true">${marques}</div></section>`
  );
};
// The answer to «Necessito uns altres reptes» (David, OBSERVACIONS-v105 S2): a bubble of Maryam's, a continuation (no
// second name line, no tail), between the card and the student's answers. It is not inside `.maryam`, so the turn's
// entrance does not time it with the options; css/guia.css .repte-resp, and app.js `pinta` when it is the only change.
const repteBombolla = (r) =>
  r === "fet" || r === "no"
    ? `<div class="repte-resp"><div class="text">${bombolles(r === "fet" ? tx("repteFet") : tx("repteNo"))}</div></div>`
    : "";
const etiqueta = (label) => (label ? `<p class="etiqueta">${esc(label)}</p>` : "");
const nomEnrere = () => tx("enrere").replace(/^←\s*/, "");
const enrere = (v) =>
  v.enrere
    ? `<button type="button" class="enrere-icona" data-acc="enrere" title="${nomEnrere()}">${ICONA_ENRERE}<span class="sr">${nomEnrere()}</span></button>`
    : "";

// An activity that hands its result back opens in this same tab (David's decision): its «Torna a la Maryam» brings
// the tab back here with the result in the address (#r1, ARCHITECTURE §7). js/app.js notes the opening before it
// leaves. Those that return nothing (the book, the calculator…) open in a new tab, with no handle on this one.
const obre = (acc, href, text, returns) =>
  returns === false
    ? `<a class="${acc === "obre" || acc === "reobre" ? "opcio primari" : "enllac"}" data-acc="${acc}" href="${esc(href)}" target="_blank" rel="noopener">` +
      `${text} <span aria-hidden="true">↗</span><span class="sr"> ${tx("pestanyaNova")}</span></a>`
    : `<a class="${acc === "obre" || acc === "reobre" ? "opcio primari" : "enllac"}" data-acc="${acc}" href="${esc(href)}">${text}</a>`;

// The code is long and never shown (David's decision): only «Copia el codi». It is made
// after the view is drawn (it takes a few ms); js/app.js fills #codi and enables the button. #codi becomes visible
// only if the browser refuses to copy, so that the student can select it and copy it by hand.
// `nu` (the end of a session): no card, no title, no note, only the button. Every end screen has it, beside the
// completion card (David's decision): a student who never opens the menu would never save the code.
const codi = (nu = false) =>
  (nu
    ? `<section class="codi nu" aria-label="${tx("codiTitol")}">`
    : `<section class="codi" aria-labelledby="codi-titol"><h2 id="codi-titol">${tx("codiTitol")}</h2><p>${tx("codiExplica")}</p>`) +
  `<textarea class="valor" id="codi" readonly hidden aria-label="${tx("codiTitol")}"></textarea>` +
  `<button type="button" class="opcio" data-acc="copia" id="copia" disabled>${tx("copia")}</button>` +
  `<p class="estat" id="copiat" role="status"></p></section>`;

// «La meva evolució» (v.exits from js/engine/exits.js, v.estetica an id of js/ui/estetiques.js, v.nomError for
// «Superació»). Facts become sentences here; the look only changes colours, type and icons.
function evolucio(v) {
  const [id, cls, icones] = ESTETIQUES.find(([e]) => e === v.estetica) || ESTETIQUES[0];
  const { aconseguits, objectiu } = v.exits;
  const icona = (tipus) => icones[TIPUS.indexOf(tipus)];
  const ic = (tipus) =>
    `<span class="ic" aria-hidden="true">${id === "manga" ? `<span class="b">${icona(tipus)}</span>` : icona(tipus)}</span>`;
  // tx: the template escaped, then its {vars} filled (omple escapes them): already HTML, not escaped again
  const det = (a) => {
    if (a.tipus === "forca") return a.n ? tx("exForcaAra", { n: a.n }) : tx("exForcaRecord", { n: a.record });
    if (a.tipus === "victoria") return tx("exVictoria", { n: a.n });
    if (a.tipus === "superacio") return tx("exSuperacio", { error: v.nomError || a.codi });
    if (a.tipus === "esforc") return tx("exEsforc", { min: a.min, max: a.max });
    return "";
  };
  const item = (a) =>
    `<li>${ic(a.tipus)}<div><p class="nom">${esc(T["ex_" + a.tipus])}</p><p class="det">${det(a)}</p></div></li>`;
  const pct = Math.round((100 * objectiu.fet) / objectiu.total);
  const cami =
    `<li class="cami">${ic("objectiu")}<div><p class="nom">${esc(T.ex_objectiu)}</p>` +
    `<p class="det">${tx("exObjectiu", { t: objectiu.total })}</p>` +
    `<p class="det prog">${tx("exProgres", { fet: objectiu.fet, t: objectiu.total })}</p>` +
    `<div class="barra" role="img" aria-label="${pct}%"><i style="--fet:${pct}%"></i></div></div></li>`;
  const titol =
    id === "videojocs" ? "&gt; " + esc(T.exTitol) : id === "manga" ? esc(T.exTitol.toUpperCase()) : esc(T.exTitol);
  const sub = T["sub_" + id] ? tx("sub_" + id, { n: aconseguits.length, curs: v.curs || "" }) : "";
  return (
    `<section class="ex ${cls}" aria-labelledby="ex-titol"><header><h2 class="tt" id="ex-titol">${titol}</h2>` +
    (sub ? `<p class="st">${sub}</p>` : "") +
    `</header>` +
    (aconseguits.length ? "" : `<p class="buit">${esc(T.exBuit)}</p>`) +
    `<ol>${aconseguits.map(item).join("")}${cami}</ol></section>`
  );
}

/** The last day of a code, as «d/m/yyyy» (a code without it: «—»). */
const diaCurt = (d) =>
  typeof d === "string" && d.length === 10 ? `${+d.slice(8, 10)}/${+d.slice(5, 7)}/${d.slice(0, 4)}` : "—";

/** A yes/no question of Maryam's: her message, then the two buttons in the poll container. */
const confirma = (text, si, no) => missatge(text) + `${contenidor(2)}${si}${no}</div>`;

/** The activity's card: the label (none on the level test's) and «D'acord», the one button on any card. */
const targetaActivitat = (v) =>
  // no label on the level test's card (David: the card says nothing but «D'acord»)
  `<div class="activitat${v.label ? "" : " nua"}">${etiqueta(v.label)}` +
  // one button only (David: «massa opcions per dir que ara no»): «D'acord», no «Ara no» on any card. The
  // engine's `rebutja` and the dialogs' «Ara no» paths stay: «No l'he pogut fer», while waiting, still uses them
  `<div class="fila">${obre("obre", v.href, tx("somHi"), v.returns)}</div></div>`;

/** The waiting view's note under the card: the level test's, «aviat», or the one for a return tab; none for a page with no way back. */
const notaEspera = (v) =>
  v.sensAnat
    ? `<p class="nota">${tx("esperaProva")}</p>`
    : v.aviat
      ? `<p class="nota">${tx("esperaAviat")}</p>`
      : v.returns
        ? `<p class="nota">${tx("siTancada")}</p>`
        : "";

/** The end of the session: the completion card with «Copia el codi» in the same row, then the answers on the student's side. */
function pantallaFinal(v) {
  // the end of the session: the completion card with «Copia el codi» in the same row (it wraps under the card on a
  // narrow screen), then two answers alike, on the student's side: the objectives, the next session today. No «close
  // the tab» (a page the student opened can never close itself). When Maryam reminds the student to send the code
  // to the teacher (vistes.recordaCodi) the reminder sits above the same single button.
  return (
    missatge(html(v.text)) +
    `<div class="fi-fila">${fiEpisodi(v.episodi)}<div class="fi-copia">` +
    (v.recorda ? `<p class="nota avis-codi">${tx("recordaCodi", { docent: v.recorda.docent })}</p>` : "") +
    `${codi(true)}</div></div>` +
    repteBombolla(v.repte) +
    `<div class="opcions final">${boto("exits", tx("veureExits"))}${boto("unaMes", tx("unaMicaMes"))}</div>` +
    (v.encallat ? `<p class="nota">${tx("encallat", { docent: v.encallat })}</p>` : "") +
    (v.repte === "pot" ? `<div class="opcions">${boto("repte", tx("repteDemana"), { cls: "apart" })}</div>` : "")
  );
}

/** The code box where the student types it: the field, its help, the error if any, «Continua» and «Torna». */
const formulariCodi = (v) =>
  missatge(tx("entraTitol")) +
  `<form class="entra" data-acc="envia" novalidate><label class="sr" for="entrada">${tx("entraTitol")}</label>` +
  `<input id="entrada" name="codi" type="text" value="${esc(v.valor || "")}" autocomplete="off" autocapitalize="characters" ` +
  `spellcheck="false" aria-describedby="entra-ajuda${v.error ? " entra-error" : ""}">` +
  `<p class="ajuda" id="entra-ajuda">${tx("entraAjuda")}</p>` +
  (v.error ? `<p class="error" id="entra-error" role="alert">${tx("codi_" + v.error)}</p>` : "") +
  `<div class="opcions"><button type="submit" class="opcio primari">${tx("continua")}</button>${boto("torna", tx("torna"))}</div></form>`;

/** One renderer per kind of view: view → HTML. */
const VISTES = {
  carregant: () => missatge(tx("carregant")),
  error: (v) => missatge(tx("errorCarrega")) + (v.detall ? `<p class="detall">${esc(v.detall)}</p>` : ""),
  // «Carregar un codi» is in the menu, not under the question
  torn: (v) =>
    missatge(html(v.text), enrere(v), v.anterior) +
    ("nuvol" in v ? postits(v.opcions, v.nuvol) : opcions(v.opcions, "tria")),
  activitat: (v) => missatge(html(v.text), enrere(v), v.anterior) + targetaActivitat(v),
  espera: (v) =>
    missatge(v.returns ? tx("espera") : `${tx("esperaLlibre")}<br>${tx("hoHasFet")}`, enrere(v)) +
    // «Torna a obrir l'activitat» is the main button, green like «D'acord» (David, 2026-12-18: «gairebé no es veu on
    // ha de clicar»); the answers below are for an activity already closed
    `<div class="activitat">${etiqueta(v.label)}<div class="fila">${obre("reobre", v.href, tx("obreDeNou"), v.returns)}</div></div>` +
    notaEspera(v) +
    opcions(v.opcions, "anat") +
    (v.prova ? `<div class="prova"><p>${tx("prova")}</p>${opcions(v.prova, "prova")}</div>` : ""),
  final: pantallaFinal,
  codi: () => codi() + `<div class="opcions">${boto("torna", tx("torna"))}</div>`,
  exits: (v) => missatge(tx("exMissatge")) + evolucio(v) + `<div class="opcions">${boto("torna", tx("torna"))}</div>`,
  entraCodi: formulariCodi,
  benvinguda: (v) =>
    missatge(
      tx("holaDeNou") +
        (v.millora ? "<br>" + tx("millorat", v.millora) : "") +
        (v.dema ? "<br>" + tx("quedat", { dema: v.dema }) : "") +
        (v.capitol ? "" : "<br>" + tx("aprenent"))
    ) +
    // no «No sóc jo: vull començar de zero» (David: «si això li passa a algun alumne, ja l'ajudaré jo
    // personalment»); «Començar de nou» is still in the menu
    `<div class="opcions">${boto("comencem", tx("comencem"))}</div>`,
  altra: (v) =>
    missatge(v.retorn ? tx("altraRetorn") : tx("altra")) +
    `<div class="opcions">${boto("continuaAqui", tx("continuaAqui"))}</div>`,
  canviTema: (v) =>
    confirma(tx("canviTema", { deTema: v.deTema }), boto("siCanvia", tx("siCanvia")), boto("torna", tx("no"))),
  segur: () => confirma(tx("segur"), boto("confirma", tx("siDeNou")), boto("torna", tx("no"))),
  codiAntic: (v) => {
    const dies = { codi: diaCurt(v.codi), local: diaCurt(v.local) };
    return confirma(
      v.diferent ? tx("codiDiferent", dies) : tx("codiAntic", dies),
      boto("usaCodi", tx("usaCodi")),
      boto("torna", tx("no"))
    );
  },
};

export function vistaHTML(v) {
  if (!Object.hasOwn(VISTES, v.tipus)) throw new Error(`pantalla: vista desconeguda ${v.tipus}`);
  return VISTES[v.tipus](v);
}
