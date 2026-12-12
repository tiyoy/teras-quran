import { useEffect, useState } from 'preact/hooks';
import { CloudOff, LockKeyhole, LogIn } from 'lucide-preact';
import { authReady, initAuthListener, isAuthenticated } from '@/stores/auth';
import { readStorage } from '@/lib/storage';
import { Button } from '@/components/ui/Primitives';
import { t } from '@/stores/locale';

export type AuthGateState = 'loading' | 'guest' | 'authenticated';

/**
 * Hydration-safe auth gate state.
 * Always returns 'loading' during SSR and the initial hydration pass so Preact
 * hydrate() never reuses a mismatched DOM element/class across ClientRouter navigations.
 */
export function useAuthGate(): AuthGateState {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const hasCloudSessionHint =
      readStorage<boolean>('tq:auth:hasSession', false) ||
      readStorage<string | null>('tq:sync:ownerUid', null) !== null;
    if (hasCloudSessionHint) initAuthListener();
    setMounted(true);
  }, []);

  if (!mounted || !authReady.value) return 'loading';
  return isAuthenticated.value ? 'authenticated' : 'guest';
}

export function AuthGateSkeleton() {
  return (
    <div
      key="auth-gate-loading"
      role="status"
      aria-busy="true"
      aria-label="Memuat…"
      class="tq-skeleton h-52 rounded-2xl"
    />
  );
}

interface LoginRequiredProps {
  title?: string;
  description?: string;
}
export function LoginRequired({
  title = t('auth.loginRequiredTitle'),
  description = t('auth.loginRequiredDesc'),
}: LoginRequiredProps) {
  const [redirect, setRedirect] = useState('');

  useEffect(() => {
    initAuthListener();
    setRedirect(window.location.pathname + window.location.search);
  }, []);

  const loginHref = redirect
    ? `/auth/login?redirect=${encodeURIComponent(redirect)}`
    : '/auth/login';

  return (
    <section
      key="login-required-card"
      class="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-12 text-center"
    >
      <div class="mx-auto mb-3.5 flex size-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)]">
        <LockKeyhole class="size-5" />
      </div>
      <h2 class="text-base font-semibold tracking-tight text-[var(--foreground)]">{title}</h2>
      <p class="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[var(--muted-foreground)]">
        {description}
      </p>
      <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Button href={loginHref} size="sm">
          <LogIn class="size-4" />
          {t('auth.signInTitle')}
        </Button>
        <Button href="/auth/register" size="sm" variant="outline">
          {t('auth.createAccount')}
        </Button>
      </div>
    </section>
  );
}

/**
 * Shown on personal-data pages in guest mode. Data is still fully usable from
 * localStorage per PRD §3.2; signing in only enables cross-device sync.
 */
export function LocalDataNotice() {
  const [redirect, setRedirect] = useState('');

  useEffect(() => {
    setRedirect(window.location.pathname + window.location.search);
  }, []);

  const loginHref = redirect
    ? `/auth/login?redirect=${encodeURIComponent(redirect)}`
    : '/auth/login';

  return (
    <div class="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--secondary)] px-3.5 py-2.5 text-xs text-[var(--secondary-foreground)]">
      <CloudOff class="size-4 shrink-0 text-[var(--primary)]" />
      <p class="min-w-0 flex-1 leading-relaxed">{t('localData.notice')}</p>
      <a
        href={loginHref}
        class="font-semibold text-[var(--primary)] underline underline-offset-2"
      >
        {t('auth.signInTitle')}
      </a>
    </div>
  );
}
