import { useEffect, useRef, useState } from 'preact/hooks';
import { prefersReducedMotion } from './tokens';

interface CountUpOptions {
  /** Seconds. */
  duration?: number;
  /** Value rendered before the first animation. */
  from?: number;
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/**
 * Animates a number towards `target` with a single requestAnimationFrame loop.
 * No animation library is loaded; renders the final value immediately when the
 * user prefers reduced motion.
 */
export function useCountUp(target: number, options: CountUpOptions = {}): number {
  const { duration = 0.9, from = 0 } = options;
  const [value, setValue] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion()) {
      current.current = target;
      setValue(target);
      return;
    }

    const startValue = current.current;
    if (startValue === target) return;

    const ms = Math.max(0, duration * 1000);
    const startedAt = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = ms === 0 ? 1 : Math.min(1, (now - startedAt) / ms);
      const next = Math.round(startValue + (target - startValue) * easeOutCubic(progress));
      if (next !== current.current) {
        current.current = next;
        setValue(next);
      }
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else if (current.current !== target) {
        current.current = target;
        setValue(target);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
