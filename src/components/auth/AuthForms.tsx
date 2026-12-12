import { useEffect, useState } from 'preact/hooks';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info, Mail, WifiOff } from 'lucide-preact';
import {
  isFirebaseConfigured,
  loginWithEmail,
  loginWithGoogle,
  mapAuthError,
  refreshCurrentUser,
  registerWithEmail,
  resendVerification,
  sendResetEmail,
} from '@/lib/firebase/auth';
import { t } from '@/stores/locale';
import { authUser, initAuthListener } from '@/stores/auth';
import { writeStorage } from '@/lib/storage';
import { Button, Card } from '@/components/ui/Primitives';

function FirebaseNotice() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (offline) {
    return (
      <div class="mb-4 flex gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--secondary)] p-3.5 text-xs text-[var(--secondary-foreground)]">
        <WifiOff class="mt-0.5 size-4 shrink-0 text-[var(--primary)]" />
        <div class="space-y-1">
          <p class="font-semibold">{t('auth.offlineTitle')}</p>
          <p class="leading-relaxed">
            {t('auth.offlineBody')}
          </p>
          <a href="/app/surah" class="inline-block pt-1 font-semibold text-[var(--primary)] underline">
            {t('auth.offlineCta')}
          </a>
        </div>
      </div>
    );
  }

  if (isFirebaseConfigured) return null;
  return (
    <div class="mb-4 flex gap-2.5 rounded-xl border border-[var(--primary)]/30 bg-[var(--accent)] p-3.5 text-xs text-[var(--accent-foreground)]">
      <Info class="mt-0.5 size-4 shrink-0 text-[var(--primary)]" />
      <div class="space-y-1">
        <p class="font-semibold">{t('auth.localTitle')}</p>
        <p class="leading-relaxed">
          {t('auth.localBody')}
        </p>
        <a href="/app" class="inline-block pt-1 font-semibold text-[var(--primary)] underline">
          {t('auth.localCta')}
        </a>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.89c2.28-2.1 3.53-5.2 3.53-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.89-3c-1.08.72-2.46 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4.02-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4.02 3.1C6.24 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

function getSafeRedirect(): string {
  if (typeof window === 'undefined') return '/app';
  const raw = new URLSearchParams(window.location.search).get('redirect') || '';
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return '/app';
}

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    initAuthListener();
  }, []);

  async function onSubmit(e: Event) {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError(t('auth.emailRequired'));
      return;
    }
    setBusy(true);
    try {
      await loginWithEmail(email, password);
      writeStorage('tq:auth:hasSession', true);
      window.location.href = getSafeRedirect();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function onGoogle() {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
      writeStorage('tq:auth:hasSession', true);
      window.location.href = getSafeRedirect();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card class="p-6">
      <div class="mb-5">
        <h1 class="text-xl font-bold tracking-tight">{t('auth.signInTitle')}</h1>
        <p class="mt-1 text-sm text-[var(--muted-foreground)]">
          {t('auth.signInSubtitle')}
        </p>
      </div>

      <FirebaseNotice />

      {error && (
        <div class="mb-4 flex items-start gap-2 rounded-xl border border-[var(--destructive)]/30 bg-[var(--destructive-surface)] p-3 text-xs text-[var(--destructive)]">
          <AlertCircle class="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button
        variant="outline"
        class="w-full"
        disabled={busy || !isFirebaseConfigured}
        onClick={onGoogle}
      >
        <GoogleIcon />
        {t('auth.googleSignIn')}
      </Button>

      <div class="my-4 flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
        <span class="h-px flex-1 bg-[var(--border)]" />
        {t('auth.or')}
        <span class="h-px flex-1 bg-[var(--border)]" />
      </div>

      <form onSubmit={onSubmit} class="space-y-4">
        <div>
          <label class="mb-1.5 block text-xs font-medium" for="login-email">
            {t('auth.email')}
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
            placeholder={t('auth.emailPlaceholder')}
            class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
          />
        </div>

        <div>
          <div class="mb-1.5 flex items-center justify-between">
            <label class="text-xs font-medium" for="login-password">
              {t('auth.password')}
            </label>
            <a
              href="/auth/reset-password"
              class="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              {t('auth.forgotPassword')}
            </a>
          </div>
          <div class="relative">
            <input
              id="login-password"
              name="password"
              type={(showPw ? 'text' : 'password') as 'text'}
              autoComplete="current-password"
              required
              value={password}
              onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
              class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] pl-3 pr-10 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              aria-label={showPw ? t('auth.hidePassword') : t('auth.showPassword')}
              class="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[var(--muted-foreground)] cursor-pointer"
            >
              {showPw ? <EyeOff class="size-4" /> : <Eye class="size-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" class="w-full" disabled={busy || !isFirebaseConfigured}>
          {busy ? t('auth.processing') : t('auth.signInTitle')}
        </Button>
      </form>

      <p class="mt-5 text-center text-xs text-[var(--muted-foreground)]">
        {t('auth.noAccount')}{' '}
        <a href="/auth/register" class="font-semibold text-[var(--primary)] hover:underline">
          {t('auth.createAccount')}
        </a>
      </p>
    </Card>
  );
}

export function RegisterForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    initAuthListener();
  }, []);

  async function onSubmit(e: Event) {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError(t('auth.nameRequired'));
    if (password.length < 8) return setError(t('auth.passwordTooShort'));
    if (password !== confirm) return setError(t('auth.passwordMismatch'));
    setBusy(true);
    try {
      await registerWithEmail(name, email, password);
      writeStorage('tq:auth:hasSession', true);
      window.location.href = '/auth/verifikasi';
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function onGoogle() {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
      writeStorage('tq:auth:hasSession', true);
      window.location.href = getSafeRedirect();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card class="p-6">
      <div class="mb-5">
        <h1 class="text-xl font-bold tracking-tight">{t('auth.registerTitle')}</h1>
        <p class="mt-1 text-sm text-[var(--muted-foreground)]">
          {t('auth.registerSubtitle')}
        </p>
      </div>

      <FirebaseNotice />

      {error && (
        <div class="mb-4 flex items-start gap-2 rounded-xl border border-[var(--destructive)]/30 bg-[var(--destructive-surface)] p-3 text-xs text-[var(--destructive)]">
          <AlertCircle class="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button
        variant="outline"
        class="w-full"
        disabled={busy || !isFirebaseConfigured}
        onClick={onGoogle}
      >
        <GoogleIcon />
        {t('auth.googleSignUp')}
      </Button>

      <div class="my-4 flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
        <span class="h-px flex-1 bg-[var(--border)]" />
        {t('auth.or')}
        <span class="h-px flex-1 bg-[var(--border)]" />
      </div>

      <form onSubmit={onSubmit} class="space-y-3.5">
        <div>
          <label class="mb-1 block text-xs font-medium" for="reg-name">
            {t('auth.fullName')}
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onInput={(e) => setName((e.target as HTMLInputElement).value)}
            placeholder={t('auth.namePlaceholder')}
            class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
        <div>
          <label class="mb-1 block text-xs font-medium" for="reg-email">
            Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
            placeholder={t('auth.emailPlaceholder')}
            class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
        <div>
          <label class="mb-1 block text-xs font-medium" for="reg-pw">
            {t('auth.passwordMin')}
          </label>
          <input
            id="reg-pw"
            name="new-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
            class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
        <div>
          <label class="mb-1 block text-xs font-medium" for="reg-confirm">
            {t('auth.repeatPassword')}
          </label>
          <input
            id="reg-confirm"
            name="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onInput={(e) => setConfirm((e.target as HTMLInputElement).value)}
            class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
        </div>

        <Button type="submit" class="w-full" disabled={busy || !isFirebaseConfigured}>
          {busy ? t('auth.creatingAccount') : t('auth.createAccount')}
        </Button>
      </form>

      <p class="mt-4 text-center text-[11px] text-[var(--muted-foreground)]">
        {t('auth.agreePrefix')}{' '}
        <a href="/privacy-policy" class="underline hover:text-[var(--foreground)]">
          {t('auth.privacyPolicy')}
        </a>{' '}
        {t('auth.agreeSuffix')}
      </p>
      <p class="mt-3 text-center text-xs text-[var(--muted-foreground)]">
        {t('auth.hasAccount')}{' '}
        <a href="/auth/login" class="font-semibold text-[var(--primary)] hover:underline">
          {t('auth.signInTitle')}
        </a>
      </p>
    </Card>
  );
}

export function ResetPasswordForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: Event) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await sendResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card class="p-6">
      <h1 class="text-xl font-bold tracking-tight">{t('auth.resetTitle')}</h1>
      <p class="mt-1 text-sm text-[var(--muted-foreground)]">
        {t('auth.resetSubtitle')}
      </p>

      <div class="mt-4">
        <FirebaseNotice />
      </div>

      {sent ? (
        <div class="mt-4 space-y-4">
          <div class="flex items-start gap-2.5 rounded-xl border border-[var(--success)]/30 bg-[var(--success-surface)] p-3.5 text-xs text-[var(--success)]">
            <CheckCircle2 class="mt-0.5 size-4 shrink-0" />
            <div>
              <p class="font-semibold">{t('auth.checkEmailTitle')}</p>
              <p class="mt-0.5">
                {t('auth.resetSentBody')}
              </p>
            </div>
          </div>
          <Button href="/auth/login" class="w-full">
            {t('auth.backToSignIn')}
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} class="mt-4 space-y-4">
          {error && (
            <div class="flex items-start gap-2 rounded-xl border border-[var(--destructive)]/30 bg-[var(--destructive-surface)] p-3 text-xs text-[var(--destructive)]">
              <AlertCircle class="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label class="mb-1.5 block text-xs font-medium" for="reset-email">
              {t('auth.email')}
            </label>
            <input
              id="reset-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
              placeholder={t('auth.emailPlaceholder')}
              class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <Button type="submit" class="w-full" disabled={busy || !isFirebaseConfigured}>
            {busy ? t('auth.sending') : t('auth.sendLink')}
          </Button>
          <p class="text-center text-xs text-[var(--muted-foreground)]">
            <a href="/auth/login" class="font-medium text-[var(--primary)] hover:underline">
              {t('auth.backToSignIn')}
            </a>
          </p>
        </form>
      )}
    </Card>
  );
}

export function VerifyEmailView() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    initAuthListener();
  }, []);

  const user = authUser.value;

  async function onRecheck() {
    setBusy(true);
    setStatus('');
    try {
      const u = await refreshCurrentUser();
      if (u?.emailVerified) {
        window.location.href = '/app';
      } else {
        setStatus(t('auth.notVerified'));
      }
    } catch {
      setStatus(t('auth.verifyCheckFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function onResend() {
    setBusy(true);
    setStatus('');
    try {
      await resendVerification();
      setStatus(t('auth.verifyResent'));
    } catch {
      setStatus(t('auth.verifySendFailed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card class="p-6 text-center">
      <div class="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
        <Mail class="size-5" />
      </div>
      <h1 class="text-xl font-bold tracking-tight">{t('auth.verifyTitle')}</h1>
      <p class="mt-1.5 text-sm text-[var(--muted-foreground)]">
        {t('auth.verifySentPrefix')}{' '}
        <span class="font-medium text-[var(--foreground)]">{user?.email || t('auth.yourEmail')}</span>{t('auth.verifySentSuffix')}
      </p>
      {status && (
        <p class="mt-3 rounded-lg bg-[var(--muted)] px-3 py-2 text-xs text-[var(--foreground)]">
          {status}
        </p>
      )}
      <div class="mt-5 space-y-2">
        <Button class="w-full" disabled={busy || !user} onClick={onRecheck}>
          {t('auth.iVerified')}
        </Button>
        <Button variant="outline" class="w-full" disabled={busy || !user} onClick={onResend}>
          {t('auth.resendEmail')}
        </Button>
        <Button href="/app" variant="ghost" class="w-full">
          {t('auth.skipVerification')}
        </Button>
      </div>
    </Card>
  );
}
