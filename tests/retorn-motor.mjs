// What the engine does when an activity comes back (`retorn` of js/engine/conversation.js): the record of the return in
// today's session, the minutes it took, the result that holds, its effects and the turn that follows. Hand-made cases,
// every branch of the function on both sides, written before it was split by path; the golden traces never reach the
// `tornada` resources, a return without `visible`, a session without `avui`, a missing resource or catalog. Run by tests/run-all.js.
import assert from "node:assert";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { VERSIO } = await import(pathToFileURL(path.join(ROOT, "js", "versio.js")).href);
const motor = (f) => import(pathToFileURL(path.join(ROOT, "js", "engine", f)).href + `?v=${VERSIO}`);
const { retorn } = await motor("conversation.js");
const { nouModel } = await motor("model.js");

const errors = [];
const check = (name, fn) => {
  try {
    fn();
  } catch (e) {
    errors.push(`${name}: ${e.message}`);
  }
};

const DIA = "2027-02-15";
/** The catalog: a set with a scale of pauses of 1 minute, one without scale, one with scale 0, a board that only brings the student back, a set that needs 3 questions. */
const R = new Map([
  ["r1", { id: "r1", returns: true, pausa: 1 }],
  ["rd", { id: "rd", returns: true }],
  ["r0", { id: "r0", returns: true, pausa: 0 }],
  ["rt", { id: "rt", returns: false, tornada: true }],
  ["rm", { id: "rm", returns: true, minim: 3 }],
]);
const RESULTATS = [
  { when: { answer: "via" }, to: "via" },
  { when: { answer: "fet" }, to: "fet", effects: { tomorrow: "ho-fet" } },
  { when: { score: { min: 0.8 } }, to: "be" },
  { when: { score: { min: 0.3 } }, to: "mig" },
];
const act = (resource, extra = {}) => ({
  type: "activity",
  text: "x",
  activity: { resource, minutes: 5, skills: ["s1"], returns: true, ...extra },
  results: RESULTATS,
});
const diu = (extra = {}) => ({ type: "say", text: ".", ...extra });
const D = {
  defaults: {
    decline: { to: "tanca", tomorrow: "el que avui no hem fet" },
    noMatch: { to: "obert", tomorrow: "el que hem fet avui" },
    noTime: { to: "tanca", tomorrow: "el que no ha donat temps" },
    pocs: { to: "pocs" },
    rapida: { to: "rapida" },
  },
  nodes: {
    a1: act("r1"),
    ad: act("rd"),
    a0: act("r0"),
    at: act("rt"),
    am: act("rm"),
    ax: act("r1", { exit: true, embranzida: 4 }),
    an: { ...act("r1"), results: [{ when: { answer: "x" }, to: "fet" }] },
    aa: { ...act("r1"), results: [{ when: { font: "alumne" }, to: "alumne", effects: { ev: { s1: "ok" } } }] },
    ab: { ...act("r1"), results: [{ when: { score: { min: 0 } }, to: "mig" }, { when: { font: "alumne" }, to: "alumne" }] },
    p1: {
      type: "pla",
      text: "x",
      regles: [{ regla: "pla", args: { pas: "practica" }, sortides: {} }],
      results: [{ when: { score: { min: 0 } }, to: "be" }, { when: { font: "alumne" }, to: "alumne" }],
    },
    // a turn that decides by itself: when a session of the last week answered «Com t'ha anat?», it goes on to `be`
    via: { type: "say", text: ".", regles: [{ regla: "valoracio", sortides: { sino: "be" } }] },
    fi: { type: "end", text: "." },
    fet: diu(),
    be: diu({ millora: true }),
    mig: diu(),
    alumne: diu(),
    pocs: diu(),
    rapida: diu(),
    tanca: diu(),
    obert: diu(),
  },
};

/** The model with the conversation at node `node` and today's session open. */
const model = (node = "a1", extra = {}) => ({
  ...nouModel(),
  convo: { dialog: "d", node, path: [node] },
  avui: { day: DIA, inici: 0, minutes: 60, done: [], usats: 0 },
  ...extra,
});
const q = (bona) => ({ encert: bona, intents: 1, ajuda: false, errors: [], codis: [], bona, segons: 40 });
const tanda = (n, bones, extra = {}) => ({
  font: "web",
  preguntes: Array.from({ length: n }, (_, i) => q(i < bones)),
  durada: 40 * n,
  visible: 40 * n,
  pauses: [],
  ...extra,
});
const CTX = { day: DIA, R, pausaConversa: 3 };
// `{ r: undefined }` and `{ ctx: undefined }` mean «none», not «the default»
const fa = (m, res, o = {}) => retorn(D, "r" in o ? o.r : R, m, res, "ctx" in o ? o.ctx : CTX);
const usats = (node, res, o = {}) => fa(model(node), res, o).avui.usats;

check("un torn que no és una activitat o no existeix: error", () => {
  assert.throws(() => fa(model("fet"), tanda(5, 5)), /aquest torn no és una activitat/);
  assert.throws(() => fa(model("zzz"), tanda(5, 5)), /torn desconegut zzz/);
  assert.throws(() => fa({ ...model(), convo: null }, tanda(5, 5)), /torn desconegut/);
});

check("no toca el model ni el resultat que rep", () => {
  const m = model("at", { pending: { token: "ABCD2345" } });
  const res = tanda(0, 0);
  const abans = JSON.stringify([m, res]);
  const nou = fa(m, res);
  assert.strictEqual(JSON.stringify([m, res]), abans);
  assert.strictEqual(nou.pending, null, "l'activitat ja no espera");
  assert.strictEqual(fa(model("a1", { pending: { token: "x" } }), tanda(5, 5)).pending, null);
  assert.strictEqual(fa(model("am", { pending: { token: "x" } }), tanda(1, 1)).pending, null, "també si falten preguntes");
  assert.strictEqual(fa(model("an", { pending: { token: "x" } }), tanda(5, 5)).pending, null, "també si no escau cap resultat");
});

check("el recurs que només fa tornar l'alumne (`tornada`): sense preguntes és «Ja ho he vist»", () => {
  const res = { font: "web", preguntes: [], durada: 60, visible: 50, pauses: [], app: "x" };
  const m = fa(model("at"), res);
  assert.strictEqual(m.convo.node, "fet", "el resultat {answer: «fet»}");
  assert.strictEqual(m.dema, "ho-fet", "i els seus efectes");
  assert.deepStrictEqual(m.avui.done, [{ resource: "rt", font: "web", durada: 60, visible: 50, pauses: [], app: "x", answer: "fet", minut: 0.8 }]);
  assert.ok(!("preguntes" in m.avui.done[0]), "no hi queden preguntes");
  assert.strictEqual(m.avui.usats, 1, "els minuts que ha trigat de debò");
  assert.strictEqual(fa(model("at"), { ...res, answer: "no" }).avui.done[0].answer, "fet", "un answer anterior es trepitja");
  // no es converteix: amb preguntes, sense la llista, o amb un recurs que no és de tornada
  assert.strictEqual(fa(model("at"), tanda(5, 5)).convo.node, "be", "amb preguntes, una tanda normal");
  assert.strictEqual(fa(model("at"), { font: "web", answer: "x", durada: 60, visible: 50 }).convo.node, "obert", "sense llista");
  assert.deepStrictEqual(fa(model("at"), { answer: "fet" }).avui.done[0].answer, "fet");
  const buit = fa(model("a1"), res);
  assert.strictEqual(buit.convo.node, "tanca", "un recurs que torna amb la llista buida, com «Ara no»");
  assert.strictEqual(buit.dema, "el que avui no hem fet");
  assert.strictEqual(buit.avui.plantat, true);
  assert.ok(!("answer" in buit.avui.done[0]));
  assert.deepStrictEqual(buit.avui.done[0].preguntes, []);
  // sense catàleg, o amb un recurs que no hi és, no se sap que és de tornada
  assert.strictEqual(fa(model("at"), res, { r: undefined }).convo.node, "tanca");
  assert.strictEqual(fa(model("at"), res, { r: new Map() }).convo.node, "tanca");
});

check("el registre de la tornada a la sessió d'avui", () => {
  const m = fa(model(), tanda(5, 5, { visible: 100, durada: 200 }));
  assert.deepStrictEqual(Object.keys(m.avui.done[0]), ["resource", "font", "preguntes", "durada", "visible", "pauses", "minut"]);
  assert.strictEqual(m.avui.done[0].resource, "r1");
  assert.deepStrictEqual(m.avui.done[0].preguntes, tanda(5, 5).preguntes);
  const x = fa(model("ax"), tanda(5, 5)).avui.done[0];
  assert.deepStrictEqual(Object.keys(x).slice(0, 4), ["resource", "exit", "embranzida", "font"], "exit i embranzida, abans del que torna");
  assert.strictEqual(x.exit, true);
  assert.strictEqual(x.embranzida, 4);
  assert.ok(!("exit" in m.avui.done[0]) && !("embranzida" in m.avui.done[0]));
  // s'afegeix al final, i la sessió d'abans es conserva
  const abans = model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done: [{ resource: "r1", visible: 60, pauses: [] }], usats: 0 } });
  const dos = fa(abans, tanda(5, 5));
  assert.strictEqual(dos.avui.done.length, 2);
  assert.strictEqual(dos.avui.done[0].visible, 60);
  assert.strictEqual(dos.avui.done[1].durada, 200);
});

check("els minuts actius de la tornada (`minut`): una xifra decimal, amb el rellotge de la conversa", () => {
  const rellotge = { visible: 30, pauses: [] };
  const amb = (visible) => fa(model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done: [], usats: 0, rellotge } }), tanda(5, 5, { visible })).avui.done[0].minut;
  assert.strictEqual(amb(100), 2.2, "130 s: 2,17 min, arrodonit");
  assert.strictEqual(amb(98), 2.1, "128 s: 2,13 min, arrodonit");
  assert.strictEqual(amb(0), 0.5, "només la conversa");
  // el llindar de pauses del recurs, i el de la conversa
  const pausat = (pausaConversa) =>
    fa(model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done: [], usats: 0, rellotge: { visible: 400, pauses: [300] } } }), tanda(5, 5, { visible: 600, pauses: [300] }), { ctx: { ...CTX, pausaConversa } }).avui.done[0].minut;
  assert.strictEqual(pausat(2), 9.7, "el recurs, 600 − (300 − 60) = 360 s; la conversa, 400 − (300 − 120) = 220 s: 580 s");
  assert.strictEqual(pausat(3), 10.7, "la conversa, 400 − (300 − 180) = 280 s: 640 s");
  assert.strictEqual(pausat(undefined), 10.7, "sense escala de la conversa, 3 min");
  // sense ctx o sense el catàleg de ctx, no hi és
  assert.ok(!("minut" in fa(model(), tanda(5, 5), { ctx: undefined }).avui.done[0]));
  assert.ok(!("minut" in fa(model(), tanda(5, 5), { ctx: { day: DIA } }).avui.done[0]));
  assert.ok("minut" in fa(model(), tanda(5, 5), { ctx: { day: DIA, R: new Map() } }).avui.done[0], "un catàleg buit també és un catàleg");
});

check("els minuts del dia (`usats`): els actius si el germà els envia, si no la durada, si no els del pla", () => {
  const llarg = tanda(5, 5, { visible: 600, pauses: [300], durada: 600 });
  assert.strictEqual(usats("a1", llarg), 6, "escala d'1 min: (600 − 240) / 60");
  assert.strictEqual(usats("ad", llarg), 8, "sense escala, 3 min: (600 − 120) / 60");
  assert.strictEqual(usats("a0", llarg), 5, "l'escala 0 és una escala, no «sense escala»");
  assert.strictEqual(usats("a1", llarg, { r: undefined }), 8, "sense catàleg, 3 min");
  assert.strictEqual(usats("a1", llarg, { r: new Map() }), 8, "amb un recurs desconegut, 3 min");
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: 61, pauses: [], durada: 900 })), 2, "es puja al minut: 61 s");
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: 60, pauses: [], durada: 900 })), 1);
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: 0, pauses: [], durada: 900 })), 0, "visible 0 és una xifra: no es mira la durada");
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: 100, pauses: undefined, durada: 900 })), 2, "sense pauses");
  // sense `visible` sencer: la durada, i sense durada els minuts de l'activitat
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: 100.5, durada: 125 })), 3, "visible fraccionari");
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: "100", durada: 125 })), 3, "visible en text");
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: undefined, durada: 61 })), 2);
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: undefined, durada: 60 })), 1);
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: undefined, durada: 0 })), 5, "durada 0: els minuts de l'activitat");
  assert.strictEqual(usats("a1", tanda(5, 5, { visible: undefined, durada: undefined })), 5);
  assert.strictEqual(usats("a1", { answer: "fet" }), 5, "un resultat que només diu «fet»");
  assert.strictEqual(usats("ax", { answer: "fet" }), 5);
  // s'afegeix al que ja hi havia, i sense res compta des de 0
  const abans = model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done: [], usats: 7 } });
  assert.strictEqual(fa(abans, tanda(5, 5, { visible: 120 })).avui.usats, 9);
  const sense = model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done: [] } });
  assert.strictEqual(fa(sense, tanda(5, 5, { visible: 120 })).avui.usats, 2);
});

check("sense sessió d'avui: res es registra i la conversa continua", () => {
  const m = fa(model("a1", { avui: null }), tanda(5, 5));
  assert.strictEqual(m.avui, null);
  assert.strictEqual(m.convo.node, "be");
  assert.strictEqual(fa(model("a1", { avui: null }), tanda(5, 1)).convo.node, "obert");
  assert.strictEqual(fa(model("a1", { avui: null }), tanda(0, 0)).convo.node, "tanca", "la llista buida: com «Ara no»");
  assert.strictEqual(fa(model("am", { avui: null }), tanda(2, 2)).convo.node, "pocs");
  assert.strictEqual(fa(model("at", { avui: null }), { font: "web", preguntes: [], durada: 5, visible: 5 }).convo.node, "fet");
  const tornaMillora = fa(model("a1", { avui: null }), tanda(5, 5), {});
  assert.ok(!tornaMillora.convo.millora, "sense sessió no hi ha «millora»");
});

check("una tanda amb massa poques preguntes: es demana un altre tros, sense passar pel resultat", () => {
  const m = fa(model("am"), tanda(2, 2, { visible: 100 }));
  assert.strictEqual(m.convo.node, "pocs");
  assert.deepStrictEqual(m.convo.parcial, { node: "am", preguntes: tanda(2, 2).preguntes });
  assert.strictEqual(m.convo.activitat, "am");
  assert.strictEqual(m.avui.done[0].parcial, true);
  assert.strictEqual(m.avui.usats, 2, "aquest tros ja compta");
  assert.ok(!m.dema);
  // el segon tros s'afegeix al primer
  const reobre = (x) => ({ ...x, convo: { ...x.convo, node: "am" } });
  const dos = fa(reobre(m), tanda(1, 1));
  assert.strictEqual(dos.convo.node, "be", "3 de 3");
  assert.ok(!("parcial" in dos.convo));
  assert.strictEqual(dos.avui.done.length, 2);
  // i si torna curt dues vegades, com «Ara no»
  const curt = fa(model("am"), tanda(1, 1));
  assert.strictEqual(curt.convo.node, "pocs");
  const repetit = fa(reobre({ ...curt, avui: { ...curt.avui, repetides: ["am"] } }), tanda(1, 1));
  assert.strictEqual(repetit.convo.node, "tanca", "2 de 3 i ja s'havia demanat un altre tros");
  assert.strictEqual(repetit.avui.plantat, true);
  assert.ok(!("parcial" in repetit.convo));
});

check("el resultat que escau, amb la nota i els codis de tota la tanda", () => {
  assert.strictEqual(fa(model(), tanda(5, 5)).convo.node, "be");
  assert.strictEqual(fa(model(), tanda(5, 4)).convo.node, "be", "80 %");
  assert.strictEqual(fa(model(), tanda(5, 3)).convo.node, "mig");
  assert.strictEqual(fa(model(), tanda(10, 3)).convo.node, "mig", "30 %");
  assert.strictEqual(fa(model(), tanda(10, 2)).convo.node, "obert", "cap resultat");
  assert.deepStrictEqual(fa(model(), tanda(5, 5)).convo.path, ["a1", "be"]);
  // el primer que escau
  assert.strictEqual(fa(model("ab"), tanda(5, 5)).convo.node, "mig");
  // un resultat de només «fet», sense llista
  assert.strictEqual(fa(model(), { answer: "fet" }).convo.node, "fet");
  assert.strictEqual(fa(model(), { answer: "fet" }).dema, "ho-fet");
  assert.strictEqual(fa(model(), { answer: "altra" }).convo.node, "obert");
});

check("el torn que segueix rep `ctx`: un final tanca la sessió a l'hora que diu", () => {
  const ARA = Date.parse(DIA) + 17 * 3600e3;
  const amb = { ...CTX, ara: ARA };
  const dFi = { ...D, id: "d", nodes: { ...D.nodes, be: { type: "end", text: "." }, obert: { type: "end", text: "." } } };
  const acaba = (res, ctx, d = dFi) => retorn(d, R, model("a1"), res, ctx);
  const m = acaba(tanda(5, 5), amb);
  assert.strictEqual(m.sessions.length, 1);
  assert.strictEqual(m.sessions[0].fi, ARA);
  assert.strictEqual(m.sessions[0].dialog, "d");
  assert.strictEqual(m.sessions[0].done.length, 1, "la tornada ja és a la sessió que es tanca");
  assert.strictEqual(m.sessions[0].done[0].resource, "r1");
  assert.ok(!("fi" in acaba(tanda(5, 5), { ...CTX }).sessions[0]), "sense l'hora, sense final");
  // el mateix quan no escau cap resultat i el torn de «ho tinc apuntat» és un final
  const n = acaba(tanda(10, 2), amb);
  assert.strictEqual(n.sessions.length, 1);
  assert.strictEqual(n.sessions[0].fi, ARA);
  assert.ok(!("fi" in acaba(tanda(10, 2), { ...CTX }).sessions[0]));
});

check("el torn on arriba pot ser un altre del que diu el resultat: «has millorat» és del torn on es queda", () => {
  const set = (bones) => ({ resource: "r1", font: "web", preguntes: tanda(5, bones).preguntes });
  const seguit = (m, res) => fa(m, res);
  const ambAvui = (extra = {}) => model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done: [set(2)], usats: 0 }, ...extra });
  // la regla `valoracio` envia a `be` si ja s'ha respost aquesta setmana; si no, el torn es queda a `via`
  const ja = seguit(ambAvui({ sessions: [{ day: DIA, feeling: "be" }] }), tanda(5, 4, { answer: "via" }));
  assert.strictEqual(ja.convo.node, "be");
  assert.deepStrictEqual(ja.convo.path, ["a1", "be"], "els torns que decideixen soles no deixen rastre");
  assert.deepStrictEqual(ja.convo.millora, { node: "be", abans: 2, ara: 4, total: 5 });
  const queda = seguit(ambAvui(), tanda(5, 4, { answer: "via" }));
  assert.strictEqual(queda.convo.node, "via");
  assert.ok(!("millora" in queda.convo), "`via` no és un torn que ho digui");
});

check("«has millorat» no es diu d'una tanda que no ho és: la que diu l'alumne, la buida d'un segon tros, ni sense el catàleg de temes", () => {
  const set = (resource, bones, n = 5) => ({ resource, font: "web", preguntes: tanda(n, bones).preguntes });
  const ambAvui = (done, extra = {}) => model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done, usats: 0 }, ...extra });
  // una tanda que diu l'alumne (amb preguntes) no és un retorn del germà: les anteriors ja milloraven, però no es diu
  const alumne = fa(ambAvui([set("r1", 2), set("r1", 3)]), { ...tanda(5, 4), font: "alumne" });
  assert.strictEqual(alumne.convo.node, "be");
  assert.ok(!("millora" in alumne.convo));
  // un segon tros sense cap pregunta nova: res a comparar, encara que les dues d'abans millorin
  const parcial = { node: "am", preguntes: tanda(3, 3).preguntes };
  const m = model("am", { avui: { day: DIA, inici: 0, minutes: 60, done: [set("rm", 2), set("rm", 4)], usats: 0 } });
  const buit = fa({ ...m, convo: { ...m.convo, parcial } }, { font: "web", preguntes: [], durada: 10, visible: 10, pauses: [] });
  assert.strictEqual(buit.convo.node, "be", "les 3 d'abans compten");
  assert.ok(!("millora" in buit.convo));
  // amb preguntes noves, es compara la tanda d'ara sola (2) amb la d'abans (5): mides diferents, no es diu
  const nou = fa({ ...m, convo: { ...m.convo, parcial } }, tanda(2, 2));
  assert.strictEqual(nou.convo.node, "be");
  assert.ok(!("millora" in nou.convo));
  // sense `temes` a ctx, però amb temporada: es compara igual i no falla
  const enTema = ambAvui([set("r1", 2)], { temporada: { tema: "t" } });
  assert.deepStrictEqual(fa(enTema, tanda(5, 4), { ctx: { day: DIA, R, pausaConversa: 3 } }).convo.millora, { node: "be", abans: 2, ara: 4, total: 5 });
});

check("una `preguntes` que no és una llista no es compta: el resultat es llegeix tal com ve", () => {
  assert.strictEqual(fa(model(), { font: "web", preguntes: "x", score: 1 }).convo.node, "be");
  assert.strictEqual(fa(model("at"), { font: "web", preguntes: "x", answer: "fet" }).convo.node, "fet", "ni és de tornada");
  assert.strictEqual(fa(model(), { font: "web", preguntes: null, score: 1 }).convo.node, "be");
});

check("sense cap resultat que escaigui: «Ho tinc apuntat…»; la segona vegada, com «Ara no»", () => {
  const m = fa(model(), tanda(10, 2));
  assert.strictEqual(m.convo.node, "obert");
  assert.strictEqual(m.dema, "el que hem fet avui");
  assert.strictEqual(m.convo.activitat, "a1", "«Practiquem-ho» el reobre");
  assert.strictEqual(fa(model("a1", { dema: "el de sempre" }), tanda(10, 2)).dema, "el de sempre", "un demà ja dit es respecta");
  const segona = fa(model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done: [], usats: 0, repetides: ["a1"] } }), tanda(10, 2));
  assert.strictEqual(segona.convo.node, "tanca");
  assert.strictEqual(segona.dema, "el que hem fet avui", "el demà del «no escau» també aquí");
  assert.ok(!("activitat" in segona.convo));
  // dels plans: amb el pla que s'ha fet servir
  const pla = { resource: "r1", minutes: 5, skills: ["s1"], returns: true };
  const apla = fa({ ...model("p1"), convo: { dialog: "d", node: "p1", path: ["p1"], pla } }, { font: "alumne", answer: "no" });
  assert.strictEqual(apla.convo.node, "alumne");
  const dp = { ...D, nodes: { ...D.nodes, p1: { ...D.nodes.p1, results: [{ when: { answer: "x" }, to: "fet" }] } } };
  const sensePla = retorn(dp, R, { ...model("p1"), convo: { dialog: "d", node: "p1", path: ["p1"], pla } }, tanda(10, 2), CTX);
  assert.strictEqual(sensePla.convo.node, "obert");
  assert.deepStrictEqual(sensePla.convo.plaActivitat, pla, "el pla es guarda per reobrir-lo");
  assert.ok(!("plaActivitat" in fa(model(), tanda(10, 2)).convo), "sense pla, res a guardar");
});

check("l'alumne que diu com li ha anat: la conversa ho recorda només aquell torn", () => {
  const informat = (m) => m.convo.informat;
  assert.strictEqual(informat(fa(model("aa"), { font: "alumne", score: 0.9 })), true);
  assert.strictEqual(fa(model("aa"), { font: "alumne", score: 0.9 }).convo.node, "alumne");
  assert.strictEqual(informat(fa(model("a1"), tanda(5, 5))), undefined);
  const abans = model("a1", { convo: { dialog: "d", node: "a1", path: ["a1"], informat: true } });
  assert.ok(!("informat" in fa(abans, tanda(5, 5)).convo), "una tornada del germà l'esborra");
  assert.ok(!("informat" in fa({ ...abans, convo: { ...abans.convo, node: "an" } }, tanda(5, 1)).convo), "també si no escau cap resultat");
  assert.strictEqual(informat(fa(model("an"), { font: "alumne", score: 0.9 })), true, "també si no escau cap resultat");
  assert.strictEqual(informat(fa(model("a1"), { font: "web", answer: "fet" })), undefined, "un «fet» del web no ho és");
});

check("els efectes del resultat que escau", () => {
  // una evidència que diu l'alumne és una hipòtesi
  const h = fa(model("aa"), { font: "alumne", score: 0.9 });
  assert.strictEqual(h.skills.s1.hyp, "claims");
  assert.deepStrictEqual(h.skills.s1.ev, []);
  // la nota del set d'un pla, a les habilitats de l'activitat, amb la nota de tota la tanda
  const pla = { resource: "r1", minutes: 5, skills: ["s1"], returns: true };
  const enPla = (res, o = {}) => fa({ ...model("p1"), convo: { dialog: "d", node: "p1", path: ["p1"], pla } }, res, o);
  assert.deepStrictEqual(enPla(tanda(5, 5)).skills.s1.ev, [{ day: DIA, r: "ok" }]);
  assert.deepStrictEqual(enPla(tanda(5, 3)).skills.s1.ev, [{ day: DIA, r: "gap" }], "el 60 % no arriba al 80 %");
  assert.deepStrictEqual(enPla(tanda(5, 4)).skills.s1.ev, [{ day: DIA, r: "ok" }], "el 80 % sí");
  assert.strictEqual(enPla({ font: "alumne", score: 0.9 }).skills.s1.hyp, "claims", "el que diu l'alumne és hipòtesi");
  assert.deepStrictEqual(enPla(tanda(5, 5), { ctx: { ...CTX, day: "2027-03-01" } }).skills.s1.ev, [{ day: "2027-03-01", r: "ok" }], "el dia de ctx");
  // sense catàleg dins ctx la tornada també es desa
  assert.deepStrictEqual(enPla(tanda(5, 5), { ctx: { day: DIA } }).skills.s1.ev, [{ day: DIA, r: "ok" }]);
  // un pla: el pla que va triar es guarda i s'esborra en anar al torn següent
  assert.ok(!("pla" in enPla(tanda(5, 5)).convo));
});

check("«has millorat»: només el torn que ve de seguida, quan la tanda ha anat millor que l'anterior de la mateixa activitat", () => {
  const set = (bones, n = 5) => ({ resource: "r1", font: "web", preguntes: tanda(n, bones).preguntes });
  const ambAvui = (done) => model("a1", { avui: { day: DIA, inici: 0, minutes: 60, done, usats: 0 } });
  const millora = (m, res, o) => fa(m, res, o).convo.millora;
  assert.deepStrictEqual(millora(ambAvui([set(2)]), tanda(5, 4)), { node: "be", abans: 2, ara: 4, total: 5 });
  assert.strictEqual(millora(ambAvui([set(4)]), tanda(5, 4)), undefined, "igual no és millorar");
  assert.strictEqual(millora(ambAvui([set(5)]), tanda(5, 4)), undefined, "pitjor, menys");
  assert.strictEqual(millora(ambAvui([set(2, 3)]), tanda(5, 4)), undefined, "amb un altre nombre de preguntes no es compara");
  assert.strictEqual(millora(ambAvui([]), tanda(5, 4)), undefined, "res abans");
  assert.strictEqual(millora(ambAvui([{ ...set(2), resource: "rd" }]), tanda(5, 4)), undefined, "una altra activitat");
  assert.strictEqual(millora(ambAvui([set(2)]), tanda(5, 3)), undefined, "el torn («mig») no té «millora»");
  assert.strictEqual(millora(ambAvui([set(2)]), { font: "alumne", score: 1 }), undefined, "el que diu l'alumne no és una tanda");
  // la que s'esborra: la d'abans no es queda en un torn que no la diu
  const vella = { ...ambAvui([set(2)]), convo: { dialog: "d", node: "a1", path: ["a1"], millora: { node: "x", abans: 1, ara: 2, total: 3 } } };
  assert.strictEqual(millora(vella, tanda(5, 3)), undefined);
  assert.strictEqual(millora({ ...vella, avui: ambAvui([]).avui }, tanda(5, 4)), undefined, "i tampoc si no hi ha res a comparar");
  // la d'una sessió anterior (`sessions` va de la més antiga a la més nova): la de la més nova que en tingui
  const dAhir = { ...ambAvui([]), sessions: [{ day: "2027-02-13", done: [set(0)] }, { day: "2027-02-14", done: [set(1)] }] };
  assert.deepStrictEqual(millora(dAhir, tanda(5, 4)), { node: "be", abans: 1, ara: 4, total: 5 }, "la de la sessió més nova");
  // sense el catàleg de ctx no se sap quines activitats tornen
  assert.strictEqual(millora(ambAvui([set(2)]), tanda(5, 4), { ctx: { day: DIA } }), undefined);
  assert.strictEqual(millora(ambAvui([set(2)]), tanda(5, 4), { ctx: undefined }), undefined);
  // la prova de nivell del tema no compta (temes[tema].prova)
  const temes = new Map([["t", { prova: "r1" }]]);
  const enTema = { ...ambAvui([set(2)]), temporada: { tema: "t" } };
  assert.strictEqual(millora(enTema, tanda(5, 4), { ctx: { ...CTX, temes } }), undefined, "r1 és la prova del tema");
  const altre = new Map([["t", { prova: "rd" }]]);
  assert.deepStrictEqual(millora(enTema, tanda(5, 4), { ctx: { ...CTX, temes: altre } }), { node: "be", abans: 2, ara: 4, total: 5 });
  assert.deepStrictEqual(millora(enTema, tanda(5, 4), { ctx: { ...CTX, temes: new Map() } }), { node: "be", abans: 2, ara: 4, total: 5 }, "tema desconegut");
  assert.deepStrictEqual(millora(ambAvui([set(2)]), tanda(5, 4), { ctx: { ...CTX, temes: altre } }), { node: "be", abans: 2, ara: 4, total: 5 }, "sense temporada");
  // el torn que ve de seguida: l'últim, tots els altres l'han perdut
  assert.deepStrictEqual(Object.keys(fa(ambAvui([set(2)]), tanda(5, 4)).convo.millora), ["node", "abans", "ara", "total"]);
});

if (errors.length) {
  console.error(errors.map((e) => "✗ " + e).join("\n"));
  process.exitCode = 1;
} else console.log("Retorn al motor correcte: tornada, registre del dia, minuts, resultat, efectes, «has millorat», sense sessió ni catàleg.");
