/**
 * js/voice/templates.ca.js — every sentence of the screen that is not part of a dialog: buttons, the waiting
 * screen, the continuation code, the welcome back. Student-facing, Catalan, reviewed by David sentence by sentence.
 * The dialogs' own texts live in content/dialogs/*.json.
 * {name} is a variable the screen fills in (its value is escaped).
 */
export const T = {
  // Page and frame
  // The header (David, 2026-12-11, header configurator: design «targeta», compact, left; the icon changes
  // with the day of the week: ICONES_DIA in js/app.js)
  titol: "Mates-PRO",
  marca: "Mates-PRO",
  maryam: "Maryam",
  carregant: "Un moment…",
  // These three also appear, the same, in index.html: they must show even when the JavaScript does not run.
  vigia:
    "La pàgina no s'ha pogut carregar bé. Torna-la a carregar; si continua igual, avisa el teu professor o la teva professora.",
  antic: "Aquest navegador és massa antic per parlar amb la Maryam. Prova-ho amb un altre navegador actualitzat.",
  senseJs: "Per parlar amb la Maryam cal que el navegador tingui el JavaScript activat.",
  errorCarrega: "No he pogut carregar la conversa. Torna-ho a provar d'aquí a una estona.",
  retornIgnorat:
    "Aquest resultat no l'he pogut apuntar: ja el tenia, o és d'una altra activitat. Si no és a la conversa, torna a fer l'activitat des d'aquí.",
  memoriaTrencada:
    "No he pogut llegir la feina que tenia guardada en aquest navegador. N'he fet una còpia i comencem de nou; si tens el codi, el pots fer servir per continuar.",
  memoriaNova:
    "Aquest navegador té la feina guardada per una versió més nova de la Maryam. Torna a carregar la pàgina; mentrestant, el que facis avui no es guardarà.",
  senseCodi:
    "Aquest navegador és massa antic per fer el codi per continuar en un altre ordinador. La feina es guarda aquí igualment; per tenir el codi, actualitza'l o fes servir un altre navegador.",
  senseMemoria:
    "Aquest navegador no em deixa guardar res: quan tanquis la pàgina, ho oblidaré. Apunta't el codi que et donaré al final.",
  enrere: "← Enrere",
  elMeuCodi: "El meu codi",
  deNou: "Començar de nou",
  versio: "Versió {n}",
  // Texts reviewed by David on 2026-12-11 (artifact «TOP-Mates · revisió de textos», the name of then): the achievement lines carry no
  // final full stop; {curs} is the school year worked out from the server's clock (js/app.js, «2026-27»).
  // The student's colour (footer; js/ui/colors.js). Each name is the swatch's accessible name.
  color: "Color",
  triaColor: "Tria el color de la pàgina",
  // «La meva evolució», the achievements (js/engine/exits.js; the look: js/ui/estetiques.js). David, 2026-12-11.
  elsMeusExits: "Els meus èxits",
  // the footer menu: ☰, two groups
  menu: "Menú",
  grupFeina: "Dades", // «La meva feina» until page version 50 (David)
  grupAparenca: "Aparença",
  estil: "Avatar",
  triaEstil: "Tria el teu avatar",
  // the words of the series (temporada, capítol) on, or plain ones (tema, sessió) off: a switch since page version 50
  series: "Sèries",
  // The season and its chapter, above Maryam's words, in either vocabulary
  capitolSerie: "Temporada {t} · {tema} · Capítol {n} de {de}",
  capitolSerieZero: "Temporada {t} · {tema} · Capítol 0",
  capitolSimple: "{tema} · Sessió {n} de {de}",
  capitolSimpleZero: "{tema} · Comencem",
  // The session's progress bar, top right: active minutes of the minutes chosen
  progres: "{n} de {de} min",
  progresEtiqueta: "Temps de feina d'avui",
  progresMarca: "A partir d'aquí, la sessió ja compta com a capítol",
  // At the end of a session with a season under way: what the session was (js/engine/temporada.js tancaSessio)
  // the end of a season's first day (page version 53): what the series is, said after the level test, not before it
  // the menu's row of the season's length (page version 53, David): with «Sèries» on or off, with the topic or not yet
  sessionsSerie: "Nombre d'episodis de la temporada «{tema}»",
  sessionsSimple: "Nombre de sessions per millorar «{tema}»",
  sessionsSerieSense: "Nombre d'episodis per temporada",
  sessionsSimpleSense: "Nombre de sessions",
  serieSerie:
    "Ho farem com en una sèrie: avui ha començat la teva \\btemporada {n}\\b, de {de} capítols. Cada sessió serà un capítol.",
  serieSimple: "Ho treballarem durant \\b{de} sessions\\b.",
  fetNouSerie: "Avui has fet el \\bcapítol {n} de {de}\\b.",
  fetNouSimple: "Avui has fet la \\bsessió {n} de {de}\\b.",
  fetTallSerie: "Aquesta sessió és el \\bdirector's cut\\b del capítol {n}: els minuts se sumen al capítol d'avui.",
  fetTallSimple: "Aquests minuts se sumen a la sessió d'avui.",
  fetNoSerie:
    "Avui no compta com a capítol: cal acabar el que t'he proposat, o fer 15 minuts de feina. Tot el que has fet queda apuntat.",
  fetNoSimple:
    "Avui no compta com a sessió: cal acabar el que t'he proposat, o fer 15 minuts de feina. Tot el que has fet queda apuntat.",
  exTitol: "La meva evolució",
  exMissatge: "Aquí tens tot el que ja has aconseguit",
  ex_forca: "Força",
  ex_victoria: "Victòria",
  ex_superacio: "Superació",
  ex_esforc: "Esforç",
  ex_objectiu: "Objectiu",
  exForcaAra: "Has vingut {n} dies seguits",
  exForcaRecord: "El teu rècord: {n} dies seguits",
  exVictoria: "{n} exercicis ben resolts, sense ajuda",
  exSuperacio: "Això ja ho domines: {error}",
  exEsforc: "{min} minuts de feina de debò; el teu millor dia, {max} minuts",
  exObjectiu: "Aconseguir {t} dies seguits",
  exProgres: "{fet} de {t}",
  exBuit: "Aquí veuràs tot el que has aconseguit",
  est_escenari: "Escenari",
  est_cinema: "Cinema èpic",
  est_magia: "Escola de màgia",
  est_esports: "Esports",
  est_manga: "Manga",
  est_videojocs: "Videojocs",
  sub_escenari: "Mates en directe · Els hits",
  sub_cinema: "La teva història èpica · Capítols",
  sub_magia: "Poders · habilitats",
  sub_esports: "CURS · · · {curs}", // «TEMPORADA» is the season of the series now
  // (manga has no subtitle: David left it empty)
  sub_videojocs: "NIVELL {n}",
  color_violeta: "Violeta",
  color_lila: "Lila",
  color_fucsia: "Fúcsia",
  color_rosa: "Rosa",
  color_vermell: "Vermell",
  color_granat: "Granat",
  color_taronja: "Taronja",
  color_marro: "Marró",
  color_mostassa: "Mostassa",
  color_oliva: "Oliva",
  color_verd: "Verd",
  color_maragda: "Maragda",
  color_turquesa: "Turquesa",
  color_cian: "Cian",
  color_indi: "Indi",
  color_pissarra: "Pissarra",

  // A sibling activity
  somHi: "D'acord", // «Som-hi» until page version 53
  pestanyaNova: "(s'obre en una pestanya nova)",
  obreDeNou: "Torna a obrir l'activitat",
  espera: "Quan acabis, prem «Torna a la Maryam» a l'activitat i continuarem.",
  siTancada: "Si ja l'has tancada, digues-me com t'ha anat:",
  esperaLlibre: "Quan acabis, torna aquí.",
  hoHasFet: "Ho has fet?",
  anatTotes: "Les he fet totes bé",
  anatMajoria: "N'he fet bé la majoria",
  anatPoques: "M'he equivocat en bastantes",
  anatNoPogut: "No l'he pogut fer",
  prova: "Només per provar (l'alumne no ho veu): tria què ha tornat l'activitat.",

  // Two tabs with Maryam (the activity's tab became Maryam with «Torna a la Maryam», or the page is open twice)
  altraRetorn: "Ja pots continuar a l'altra pestanya que t'he obert.",
  altra: "Continuem a l'altra pestanya.",
  continuaAqui: "Continua aquí",

  // The continuation code
  codiTitol: "El teu codi",
  codiExplica: "Copia el codi i desa'l en local, per si vols canviar de PC o tablet",
  copia: "Copia el codi",
  copiat: "Codi copiat",
  noCopiat: "No l'he pogut copiar: selecciona'l i copia'l tu.",
  // The final screen: one more short session the same day
  unaMicaMes: "Vull fer una altra sessió",
  veureExits: "Mira els teus èxits",
  torna: "Torna",
  // in the menu, beside «Començar de nou» (page version 50); before, «Ja he parlat amb la Maryam en un altre ordinador»
  // under the first question and the greeting of a known student
  carregaCodi: "Carregar un codi",
  entraTitol: "Enganxa el codi que et va donar la Maryam",
  entraAjuda: "És un text llarg que comença per «TM2…». Enganxa'l sencer",
  continua: "Continua",
  codi_versio: "Aquest codi és d'una altra versió de la Maryam.",
  codi_illegible: "Aquest codi no es pot llegir. Revisa'l.",

  // Coming back
  holaDeNou: "Hola de nou!",
  quedat: "L'últim dia vam quedar que la propera sessió treballaríem {dema}.",
  aprenent:
    "Encara estic aprenent a preparar les sessions següents. De moment, podem tornar a fer la conversa del primer dia.",
  comencem: "D'acord, comencem",

  // Starting again
  segur:
    "Segur que vols començar de nou? S'esborrarà el que la Maryam sap de tu en aquest ordinador. Si tens el teu codi, ho podràs recuperar.",
  siDeNou: "Sí, comença de nou",
  no: "No",

  // A code older than what this computer keeps: replacing would lose the newer work
  codiAntic:
    "Aquest codi és d'abans: arriba fins al {codi}, i aquí tinc el que has fet fins al {local}. Si el fas servir, perdràs el que vas fer després.",
  // the code has work this computer lacks and lacks some of this computer's: to review
  codiDiferent:
    "Aquest codi no té tota la feina que has fet en aquest ordinador: aquí n'hi ha fins al {local}. Si el fas servir, perdràs la que el codi no té.",
  usaCodi: "Sí, fes servir el codi",
};
