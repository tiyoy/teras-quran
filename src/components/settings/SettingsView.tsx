import { useEffect, useState } from 'preact/hooks';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Download,
  FileText,
  Info,
  Lock,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  User,
} from 'lucide-preact';
import { authUser, isFirebaseConfigured, userInitials, userPhotoUrl, userProfile } from '@/stores/auth';
import { locale, setLocale } from '@/stores/locale';
import { onboardingHidden, setOnboardingHidden } from '@/stores/onboarding';
import { setThemeMode, themeMode } from '@/stores/theme';
import {
  ARABIC_SIZE_LIMITS,
  LATIN_SIZE_LIMITS,
  TRANSLATION_SIZE_LIMITS,
  readerSettings,
  resetReaderSettings,
  updateReaderSettings,
} from '@/stores/reader-settings';
import {
  canInstallPwa,
  isIosSafari,
  isStandalonePwa,
  promptPwaInstall,
} from '@/stores/pwa';
import {
  audioPrefs,
  downloadedSurahs,
  removeAllAudioDownloads,
  updateAudioPrefs,
} from '@/stores/audio-player';
import {
  autoOfflineStatus,
  cancelOfflineQuran,
  estimateFreeSpaceMB,
  inspectOfflineStatus,
  offlineJob,
  offlineQuranMeta,
  removeOfflineQuran,
  saveOfflineQuran,
  triggerAutoOfflineWarm,
} from '@/stores/offline';
import {
  disableDailyReminder,
  enableDailyReminder,
  reminderSettings,
  sendTestReminder,
  updateReminderSettings,
} from '@/stores/reminders';
import { RECITERS } from '@/data/reciters';
import {
  changeAccountPassword,
  deleteCurrentFirebaseUser,
  logoutAccount,
  mapAuthError,
  reauthenticateUser,
  requestEmailChange,
  resendVerification,
  updateDisplayName,
} from '@/lib/firebase/auth';
import {
  deleteAllFirestoreUserData,
  exportFirestoreUserData,
  upsertUserProfile,
} from '@/lib/firebase/firestore';
import { showToast } from '@/stores/toast';
import { clearLocalUserSessionData } from '@/stores/sync';
import { AuthGateSkeleton, useAuthGate } from '@/components/auth/LoginRequired';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Badge, Button, Card, Modal, PageHeader, Switch } from '@/components/ui/Primitives';
import { t } from '@/stores/locale';
import { Segmented } from '@/components/ui/motion';

type SettingsTab = 'profil' | 'akun' | 'tampilan' | 'pengingat' | 'privasi' | 'bahaya';

const TABS: Array<{ id: SettingsTab; labelKey: string; icon: typeof User }> = [
  { id: 'profil', labelKey: 'settings.tab.profile', icon: User },
  { id: 'akun', labelKey: 'settings.tab.account', icon: Shield },
  { id: 'tampilan', labelKey: 'settings.tab.display', icon: Palette },
  { id: 'pengingat', labelKey: 'settings.tab.reminders', icon: Bell },
  { id: 'privasi', labelKey: 'settings.tab.privacy', icon: Lock },
  { id: 'bahaya', labelKey: 'settings.tab.danger', icon: AlertTriangle },
];

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function SettingsView() {
  const [tab, setTab] = useState<SettingsTab>('profil');
  const [fullName, setFullName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [freeSpaceMB, setFreeSpaceMB] = useState<number | null>(null);

  // Account password/email change
  const [newEmail, setNewEmail] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // Danger zone 3-step modal
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteStep, setDeleteStep] = useState<1 | 2 | 3>(1);
  const [reauthPw, setReauthPw] = useState('');
  const [confirmWord, setConfirmWord] = useState('');
  const [clearDevice, setClearDevice] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const authGate = useAuthGate();
  const user = authUser.value;
  const signedIn = authGate === 'authenticated' && Boolean(user);
  const deleteWord = locale.value === 'en' ? 'DELETE' : 'HAPUS';
  const profile = userProfile.value;
  const rs = readerSettings.value;
  const rem = reminderSettings.value;
  const offMeta = offlineQuranMeta.value;
  const offJob = offlineJob.value;

  useEffect(() => {
    setFullName(profile?.displayName || user?.displayName || '');
  }, [profile?.displayName, user?.displayName]);

  useEffect(() => {
    estimateFreeSpaceMB().then(setFreeSpaceMB).catch(() => {});
  }, []);

  useEffect(() => {
    const syncTabFromUrl = () => {
      const q = new URLSearchParams(window.location.search).get('tab');
      if (q && TABS.some((t) => t.id === q)) {
        setTab(q as SettingsTab);
      }
    };
    syncTabFromUrl();
    document.addEventListener('astro:page-load', syncTabFromUrl);
    window.addEventListener('popstate', syncTabFromUrl);
    return () => {
      document.removeEventListener('astro:page-load', syncTabFromUrl);
      window.removeEventListener('popstate', syncTabFromUrl);
    };
  }, []);

  const hasPasswordProvider = Boolean(
    user?.providerData.some((p) => p.providerId === 'password')
  );
  const isGoogleOnly = Boolean(
    user && !hasPasswordProvider && user.providerData.some((p) => p.providerId === 'google.com')
  );

  async function saveProfile(e: Event) {
    e.preventDefault();
    if (!user || !fullName.trim()) return;
    setSavingProfile(true);
    try {
      const nextName = fullName.trim();
      await updateDisplayName(nextName);
      await upsertUserProfile(user.uid, { displayName: nextName });
      userProfile.value = { ...(userProfile.value ?? {}), displayName: nextName };
      showToast(t('settings.toastProfileSaved'), { variant: 'success' });
    } catch (err) {
      showToast(mapAuthError(err), { variant: 'error' });
    } finally {
      setSavingProfile(false);
    }
  }

  async function exportMyData() {
    try {
      const localDump: Record<string, unknown> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith('tq:')) {
          try {
            localDump[k] = JSON.parse(localStorage.getItem(k) || 'null');
          } catch {
            localDump[k] = localStorage.getItem(k);
          }
        }
      }
      const cloudDump = user ? await exportFirestoreUserData(user.uid) : null;
      const payload = {
        exportedAt: new Date().toISOString(),
        app: "Al-Qur'an Digital — Teras Qur'an",
        account: user ? { uid: user.uid, email: user.email, displayName: user.displayName } : null,
        cloud: cloudDump,
        device: localDump,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teras-quran-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(t('settings.toastDataExported'), { variant: 'success' });
    } catch {
      showToast(t('settings.toastExportFailed'), { variant: 'error' });
    }
  }

  async function executeAccountDelete() {
    if (confirmWord.trim() !== deleteWord) return;
    setDeleting(true);
    try {
      if (user) {
        await deleteAllFirestoreUserData(user.uid);
        await deleteCurrentFirebaseUser();
      }
      if (clearDevice) {
        Object.keys(localStorage)
          .filter((k) => k.startsWith('tq:'))
          .forEach((k) => localStorage.removeItem(k));
        await removeOfflineQuran().catch(() => {});
        await removeAllAudioDownloads().catch(() => {});
      }
      showToast(t('settings.toastDeleted'));
      window.location.href = '/';
    } catch (err) {
      showToast(mapAuthError(err), { variant: 'error' });
      setDeleting(false);
    }
  }

  const downloadedCount = Object.keys(downloadedSurahs.value).length;

  return (
    <div class="space-y-6" data-stagger>
      <PageHeader
        title={t('page.settings.title')}
        description={t('page.settings.desc')}
      />

      {/* 6-Tab Pill Rail matching screenshots */}
      <Segmented
        wrap
        ariaLabel={t('settings.sections')}
        class="rounded-2xl p-1.5"
        indicatorClass="rounded-xl"
        value={tab}
        onChange={(next) => setTab(next)}
        items={TABS.map((item) => {
          const Icon = item.icon;
          return {
            id: item.id,
            label: t(item.labelKey),
            icon: <Icon class="size-3.5" />,
          };
        })}
      />

      {/* ================= TAB: PROFIL ================= */}
      {tab === 'profil' && (
        <div class="space-y-4">
          {authGate === 'loading' ? (
            <AuthGateSkeleton />
          ) : !signedIn ? (
            <Card key="settings-profil-guest" class="p-6">
              <div class="flex flex-wrap items-center justify-between gap-4">
                <div class="flex items-center gap-4">
                  <div class="flex size-14 items-center justify-center rounded-full bg-[var(--secondary)] text-lg font-bold text-[var(--secondary-foreground)]">
                    TQ
                  </div>
                  <div>
                    <p class="font-bold">{t('settings.guestMode')}</p>
                    <p class="text-xs text-[var(--muted-foreground)]">
                      {isFirebaseConfigured ? t('settings.guestSignInHint') : t('settings.guestLocalHint')}
                    </p>
                  </div>
                </div>
                <Button href="/auth/login?redirect=%2Fapp%2Fpengaturan" size="sm">
                  <LogIn class="size-4" />
                  {t('settings.signIn')}
                </Button>
              </div>
            </Card>
          ) : (
            <div key="settings-profil-auth" class="space-y-4">
              <Card class="flex items-center gap-4 p-5">
                <UserAvatar
                  src={userPhotoUrl.value}
                  initials={userInitials.value}
                  alt={profile?.displayName || user?.displayName || t('settings.photoAlt')}
                  class="size-16 border border-[var(--border)] text-xl font-bold"
                />
                <div>
                  <p class="text-base font-bold">{profile?.displayName || user?.displayName || t('settings.readerFallback')}</p>
                  <p class="text-sm text-[var(--muted-foreground)]">{user?.email}</p>
                  {profile?.createdAt && (
                    <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {t('settings.joinedSince')}{' '}
                      {new Intl.DateTimeFormat(locale.value === 'en' ? 'en-US' : 'id-ID', { dateStyle: 'long' }).format(
                        new Date(profile.createdAt)
                      )}
                    </p>
                  )}
                </div>
              </Card>

              <Card class="p-5 sm:p-6">
                <h2 class="text-base font-semibold">{t('settings.profileSection')}</h2>
                <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {t('settings.profilePrivacyHint')}
                </p>

                <form onSubmit={saveProfile} class="mt-4 space-y-4">
                  <div class="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label class="mb-1.5 block text-xs font-medium" for="prof-name">
                        Nama lengkap
                      </label>
                      <input
                        id="prof-name"
                        name="displayName"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onInput={(e) => setFullName((e.target as HTMLInputElement).value)}
                        class="h-10 w-full rounded-xl border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label class="mb-1.5 block text-xs font-medium" for="prof-email">
                        Email
                      </label>
                      <input
                        id="prof-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        disabled
                        value={user?.email || ''}
                        class="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--muted)] px-3 text-sm text-[var(--muted-foreground)]"
                      />
                      <p class="mt-1 text-[11px] text-[var(--muted-foreground)]">
                        {t('settings.editEmailHint')}
                      </p>
                    </div>
                  </div>
                  <div class="flex justify-end border-t border-[var(--border)] pt-4">
                    <Button type="submit" size="sm" disabled={savingProfile || !fullName.trim()}>
                      <Save class="size-3.5" />
                      {savingProfile ? t('settings.saving') : t('settings.saveChanges')}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB: AKUN ================= */}
      {tab === 'akun' && (
        <div class="space-y-4">
          {signedIn && user && (
            <>
              <Card class="space-y-3 p-5">
                <div>
                  <h2 class="text-base font-semibold">{t('settings.emailMethods')}</h2>
                  <p class="text-xs text-[var(--muted-foreground)]">
                    {t('settings.emailMethodsHint')}
                  </p>
                </div>
                <div class="flex flex-wrap items-center gap-2 text-sm">
                  <span class="font-medium">{user.email}</span>
                  <Badge variant={user.emailVerified ? 'success' : 'gold'}>
                    {user.emailVerified ? t('settings.verified') : t('settings.unverified')}
                  </Badge>
                </div>
                {!user.emailVerified && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await resendVerification().catch(() => {});
                      showToast(t('settings.toastVerifySent'), { variant: 'success' });
                    }}
                  >
                    {t('settings.resendVerification')}
                  </Button>
                )}
                <div class="pt-1">
                  <p class="text-xs text-[var(--muted-foreground)]">{t('settings.linkedMethods')}</p>
                  <div class="mt-1.5 flex flex-wrap gap-1.5">
                    {user.providerData.map((p) => (
                      <Badge key={p.providerId}>
                        {p.providerId === 'google.com' ? 'Google' : t('settings.emailPassword')}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card>

              {isGoogleOnly ? (
                <Card class="flex items-start gap-3 p-5 text-sm">
                  <Info class="mt-0.5 size-4 shrink-0 text-[var(--primary)]" />
                  <div>
                    <p class="font-semibold">{t('settings.googleOnlyTitle')}</p>
                    <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {t('settings.googleOnlyBody')}
                    </p>
                  </div>
                </Card>
              ) : (
                <>
                  <Card class="space-y-3 p-5">
                    <h2 class="text-sm font-semibold">{t('settings.changeEmail')}</h2>
                    <form
                      class="flex flex-wrap gap-2"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await requestEmailChange(newEmail);
                          showToast(t('settings.toastEmailChangeSent'), { variant: 'success' });
                          setNewEmail('');
                        } catch (err) {
                          showToast(mapAuthError(err), { variant: 'error' });
                        }
                      }}
                    >
                      <input
                        id="settings-new-email"
                        name="new-email"
                        type="email"
                        autoComplete="email"
                        aria-label={t('settings.newEmailAria')}
                        required
                        value={newEmail}
                        onInput={(e) => setNewEmail((e.target as HTMLInputElement).value)}
                        placeholder={t('settings.emailPlaceholder')}
                        class="h-9 flex-1 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
                      />
                      <Button size="sm" type="submit">{t('settings.sendConfirmLink')}</Button>
                    </form>
                  </Card>

                  <Card class="space-y-3 p-5">
                    <h2 class="text-sm font-semibold">{t('settings.changePassword')}</h2>
                    <form
                      class="grid gap-2.5 sm:grid-cols-2"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (newPw.length < 8) return showToast(t('auth.passwordMin'), { variant: 'error' });
                        if (newPw !== confirmPw) return showToast(t('auth.passwordMismatch'), { variant: 'error' });
                        try {
                          await changeAccountPassword(newPw);
                          showToast(t('settings.toastPasswordChanged'), { variant: 'success' });
                          setNewPw('');
                          setConfirmPw('');
                        } catch (err) {
                          showToast(mapAuthError(err), { variant: 'error' });
                        }
                      }}
                    >
                      <input
                        id="settings-pw-username"
                        name="username"
                        type="email"
                        autoComplete="username"
                        value={user.email || ''}
                        readOnly
                        tabIndex={-1}
                        aria-hidden="true"
                        class="sr-only"
                      />
                      <input
                        id="settings-new-pw"
                        name="new-password"
                        type="password"
                        autoComplete="new-password"
                        aria-label={t('settings.newPasswordAria')}
                        required
                        minLength={8}
                        value={newPw}
                        onInput={(e) => setNewPw((e.target as HTMLInputElement).value)}
                        placeholder={t('settings.newPasswordPlaceholder')}
                        class="h-9 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
                      />
                      <input
                        id="settings-confirm-pw"
                        name="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        aria-label={t('settings.repeatNewPasswordAria')}
                        required
                        value={confirmPw}
                        onInput={(e) => setConfirmPw((e.target as HTMLInputElement).value)}
                        placeholder={t('settings.repeatPasswordPlaceholder')}
                        class="h-9 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
                      />
                      <div class="sm:col-span-2">
                        <Button size="sm" type="submit">{t('settings.savePassword')}</Button>
                      </div>
                    </form>
                  </Card>
                </>
              )}
            </>
          )}

          <Card class="space-y-3 p-5">
            <div>
              <h2 class="text-base font-semibold">{t('settings.myData')}</h2>
              <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {t('settings.exportDesc')}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={exportMyData}>
              <Download class="size-4" />
              {t('settings.exportData')}
            </Button>
          </Card>

          {signedIn && user && (
            <Card class="space-y-3 p-5">
              <div>
                <h2 class="text-base font-semibold">{t('settings.signOut')}</h2>
                <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {t('settings.signOutHint')}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await logoutAccount();
                  clearLocalUserSessionData();
                  showToast(t('settings.toastSignedOut'));
                  window.location.href = '/app';
                }}
              >
                <LogOut class="size-4" />
                Keluar
              </Button>
            </Card>
          )}
        </div>
      )}

      {/* ================= TAB: TAMPILAN ================= */}
      {tab === 'tampilan' && (
        <div class="space-y-4">
          {/* App Appearance */}
          <Card class="space-y-4 p-5">
            <div>
              <h2 class="text-base font-semibold">{t('settings.displaySection')}</h2>
              <p class="text-xs text-[var(--muted-foreground)]">
                {t('settings.deviceOnly')}
              </p>
            </div>

            <div>
              <p class="mb-2 text-xs font-semibold">{t('settings.theme')}</p>
              <div class="flex flex-wrap gap-1.5">
                <Button
                  size="sm"
                  variant={themeMode.value === 'light' ? 'primary' : 'outline'}
                  onClick={() => setThemeMode('light')}
                >
                  <Sun class="size-3.5" /> {t('settings.themeLight')}
                </Button>
                <Button
                  size="sm"
                  variant={themeMode.value === 'dark' ? 'primary' : 'outline'}
                  onClick={() => setThemeMode('dark')}
                >
                  <Moon class="size-3.5" /> {t('settings.themeDark')}
                </Button>
                <Button
                  size="sm"
                  variant={themeMode.value === 'system' ? 'primary' : 'outline'}
                  onClick={() => setThemeMode('system')}
                >
                  <Monitor class="size-3.5" /> {t('settings.themeSystem')}
                </Button>
              </div>
              <p class="mt-1.5 text-xs text-[var(--muted-foreground)]">
                {t('settings.themeSystemHint')}
              </p>
            </div>

            <div>
              <p class="mb-2 text-xs font-semibold">{t('settings.language')}</p>
              <div class="flex gap-1.5">
                <Button
                  size="sm"
                  variant={locale.value === 'id' ? 'primary' : 'outline'}
                  onClick={() => setLocale('id')}
                >
                  Indonesia
                </Button>
                <Button
                  size="sm"
                  variant={locale.value === 'en' ? 'primary' : 'outline'}
                  onClick={() => setLocale('en')}
                >
                  English
                </Button>
              </div>
            </div>

            <div class="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
              <div>
                <p class="text-xs font-semibold">{t('settings.onboardingCard')}</p>
                <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {t('settings.onboardingHint')}
                </p>
              </div>
              <Switch
                id="settings-show-onboarding"
                checked={!onboardingHidden.value}
                onChange={(show) => setOnboardingHidden(!show)}
                label={t('settings.onboardingAria')}
              />
            </div>
          </Card>

          {/* Reading Preferences */}
          <Card class="space-y-5 p-5">
            <div>
              <h2 class="text-base font-semibold">{t('settings.readingSection')}</h2>
              <p class="text-xs text-[var(--muted-foreground)]">
                {t('settings.readingHint')}
              </p>
            </div>

            <div class="space-y-4">
              <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <p
                  class="quran-text text-right text-[var(--foreground)]"
                  dir="rtl"
                  lang="ar"
                  style={{ fontSize: `${rs.arabicSize}px` }}
                >
                  بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                </p>
                {rs.showTransliteration && (
                  <p
                    style={{ fontSize: `${rs.latinSize}px` }}
                    class="mt-2 italic leading-relaxed text-[var(--muted-foreground)]"
                  >
                    Bismillāhir-raḥmānir-raḥīm
                  </p>
                )}
                {rs.showTranslation && (
                  <p
                    style={{ fontSize: `${rs.translationSize}px` }}
                    class="mt-1.5 leading-relaxed text-[var(--foreground)]"
                  >
                    {rs.translationLang === 'en'
                      ? 'In the name of Allah, the Entirely Merciful, the Especially Merciful.'
                      : 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.'}
                  </p>
                )}
              </div>

              <div>
                <div class="mb-1.5 flex items-center justify-between">
                  <label for="set-ar-size" class="text-xs font-semibold">
                    Ukuran teks Arab
                  </label>
                  <span class="text-xs font-semibold tabular-nums text-[var(--primary)]">
                    {rs.arabicSize}px
                  </span>
                </div>
                <input
                  id="set-ar-size"
                  type="range"
                  min={ARABIC_SIZE_LIMITS.min}
                  max={ARABIC_SIZE_LIMITS.max}
                  step={ARABIC_SIZE_LIMITS.step}
                  value={rs.arabicSize}
                  onInput={(e) =>
                    updateReaderSettings({ arabicSize: Number((e.target as HTMLInputElement).value) })
                  }
                  class="w-full cursor-pointer"
                />
              </div>

              <div>
                <div class="mb-1.5 flex items-center justify-between">
                  <label for="set-latin-size" class="text-xs font-semibold">
                    Ukuran teks Latin
                  </label>
                  <span class="text-xs font-semibold tabular-nums text-[var(--primary)]">
                    {rs.latinSize}px
                  </span>
                </div>
                <input
                  id="set-latin-size"
                  type="range"
                  min={LATIN_SIZE_LIMITS.min}
                  max={LATIN_SIZE_LIMITS.max}
                  step={LATIN_SIZE_LIMITS.step}
                  value={rs.latinSize}
                  onInput={(e) =>
                    updateReaderSettings({ latinSize: Number((e.target as HTMLInputElement).value) })
                  }
                  class="w-full cursor-pointer"
                />
              </div>

              <div>
                <div class="mb-1.5 flex items-center justify-between">
                  <label for="set-tr-size" class="text-xs font-semibold">
                    Ukuran teks Terjemahan
                  </label>
                  <span class="text-xs font-semibold tabular-nums text-[var(--primary)]">
                    {rs.translationSize}px
                  </span>
                </div>
                <input
                  id="set-tr-size"
                  type="range"
                  min={TRANSLATION_SIZE_LIMITS.min}
                  max={TRANSLATION_SIZE_LIMITS.max}
                  step={TRANSLATION_SIZE_LIMITS.step}
                  value={rs.translationSize}
                  onInput={(e) =>
                    updateReaderSettings({
                      translationSize: Number((e.target as HTMLInputElement).value),
                    })
                  }
                  class="w-full cursor-pointer"
                />
              </div>
            </div>

            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-sm font-medium">{t('settings.tajwidColors')}</p>
                <p class="text-xs text-[var(--muted-foreground)]">
                  {t('settings.tajwidColorsDesc')}
                </p>
                <a href="/app/tajwid" class="text-xs font-medium text-[var(--primary)] hover:underline">
                  {t('settings.tajwidLegend')}
                </a>
              </div>
              <Switch checked={rs.tajwid} onChange={(v) => updateReaderSettings({ tajwid: v })} />
            </div>

            <div class="space-y-2.5">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="text-sm font-medium">{t('reader.translation')}</p>
                  <p class="text-xs text-[var(--muted-foreground)]">{t('reader.translationHint')}</p>
                </div>
                <Switch
                  checked={rs.showTranslation}
                  onChange={(v) => updateReaderSettings({ showTranslation: v })}
                />
              </div>
              {rs.showTranslation && (
                <div class="flex gap-1.5">
                  <Button
                    size="sm"
                    variant={rs.translationLang === 'id' ? 'primary' : 'outline'}
                    onClick={() => updateReaderSettings({ translationLang: 'id' })}
                  >
                    Indonesia
                  </Button>
                  <Button
                    size="sm"
                    variant={rs.translationLang === 'en' ? 'primary' : 'outline'}
                    onClick={() => updateReaderSettings({ translationLang: 'en' })}
                  >
                    English
                  </Button>
                </div>
              )}
            </div>

            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-sm font-medium">{t('reader.transliteration')}</p>
                <p class="text-xs text-[var(--muted-foreground)]">{t('reader.transliterationHint')}</p>
              </div>
              <Switch
                checked={rs.showTransliteration}
                onChange={(v) => updateReaderSettings({ showTransliteration: v })}
              />
            </div>

            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-sm font-medium">{t('settings.hideArabic')}</p>
                <p class="text-xs text-[var(--muted-foreground)]">
                  {t('settings.hideArabicDesc')}
                </p>
              </div>
              <Switch
                checked={rs.hideArabic}
                onChange={(v) => updateReaderSettings({ hideArabic: v })}
              />
            </div>

            <div class="border-t border-[var(--border)] pt-3">
              <Button size="sm" variant="outline" onClick={resetReaderSettings}>
                <RotateCcw class="size-3.5" />
                {t('settings.resetDefaults')}
              </Button>
            </div>
          </Card>

          {/* Pasang Aplikasi (PWA) */}
          <Card class="space-y-3 p-5">
            <div class="flex items-start gap-3">
              <div class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
                <Smartphone class="size-4" />
              </div>
              <div>
                <h2 class="text-base font-semibold">{t('settings.pwa')}</h2>
                <p class="text-xs text-[var(--muted-foreground)]">
                  {t('settings.pwaHint')}
                </p>
              </div>
            </div>

            {isStandalonePwa.value ? (
              <div class="flex items-center gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--accent)]/40 px-3.5 py-2.5 text-xs font-medium text-[var(--foreground)]">
                <CheckCircle2 class="size-4 shrink-0 text-[var(--primary)]" />
                {t('settings.pwaInstalled')}
              </div>
            ) : canInstallPwa.value ? (
              <div>
                <Button size="sm" onClick={() => promptPwaInstall()}>
                  <Download class="size-4" />
                  {t('settings.installApp')}
                </Button>
              </div>
            ) : isIosSafari.value ? (
              <p class="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-xs text-[var(--muted-foreground)]">
                {t('settings.pwaIosPrefix')}{' '}
                <strong class="text-[var(--foreground)]">{t('settings.pwaIosShare')}</strong>{' '}
                {t('settings.pwaIosMiddle')}{' '}
                <strong class="text-[var(--foreground)]">{t('settings.pwaIosAdd')}</strong>.
              </p>
            ) : (
              <p class="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-xs text-[var(--muted-foreground)]">
                {t('settings.pwaBrowserPrefix')}{' '}
                <strong class="text-[var(--foreground)]">{t('settings.pwaInstallApp')}</strong>{' '}
                {t('settings.pwaOr')}{' '}
                <strong class="text-[var(--foreground)]">{t('settings.pwaAddHome')}</strong>{' '}
                {t('settings.pwaBrowserSuffix')}
              </p>
            )}
          </Card>

          {/* Al-Qur'an Offline */}
          <Card class="space-y-3 p-5">
            <div>
              <h2 class="text-base font-semibold">{t('settings.offline')}</h2>
              <p class="text-xs text-[var(--muted-foreground)]">
                {t('settings.offlineDesc')}
              </p>
            </div>

            {offJob ? (
              <div class="space-y-2">
                <div class="flex items-center justify-between text-xs tabular-nums">
                  <span>{t('settings.offlineProgress', { done: offJob.done, total: offJob.total })}</span>
                  <Button size="sm" variant="ghost" onClick={cancelOfflineQuran}>{t('common.cancel')}</Button>
                </div>
                <div class="h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                  <div
                    class="h-full w-full origin-left bg-[var(--primary)] transition-transform duration-300 ease-[var(--tq-ease-out)]"
                    style={{ transform: `scaleX(${offJob.done / Math.max(1, offJob.total)})` }}
                  />
                </div>
              </div>
            ) : autoOfflineStatus.value.running ? (
              <div class="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3.5">
                <div class="flex items-center justify-between text-xs tabular-nums">
                  <span class="font-medium text-[var(--foreground)]">
                    {autoOfflineStatus.value.phase === 'shell'
                      ? t('settings.offlineSavingShell')
                      : autoOfflineStatus.value.phase === 'surah'
                        ? t('settings.offlineSavingSurah', { done: autoOfflineStatus.value.surahsCached })
                        : autoOfflineStatus.value.phase === 'extra'
                          ? t('settings.offlineSavingIndex')
                          : autoOfflineStatus.value.phase === 'tafsir'
                            ? t('settings.offlineSavingTafsir', { done: autoOfflineStatus.value.tafsirCached })
                            : t('settings.offlinePreparing', { done: autoOfflineStatus.value.surahsCached })}
                  </span>
                  <span class="text-[var(--muted-foreground)]">
                    {autoOfflineStatus.value.total > 0
                      ? `${Math.round((autoOfflineStatus.value.done / autoOfflineStatus.value.total) * 100)}%`
                      : ''}
                  </span>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                  <div
                    class="h-full w-full origin-left bg-[var(--primary)] transition-transform duration-300 ease-[var(--tq-ease-out)]"
                    style={{
                      transform: `scaleX(${
                        autoOfflineStatus.value.total > 0
                          ? Math.min(1, autoOfflineStatus.value.done / autoOfflineStatus.value.total)
                          : 0.2
                      })`,
                    }}
                  />
                </div>
              </div>
            ) : autoOfflineStatus.value.ready || offMeta ? (
              <div class="space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--accent)]/40 p-3.5 text-xs">
                  <span class="flex items-center gap-2 font-medium text-[var(--foreground)]">
                    <CheckCircle2 class="size-4 shrink-0 text-[var(--primary)]" />
                    <span>
                      {t('settings.offlineReady', { cached: Math.max(autoOfflineStatus.value.surahsCached, 114) })}
                      {autoOfflineStatus.value.tafsirCached >= 114
                        ? ` · ${t('settings.offlineTafsirFull')}`
                        : autoOfflineStatus.value.tafsirCached > 0
                          ? ` · ${t('settings.offlineTafsirPartial', { cached: autoOfflineStatus.value.tafsirCached })}`
                          : ''}
                      {autoOfflineStatus.value.persisted ? ` · ${t('settings.offlineProtected')}` : ''}
                    </span>
                  </span>
                  <div class="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        triggerAutoOfflineWarm(true);
                        inspectOfflineStatus();
                      }}
                    >
                      {t('settings.offlineUpdate')}
                    </Button>
                    <Button size="sm" variant="outline" onClick={removeOfflineQuran}>
                      {t('common.delete')}
                    </Button>
                  </div>
                </div>
                {autoOfflineStatus.value.tafsirCached < 114 && (
                  <button
                    type="button"
                    onClick={() => saveOfflineQuran(true)}
                    class="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-medium hover:border-[var(--primary)] cursor-pointer"
                  >
                    <span class="flex items-center gap-2">
                      <Download class="size-3.5 text-[var(--primary)]" />
                      {t('settings.completeTafsir', { cached: autoOfflineStatus.value.tafsirCached })}
                    </span>
                    <span class="text-[var(--muted-foreground)]">~11 MB</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => saveOfflineQuran(false)}
                class="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm font-medium hover:border-[var(--primary)] cursor-pointer"
              >
                <span class="flex items-center gap-2">
                  <Download class="size-4 text-[var(--primary)]" />
                  {t('settings.saveQuranNow', { cached: autoOfflineStatus.value.surahsCached })}
                </span>
                <span class="text-xs text-[var(--muted-foreground)]">{t('settings.autoManual')}</span>
              </button>
            )}
            <p class="text-xs text-[var(--muted-foreground)]">
              {t('settings.offlineIncludes')}
            </p>
          </Card>

          {/* Audio Qari & Downloads */}
          <Card class="space-y-4 p-5">
            <div>
              <h2 class="text-base font-semibold">{t('settings.audio')}</h2>
              <p class="text-xs text-[var(--muted-foreground)]">
                {t('settings.audioDeviceOnly')}
              </p>
            </div>

            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-sm font-medium">{t('audio.autoScroll')}</p>
                <p class="text-xs text-[var(--muted-foreground)]">
                  {t('audio.autoScrollHint')}
                </p>
              </div>
              <Switch
                checked={audioPrefs.value.autoScroll}
                onChange={(v) => updateAudioPrefs({ autoScroll: v })}
                label={t('audio.autoScrollLabel')}
              />
            </div>

            <div class="space-y-1.5">
              <p class="text-xs font-semibold">{t('audio.reciter')}</p>
              {RECITERS.map((r) => {
                const selected = audioPrefs.value.reciter === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => updateAudioPrefs({ reciter: r.id })}
                    class={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--primary)] bg-[var(--accent)]/50 font-semibold text-[var(--foreground)]'
                        : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]'
                    }`}
                  >
                    <span class="flex items-center gap-2.5">
                      <span
                        class={`flex size-4 items-center justify-center rounded-full border ${
                          selected ? 'border-[var(--primary)]' : 'border-[var(--muted-foreground)]'
                        }`}
                      >
                        {selected && <span class="size-2 rounded-full bg-[var(--primary)]" />}
                      </span>
                      {r.name}
                    </span>
                    <Badge>{r.style === 'murattal' ? 'Murattal' : 'Mujawwad'}</Badge>
                  </button>
                );
              })}
            </div>

            <div class="border-t border-[var(--border)] pt-3">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-xs font-semibold">{t('settings.manageAudioDownloads')}</p>
                  <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    {downloadedCount > 0
                      ? t('settings.audioSavedCount', { count: downloadedCount })
                      : t('settings.audioNoneDownloaded')}
                  </p>
                  {freeSpaceMB !== null && (
                    <p class="mt-0.5 text-[11px] text-[var(--muted-foreground)] tabular-nums">
                      {t('settings.freeSpace', { size: (freeSpaceMB / 1024).toFixed(1) })}
                    </p>
                  )}
                </div>
                {downloadedCount > 0 && (
                  <Button size="sm" variant="destructive" onClick={removeAllAudioDownloads}>
                    {t('settings.removeAllDownloads')}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ================= TAB: PENGINGAT ================= */}
      {tab === 'pengingat' && (
        <Card class="space-y-5 p-5 sm:p-6">
          <div>
            <h2 class="text-base font-semibold">{t('settings.reminders')}</h2>
            <p class="text-xs text-[var(--muted-foreground)]">
              {t('settings.reminderIntro')}
            </p>
          </div>

          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-medium">{t('settings.reminderEnable')}</p>
              <p class="text-xs text-[var(--muted-foreground)]">
                {t('settings.reminderEnableDesc')}
              </p>
            </div>
            <Switch
              checked={rem.enabled}
              onChange={(next) => {
                if (next) enableDailyReminder();
                else disableDailyReminder();
              }}
            />
          </div>

          {rem.enabled && (
            <div class="space-y-4 border-t border-[var(--border)] pt-4">
              <div>
                <label class="mb-1.5 block text-xs font-semibold" for="rem-time">
                  {t('settings.reminderTime')}
                </label>
                <input
                  id="rem-time"
                  type="time"
                  value={rem.time}
                  onInput={(e) => updateReminderSettings({ time: (e.target as HTMLInputElement).value })}
                  class="h-10 rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm tabular-nums"
                />
              </div>

              <div>
                <p class="mb-1.5 text-xs font-semibold">{t('settings.activeDays')}</p>
                <div class="flex flex-wrap gap-1.5">
                  {DAY_KEYS.map((lbl, idx) => {
                    const active = rem.days.includes(idx);
                    return (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => {
                          const next = active
                            ? rem.days.filter((d) => d !== idx)
                            : [...rem.days, idx].sort((a, b) => a - b);
                          if (next.length) updateReminderSettings({ days: next });
                        }}
                        class={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                            : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]'
                        }`}
                      >
                        {t(`day.${lbl}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div class="flex items-center justify-between gap-4">
                <span class="text-xs">{t('settings.skipIfGoalMet')}</span>
                <Switch
                  checked={rem.skipIfGoalMet}
                  onChange={(v) => updateReminderSettings({ skipIfGoalMet: v })}
                />
              </div>

              <div class="flex items-center justify-between gap-4">
                <span class="text-xs">{t('settings.includeHifz')}</span>
                <Switch
                  checked={rem.includeHifz}
                  onChange={(v) => updateReminderSettings({ includeHifz: v })}
                />
              </div>

              <Button size="sm" variant="outline" onClick={sendTestReminder}>
                <Bell class="size-3.5" />
                {t('settings.sendTestNotification')}
              </Button>
            </div>
          )}

          <div class="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--muted)]/50 p-3.5 text-xs text-[var(--muted-foreground)]">
            <p>• {t('settings.reminderNote1')}</p>
            <p>• {t('settings.reminderNote2')}</p>
          </div>
        </Card>
      )}

      {/* ================= TAB: PRIVASI ================= */}
      {tab === 'privasi' && (
        <Card class="space-y-4 p-5 sm:p-6">
          <div>
            <h2 class="text-base font-semibold">{t('settings.storedData')}</h2>
            <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
              {t('settings.privacyIntro')}
            </p>
          </div>

          <ul class="list-disc space-y-1.5 pl-5 text-sm text-[var(--foreground)]">
            <li>{t('settings.storedAccount')}</li>
            <li>{t('settings.storedReading')}</li>
            <li>{t('settings.storedHifz')}</li>
            <li>{t('settings.storedFavourites')}</li>
            <li>{t('settings.storedTasbih')}</li>
            <li>{t('settings.storedDevice')}</li>
          </ul>

          <p class="text-xs text-[var(--muted-foreground)]">
            {t('settings.privacyNotRequested')}
          </p>

          <div class="flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
            <Button size="sm" variant="outline" onClick={exportMyData}>
              <Download class="size-3.5" />
              {t('settings.exportData')}
            </Button>
            <Button size="sm" variant="outline" href="/privacy-policy">
              <FileText class="size-3.5" />
              {t('nav.privacy')}
            </Button>
          </div>
        </Card>
      )}

      {/* ================= TAB: ZONA BAHAYA ================= */}
      {tab === 'bahaya' && (
        <Card class="space-y-4 p-5 sm:p-6">
          <div>
            <h2 class="text-base font-semibold">
              {signedIn ? t('settings.deleteAccount') : t('settings.deleteLocal')}
            </h2>
            <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
              {signedIn ? t('settings.deleteAccountHint') : t('settings.deleteLocalHint')}
            </p>
          </div>

          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              setDeleteStep(1);
              setConfirmWord('');
              setReauthPw('');
              setDeleteOpen(true);
            }}
          >
            <Trash2 class="size-4" />
            {signedIn ? t('settings.deleteAccount') : t('settings.deleteLocalButton')}
          </Button>
        </Card>
      )}

      {/* 3-Step Danger Zone Modal */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={user ? t('settings.deleteTitle', { step: deleteStep }) : t('settings.deleteDeviceTitle')}
      >
        {deleteStep === 1 && (
          <div class="space-y-4 text-sm">
            <p class="text-xs text-[var(--muted-foreground)]">
              {t('settings.deleteStep1Body')}
            </p>
            <div class="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setDeleteOpen(false)}>{t('common.cancel')}</Button>
              <Button size="sm" variant="destructive" onClick={() => setDeleteStep(user ? 2 : 3)}>
                {t('settings.continue')}
              </Button>
            </div>
          </div>
        )}

        {deleteStep === 2 && user && (
          <form
            class="space-y-4 text-sm"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await reauthenticateUser(reauthPw);
                setDeleteStep(3);
              } catch (err) {
                showToast(mapAuthError(err), { variant: 'error' });
              }
            }}
          >
            <p class="text-xs text-[var(--muted-foreground)]">
              {t('settings.confirmIdentity')}
            </p>
            {hasPasswordProvider && (
              <>
                <input
                  id="settings-reauth-username"
                  name="username"
                  type="email"
                  autoComplete="username"
                  value={user.email || ''}
                  readOnly
                  tabIndex={-1}
                  aria-hidden="true"
                  class="sr-only"
                />
                <input
                  id="settings-reauth-pw"
                  name="current-password"
                  type="password"
                  autoComplete="current-password"
                  aria-label={t('settings.currentPasswordAria')}
                  value={reauthPw}
                  onInput={(e) => setReauthPw((e.target as HTMLInputElement).value)}
                  placeholder={t('settings.currentPasswordPlaceholder')}
                  class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
                />
              </>
            )}
            <div class="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setDeleteStep(1)}>{t('common.back')}</Button>
              <Button size="sm" type="submit">
                {hasPasswordProvider ? t('settings.confirmPassword') : t('settings.reauthGoogle')}
              </Button>
            </div>
          </form>
        )}

        {deleteStep === 3 && (
          <div class="space-y-4 text-sm">
            <p class="text-xs text-[var(--muted-foreground)]">
              {t('settings.deleteConfirmPrefix')}{' '}
              <strong class="text-[var(--destructive)]">{deleteWord}</strong>{' '}
              {t('settings.deleteConfirmSuffix')}
            </p>
            <input
              id="settings-confirm-delete"
              name="confirmDelete"
              type="text"
              autoComplete="off"
              aria-label={t('settings.typeDeleteAria')}
              value={confirmWord}
              onInput={(e) => setConfirmWord((e.target as HTMLInputElement).value)}
              placeholder={t('settings.typeDeletePlaceholder')}
              class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm font-semibold"
            />
            <label for="settings-clear-device" class="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <input
                id="settings-clear-device"
                name="clearDevice"
                type="checkbox"
                checked={clearDevice}
                onChange={(e) => setClearDevice((e.target as HTMLInputElement).checked)}
              />
              {t('settings.clearDeviceToo')}
            </label>
            <div class="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setDeleteOpen(false)}>{t('common.cancel')}</Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={deleting || confirmWord.trim() !== deleteWord}
                onClick={executeAccountDelete}
              >
                {deleting ? t('settings.deleting') : t('settings.deletePermanent')}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
