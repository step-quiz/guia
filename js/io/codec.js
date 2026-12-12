/**
 * js/io/codec.js — the continuation code (ARCHITECTURE.md §8): what Maryam knows about a student, as a short text
 * the student copies to continue on another computer. Pure (no DOM, no storage, no clock).
 *
 *   codifica(model, cat) → "K3F9-0QZ2-…"            cat = catalogue(skills, errors, dialogs)
 *   descodifica(text, cat, nouModel) → { model } | { error }   error: curt | lletres | versio | illegible | equivocat
 *                                                    (the sentence for the student: T.codi_<error>, templates.ca.js)
 *
 * Bytes: version, then bit fields (below), then CRC-16/CCITT of all of them; written in base32 Crockford (no I, L,
 * O, U), in groups of 4 joined by «-». Reading forgives lower case, spaces, O for 0 and I/L for 1.
 * What travels: profile, calibration, number of sessions and the last one, tomorrow's plan, and per skill its
 * state, hypothesis, self-report, error counts (≤ 7 each) and its "ok" days (how many: 0, 1, 2+, and which).
 * What does not: a conversation halfway through, an opened activity, older sessions (the code is for the next day).
 * Skills, error codes and plans travel as positions in their catalogue: skills.json and errors.json are append-only.
 */

export const VERSIO = 1;
const ALFABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const EPOCA = Date.UTC(2026, 0, 1); // day 0 of the codes (a fixed date, not the clock)
const CURSOS = [null, "primaria", "1eso", "2eso", "3eso", "4eso"];
const CALC = [null, "si", "cap"];
const HYP = [null, "suspect", "claims"];
const SELF = [null, "domino", "oblidat", "no_entes", "mai"];
const ESTATS = ["unknown", "gap", "learning", "mastered"];
const R = ["ok", "learn", "gap"];
const MINUTS = [null, 15, 30, 45];
const FEELINGS = [null, "be", "encallat", "dificil", "facil"];

/**
 * The catalogue the code refers to: skill ids in skills.json order, error codes in errors.json order, and every
 * distinct «tomorrow» phrase of the dialogs (defaults included), in order of appearance. Only the first SKILLS_V1
 * skills: the code takes one bit per skill, so the 108 skills added on 2026-12-11 (recu's whole map) would make
 * every code already in students' hands unreadable. This code is only read now (new codes are TM2, codiric.js).
 */
export const SKILLS_V1 = 20;
export function catalogue(skills, errors, dialogs) {
  if (errors.length > 127) throw new Error("codi: hi caben 127 codis d'error; cal una versió nova del codi");
  const plans = [];
  const add = (t) => { if (t && !plans.includes(t)) plans.push(t); };
  const plansDe = (D) => {
    const d = D.defaults || {};
    add(d.decline && d.decline.tomorrow); add(d.noMatch && d.noMatch.tomorrow); add(d.tomorrow);
    for (const n of Object.values(D.nodes))
      for (const e of (n.options || []).concat(n.results || [])) add(e.effects && e.effects.tomorrow);
  };
  // Plans added after codes were already in students' hands go last, so that old codes keep their plan: the first
  // dialog's, then its noTime plan (added later), then every other dialog's (capitol.json, page version 32).
  const [primer, ...altres] = dialogs;
  if (primer) plansDe(primer);
  if (primer) add(primer.defaults && primer.defaults.noTime && primer.defaults.noTime.tomorrow);
  for (const D of altres) {
    plansDe(D);
    add(D.defaults && D.defaults.noTime && D.defaults.noTime.tomorrow);
  }
  if (plans.length > 255) throw new Error("codi: hi caben 255 plans; cal una versió nova del codi");
  return { skills: skills.slice(0, SKILLS_V1), errors, plans };
}

/** Days since 2026-01-01 (kept within 0–65535, the 16 bits a day takes in the code). */
export const dia = (s) =>
  Math.min(65535, Math.max(0, Math.round((Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) - EPOCA) / 864e5)));
export const data = (n) => new Date(EPOCA + n * 864e5).toISOString().slice(0, 10);
const posa = (llista, v) => Math.max(0, llista.indexOf(v)); // unknown values travel as «none» (position 0)

class Bits {
  constructor() { this.bytes = []; this.n = 0; }
  put(v, w) {
    // A value that does not fit would be cut silently and the code would say something else: refuse it.
    if (!Number.isInteger(v) || v < 0 || v >= 2 ** w) throw new Error(`codi: el valor ${v} no hi cap en ${w} bits`);
    for (let i = w - 1; i >= 0; i--) {
      if (this.n % 8 === 0) this.bytes.push(0);
      if ((v >> i) & 1) this.bytes[this.bytes.length - 1] |= 1 << (7 - (this.n % 8));
      this.n++;
    }
  }
}
class Lector {
  constructor(bytes) { this.bytes = bytes; this.n = 0; }
  get(w) {
    let v = 0;
    for (let i = 0; i < w; i++) {
      const b = this.bytes[this.n >> 3];
      if (b === undefined) throw new Error("curt");
      v = (v << 1) | ((b >> (7 - (this.n % 8))) & 1);
      this.n++;
    }
    return v;
  }
}

export function crc16(bytes) {
  let c = 0xffff;
  for (const b of bytes) {
    c ^= b << 8;
    for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c;
}

function base32(bytes) {
  let out = "", acc = 0, n = 0;
  for (const b of bytes) {
    acc = (acc << 8) | b; n += 8;
    while (n >= 5) { out += ALFABET[(acc >> (n - 5)) & 31]; n -= 5; }
    acc &= (1 << n) - 1;
  }
  if (n > 0) out += ALFABET[(acc << (5 - n)) & 31];
  return out;
}
function desBase32(text) {
  const bytes = []; let acc = 0, n = 0;
  for (const ch of text) {
    const v = ALFABET.indexOf(ch);
    if (v < 0) return null;
    acc = (acc << 5) | v; n += 5;
    if (n >= 8) { bytes.push((acc >> (n - 8)) & 255); n -= 8; acc &= (1 << n) - 1; }
  }
  return bytes;
}

/** The days on which a skill got "ok", without repeats, oldest first. */
const diesOk = (s) => [...new Set(s.ev.filter((e) => e.r === "ok").map((e) => e.day))].sort();

export function codifica(model, cat) {
  const b = new Bits();
  b.put(VERSIO, 8);
  b.put(posa(CURSOS, model.profile.curs), 3);
  b.put(posa(CALC, model.profile.calc), 2);
  b.put(Math.min(63, model.calib.agree), 6);
  b.put(Math.min(63, model.calib.total), 6);
  b.put(Math.min(1023, model.nSessions || 0), 10);
  const ultima = model.sessions[model.sessions.length - 1];
  b.put(ultima ? 1 : 0, 1);
  if (ultima) {
    b.put(dia(ultima.day), 16);
    b.put(posa(MINUTS, ultima.minutes), 2);
    b.put(posa(FEELINGS, ultima.feeling), 3);
    b.put(ultima.challenge === "up" ? 1 : 0, 1);
  }
  const pla = cat.plans.indexOf(model.dema);
  b.put(pla + 1, 8); // 0 = no plan
  // One bit per skill of the catalogue: does Maryam know anything about it?
  const coneix = cat.skills.map((id) => {
    const s = model.skills[id];
    return s && (s.st !== "unknown" || s.hyp || s.self || s.ev.length || Object.keys(s.errs).length) ? s : null;
  });
  for (const s of coneix) b.put(s ? 1 : 0, 1);
  for (const s of coneix) {
    if (!s) continue;
    b.put(posa(ESTATS, s.st), 2);
    b.put(posa(HYP, s.hyp), 2);
    b.put(posa(SELF, s.self), 3);
    const dies = diesOk(s);
    b.put(Math.min(2, dies.length), 2);
    if (dies.length >= 1) b.put(dia(dies[dies.length - 1]), 16);
    if (dies.length >= 2) b.put(dia(dies[dies.length - 2]), 16);
    const darrer = s.ev[s.ev.length - 1];
    b.put(darrer ? R.indexOf(darrer.r) + 1 : 0, 2);
    if (darrer) b.put(dia(darrer.day), 16);
    const errs = Object.entries(s.errs).filter(([c]) => cat.errors.includes(c)).slice(0, 7);
    b.put(errs.length, 3);
    for (const [c, n] of errs) { b.put(cat.errors.indexOf(c), 7); b.put(Math.min(7, n), 3); }
    b.put(darrer && darrer.code ? cat.errors.indexOf(darrer.code) + 1 : 0, 7);
  }
  const bytes = b.bytes;
  const c = crc16(bytes);
  const text = base32(bytes.concat([c >> 8, c & 255]));
  return text.match(/.{1,4}/g).join("-");
}

/** The model a code describes (a fresh model with what the code carries), or the key of what is wrong with it. */
export function descodifica(text, cat, nouModel) {
  const net = String(text || "").toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (net.length < 8) return { error: "curt" };
  const bytes = desBase32(net);
  if (!bytes) return { error: "lletres" };
  // base32 can leave one extra, incomplete byte at the end: try the length that makes the CRC agree
  for (const len of [bytes.length, bytes.length - 1]) {
    if (len < 3) continue;
    const dades = bytes.slice(0, len - 2);
    if (crc16(dades) !== ((bytes[len - 2] << 8) | bytes[len - 1])) continue;
    // The last character may carry padding bits that hold no data: a typo there would pass the CRC.
    if (base32(bytes.slice(0, len)) !== net) continue;
    if (dades[0] !== VERSIO) return { error: "versio" };
    try {
      return { model: llegeix(new Lector(dades), cat, nouModel()) };
    } catch (e) {
      return { error: "illegible" };
    }
  }
  return { error: "equivocat" };
}

function llegeix(l, cat, m) {
  l.get(8);
  m.profile.curs = CURSOS[l.get(3)] ?? null;
  m.profile.calc = CALC[l.get(2)] ?? null;
  m.calib = { agree: l.get(6), total: l.get(6) };
  m.nSessions = l.get(10);
  if (l.get(1)) {
    const day = data(l.get(16));
    const minutes = MINUTS[l.get(2)] ?? null, feeling = FEELINGS[l.get(3)] ?? null;
    const challenge = l.get(1) ? "up" : null;
    m.sessions = [{ day, minutes, feeling, challenge, done: [], dialog: null, dema: null }];
  }
  const pla = l.get(8);
  m.dema = pla ? cat.plans[pla - 1] ?? null : null;
  if (m.sessions.length) m.sessions[0].dema = m.dema;
  const coneix = cat.skills.map(() => l.get(1));
  cat.skills.forEach((id, i) => {
    if (!coneix[i]) return;
    const s = { st: ESTATS[l.get(2)], hyp: HYP[l.get(2)] ?? null, self: SELF[l.get(3)] ?? null, ev: [], errs: {} };
    const nOk = l.get(2);
    const ok = [];
    if (nOk >= 1) ok.unshift(data(l.get(16)));
    if (nOk >= 2) ok.unshift(data(l.get(16)));
    const r = l.get(2);
    const darrerDia = r ? data(l.get(16)) : null;
    const nErr = l.get(3);
    for (let k = 0; k < nErr; k++) {
      const c = cat.errors[l.get(7)], n = l.get(3);
      if (c) s.errs[c] = n;
    }
    const codi = cat.errors[l.get(7) - 1];
    // The evidence comes back compacted: the "ok" days, then the last evidence if it was not one of them.
    s.ev = ok.map((day) => ({ day, r: "ok" }));
    if (r) {
      const ultim = { day: darrerDia, r: R[r - 1] };
      if (codi) ultim.code = codi;
      const jaHi = ultim.r === "ok" && ok.includes(darrerDia);
      if (!jaHi) s.ev.push(ultim);
      else s.ev.push(s.ev.splice(s.ev.findIndex((e) => e.day === darrerDia), 1)[0]);
    }
    m.skills[id] = s;
  });
  return m;
}
