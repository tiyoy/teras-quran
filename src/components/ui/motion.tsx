import type { ComponentChildren } from 'preact';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { useCountUp } from '@/lib/motion/use-count-up';

/* ------------------------------------------------------------------ tabs */

/**
 * Measures the selected tab so a single element can slide between them.
 * Width/transform only, and re-measures on resize and font swap so labels
 * never leave the indicator misaligned.
 */
export function useTabIndicator<T extends HTMLElement = HTMLDivElement>() {
  const containerRef = useRef<T | null>(null);
  const [indicator, setIndicator] = useState({ x: 0, y: 0, width: 0, height: 0, ready: false });

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const active = container.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!active) return;
    const next = {
      x: active.offsetLeft,
      y: active.offsetTop,
      width: active.offsetWidth,
      height: active.offsetHeight,
      ready: true,
    };
    setIndicator((prev) =>
      prev.x === next.x &&
      prev.y === next.y &&
      prev.width === next.width &&
      prev.height === next.height &&
      prev.ready
        ? prev
        : next
    );
  }, []);

  useLayoutEffect(() => {
    measure();
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    measure();
    const raf = requestAnimationFrame(measure);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(container);
    } else {
      window.addEventListener('resize', measure);
    }

    if (document.fonts) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    const onPageLoad = () => measure();
    document.addEventListener('astro:page-load', onPageLoad);

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      document.removeEventListener('astro:page-load', onPageLoad);
    };
  }, [measure]);

  return { containerRef, indicator };
}

export interface SegmentedItem<T extends string> {
  id: T;
  label: string;
  icon?: ComponentChildren;
}

interface SegmentedProps<T extends string> {
  items: Array<SegmentedItem<T>>;
  value: T;
  onChange: (next: T) => void;
  /** fill = equal-width columns, fit = hug content. */
  variant?: 'fill' | 'fit';
  class?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  /** Allow the rail to break into several rows instead of scrolling. */
  wrap?: boolean;
  indicatorClass?: string;
}

export function Segmented<T extends string>({
  items,
  value,
  onChange,
  variant = 'fit',
  class: className = '',
  ariaLabel,
  size = 'md',
  wrap = false,
  indicatorClass = 'rounded-lg',
}: SegmentedProps<T>) {
  const { containerRef, indicator } = useTabIndicator<HTMLDivElement>();

  const onKeyDown = (event: KeyboardEvent) => {
    const index = items.findIndex((item) => item.id === value);
    if (index < 0) return;
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % items.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else return;
    event.preventDefault();
    const next = items[nextIndex];
    if (next) onChange(next.id);
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      class={`relative rounded-xl bg-[var(--muted)] p-1 ${
        variant === 'fill'
          ? 'flex w-full'
          : wrap
            ? 'inline-flex max-w-full flex-wrap gap-1'
            : 'inline-flex max-w-full overflow-x-auto'
      } ${className}`}
    >
      <span
        class={`tq-tab-indicator ${indicatorClass}`}
        aria-hidden="true"
        style={{
          transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
          width: `${indicator.width}px`,
          height: `${indicator.height}px`,
          opacity: indicator.width ? 1 : 0,
        }}
      />
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            class={`relative z-[1] inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors duration-200 ease-out ${
              size === 'sm' ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
            } ${variant === 'fill' ? 'flex-1' : ''} ${
              active
                ? 'text-[var(--foreground)]'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- count */

/**
 * Number that settles into place instead of snapping.
 * Locale mirrors the rest of the app (Indonesian thousands separator).
 */
export function CountUp({
  value,
  class: className = '',
  duration,
}: {
  value: number;
  class?: string;
  duration?: number;
}) {
  const display = useCountUp(value, duration ? { duration } : undefined);
  return (
    <span class={`tabular-nums ${className}`}>{display.toLocaleString('id-ID')}</span>
  );
}

/* ---------------------------------------------------------------- progress */

export function ProgressBar({
  value,
  max = 100,
  class: className = '',
  trackClass = 'h-2 rounded-full bg-[var(--muted)]',
  fillClass = 'bg-[var(--primary)]',
  label,
}: {
  value: number;
  max?: number;
  class?: string;
  trackClass?: string;
  fillClass?: string;
  label?: string;
}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div
      class={`overflow-hidden ${trackClass} ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <div
        class={`h-full w-full origin-left rounded-full transition-transform duration-700 [transition-timing-function:var(--tq-ease-out)] ${fillClass}`}
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  );
}

/** Circular fill used for worship targets and compact stats. */
export function ProgressRing({
  value,
  max = 100,
  size = 56,
  stroke = 5,
  trackClass = 'text-[var(--muted)]',
  fillClass = 'text-[var(--primary)]',
  children,
  label,
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  trackClass?: string;
  fillClass?: string;
  children?: ComponentChildren;
  label?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setProgress(ratio));
    return () => cancelAnimationFrame(frame);
  }, [ratio]);

  return (
    <div
      class="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: `${size}px`, height: `${size}px` }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <svg viewBox={`0 0 ${size} ${size}`} class="size-full -rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          stroke-width={stroke}
          class={trackClass}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          stroke-width={stroke}
          stroke-linecap="round"
          class={`${fillClass} transition-[stroke-dashoffset] duration-[900ms] [transition-timing-function:var(--tq-ease-out)]`}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: circumference * (1 - progress),
          }}
        />
      </svg>
      {children && <div class="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  );
}

/* --------------------------------------------------------------- skeleton */

export function Skeleton({
  class: className = '',
  rounded = 'rounded-xl',
}: {
  class?: string;
  rounded?: string;
}) {
  return <div class={`tq-skeleton ${rounded} ${className}`} aria-hidden="true" />;
}

/** Placeholder stack for a card while data resolves. */
export function CardSkeleton({ lines = 3, class: className = '' }: { lines?: number; class?: string }) {
  return (
    <div
      class={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 ${className}`}
      aria-hidden="true"
    >
      <Skeleton class="h-3.5 w-24" rounded="rounded-md" />
      <div class="mt-4 space-y-2.5">
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton
            key={index}
            class="h-3"
            rounded="rounded-md"
          />
        ))}
      </div>
    </div>
  );
}
