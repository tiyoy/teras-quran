import { animate } from 'motion';
import { useEffect, useRef, useState } from 'preact/hooks';
import { TQ_EASE, prefersReducedMotion } from './tokens';

interface CountUpOptions {
  /** Seconds. */
  duration?: number;
  /** Value rendered before the first animation. */
  from?: number;
}

/**
 * Animates a number towards `target`, continuing from wherever it currently is.
 * Renders the final value immediately when the user prefers reduced motion.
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

    const controls = animate(current.current, target, {
      duration,
      ease: TQ_EASE.out,
      onUpdate: (latest: number) => {
        const next = Math.round(latest);
        if (next === current.current) return;
        current.current = next;
        setValue(next);
      },
    });

    /* Safety net: if the frame loop is throttled (hidden tab, embedded webview)
       the number must still settle on its real value. */
    const settle = window.setTimeout(() => {
      if (current.current === target) return;
      current.current = target;
      setValue(target);
    }, duration * 1000 + 250);

    return () => {
      window.clearTimeout(settle);
      controls.stop();
    };
  }, [target, duration]);

  return value;
}
