import { useEffect, useRef, useState } from 'preact/hooks';
import { prefersReducedMotion } from './tokens';

export type PresenceState = 'closed' | 'open' | 'exiting';

/**
 * Keeps a component mounted long enough to play its exit animation.
 * The render function receives the state so markup can flip `data-state`.
 */
export function usePresence(open: boolean, exitDuration = 220): { mounted: boolean; state: PresenceState } {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<PresenceState>(open ? 'open' : 'closed');
  const mountedRef = useRef(open);
  mountedRef.current = mounted;

  useEffect(() => {
    if (open) {
      setMounted(true);
      setState('open');
      return;
    }

    if (!mountedRef.current) {
      setState('closed');
      return;
    }

    setState('exiting');
    const duration = prefersReducedMotion() ? 0 : exitDuration;
    const timer = window.setTimeout(() => {
      setMounted(false);
      setState('closed');
    }, duration);

    return () => window.clearTimeout(timer);
  }, [open, exitDuration]);

  return { mounted, state };
}

/**
 * Remembers items that just left a list so they can animate out.
 * Mirrors what AnimatePresence does for keyed children.
 */
export function useExitingItems<T extends { id: string }>(
  items: T[],
  exitDuration = 220
): { exiting: T[]; visible: T[] } {
  const previous = useRef<T[]>(items);
  const [exiting, setExiting] = useState<T[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const ids = new Set(items.map((item) => item.id));
    const removed = previous.current.filter((item) => !ids.has(item.id));
    previous.current = items;

    if (!removed.length || prefersReducedMotion()) {
      if (!removed.length) setExiting([]);
      return;
    }

    setExiting((prev) => [...prev.filter((item) => !ids.has(item.id)), ...removed]);

    const leavingIds = new Set(removed.map((item) => item.id));
    const timer = window.setTimeout(() => {
      setExiting((prev) => prev.filter((item) => !leavingIds.has(item.id)));
    }, exitDuration);
    timers.current.push(timer);
  }, [items, exitDuration]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  return { exiting, visible: items };
}
