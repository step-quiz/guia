/**
 * js/voice/templates.ca.js — every sentence of the screen that is not part of a dialog: buttons, the waiting
 * screen, the continuation code, the welcome back. Student-facing, Catalan, reviewed by David sentence by sentence.
 * The dialogs' own texts live in content/dialogs/*.json.
 * {name} is a variable the screen fills in (its value is escaped).
 */
export const T = {
  // Page and frame
  // The header (compact, left, David's decision)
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
    "Aquest navegador és massa antic per acceptar el codi. La feina es desa aquí igualment; per tenir el codi, actualitza'l o fes servir un altre navegador.",
  senseMemoria:
    "Aquest navegador no em deixa guardar res: quan tanquis la pàgina, ho oblidaré. Apunta't el codi que et donaré al final.",
  enrere: "← Enrere",
  elMeuCodi: "El meu codi",
  deNou: "Començar de nou",
  versio: "Versió {n}",
  // Texts reviewed by David: the achievement lines carry no final full stop; {curs} is the school year worked out from the server's clock (js/app.js, «2026-27»).
  // The student's colour (footer; js/ui/colors.js). Each name is the swatch's accessible name.
  color: "Color",
  triaColor: "Tria el color de la pàgina",
  // «La meva evolució», the achievements (js/engine/exits.js; the look: js/ui/estetiques.js).
  elsMeusExits: "Els meus èxits",
  // the footer menu: ☰, two groups
  menu: "Menú",
  grupFeina: "Dades",
  grupAparenca: "Aparença",
  estil: "Avatar",
  triaEstil: "Tria el teu avatar",
  // the words of the series (temporada, capítol) on, or plain ones (tema, sessió) off: a switch
  series: "Sèries",
  // light or dark (to David's sentence review)
  modeNom: "Mode",
  mode_auto: "Sistema",
  mode_clar: "Clar",
  mode_fosc: "Fosc",
  // the two golden buttons at the foot of the menu (David's decision): each opens its line below them
  premiKanji: "力",
  premiKanjiNom: "Què vol dir 力?",
  premiKanjiText:
    "力 (chikara) és un caràcter japonès que vol dir «força». 努力 (doryoku) vol dir «esforç»: la força que dediques cada dia per superar-te.",
  premiMaryam: "Maryam",
  premiMaryamText:
    "Aquest lloc web està dedicat a la memòria de Maryam Mirzakhani (1977–2017), una matemàtica brillant que va guanyar la Medalla Fields.",
  // The optional «MS-DOS 1988» look (docs/estil-dos.md; all to David's sentence review). premiKanjiTextDos is the
  // kanji's sentence without 努 (the DOS font draws 力 only): the modern look keeps premiKanjiText as it was.
  estilNom: "Estil",
  estil_dos: "MS-DOS 1988",
  premiMaryamDos: "Maryam Mirzakhani",
  premiKanjiTextDos:
    "力 (chikara) és un caràcter japonès que vol dir «força». Doryoku vol dir «esforç»: la força que dediques cada dia per superar-te.",
  dosObrint: "Obrint l'activitat…",
  dosAjuda: "Clica amb el ratolí, o Tab i Intro",
  dosTu: "Tu: {resposta}",
  dosLletra: "Lletra PxPlus IBM VGA 8x16, © VileR (int10h.org), CC BY-SA 4.0",
  franjaNom: "Constància: {pct} %",
  // the teacher's link: the topic it changed to, and the teacher's own message ({qui}: «El teu professor»…)
  encarrecTema: "{qui} vol que treballis {elTema}: comencem-hi ara.",
  encarrecMissatge: "{qui} et diu: «{missatge}»",
  // the class's link (js/io/enllac.js): what the student is told when it is opened ({docent}: «el teu professor»…)
  indicacioNova: "{qui} m'ha deixat una indicació per a tu.",
  indicacioDespres: "{qui} m'ha deixat una indicació per a tu. La veuràs quan comencis la propera sessió.",
  indicacioParla: "Has de parlar amb {docent} tan aviat com puguis.",
  indicacioCap: "{qui} no m'ha deixat cap indicació per a tu. Continuem com sempre.",
  indicacioSabuda:
    "{qui} volia que llegissis un exemple, però aquests dies això ja t'ha sortit bé. No cal que el llegeixis.",
  indicacioFora:
    "En aquest enllaç no hi ha res per a tu. Potser {docent} encara no té el teu codi: copia'l i envia-l'hi.",
  indicacioSenseFeina:
    "En aquest navegador no hi ha la teva feina. Carrega-hi el teu codi i veuràs què t'ha deixat {docent}.",
  // the teacher looks at Maryam as one of his students (?mira=)
  mira: "Així ho veurà l'alumne. Aquí no es desa res.",
  // The session's progress bar, top right: active minutes of the minutes chosen
  progres: "{n} de {de} min",
  progresEtiqueta: "Temps de feina d'avui",
  progresMarca: "A partir d'aquí, la sessió ja compta",
  // the menu's row of the season's length (David's decision): with «Sèries» on or off, with the topic or not yet
  sessionsSerie: "Nombre d'episodis de la temporada «{tema}»",
  sessionsSimple: "Nombre de sessions",
  sessionsSerieSense: "Nombre d'episodis per temporada",
  sessionsSimpleSense: "Nombre de sessions",
  // the end of a session (David's decision): how many of the season's sessions are done, today's included
  compteSerie: "Portes fets {n} de {de} episodis.",
  compteSimple: "Portes fetes {n} de {de} sessions.",
  // a second session the same day (it goes on with the first), one too short to count, and the last one ahead
  estonaMes: "Avui has fet una estona més.",
  sessioCurta: "Aquesta sessió ha estat curta: la completem el proper dia.",
  ultimaSessio: "La propera sessió farem la prova final.",
  // a season without a new step goes on (temporada.allarga)
  allargadaSerie: "Hem afegit {mes} episodis a aquesta temporada, perquè tinguis més temps per a aquest pas.",
  allargadaSimple: "Hem afegit {mes} sessions a aquest tema, perquè tinguis més temps per a aquest pas.",
  // the end-of-episode card of the end screen (to David's sentence review)
  fiEpisodi: "Episodi {n} completat",
  // what Maryam says first when the student comes back from an activity (js/voice/acusament.js, his wording where he changed it, David's decision)
  ackRes1: "Molt bé, has vist un exemple de com es resol.",
  ackRes2: "Perfecte: ja has vist com es fa, pas a pas.",
  ackBe1: "Has tornat amb {k} de {n} bé. Molt bé!",
  ackBe2: "{k} de {n}! T'ha sortit molt bé.",
  ackMig1: "{k} de {n} bé. Anem bé.",
  ackMig2: "Has aconseguit fer-ne bé {k} de {n}.",
  ackMal1: "Segueix treballant, molts ànims.",
  ackMal2: "Endavant, segueix amb el teu esforç.",
  ackFitxa: "Fitxa feta, gràcies!",
  ackAlumne: "D'acord, m'ho apunto.",
  ackNo: "Entesos.",
  // The next turn already judges the result: the figure only (to David's sentence review)
  ackXifra: "{k} de {n} bé.",
  // a review counts first attempts only
  ackXifraRepas: "{k} de {n} a la primera.",
  fiSessio: "Sessió {n} completada",
  exTitol: "La meva evolució",
  exMissatge: "Aquí tens tot el que ja has aconseguit",
  ex_forca: "Força",
  ex_victoria: "Victòria",
  ex_superacio: "Superació",
  ex_esforc: "Esforç",
  ex_objectiu: "Objectiu",
  exForcaAra: "Portes {n} setmanes seguides venint els dies que tocaven",
  exForcaRecord: "El teu rècord: {n} setmanes seguides",
  exVictoria: "{n} exercicis ben resolts, sense ajuda",
  exSuperacio: "Això ja ho domines: {error}",
  exEsforc: "{min} minuts de feina de debò; el teu millor dia, {max} minuts",
  exObjectiu: "Venir {t} dies aquesta setmana",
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
  sub_videojocs: "{n} ÈXITS",
  sub_videojocs1: "1 ÈXIT",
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
  somHi: "D'acord",
  pestanyaNova: "(s'obre en una pestanya nova)",
  // The activity's layer over the conversation (js/app.js obreCapa): its name for screen readers and its button
  capaNom: "Activitat",
  capaTanca: "Tanca ✕",
  obreDeNou: "Torna a obrir l'activitat",
  espera: "Quan acabis, prem «Torna a la Maryam» a l'activitat i continuarem.",
  siTancada: "Si ja l'has tancada, digues-me com t'ha anat:",
  // the first minutes of an activity, and the level test (it cannot be skipped: David's decision)
  esperaAviat: "Si la tanques sense prémer «Torna a la Maryam», d'aquí a uns minuts podràs dir-me com t'ha anat.",
  esperaProva: "Si l'has tancada, torna-la a obrir: la necessito per saber per on començar.",
  // the end screen, while a season is under way: «Necessito uns altres reptes» (it left the weekly close)
  // the end screen: the code to the teacher, and a student stuck
  recordaCodi: "Fa dies que no copies el teu codi. Copia'l i envia'l {aDocent}.",
  encallat: "Fa uns quants dies que les tandes et costen. Explica-ho {aDocent}: t'ajudarà.",
  repteDemana: "Necessito uns altres reptes, perquè aquests són massa fàcils per a mi",
  repteFet: "D'acord: la propera sessió farem un pas més difícil.",
  // the last step, and the last session but one: only the final test comes next
  repteUltim: "Ja ets a l'últim pas. La propera sessió farem la prova final.",
  repteFinal: "Ho tinc apuntat.",
  repteNo: "Ho tinc apuntat. Abans de pujar, cal que avui t'hagi sortit bé una tanda d'aquest pas.",
  esperaLlibre: "Quan acabis, torna aquí.",
  hoHasFet: "Ho has fet?",
  anatTotes: "Les he fet totes bé",
  anatMajoria: "N'he fet bé la majoria",
  anatPoques: "M'he equivocat en bastantes",
  anatNoPogut: "No l'he pogut fer",
  anatExplica: "Vull que {meuDocent} m'ho expliqui a classe",
  prova: "Només per provar (l'alumne no ho veu): tria què ha tornat l'activitat.",

  // Two tabs with Maryam (the activity's tab became Maryam with «Torna a la Maryam», or the page is open twice)
  altraRetorn: "Ja pots continuar a l'altra pestanya que t'he obert.",
  altra: "Continuem a l'altra pestanya.",
  continuaAqui: "Continua aquí",

  // The continuation code
  codiTitol: "El teu codi",
  codiExplica: "Copia el codi i envia-te'l per correu. A l'altre ordinador: ☰ → Carregar un codi.",
  copia: "Copia el codi",
  copiat: "Codi copiat",
  noCopiat: "No l'he pogut copiar: selecciona'l i copia'l tu.",
  // The final screen: one more short session the same day
  unaMicaMes: "Vull continuar una estona més",
  veureExits: "Vull veure els meus objectius",
  // a question with 2–4 answers, as a WhatsApp poll: the group's name for screen readers only (David's decision)
  triaUna: "Tria'n una",
  torna: "Torna",
  // in the menu, beside «Començar de nou»: always there, whatever is on screen
  carregaCodi: "Carregar un codi",
  entraTitol: "Enganxa el codi que et va donar la Maryam",
  entraAjuda: "És un text llarg que comença per «TM2…». Enganxa'l sencer",
  continua: "Continua",
  codi_versio: "Aquest codi és d'una altra versió de la Maryam.",
  codi_illegible: "Aquest codi no es pot llegir. Revisa'l.",

  // Coming back
  holaDeNou: "Hola de nou!",
  // The last session's newest set did better than the one before it of the same activity
  millorat: "L'últim dia vas millorar: en vas fer {ara} de {total} bé, i la vegada anterior {abans}.",
  quedat: "L'últim dia vam quedar que la propera sessió treballaríem {dema}.",
  aprenent: "Avui comencem un tema nou.",
  comencem: "D'acord, comencem",

  // Starting again
  segur:
    "Segur que vols començar de nou? S'esborrarà el que la Maryam sap de tu en aquest ordinador. Si tens el teu codi, ho podràs recuperar.",
  siDeNou: "Sí, comença de nou",

  // Changing topic (the menu): the season closes as it is, and the topic choice follows
  canviaTema: "Canviar de tema",
  canviTema: "Segur que vols canviar de tema? El que has fet {deTema} queda desat, i ara en triaràs un altre.",
  siCanvia: "Sí, canvia de tema",
  no: "No",

  // A code older than what this computer keeps: replacing would lose the newer work
  codiAntic:
    "Aquest codi és d'abans: arriba fins al {codi}, i aquí tinc el que has fet fins al {local}. Si el fas servir, perdràs el que vas fer després.",
  // the code has work this computer lacks and lacks some of this computer's: to review
  codiDiferent:
    "Aquest codi no té tota la feina que has fet en aquest ordinador: aquí n'hi ha fins al {local}. Si el fas servir, perdràs la feina que el codi no té.",
  usaCodi: "Sí, fes servir el codi",
};
