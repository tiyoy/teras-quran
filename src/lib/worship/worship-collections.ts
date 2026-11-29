export interface WorshipTextItem {
  id: string;
  title: string;
  category: string;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
}

const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export function stripArabicDiacritics(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

export function filterWorshipItems<T extends WorshipTextItem>(
  items: readonly T[],
  options: {
    category: string;
    query: string;
    savedIds: ReadonlySet<string>;
  }
): T[] {
  const q = options.query.trim().toLowerCase();
  const qAr = q ? stripArabicDiacritics(q) : '';

  return items.filter((item) => {
    if (options.category === 'saved') {
      if (!options.savedIds.has(item.id)) return false;
    } else if (options.category !== 'all' && item.category !== options.category) {
      return false;
    }

    if (!q) return true;

    return (
      item.title.toLowerCase().includes(q) ||
      item.latin.toLowerCase().includes(q) ||
      item.translation.toLowerCase().includes(q) ||
      item.source.toLowerCase().includes(q) ||
      item.arabic.includes(q) ||
      stripArabicDiacritics(item.arabic).includes(qAr)
    );
  });
}

export function formatWorshipCopyText(
  item: WorshipTextItem,
  options: { includeLatin?: boolean } = {}
): string {
  const includeLatin = options.includeLatin ?? true;
  const parts: string[] = [item.title, '', item.arabic];
  if (includeLatin && item.latin.trim()) {
    parts.push('', item.latin);
  }
  parts.push('', `"${item.translation}"`, `(${item.source}) — Teras Qur'an`);
  return parts.join('\n');
}

export function toggleSavedId(list: readonly string[], id: string): string[] {
  const exists = list.includes(id);
  if (exists) {
    return list.filter((item) => item !== id);
  }
  return [...new Set([...list, id])];
}
