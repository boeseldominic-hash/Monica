/**
 * Feiertage in Mexiko als Vorschlag für Monicas Auszeiten.
 * Gesetzlich (Ley Federal del Trabajo, Art. 74) plus übliche freie Tage (Semana Santa, Día de Muertos, Guadalupe).
 */
export type Holiday = { day: string; key: string; official: boolean };

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/** n-ter Montag eines Monats (m: 1–12) */
function nthMonday(y: number, m: number, n: number) {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  return iso(y, m, 1 + ((8 - first) % 7) + (n - 1) * 7);
}

/** Ostersonntag (gregorianisch, Gauß/Meeus) */
function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(y, month - 1, day));
}
const shift = (d: Date, n: number) => new Date(d.getTime() + n * 86400_000).toISOString().slice(0, 10);

export function mexicanHolidays(y: number): Holiday[] {
  const e = easter(y);
  const list: Holiday[] = [
    { day: iso(y, 1, 1), key: "newYear", official: true },
    { day: nthMonday(y, 2, 1), key: "constitution", official: true },
    { day: nthMonday(y, 3, 3), key: "juarez", official: true },
    { day: shift(e, -3), key: "holyThursday", official: false },
    { day: shift(e, -2), key: "goodFriday", official: false },
    { day: iso(y, 5, 1), key: "labour", official: true },
    { day: iso(y, 9, 16), key: "independence", official: true },
    { day: iso(y, 11, 2), key: "deadDay", official: false },
    { day: nthMonday(y, 11, 3), key: "revolution", official: true },
    { day: iso(y, 12, 12), key: "guadalupe", official: false },
    { day: iso(y, 12, 25), key: "christmas", official: true },
  ];
  // Amtsübergabe des Präsidenten (alle 6 Jahre, ab 2024)
  if (y >= 2024 && (y - 2024) % 6 === 0) list.push({ day: iso(y, 10, 1), key: "transmission", official: true });
  return list.sort((a, b) => a.day.localeCompare(b.day));
}

/** Feiertage ab heute für die nächsten 12 Monate */
export function upcomingHolidays(today: string): Holiday[] {
  const y = Number(today.slice(0, 4));
  const end = `${y + 1}${today.slice(4)}`;
  return [...mexicanHolidays(y), ...mexicanHolidays(y + 1)].filter((h) => h.day >= today && h.day < end);
}
