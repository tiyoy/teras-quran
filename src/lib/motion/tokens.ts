/**
 * Motion tokens mirrored from src/styles/motion.css.
 * Keep both in sync: CSS drives layout-level motion, these drive JS choreography.
 */
export const TQ_EASE = {
  /** Natural deceleration — the default for anything entering. */
  out: [0.22, 1, 0.36, 1] as [number, number, number, number],
  /** Symmetric in/out for state swaps that stay on screen. */
  inOut: [0.65, 0, 0.35, 1] as [number, number, number, number],
  soft: [0.33, 1, 0.68, 1] as [number, number, number, number],
} as const;

export const TQ_DUR = {
  instant: 0.12,
  fast: 0.18,
  base: 0.26,
  slow: 0.38,
  hero: 0.52,
} as const;

/** Delay between sibling items when a group enters together. */
export const TQ_STAGGER = 0.055;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
