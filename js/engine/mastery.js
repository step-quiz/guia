/**
 * js/engine/mastery.js — the state of a skill from its evidence (ARCHITECTURE.md §5.1). Pure.
 *
 * Evidence (skill.ev) comes from activity results: "ok" (≥ 80 %), "learn" (better, not yet there), "gap" (an error
 * code), "hold" (a spaced review of 2 of 3, or of 3 with a second attempt: still there, not one more "ok" day; repas.js). States: unknown (no evidence) → gap (the last evidence is a gap) / learning / mastered.
 * mastered = "ok" on two different days since the last gap; or "ok" on one day since the last gap when the student
 * said «domino» and their self-reports have proved reliable (≥ 5 cases, ≥ 80 % agreement). Only what came after the
 * last gap counts (David's decision): «ok, gap, gap, gap, ok» is still learning, not mastered. Also mastered on one "ok"
 * day: that day's «Necessito uns altres reptes» with a set ≥ 80 % (`repte`).
 */
const FIABLE = { cases: 5, ratio: 0.8 };

export function fiable(calib) {
  return calib.total >= FIABLE.cases && calib.agree / calib.total >= FIABLE.ratio;
}

/**
 * Whether a set of these skills went well after the last one that did not: until then, the sets that have `curtes`
 * are opened with short equations only (js/vistes.js, launch.adreca).
 */
export const beDesDelForat = (model, skills) =>
  skills.every((id) => {
    const ev = (model.skills[id] && model.skills[id].ev) || [];
    return ev.slice(ev.findLastIndex((e) => e.r === "gap") + 1).some((e) => e.r === "ok");
  });

export function estat(s, calib) {
  if (!s.ev.length) return "unknown";
  if (s.ev[s.ev.length - 1].r === "gap") return "gap";
  const despres = s.ev.slice(s.ev.findLastIndex((e) => e.r === "gap") + 1);
  const diesOk = new Set(despres.filter((e) => e.r === "ok").map((e) => e.day));
  if (diesOk.size >= 2) return "mastered";
  if (diesOk.size === 1 && s.self === "domino" && fiable(calib)) return "mastered";
  // «Necessito uns altres reptes» with a set ≥ 80 % that day (temporada.repte): one day is enough,
  // and the first spaced review, two days later, is the second
  if (diesOk.size === 1 && s.repte && diesOk.has(s.repte)) return "mastered";
  return "learning";
}
