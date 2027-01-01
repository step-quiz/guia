# MARYAMH.md — Maryam with an AI («MaryamH»): decisions, design and plan

> **Paused by David, 2027-01-01, hours after approving the plan:** «Jo veig que comporta molts canvis legals el fet d'usar MaryamH. Per tant, de moment no ho implemento. Tot el que hem reflexionat en aquesta conversa crec que pot servir per
> millorar MaryamD.» So: guia stays a static site, with no accounts, no server and no AI; the pupil's code reaches him through a Google Form of the school. **Do not build nor propose §2–§6 and §9 unless he asks.** What goes on, for MaryamD: the
> ten examples (§3), ½x = 8, the paper of the 25th, and the decisions of §1 that need no AI (B2–B7, C2, C5, G2, N2). What comes now is in `PLAN.md` §0: the teacher's instructions to Maryam by a code, and a better analyser.

Cold-start briefing. Written 2027-01-01 (page version 167) from David's answers; he approved the plan the same day (P1–P5). **Nothing of MaryamH is built**: only
what is for everybody (§9, «done»). Talk to David in Catalan. He decides; propose first, deliver by ZIP.

- **MaryamD** (deterministic) = what is published. **MaryamH** (heuristic) = the same page, content and engine for a pupil who has signed in: at night an
  AI reads what the pupil answered, looks for the cause of what fails and prepares the next session: an example made for that pupil, and the exercises.
  David approves it. The AI never answers live, and the pupil can never write to it. No account, no order, an order not approved, Claude down or out of quota → MaryamD.
- David's words for the core: «MaryamH ha de pensar un exemple concret que vagi bé per superar la dificultat concreta que ella detectarà en aquella situació. Encara
  millor: l'exemple concret de la Maryam respondrà a les 3 últimes situacions de l'alumne».
- **Survey**: artifact «MaryamH: quina IA volem», https://claude.ai/artifact/GHB66s1fMW2xtVbFB2hegL, slug `7bbb3277-be34-478a-aea8-3db81592a52d` (private to his account), db
  `respostes/<id>` `{decisio, comentari, quan}` (his), `repliques/<id>` `{text, estat, quan}` (Claude's); its `NOTES.md` has the evidence, the code seams and the tested programs.
- The model for the night is `step-quiz/forum` (Supabase + Edge Function with two MCP tools + scheduled task + «callar està bé»): its `HANDOUT.md` §6, `sql/fase-2.sql`, `ia/encarrec.txt`.

## 1. What David decided (2026-12-31 and 2027-01-01)

**Privacy, above everything.** «Mai, mai, mai deixarem que un alumne escrigui res. És la manera que tenim de protegir la informació de menors cap a una IA.» · «un alumne mai pot
enviar cap tipus d'informació» (no photos, C8) · «Només poden seleccionar opcions o bé escriure nombres» · «no s'ha de permetre que quan es demana un coeficient, puguin escriure una frase com
una adreça postal» · the pupil cannot talk to the AI «motu propio» (E1) · no notes of his about a pupil either (F2: «Hem de protegir la intimitat i privacitat dels alumnes»).

| Id | Decision |
|---|---|
| A1, A2 | First for pupils with a weak base who work. The measure: the error does not come back in the next session |
| A3, A5 | No study, no coin, no target figure: he sees it in class. (The page may still count what costs nobody anything, §6) |
| A6 | He would go back to MaryamD if a hint harms a pupil, or if, talking with them, he does not notice «un ajut gairebé humà» |
| B1 | Same slip every day → the same set, with a hint written for that slip |
| B2 | All well done at the second attempt → forward («qui ho resol al segon intent també en sap»). Done in MaryamD too, version 166 |
| B3, B4, B5 | After days away: the board, then the set. Random answers: tell him. Two slips at once: the more basic one first (the sign) |
| B6 | For the very insecure: «un esquema amb totes les possibilitats, amb un exemple de cada: 3x=12, −3x=12, ⅓x=12, −⅓x=12…» |
| B7 | First «explica'm exactament en quin punt et bloqueges» (by buttons); then a similar example, and «si li costa igual que l'altre, o potser menys» |
| C1–C6 | Cause kept only if it explains at least two answers; 3 exercises of what fails + 2 of what is known; new hints, checked not to give the result; a small graph; an opening sentence only if there is a fact worth it; one or two new explanations a week |
| C7, C9 | A button, never a text. **Month one only: the example, the cause, the exercises** |
| D1, D2 | The AI may keep the step, go down or open a prerequisite; never forward. Never touches: mastery, the final test, when a review is due, topic and minutes, texts he has approved |
| D3, D4 | He approves everything in month one, the riskiest first; 10–15 minutes a day. Not approved yet → **nothing new: MaryamD** (2027-01-01) |
| E1–E3 | Maryam speaks, with the label «IA». The rule, or a similar case. May name one slip a session, with its example in front |
| E4 | Never paternalistic, condescending or sarcastic. «freda però honesta»; no victory too early; no reminding of failure after failure. Clear and simple as a good teacher on video (he named one: take the qualities, never imitate a real person) |
| F1, F3 | A card for each pupil, by their latest session. 20 pupils, about 15 constant |
| G1, G2 | Alias + three words made by the program; the browser must be able to remember them. Every activity sends the wrong answers, also with MaryamD |
| G3 | One page for the school's management before any password is handed out (2027-01-01); what the Departament asks for, §7 |
| H1, H2 | His own Claude account, as the forum (if the DPD accepts it, §7); «Només la meva quota de IA Claude mensual, res més» |
| H3 | Entrance exam: 100 invented cases and 20 real ones corrected by him; 8 out of 10 |
| I1–I3 | Account and AI are two switches; a discreet «Tinc usuari» on the same page; once a month, what MaryamD learns from MaryamH |
| J1, J2 | A group with the AI in February; only Equacions. **On 11 January, only MaryamD** (2027-01-01) |
| N1, N6 | Examples: their own equation half done, or the first step; «3·(5x+2) és el triple de cinc caixes i dos pomes», money, the pupil as protagonist («tu puges 2 esglaons i després…») |
| N2–N5 | A button «No sé com començar» with the first step; the AI also works shortly after a session, not only at night; a sudden jump is flagged to him; on 25 January a paper exercise for each pupil |
| **P1, P2** | **This is the MaryamH he wants** (§2) and this is the calendar (§9) |
| **P3** | Ten invented cases with the example the AI would prepare; he corrects them sentence by sentence, **before anything is built**: they are the models the AI will imitate (§3) |
| **P4** | ½x = 8 and −⅓x = 12 at step 1, «al febrer, també per a MaryamD» (`temes/TOPIC-EQUACIONS.md`) |
| **P5** | The paper of the 25th: one equation of the pupil's and one the same for everybody. Done in the analyser, version 167 |

His own example, the tone to copy: «El 3 és el triple i té un poder sobre tot el parèntesi. Per tant: x+2 són una caixa i dues pomes. Per tant, 3·(x+2) són tres caixes i sis pomes.»

## 2. How a session of MaryamH is made

1. The pupil works. The page saves **the same rich code they copy today** (`js/io/codiric.js`, «TM2.…»), now by itself. It already carries day, activity, attempts, seconds and up to 20
   wrong answers of the last 14 days (`mostres`: equation, step, written, right).
2. At night (§5) the AI gets, for each pupil with something new: the **last three situations** (an answer that failed, an activity left halfway, «No sé com començar»), the right answers of the same steps, which
   examples they have had and what happened next, and what it may choose from. A random reading id; no alias.
3. It answers with an **order** (§3), or with silence and the reason.
4. A program checks it (§4). David approves, changes or discards it on his page, the riskiest first.
5. The pupil opens Maryam: the example with the label «IA», then the set. Afterwards the program notes whether the slip came back.

**Month one** (C9): example + cause + exercises. **Month two**: the small graph (C4), hints (C3), the opening sentence (C5), the buttons (B7, C7). **Later**: explanations for everybody (C6), and what goes to MaryamD (I3).

## 3. The order

```json
{ "lectura": "…", "cal": true, "perque": "una frase per al David",
  "fets": [1, 3],
  "hipotesi": { "pas": "PAS_PARENTESI", "formula": "b", "en_paraules": "només multiplica el primer terme" },
  "exemple": { "tipus": "caixes", "frases": ["…"], "igualtats": [["2(x+4)", "2x+8"]] },
  "serie": { "recurs": "op.equacions.n3", "falla": 3, "sap": 2, "primer": "sap" } }
```

- **Fact, hypothesis, check, help.** `fets` are the situations it rests on. `formula` uses the two numbers of the step (`a(x+b)`: a, b; passing a term: a − b; `ax=b`: b : a; denominators: a·b). The
  **first equation of the kind that fails is the check**: chosen so that the hypothesis predicts a wrong value that no other likely rule gives.
- **With no cause, the example still makes sense**: the step that fails is always known, the cause only says where to put the stress.
- `tipus`: `meitat` (their own equation half done), `primer-pas`, `caixes`, `diners`, `tu`, `esquema`, `semblant`. A type that did not help this pupil with this cause is not repeated. Which one works best
  for a cause is counted over the whole group, never as a label on a pupil.
- **The models of the examples** (P3; since the pause, the sentences **Maryam herself** will say when a slip comes twice, as templates: `NOTES.md` of the artifact says which slip each one is for): artifact «Deu exemples per corregir», https://claude.ai/artifact/5kBF8bgENrzh1iHxjRGN8a, slug `266bd980-70d4-4dd4-b70e-196ab011e483` (private to his account): ten cases, `c1`–`c10`, 36 sentences, with
  the facts, the cause and the example; db `frases/<id>` `{original, nou}` only where he changed it, `comentaris/<case>`, `repliques/<id>` (Claude's). When he says «Revisa artifact»: save the ten, as he leaves them, in `tools/maryamh/` and write the
  rule learned here. «Continua tu» is on paper: Maryam has no box for it; he may ask for one.
- **He corrected the first two and asked for a new one that learns from it** (2027-01-01): artifact «Els exemples de la Maryam», https://claude.ai/artifact/6iRdQ8Crr2bUHrZm3xHcWV, slug `2e465d7a-29ce-4620-a087-3d19d7306eca` (same db; `NOTES.md` says which slip each
  group is for): eleven examples, one for each slip that the analyser names, and the two he has corrected. The scheme 3x, −3x, ⅓x, −⅓x = 12 and «No sé com començar» are for February. **His mould:** each part of the equation «vol dir» something, and the situation goes
  between «»: «x + 4 vol dir «una caixa i quatre pomes». El nombre 2 que multiplica vol dir que fem el doble de tot.»; the situation first, and the equation in a sentence of its own: «L'equació és aquesta: 5x = 20.»; from words to symbols, «o sigui: 2x + 8»; the slip done to
  the end, and why it makes no sense: «En canvi, si fem una resta 20 − 5, obtenim 15, però això no té sentit, perquè cap entrada val 15 €.»; signs, in euros: «et gastes 2 euros i després guanyes 5 euros». «Fem», «obtenim» are what anybody does; the pupil is «tu». **Then he corrected nine of the eleven**
  (the same day; version 3 of the artifact has them in the text, and 10 and 11 written again). New: «En canvi, …» only when the slip leads to something absurd («voldria dir que cobres 4 € per comprar un entrepà!»); he took it out where it repeated what had just been said. The statement
  first, and then «perquè». Verbs of real life («ens arriben», «et PERDONEN»), the word that decides in capitals, an exclamation mark for a surprise. The whole equation in words, between «»: «una caixa i dotze pomes són 20 pomes». «Continua tu amb l'equació …». A number that is taken away, in
  boxes: «ens mengem tres pomes» (Claude's, accepted), so the boxes fit any equation whose x has a positive number in front. **All accepted the same day** («Està tot correcte l'artifact»): they are in `content/temes/equacions.json` `exemples`.
- **The box, in David's words** (2027-01-01): «El coeficient de la x és el nombre de caixes de pomes. El terme independent són les pomes que han caigut d'una caixa. Descobrir el valor de x és saber quantes pomes hi havia a cada caixa. També es pot
  fer amb "sobres" i "diners que no estan en cap sobre". Òbviament cada sobre té la mateixa quantitat x de diners». So x is a number, never the box: say «a cada caixa hi ha x pomes», and «pomes soltes» for the constant. Only with positive numbers.
- **The set**: three of what fails and two of what they know; after a bad day, the two known ones go first. The numbers come from the token (the seed), searched among thousands (`NOTES.md` §4).

## 4. What a program checks before David sees it

| Check | Rule |
|---|---|
| The cause | It reproduces the wrong answers: two if the rule is a known one or has one operation, three otherwise (§8) |
| The mathematics | Every equality recomputed exactly, both sides at several values of x. **No mathematical error may reach a pupil**: here it is 100 %, not 8 out of 10 |
| The answer | The example never uses the numbers of the next set nor states a result of it |
| The words | At most 4 sentences and 18 words each; `tu`; no generic masculine; a list of forbidden phrases (E4, and everything MaryamD could say: «Torna-ho a intentar», «Molt bé») |
| The limits | Activity and step inside what D1 and D2 allow |
| The risk | Sorts David's list: new text > new cause > going down a step > example already approved for the same cause |

One pure module, used three times: by node in the tests, by the Edge Function, and by David's page just before «Aprova». At most **six** orders with a new text a day (two minutes each, D4): the AI chooses who needs it, and says why.

## 5. Where things run

- **Accounts.** A second Supabase project (the forum's rule: only teachers there). Free plan: 2 active projects, paused after a week without use. Four tables: `alumnes` (alias, AI on/off), `codis` (one rich code per
  pupil), `lectures_ia`, `propostes`. RLS: a pupil reads and writes only their own code and reads only their approved order. Alias `pi-07`, synthetic e-mail; sign-ups closed; a function for David creates them and prints the slips.
  The session stays in the browser: signing in once per Chromebook is enough. The form needs `autocomplete="username"` and `"current-password"` (Chrome saves them unless the school's policy `PasswordManagerEnabled` is off: try it on a real one).
- **Only numbers reach the AI.** The function decodes the code with guia's own validator and passes on integers, closed labels and equations that match a strict pattern of digits, x and signs. So a browser
  tampered with cannot send it a sentence either. Nothing the AI reads was written by a person: prompt injection has no door.
- **The task.** Claude **Code** cloud scheduled task, not the claude.ai one of the forum: here the connectors are chosen for each task (leave only MaryamH's), it can clone this repository and run the checker with node, and a
  server can start it with an HTTP call (at most 30 an hour). It uses the subscription; leave usage credits off and a run over the limit is refused, not charged. Research preview: may change. https://code.claude.com/docs/en/routines (read 2027-01-01).
  Month one: two passes a day, at about 21 h and 4 h, because everything waits for David anyway. Started some minutes after each session (N3) when something may go out without him.
- **The pupil's page.** With no session in the browser, guia loads nothing new and stays byte for byte MaryamD (`npm run golden`, 11,943 sessions). With one: save the code after each activity (queue if offline); at the start, ask for the order (two seconds at most, then MaryamD).
  The order enters through the rule `pla` (`js/engine/passos.js`): instead of the day's board and set, the example and the chosen token. Evidence, minutes, closing and reviews do not change.
- **operacions** (behind `?guia=`): «No sé com començar» (first step written by a program; counts as help), leaving halfway tells Maryam, `mostres` in every activity of the Equacions ladder, and a new form (§8, ½x = 8).

## 6. David's page

The analyser, fed by the server instead of by pasted codes. One card per pupil, latest session first: what they did, **what fails now with two real answers**, what was prepared and what happened next, and «Salt sobtat: comprova-ho al paper»
(N4: from almost all wrong to all right and much faster; something to check, never an accusation). Counted without asking him anything: does the slip come back the next session; is a similar exercise right at the first attempt, without help;
and a week later. January with MaryamD gives the same figures «before». With 15 pupils it is a hint, not a proof.

## 7. Privacy and permissions

| | Server | AI |
|---|---|---|
| Name, e-mail, photo, voice, free text | no | no |
| Who is who | no: David's list, outside | no |
| Alias | yes | no |
| Password | only its hash | no |
| Answers, attempts, seconds | yes | equations and numbers only: the last three situations, what goes well in the same steps, the examples already seen |

**The permission decides the date, not the code.** For the school it is still personal data of minors (David can tell who `pi-07` is). The Departament d'Educació's document on data protection
(10 June 2026, read 2027-01-01, sections 14 and 19: https://documents.espai.educacio.gencat.cat/IPCNormativa/DOIGC/GEST_Proteccio_dades.pdf) says:

- the controller is the school's management, not the teacher (14.1, 19.7);
- «Avaluació i orientació d'aprenentatge» is in its list of high-risk AI systems (19.2): before starting one, an impact assessment (19.4) and the prior consultation of the DPD, which it calls compulsory (19.10; one person for every
  school of the Departament, dpd.educacio@gencat.cat);
- also an entry in the school's register of processing activities (19.6), pupils and families informed (19.3), a processor contract with each provider (14.2, 19.7), and no personal data in AI tools that have not been validated (19.9);
- it gives no time limit for any answer.

So: **no password is handed out and no real code is given to an AI until that answer comes**; until then, invented pupils only, and the group goes on with MaryamD. The page for the management (a Claude Doc of his,
https://claude.ai/artifact/9Hhpr92xNNroUAq65CAfpr) asks for it in one sheet.

- **To ask the DPD: which account.** Anthropic's data-processing addendum comes with the commercial terms (API, Team, Enterprise), not with a personal plan
  (https://privacy.claude.com/en/articles/7996862-how-do-i-view-and-sign-your-data-processing-addendum). What would leave the server is equations, numbers and a random id, which Anthropic cannot tie to anybody. If a personal
  account is not accepted: the API (the survey's `NOTES.md` §7 has the estimate; H2 would have to change), or no AI.
- **Training off**, as that sheet promises: «Help improve our AI models», Settings → Privacy (https://claude.ai/settings/data-privacy-controls). It also rules what Claude Code does with that account.
- The AI gives no marks and decides no grade. The high-risk duties of the AI Act start on 2 December 2027; in Anthropic's usage policy, grading that decides graduation or certification is high risk too. Anthropic's guidelines for minors are for
  products a minor talks to directly (https://support.claude.com/en/articles/9307344): here the adult uses Claude and hands over what he has approved. **Check this again before anything goes out without his approval.** Nobody here is a lawyer.

## 8. Measured

- **How many answers must a cause explain** (`tools/maryamh/causa.mjs`, slips invented): a false rule explains one answer 79–92 % of the times if it may have two operations; two answers, 9–14 %; three, about 1 %. A rule
  known beforehand, or with one operation, explains two by chance 1–4 %. Hence the table of §4. Another AI's objection («dues respostes no garanteixen la causa») is right for complicated rules only.
- **½x = 8 never comes out**: 0 of 360,000 equations of every level have a lone fraction of x. David's own example of B6 cannot be seen by Maryam today, nor practised.
- B1–B5 and N3 on the real engine, and the seeds: `NOTES.md` §2 and §4.
- **The review that counts the second attempt** (version 166): CHANGELOG.

## 9. Calendar

| When | What |
|---|---|
| Before 11 January | 1. **Done**: operacions (numbers only) and guia 166, live since 2027-01-01. David corrects the ten examples (§3) |
| | 2. Friday 8: the page for the management, so that it can write to the DPD (§7) |
| | 3. Friday 8: one of the school's Chromebooks opens Maryam, and does Chrome offer to save a password? |
| 11–25 January | Pilot with MaryamD: no changes for pupils. Codes on Fridays 15 and 22. Meanwhile: examples corrected by David (they become the prompt's examples), the exam's 100 cases and how much quota they take, the second Supabase project, accounts tried with invented pupils |
| Before the 22nd | **Done** (guia 167, to be uploaded): the analyser prints the paper of the 25th (N5, P5). On Friday 22 he pastes the codes and prints them |
| Monday 25 | The paper, in class. «Paper per a classe» gives the solutions and what each one was failing |
| 25–31 January | The exam's 20 real cases, from January's codes without pupils (if the management has said yes) |
| 1 February | MaryamH for the group of 20, if the exam is passed **and the DPD has answered** (§7). Otherwise MaryamD goes on. The first month he approves everything |
| A month later | With the data: what may go out without him, month two's pieces, first monthly review (I3) |

## 10. Another AI's review (ChatGPT, pasted by David on 2027-01-01)

Taken: fact / hypothesis / check / help; remembering which of her examples worked; being free to prepare nothing, and having to say why; the buttons of B7 («No sé què he de fer amb el parèntesi», «… amb el signe menys», «… amb el 5», «Sé com començar, però després em perdo», «No entenc què
significa aquesta equació», «No ho sé identificar»); the meaning beside each case of the scheme («la tercera part és 12»); a jump is not a proof of cheating; no mathematical error at all; trying consumption with the 100 cases; part of the paper test equal for everybody (P5).
Not taken: another survey (David corrects real examples instead); «Avui l'has fet sol» (generic masculine: «sense ajuda»); «Observa què passa…» (David's hints say the fact, they do not hide it); the hourly schedule as the only way (see §5).

## 11. Open

How long the DPD takes and whether a personal account is accepted (§7); whether the quota is enough for the forum and MaryamH; whether synthetic e-mails need a real domain; the order's entry through `pla` (a hand-written graph was walked by the engine, this was not); the analyser's export without pupils; whether «Continua tu» deserves a box of its own (the first equation of the set, with the first steps done: operacions can already do it, `primera-families.js` `nous`).
