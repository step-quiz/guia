/**
 * js/io/enllac.js — the class's link (David's decision): one link for everybody, and each browser opens only its own part.
 *   https://guia.step-quiz.net/#i.<base64url of: version (1 byte), salt (6) and, for each student, mark (4), length (1)
 *   and the instruction (js/engine/indicacio.js) in AES-GCM with a 4-byte tag>
 * Mark, iv and key come (PBKDF2) from the start time of the student's first session, which only their browser and the code
 * they sent have: no name, no e-mail, no new identifier. What goes after «#» reaches no server. Needs https (or localhost).
 */
import { inicis } from "../engine/model.js?v=174";

const VERSIO_ENLLAC = 1;
const SAL = 6;
const MARCA = 4;
const VOLTES = 50000;
/** A start time more, in case the first session of this browser was opened and never used: the code does not carry it. */
const PROVES = 3;
/** The longest link that Google Classroom takes (developers.google.com/workspace/classroom/reference/rest/v1/Link). */
export const MAX_ENLLAC = 2024;
const PATRO = /^#?i\.([A-Za-z0-9_-]{10,20000})$/;

const b64 = (u) =>
  btoa(String.fromCharCode(...u))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
const deB64 = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
/** The start times of a student's sessions, the first one first. */
const starts = (model) => [...inicis(model)].sort((a, b) => a - b);

async function claus(inici, sal) {
  const S = globalThis.crypto.subtle;
  const base = await S.importKey("raw", new TextEncoder().encode(String(inici)), "PBKDF2", false, ["deriveBits"]);
  const bits = await S.deriveBits({ name: "PBKDF2", salt: sal, iterations: VOLTES, hash: "SHA-256" }, base, 384);
  const b = new Uint8Array(bits);
  const clau = await S.importKey("raw", b.slice(16, 48), "AES-GCM", false, ["encrypt", "decrypt"]);
  return { marca: b.slice(0, MARCA), alg: { name: "AES-GCM", iv: b.slice(MARCA, 16), tagLength: 32 }, clau };
}

/** The link's part after «#» for some students: [{ model, que }]; one without any session has no part. */
export async function fesEnllac(alumnes) {
  const sal = globalThis.crypto.getRandomValues(new Uint8Array(SAL));
  const parts = await Promise.all(
    alumnes
      .filter(({ model }) => starts(model).length)
      .map(async ({ model, que }) => {
        const c = await claus(starts(model)[0], sal);
        const x = new Uint8Array(await globalThis.crypto.subtle.encrypt(c.alg, c.clau, new TextEncoder().encode(que)));
        return [...c.marca, x.length, ...x];
      })
  );
  return `i.${b64(Uint8Array.from([VERSIO_ENLLAC, ...sal, ...parts.flat()]))}`;
}

/** Whether an address' «#…» is a class's link. */
export const esEnllac = (frag) => PATRO.test(frag);

/** What a class's link says to this student: { id, que }, `que` null when it has nothing for them; null if it is no link. */
export async function obreEnllac(frag, model) {
  let u;
  try {
    u = deB64(PATRO.exec(frag)[1]);
  } catch {
    return null;
  }
  if (u[0] !== VERSIO_ENLLAC || u.length < 1 + SAL) return null;
  const sal = u.slice(1, 1 + SAL);
  const id = b64(sal);
  for (const inici of starts(model).slice(0, PROVES)) {
    const c = await claus(inici, sal);
    for (let k = 1 + SAL; k + MARCA < u.length; k += MARCA + 1 + u[k + MARCA]) {
      if (!c.marca.every((b, i) => b === u[k + i])) continue;
      const tros = u.slice(k + MARCA + 1, k + MARCA + 1 + u[k + MARCA]);
      try {
        return { id, que: new TextDecoder().decode(await globalThis.crypto.subtle.decrypt(c.alg, c.clau, tros)) };
      } catch {
        /* the same mark by chance: the next one */
      }
    }
  }
  return { id, que: null };
}
