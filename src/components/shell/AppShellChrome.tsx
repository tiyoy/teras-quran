import { useEffect, useState } from 'preact/hooks';
import { ArrowLeft, Bell, Feather, LogIn, Menu, Search, WifiOff, X } from 'lucide-preact';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ToastContainer } from '@/components/ui/Primitives';
import { ThemeToggle } from './ThemeToggle';
import { CommandPalette } from './CommandPalette';
import { AudioPlayerBar } from './AudioPlayerBar';
import {
  BOTTOM_SIDEBAR_ITEMS,
  isMobileGroupActive,
  isNavItemActive,
  MOBILE_NAV_GROUPS,
  NAV_GROUPS,
  type MobileNavGroupDef,
} from './nav-items';
import { authUser, isAuthenticated, userInitials, userPhotoUrl, userProfile } from '@/stores/auth';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { unreadNotificationCount } from '@/stores/notifications';
import { bootstrapAppStores } from '@/stores/sync';
import { checkAndTriggerReminder } from '@/stores/reminders';
import { todayLog } from '@/stores/progress';
import { dueHifzItems } from '@/stores/hifz';
import { autoOfflineStatus, isOnline } from '@/stores/offline';
import { usePresence } from '@/lib/motion/use-presence';
import { applyDomLocale, locale, t } from '@/stores/locale';

export function AppShellChrome({ initialPath }: { initialPath: string }) {
  const [pathname, setPathname] = useState(initialPath);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerPresence = usePresence(drawerOpen, 200);
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileSheetId, setMobileSheetId] = useState<MobileNavGroupDef['id'] | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    applyDomLocale(locale.value);
    bootstrapAppStores();

    const syncPath = () => {
      setPathname(window.location.pathname);
      setDrawerOpen(false);
      setMobileSheetId(null);
      applyDomLocale(locale.value);
    };
    syncPath();

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setMobileSheetId(null);
      }
    };

    const reminderInterval = setInterval(() => {
      checkAndTriggerReminder(todayLog.value.goalMet, dueHifzItems.value.length);
    }, 60_000);
    checkAndTriggerReminder(todayLog.value.goalMet, dueHifzItems.value.length);

    document.addEventListener('astro:after-swap', syncPath);
    document.addEventListener('astro:page-load', syncPath);
    window.addEventListener('popstate', syncPath);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearInterval(reminderInterval);
      document.removeEventListener('astro:after-swap', syncPath);
      document.removeEventListener('astro:page-load', syncPath);
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const unread = mounted ? unreadNotificationCount.value : 0;

  const renderSidebarNav = (isDrawer = false) => (
    <div
      class={`flex h-full flex-col text-[var(--sidebar-foreground)] ${
        isDrawer ? 'bg-transparent' : 'bg-[var(--sidebar)]'
      }`}
    >
      <div class="flex h-14 shrink-0 items-center justify-between px-4">
        <BrandLogo href="/app" />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label={t('shell.closeMenu')}
          class="inline-flex size-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)]/80 lg:hidden cursor-pointer"
        >
          <X class="size-4" />
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto px-3 py-2" aria-label={t('shell.mainMenu')}>
        {NAV_GROUPS.map((group) => (
          <div key={group.titleKey} class="mb-4">
            <p class="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)]">
              {t(group.titleKey)}
            </p>
            <ul class="space-y-0.5">
              {group.items.map((item) => {
                const active = isNavItemActive(item, pathname);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      class={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors no-underline ${
                        active
                          ? 'bg-[var(--accent)]/90 font-semibold text-[var(--accent-foreground)]'
                          : 'text-[var(--sidebar-foreground)] hover:bg-[var(--muted)]/75'
                      }`}
                    >
                      <Icon
                        class={`size-[17px] shrink-0 ${
                          active ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'
                        }`}
                      />
                      <span class="flex-1 truncate">{t(item.labelKey)}</span>
                      {active && <Feather class="size-3.5 shrink-0 text-[var(--gold)]" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div class="shrink-0 border-t border-[var(--glass-border)] px-3 py-2.5">
        <ul class="space-y-0.5">
          {BOTTOM_SIDEBAR_ITEMS.map((item) => {
            const active = isNavItemActive(item, pathname);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  class={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors no-underline ${
                    active
                      ? 'bg-[var(--accent)]/90 font-semibold text-[var(--accent-foreground)]'
                      : 'text-[var(--sidebar-foreground)] hover:bg-[var(--muted)]/75'
                  }`}
                >
                  <Icon
                    class={`size-[17px] shrink-0 ${
                      active ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'
                    }`}
                  />
                  <span class="flex-1 truncate">{t(item.labelKey)}</span>
                  {active && <Feather class="size-3.5 shrink-0 text-[var(--gold)]" />}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside class="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[var(--sidebar-border)] lg:block">
        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Drawer (Frosted Glass — scrim & drawer as siblings so backdrop-filter blurs page directly) */}
      {drawerPresence.mounted && (
        <>
          <div
            class="tq-backdrop fixed inset-0 z-[58] bg-black/20 lg:hidden"
            data-state={drawerPresence.state === 'exiting' ? 'exit' : 'open'}
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            class="tq-glass-drawer tq-drawer fixed inset-y-0 left-0 z-[60] h-full w-72 max-w-[85vw] border-r lg:hidden"
            data-state={drawerPresence.state === 'exiting' ? 'exit' : 'open'}
          >
            {renderSidebarNav(true)}
          </aside>
        </>
      )}

      {/* Topbar (Viewport-fixed Frosted Glass so scrolling content always blurs cleanly behind it) */}
      <header class="tq-glass-header fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-1.5 border-b px-2.5 sm:gap-2 sm:px-4 lg:left-64 lg:px-6">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label={t('nav.openMenuAria')}
          class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)]/80 sm:size-9 lg:hidden cursor-pointer"
        >
          <Menu class="size-5" />
        </button>

        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          class="flex h-9 min-w-0 flex-1 max-w-[10.5rem] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)]/75 px-2.5 text-xs text-[var(--muted-foreground)] hover:border-[var(--primary)]/40 transition-colors sm:max-w-xs sm:gap-2 sm:px-3 sm:text-sm md:max-w-md cursor-pointer"
        >
          <Search class="size-4 shrink-0" />
          <span class="flex-1 truncate text-left sm:hidden">{t('shell.searchShort')}</span>
          <span class="hidden flex-1 truncate text-left sm:inline">{t('shell.searchPlaceholder')}</span>
          <kbd class="hidden rounded border border-[var(--border)] bg-[var(--muted)]/80 px-1.5 py-0.5 text-[11px] font-medium md:inline-block">
            ⌘K
          </kbd>
        </button>

        <div class="ml-auto flex shrink-0 items-center gap-1">
          <a
            href="/"
            data-astro-reload
            title={t('shell.homeTitle')}
            aria-label={t('shell.homeTitle')}
            class="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)]/75 px-2 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--muted)]/80 transition-colors sm:h-9 sm:gap-1.5 sm:px-2.5 no-underline"
          >
            <ArrowLeft class="size-3.5 shrink-0 text-[var(--primary)]" />
            <span class="sm:hidden">{t('shell.homeShort')}</span>
            <span class="hidden sm:inline">{t('shell.home')}</span>
          </a>

          <ThemeToggle />

          <a
            href="/app/notifikasi"
            aria-label={unread > 0 ? t('shell.notificationsUnread', { count: unread }) : t('shell.notifications')}
            class="relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors sm:size-9"
          >
            <Bell class="size-[18px]" />
            {unread > 0 && (
              <span class="absolute top-1.5 right-1.5 flex size-2 rounded-full bg-[var(--primary)]" />
            )}
          </a>

          {mounted && isAuthenticated.value ? (
            <a
              key="shell-user-avatar"
              href="/app/pengaturan"
              aria-label={t('shell.account')}
              title={userProfile.value?.displayName || authUser.value?.displayName || t('shell.account')}
              class="ml-0.5 inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border)] hover:border-[var(--primary)] sm:ml-1 no-underline"
            >
              <UserAvatar
                src={userPhotoUrl.value}
                initials={userInitials.value}
                alt={userProfile.value?.displayName || authUser.value?.displayName || t('shell.profilePhoto')}
                class="size-full text-xs font-semibold"
              />
            </a>
          ) : (
            <a
              key="shell-login-btn"
              href={
                mounted && pathname.startsWith('/app') && pathname !== '/app' && pathname !== '/app/'
                  ? `/auth/login?redirect=${encodeURIComponent(pathname)}`
                  : '/auth/login'
              }
              aria-label={t('shell.signIn')}
              class="ml-0.5 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)]/75 px-2 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--muted)]/80 sm:ml-1 sm:px-3 no-underline"
            >
              <LogIn class="size-3.5 text-[var(--primary)]" />
              <span class="hidden sm:inline">{t('shell.signIn')}</span>
            </a>
          )}
        </div>
      </header>

      {/* Flat Offline-First Status Bar (shown only when browser is offline) */}
      {mounted && !isOnline.value && (
        <div
          role="status"
          aria-live="polite"
          class="fixed inset-x-0 top-14 z-20 border-b border-[var(--border)] bg-[var(--secondary)] px-4 py-2 text-xs text-[var(--secondary-foreground)] lg:left-64 lg:px-6"
        >
          <div class="mx-auto flex max-w-4xl items-center gap-2">
            <WifiOff class="size-3.5 shrink-0 text-[var(--primary)]" />
            <p class="truncate">
              <strong class="font-semibold">{t('shell.offlineMode')}</strong> —{' '}
              {autoOfflineStatus.value.surahsCached >= 114
                ? t('shell.offlineAll')
                : t('shell.offlinePartial', { cached: autoOfflineStatus.value.surahsCached })}
            </p>
          </div>
        </div>
      )}

      {/* Mobile Half-Screen Bottom-Up Submenu Sheet (leaves page behind semi-visible & navbar interactive) */}
      {(() => {
        const activeSheet = mobileSheetId
          ? MOBILE_NAV_GROUPS.find((g) => g.id === mobileSheetId && g.items?.length)
          : null;
        if (!activeSheet || !activeSheet.items) return null;
        return (
          <>
            <div
              class="fixed inset-x-0 top-0 bottom-14 z-[35] bg-black/25 lg:hidden"
              onClick={() => setMobileSheetId(null)}
              aria-hidden="true"
            />
            <section
              role="dialog"
              aria-label={t('shell.menuFor', { name: t(activeSheet.titleKey) })}
              class="tq-sheet-up tq-glass-bar fixed inset-x-0 bottom-14 z-[38] flex max-h-[50dvh] flex-col rounded-t-2xl border-t text-[var(--card-foreground)] lg:hidden"
            >
              <div class="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[var(--border)]" />
              <div class="flex shrink-0 items-center justify-between px-4 pt-2 pb-2.5">
                <p class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {t(activeSheet.titleKey)}
                </p>
                <button
                  type="button"
                  onClick={() => setMobileSheetId(null)}
                  aria-label={t('shell.closeSubmenu')}
                  class="inline-flex size-7 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)]/80 hover:text-[var(--foreground)] cursor-pointer"
                >
                  <X class="size-4" />
                </button>
              </div>
              <div class="grid flex-1 grid-cols-2 gap-2 overflow-y-auto px-4 pb-4">
                {activeSheet.items.map((item) => {
                  const active = isNavItemActive(item, pathname);
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileSheetId(null)}
                      class={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors no-underline ${
                        active
                          ? 'border-[var(--primary)] bg-[var(--accent)]/85 text-[var(--accent-foreground)]'
                          : 'border-[var(--glass-border)] bg-[var(--card)]/55 text-[var(--foreground)] hover:border-[var(--primary)]/50'
                      }`}
                    >
                      <Icon
                        class={`size-4 shrink-0 ${
                          active ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'
                        }`}
                      />
                      <span class="min-w-0 truncate text-xs font-semibold">{t(item.labelKey)}</span>
                    </a>
                  );
                })}
              </div>
            </section>
          </>
        );
      })()}

      {/* Mobile Grouped Bottom Navbar (Frosted Glass) */}
      <nav
        aria-label={t('shell.quickNav')}
        class="tq-glass-bar fixed inset-x-0 bottom-0 z-40 flex h-14 items-stretch justify-around border-t px-1 lg:hidden"
      >
        {MOBILE_NAV_GROUPS.map((group) => {
          const Icon = group.icon;
          const isSheetOpen = mobileSheetId === group.id;
          const isRouteActive = isMobileGroupActive(group, pathname);
          const highlighted = isSheetOpen || (mobileSheetId === null && isRouteActive);

          if (group.href) {
            return (
              <a
                key={group.id}
                href={group.href}
                onClick={() => setMobileSheetId(null)}
                class={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[10px] leading-tight no-underline ${
                  highlighted
                    ? 'font-semibold text-[var(--primary)]'
                    : 'text-[var(--muted-foreground)]'
                }`}
              >
                {highlighted && (
                  <span class="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[var(--primary)]" />
                )}
                <Icon class="size-[18px] shrink-0" />
                <span class="max-w-full truncate px-0.5">{t(group.labelKey)}</span>
              </a>
            );
          }

          return (
            <button
              key={group.id}
              type="button"
              aria-expanded={isSheetOpen}
              onClick={() => setMobileSheetId((prev) => (prev === group.id ? null : group.id))}
              class={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[10px] leading-tight cursor-pointer ${
                highlighted
                  ? 'font-semibold text-[var(--primary)]'
                  : 'text-[var(--muted-foreground)]'
              }`}
            >
              {highlighted && (
                <span class="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[var(--primary)]" />
              )}
              <Icon class="size-[18px] shrink-0" />
              <span class="max-w-full truncate px-0.5">{t(group.labelKey)}</span>
            </button>
          );
        })}
      </nav>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <AudioPlayerBar />
      <ToastContainer />
    </>
  );
}