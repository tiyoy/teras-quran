import { useEffect, useState } from 'preact/hooks';
import { Languages } from 'lucide-preact';
import { applyDomLocale, locale, setLocale } from '@/stores/locale';

export function LocaleToggle({ compact = false }: { compact?: boolean }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cur = mounted ? locale.value : 'id';
  const next = cur === 'id' ? 'en' : 'id';

  useEffect(() => {
    if (mounted) applyDomLocale(cur);
  }, [mounted, cur]);

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      aria-label={cur === 'id' ? 'Ubah bahasa ke English' : 'Switch language to Indonesian'}
      title={
        cur === 'id'
          ? 'Bahasa: Indonesia (klik untuk English)'
          : 'Language: English (click for Indonesian)'
      }
      class={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors cursor-pointer sm:h-9 ${
        compact ? 'px-1.5 sm:px-2.5' : 'px-2 sm:px-2.5'
      }`}
    >
      <Languages class="hidden size-4 sm:block" />
      <span class="uppercase">{next}</span>
    </button>
  );
}
