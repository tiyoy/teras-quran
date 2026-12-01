export function parseAyatQueryParam(search: string): number | null {
  if (!search) return null;
  const raw = new URLSearchParams(search).get('ayat');
  if (!raw) return null;
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export function computeAlignedScrollTop(params: {
  currentScrollY: number;
  elementTop: number;
  headerHeight: number;
  padding?: number;
}): number {
  const desiredTop = params.headerHeight + (params.padding ?? 16);
  const nextTop = Math.round(params.currentScrollY + params.elementTop - desiredTop);
  return Math.max(0, nextTop);
}

export function isWithinAlignmentTolerance(
  elementTop: number,
  desiredTop: number,
  tolerancePx = 4
): boolean {
  return Math.abs(elementTop - desiredTop) <= tolerancePx;
}

export interface ScrollToAyahOptions {
  headerHeight?: number;
  padding?: number;
  tolerancePx?: number;
  maxDurationMs?: number;
  observeContainer?: () => HTMLElement | null;
  onUserCancel?: () => void;
}

/**
 * Jumps directly to an ayah card and re-aligns across layout shifts caused by
 * `content-visibility: auto`, web font swaps (LPMQ / Amiri), or async Tajwid markup.
 * Immediately cancels if the user manually scrolls or interacts.
 */
export function scrollToAyahElement(
  getElement: () => HTMLElement | null,
  options: ScrollToAyahOptions = {}
): () => void {
  if (typeof window === 'undefined') return () => {};

  const headerHeight = options.headerHeight ?? 56;
  const padding = options.padding ?? 16;
  const desiredTop = headerHeight + padding;
  const tolerancePx = options.tolerancePx ?? 4;
  const maxDurationMs = options.maxDurationMs ?? 1400;

  let cancelled = false;
  let rafId = 0;
  let settleTimer = 0;
  let stableFrames = 0;
  let framesChecked = 0;
  let resizeObserver: ResizeObserver | null = null;
  const startedAt = performance.now();

  const alignOnce = (): boolean => {
    if (cancelled) return true;
    const el = getElement();
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    if (isWithinAlignmentTolerance(rect.top, desiredTop, tolerancePx)) {
      return true;
    }
    const targetY = computeAlignedScrollTop({
      currentScrollY: window.scrollY,
      elementTop: rect.top,
      headerHeight,
      padding,
    });
    window.scrollTo({ top: targetY, behavior: 'auto' });
    return false;
  };

  const runConvergencePass = () => {
    if (cancelled) return;
    const aligned = alignOnce();
    framesChecked += 1;

    if (aligned) {
      stableFrames += 1;
      if (stableFrames >= 2) {
        rafId = 0;
        return;
      }
    } else {
      stableFrames = 0;
    }

    if (framesChecked < 20 && performance.now() - startedAt < maxDurationMs) {
      rafId = window.requestAnimationFrame(runConvergencePass);
    } else {
      rafId = 0;
    }
  };

  const scheduleRealign = () => {
    if (cancelled || performance.now() - startedAt >= maxDurationMs) return;
    stableFrames = 0;
    if (!rafId) {
      rafId = window.requestAnimationFrame(runConvergencePass);
    }
  };

  const cleanupListeners = () => {
    window.removeEventListener('wheel', onUserIntent);
    window.removeEventListener('touchstart', onUserIntent);
    window.removeEventListener('pointerdown', onUserIntent);
    window.removeEventListener('keydown', onUserKey);
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (settleTimer) {
      window.clearTimeout(settleTimer);
      settleTimer = 0;
    }
  };

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    cleanupListeners();
  };

  const onUserIntent = () => {
    cancel();
    options.onUserCancel?.();
  };

  const onUserKey = (e: KeyboardEvent) => {
    if (
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      e.key === 'PageDown' ||
      e.key === 'PageUp' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      e.key === ' '
    ) {
      onUserIntent();
    }
  };

  window.addEventListener('wheel', onUserIntent, { passive: true });
  window.addEventListener('touchstart', onUserIntent, { passive: true });
  window.addEventListener('pointerdown', onUserIntent, { passive: true });
  window.addEventListener('keydown', onUserKey);

  // Kick off initial instant alignment & rAF convergence
  alignOnce();
  rafId = window.requestAnimationFrame(runConvergencePass);

  // Re-align if web fonts finish swapping in during the settle window
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(scheduleRealign).catch(() => {});
  }

  // Re-align if the ayah list container resizes (e.g. Tajwid markup load or card height expand)
  if (typeof ResizeObserver !== 'undefined') {
    const container = options.observeContainer?.();
    if (container) {
      resizeObserver = new ResizeObserver(() => {
        scheduleRealign();
      });
      resizeObserver.observe(container);
    }
  }

  // Stop watching automatically after settle window so normal user scrolling is untouched
  settleTimer = window.setTimeout(cancel, maxDurationMs);

  return cancel;
}
