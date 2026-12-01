import { describe, expect, it } from 'vitest';
import { createReadDwellTracker, DEFAULT_DWELL_MS } from '../src/lib/quran/read-dwell';

describe('ReadDwellTracker', () => {
  it('does not count ayahs scrolled past quickly (forward or backward jump 50 -> 30)', () => {
    const tracker = createReadDwellTracker({ minDwellMs: DEFAULT_DWELL_MS });

    // User scrolls rapidly backward from ayah 50 to 30 over 800ms
    for (let id = 49; id >= 31; id--) {
      const enter = (50 - id) * 30;
      tracker.setVisible(id, true, enter);
      tracker.setVisible(id, false, enter + 250);
    }

    // Even after waiting several seconds, none of the skipped ayahs qualify
    expect(tracker.collectQualified(10_000)).toEqual([]);
  });

  it('counts only ayahs that remain visible for at least minDwellMs', () => {
    const tracker = createReadDwellTracker({ minDwellMs: 2500 });

    tracker.setVisible(30, true, 1000);
    tracker.setVisible(31, true, 1500);

    // At 3000ms: 30 has 2000ms (< 2500), 31 has 1500ms (< 2500)
    expect(tracker.collectQualified(3000)).toEqual([]);
    expect(tracker.nextDueDelayMs(3000)).toBe(500);

    // At 3500ms: 30 reaches 2500ms, 31 still only 2000ms
    expect(tracker.collectQualified(3500)).toEqual([30]);
    expect(tracker.nextDueDelayMs(3500)).toBe(500);

    // At 4000ms: 31 reaches 2500ms; 30 is NOT returned again
    expect(tracker.collectQualified(4000)).toEqual([31]);
    expect(tracker.collectQualified(9000)).toEqual([]);
    expect(tracker.nextDueDelayMs(9000)).toBeNull();
  });

  it('resets dwell timer if an ayah leaves viewport before threshold and re-enters later', () => {
    const tracker = createReadDwellTracker({ minDwellMs: 2500 });

    tracker.setVisible(50, true, 0);
    tracker.setVisible(50, false, 2000); // left 500ms early
    tracker.setVisible(50, true, 3000);  // re-entered later

    expect(tracker.collectQualified(4500)).toEqual([]); // only 1500ms since re-entry
    expect(tracker.collectQualified(5500)).toEqual([50]); // 2500ms continuous dwell
  });

  it('does not re-emit ayahs already marked as recorded (e.g. manual tap or audio)', () => {
    const tracker = createReadDwellTracker({ minDwellMs: 2500 });

    tracker.markRecorded(78);
    tracker.setVisible(78, true, 0);
    expect(tracker.collectQualified(5000)).toEqual([]);
    expect(tracker.nextDueDelayMs(5000)).toBeNull();
  });

  it('clears pending dwell timers on resetVisible (e.g. tab hidden or programmatic jump)', () => {
    const tracker = createReadDwellTracker({ minDwellMs: 2500 });

    tracker.setVisible(10, true, 0);
    tracker.resetVisible();
    expect(tracker.collectQualified(5000)).toEqual([]);
    expect(tracker.nextDueDelayMs(5000)).toBeNull();
  });
});
