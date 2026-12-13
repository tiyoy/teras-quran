import { useEffect, useState } from 'preact/hooks';
import { RefreshCw, X } from 'lucide-preact';
import {
  dismissSwUpdate,
  initSwUpdateWatcher,
  reloadForUpdate,
  swUpdateDismissed,
  swUpdateReady,
} from '@/stores/sw-update';
import { t } from '@/stores/locale';

interface UpdateBannerProps {
  containerClass?: string;
}

/**
 * Slim, sticky notice directly under the app/public header. It only appears
 * once a new service worker has installed and taken control, which happens
 * whenever a new production build is deployed.
 */
export function UpdateBanner({ containerClass = 'max-w-4xl' }: UpdateBannerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    initSwUpdateWatcher();
    setMounted(true);
  }, []);

  if (!mounted || !swUpdateReady.value || swUpdateDismissed.value) return null;

  return (
    <section
      role="status"
      aria-live="polite"
      class="sticky top-14 z-20 border-b border-[var(--border)] bg-[var(--accent)] text-[var(--accent-foreground)]"
    >
      <div
        class={`mx-auto flex w-full items-center gap-2.5 px-4 py-2 sm:gap-3 sm:px-6 lg:px-8 ${containerClass}`}
      >
        <RefreshCw class="size-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
        <p class="min-w-0 flex-1 text-xs leading-snug sm:text-sm">
          <span class="font-semibold">{t('update.available')}</span>{' '}
          <span class="text-[var(--muted-foreground)]">{t('update.hint')}</span>
        </p>
        <button
          type="button"
          onClick={reloadForUpdate}
          class="inline-flex h-8 shrink-0 items-center rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] cursor-pointer"
        >
          {t('update.reload')}
        </button>
        <button
          type="button"
          onClick={dismissSwUpdate}
          aria-label={t('common.dismiss')}
          title={t('common.dismiss')}
          class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
        >
          <X class="size-4" />
        </button>
      </div>
    </section>
  );
}
