export const DEFAULT_DWELL_MS = 2500;

export interface ReadDwellTracker {
  setVisible: (globalId: number, visible: boolean, nowMs: number) => void;
  collectQualified: (nowMs: number) => number[];
  nextDueDelayMs: (nowMs: number) => number | null;
  markRecorded: (globalId: number) => void;
  resetVisible: () => void;
  resetAll: () => void;
}

/**
 * Tracks continuous viewport dwell time per ayah so fast scrolling (forward or backward)
 * never counts skipped ayahs toward daily reading progress.
 */
export function createReadDwellTracker(
  options: { minDwellMs?: number } = {}
): ReadDwellTracker {
  const minDwellMs = Math.max(250, options.minDwellMs ?? DEFAULT_DWELL_MS);
  const visibleSince = new Map<number, number>();
  const recordedIds = new Set<number>();

  return {
    setVisible(globalId: number, visible: boolean, nowMs: number): void {
      if (!Number.isInteger(globalId) || globalId <= 0) return;
      if (visible) {
        if (!recordedIds.has(globalId) && !visibleSince.has(globalId)) {
          visibleSince.set(globalId, nowMs);
        }
      } else {
        visibleSince.delete(globalId);
      }
    },

    collectQualified(nowMs: number): number[] {
      const qualified: number[] = [];
      for (const [id, enteredAt] of visibleSince) {
        if (recordedIds.has(id)) {
          visibleSince.delete(id);
          continue;
        }
        if (nowMs - enteredAt >= minDwellMs) {
          qualified.push(id);
          recordedIds.add(id);
          visibleSince.delete(id);
        }
      }
      return qualified;
    },

    nextDueDelayMs(nowMs: number): number | null {
      let minRemaining = Infinity;
      for (const [id, enteredAt] of visibleSince) {
        if (recordedIds.has(id)) continue;
        const remaining = Math.max(0, minDwellMs - (nowMs - enteredAt));
        if (remaining < minRemaining) {
          minRemaining = remaining;
        }
      }
      return Number.isFinite(minRemaining) ? minRemaining : null;
    },

    markRecorded(globalId: number): void {
      if (!Number.isInteger(globalId) || globalId <= 0) return;
      recordedIds.add(globalId);
      visibleSince.delete(globalId);
    },

    resetVisible(): void {
      visibleSince.clear();
    },

    resetAll(): void {
      visibleSince.clear();
      recordedIds.clear();
    },
  };
}
