const DAY_MS = 86_400_000;

export const HIJRI_OFFSETS = [-2, -1, 0, 1, 2] as const;

const HIJRI_MONTHS: Record<'id' | 'en', { long: readonly string[]; short: readonly string[] }> = {
  id: {
    long: [
      'Muharram',
      'Safar',
      'Rabiul Awal',
      'Rabiul Akhir',
      'Jumadil Awal',
      'Jumadil Akhir',
      'Rajab',
      "Sya'ban",
      'Ramadan',
      'Syawal',
      'Zulkaidah',
      'Zulhijah',
    ],
    short: [
      'Muh.',
      'Saf.',
      'Rab. Awal',
      'Rab. Akhir',
      'Jum. Awal',
      'Jum. Akhir',
      'Raj.',
      'Sya.',
      'Ram.',
      'Syaw.',
      'Zulk.',
      'Zulh.',
    ],
  },
  en: {
    long: [
      'Muharram',
      'Safar',
      "Rabi' al-Awwal",
      "Rabi' al-Thani",
      'Jumada al-Ula',
      'Jumada al-Akhirah',
      'Rajab',
      "Sha'ban",
      'Ramadan',
      'Shawwal',
      "Dhu al-Qi'dah",
      'Dhu al-Hijjah',
    ],
    short: [
      'Muh',
      'Saf',
      'Rab I',
      'Rab II',
      'Jum I',
      'Jum II',
      'Raj',
      'Sha',
      'Ram',
      'Shaw',
      'Dhu Q',
      'Dhu H',
    ],
  },
};

function shiftDate(date: Date, offsetDays: number): Date {
  return new Date(date.getTime() + offsetDays * DAY_MS);
}

/**
 * Format tanggal Hijriah dengan tabel nama bulan dan era eksplisit (H / AH).
 * Menghindari bug ICU pada sebagian browser mobile (Chrome Android) yang
 * memetakan bulan islamic-umalqura ke nama bulan Masehi ("Juli") dan era "SM".
 */
export function formatHijriDate(
  date: Date,
  offsetDays = 0,
  locale: 'id' | 'en' = 'id',
  timeZone?: string,
  style: 'long' | 'short' = 'long'
): string {
  const parts = getHijriParts(date, offsetDays, timeZone);
  const monthIdx = parts.month - 1;
  if (
    !Number.isFinite(parts.day) ||
    !Number.isFinite(parts.year) ||
    !Number.isFinite(monthIdx) ||
    monthIdx < 0 ||
    monthIdx > 11
  ) {
    return '—';
  }

  const names = HIJRI_MONTHS[locale][style];
  const monthName = names[monthIdx];
  if (locale === 'en') {
    return style === 'long'
      ? `${monthName} ${parts.day}, ${parts.year} AH`
      : `${monthName} ${parts.day}`;
  }
  return style === 'long'
    ? `${parts.day} ${monthName} ${parts.year} H`
    : `${parts.day} ${monthName}`;
}

function getHijriParts(date: Date, offsetDays = 0, timeZone?: string) {
  const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  });
  const parts = fmt.formatToParts(shiftDate(date, offsetDays));
  const num = (type: string) => Number.parseInt(parts.find((p) => p.type === type)?.value ?? '', 10);
  return { day: num('day'), month: num('month'), year: num('year') };
}

export function getRamadanStatus(
  date: Date,
  offsetDays = 0,
  timeZone?: string
): { kind: 'during'; day: number; year: number } | { kind: 'until'; days: number; year: number } | null {
  const cur = getHijriParts(date, offsetDays, timeZone);
  if (!Number.isFinite(cur.month)) return null;
  if (cur.month === 9) {
    return { kind: 'during', day: cur.day, year: cur.year };
  }
  const monthsAhead = (9 - cur.month + 12) % 12;
  let guess = Math.max(1, monthsAhead * 29 - cur.day - 2);
  for (; guess <= 400; guess++) {
    const p = getHijriParts(shiftDate(date, guess), offsetDays, timeZone);
    if (p.month === 9) {
      return { kind: 'until', days: guess, year: p.year };
    }
  }
  return null;
}
