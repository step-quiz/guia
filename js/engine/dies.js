/**
 * js/engine/dies.js — every day computation of the page, in one place. Pure: no clock is read here.
 *
 * A day is a string «YYYY-MM-DD». The arithmetic goes through the number of days since 1970-01-01 by the civil
 * calendar (H. Hinnant's days_from_civil / civil_from_days), never through Date, whose time zones and summer time
 * would move a day.
 *
 *   numero(dia)            → days since 1970-01-01
 *   dia(n)                 → the day of that number
 *   desplaca(dia, n)       → the day n days later (n < 0: earlier)
 *   entre(a, b)            → days from a to b (b later: positive)
 *   diaSetmana(dia)        → 0 = Sunday … 6 = Saturday
 *   cursEscolarDe(dia)     → "2026-27": from September on, the new school year
 * The day of a moment in this computer's time zone is `diaDe` in js/io/rellotge.js (it needs Date).
 */
export function numero(s) {
  let y = +s.slice(0, 4);
  const m = +s.slice(5, 7);
  const d = +s.slice(8, 10);
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

export function dia(z) {
  z += 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0);
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export const desplaca = (d, n) => dia(numero(d) + n);
export const entre = (a, b) => numero(b) - numero(a);
// 1970-01-01 was a Thursday
export const diaSetmana = (d) => (((numero(d) + 4) % 7) + 7) % 7;

export function cursEscolarDe(d) {
  const y = +d.slice(0, 4);
  const a = +d.slice(5, 7) >= 9 ? y : y - 1;
  return `${a}-${String((a + 1) % 100).padStart(2, "0")}`;
}
