import { describe, expect, it } from 'vitest';
import { DOA_CATEGORIES, DOA_HARIAN } from '../src/data/doa-harian';
import { SHOLAWAT_CATEGORIES, SHOLAWAT_NABI } from '../src/data/sholawat-nabi';
import {
  filterWorshipItems,
  formatWorshipCopyText,
  toggleSavedId,
} from '../src/lib/worship/worship-collections';

const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;

describe('Doa Harian dataset', () => {
  it('provides at least 45 unique, complete daily prayers across all categories', () => {
    expect(DOA_HARIAN.length).toBeGreaterThanOrEqual(45);

    const validCategories = new Set(DOA_CATEGORIES.map((c) => c.id));
    const seenIds = new Set<string>();
    const countsByCategory = new Map<string, number>();

    for (const item of DOA_HARIAN) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);

      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(ARABIC_CHAR_RE.test(item.arabic)).toBe(true);
      expect(item.latin.trim().length).toBeGreaterThan(0);
      expect(item.translation.trim().length).toBeGreaterThan(0);
      expect(item.source.trim().length).toBeGreaterThan(0);
      expect(validCategories.has(item.category)).toBe(true);

      countsByCategory.set(item.category, (countsByCategory.get(item.category) ?? 0) + 1);
    }

    for (const cat of DOA_CATEGORIES) {
      expect(countsByCategory.get(cat.id) ?? 0).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('Sholawat Nabi dataset', () => {
  it('provides at least 18 unique, complete sholawat across matsur and populer categories', () => {
    expect(SHOLAWAT_NABI.length).toBeGreaterThanOrEqual(18);

    const validCategories = new Set(SHOLAWAT_CATEGORIES.map((c) => c.id));
    const seenIds = new Set<string>();

    for (const item of SHOLAWAT_NABI) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);

      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(ARABIC_CHAR_RE.test(item.arabic)).toBe(true);
      expect(item.latin.trim().length).toBeGreaterThan(0);
      expect(item.translation.trim().length).toBeGreaterThan(0);
      expect(item.source.trim().length).toBeGreaterThan(0);
      expect(item.virtue.trim().length).toBeGreaterThan(0);
      expect(item.recommendedCount).toBeGreaterThan(0);
      expect(validCategories.has(item.category)).toBe(true);
    }

    const titles = SHOLAWAT_NABI.map((s) => s.title.toLowerCase()).join(' | ');
    expect(titles).toContain('ibrahimiyah');
    expect(titles).toContain('jibril');
    expect(titles).toContain('nariyah');
    expect(titles).toContain('thibbil qulub');
    expect(titles).toContain('munjiyat');
    expect(titles).toContain('fatih');
    expect(titles).toContain('badar');
    expect(titles).toContain('asyghil');
    expect(titles).toContain('busyro');
  });
});

describe('filterWorshipItems', () => {
  it('filters by category and saved set', () => {
    const first = DOA_HARIAN[0];
    const second = DOA_HARIAN[1];
    const saved = new Set([second.id]);

    const onlySaved = filterWorshipItems(DOA_HARIAN, { category: 'saved', query: '', savedIds: saved });
    expect(onlySaved.map((d) => d.id)).toEqual([second.id]);

    const byCat = filterWorshipItems(DOA_HARIAN, {
      category: first.category,
      query: '',
      savedIds: saved,
    });
    expect(byCat.length).toBeGreaterThan(0);
    expect(byCat.every((d) => d.category === first.category)).toBe(true);
  });

  it('matches case-insensitively across title, latin, translation, source, and unvoweled Arabic', () => {
    const byTitle = filterWorshipItems(SHOLAWAT_NABI, {
      category: 'all',
      query: '  IBRAHIMIYAH  ',
      savedIds: new Set(),
    });
    expect(byTitle.some((s) => s.id === 'sholawat-ibrahimiyah')).toBe(true);

    const bySource = filterWorshipItems(DOA_HARIAN, {
      category: 'all',
      query: 'bukhari',
      savedIds: new Set(),
    });
    expect(bySource.length).toBeGreaterThan(0);

    const byArabicWithoutHarakat = filterWorshipItems(SHOLAWAT_NABI, {
      category: 'all',
      query: 'اللهم صل',
      savedIds: new Set(),
    });
    expect(byArabicWithoutHarakat.length).toBeGreaterThan(0);
  });
});

describe('formatWorshipCopyText', () => {
  it('includes title, arabic, latin, translation, source, and attribution by default', () => {
    const sample = DOA_HARIAN[0];
    const text = formatWorshipCopyText(sample);
    expect(text).toContain(sample.title);
    expect(text).toContain(sample.arabic);
    expect(text).toContain(sample.latin);
    expect(text).toContain(sample.translation);
    expect(text).toContain(sample.source);
    expect(text).toContain("Teras Qur'an");
  });

  it('omits latin when includeLatin is false', () => {
    const sample = SHOLAWAT_NABI[0];
    const text = formatWorshipCopyText(sample, { includeLatin: false });
    expect(text).toContain(sample.arabic);
    expect(text).not.toContain(sample.latin);
    expect(text).toContain(sample.translation);
  });
});

describe('toggleSavedId', () => {
  it('adds absent id and removes existing id without mutating input', () => {
    const base = ['a', 'b'];
    const added = toggleSavedId(base, 'c');
    expect(added).toEqual(['a', 'b', 'c']);
    expect(base).toEqual(['a', 'b']);

    const removed = toggleSavedId(added, 'b');
    expect(removed).toEqual(['a', 'c']);
  });
});
