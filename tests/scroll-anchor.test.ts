import { describe, expect, it } from 'vitest';
import {
  computeAlignedScrollTop,
  isWithinAlignmentTolerance,
  parseAyatQueryParam,
} from '../src/lib/quran/scroll-anchor';

describe('scroll-anchor helpers', () => {
  it('parses valid ?ayat= query parameters and rejects invalid ones', () => {
    expect(parseAyatQueryParam('?ayat=78')).toBe(78);
    expect(parseAyatQueryParam('?foo=1&ayat=286&bar=2')).toBe(286);
    expect(parseAyatQueryParam('?ayat=0')).toBeNull();
    expect(parseAyatQueryParam('?ayat=-5')).toBeNull();
    expect(parseAyatQueryParam('?ayat=abc')).toBeNull();
    expect(parseAyatQueryParam('')).toBeNull();
  });

  it('computes exact target scrollY placing the ayah card cleanly below the fixed header', () => {
    // Header 56px + padding 16px = 72px desired viewport top
    const top = computeAlignedScrollTop({
      currentScrollY: 1000,
      elementTop: 420,
      headerHeight: 56,
      padding: 16,
    });
    // Element is at document Y = 1420 -> scrollY should be 1420 - 72 = 1348
    expect(top).toBe(1348);
  });

  it('clamps target scrollY to 0 when element is near the top of the page', () => {
    const top = computeAlignedScrollTop({
      currentScrollY: 0,
      elementTop: 40,
      headerHeight: 56,
      padding: 16,
    });
    expect(top).toBe(0);
  });

  it('checks alignment tolerance accurately for convergence loop', () => {
    expect(isWithinAlignmentTolerance(72, 72)).toBe(true);
    expect(isWithinAlignmentTolerance(75, 72, 4)).toBe(true);
    expect(isWithinAlignmentTolerance(68, 72, 4)).toBe(true);
    expect(isWithinAlignmentTolerance(80, 72, 4)).toBe(false);
    expect(isWithinAlignmentTolerance(50, 72, 4)).toBe(false);
  });
});
