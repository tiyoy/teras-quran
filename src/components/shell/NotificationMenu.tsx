import { useEffect, useRef, useState } from 'preact/hooks';
import { Bell, CheckCheck, ChevronRight, Trash2, X } from 'lucide-preact';
import {
  clearReadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notifications,
  unreadNotificationCount,
  type AppNotification,
} from '@/stores/notifications';
import { locale, t } from '@/stores/locale';
import type { Locale } from '@/data/i18n';

const KIND_LABELS: Record<AppNotification['type'], string> = {
  account: 'notif.kindAccount',
  reminder: 'notif.kindReminder',
  info: 'notif.kindInfo',
};

function formatWhen(timestamp: number, lang: Locale): string {
  const localeTag = lang === 'en' ? 'en-US' : 'id-ID';
  const diff = Date.now() - timestamp;
  const minutes = Math.round(diff / 60_000);
  const rtf = new Intl.RelativeTimeFormat(localeTag, { numeric: 'auto' });
  if (Math.abs(minutes) < 60) return rtf.format(-minutes, 'minute');
  const hours = Math.round(diff / 3_600_000);
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
  const days = Math.round(diff / 86_400_000);
  if (Math.abs(days) < 30) return rtf.format(-days, 'day');
  return new Intl.DateTimeFormat(localeTag, { dateStyle: 'medium' }).format(new Date(timestamp));
}

export function NotificationMenu() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (node && wrapRef.current && !wrapRef.current.contains(node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onNavigate = () => setOpen(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('astro:after-swap', onNavigate);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('astro:after-swap', onNavigate);
    };
  }, [open]);

  const list = mounted ? notifications.value : [];
  const unread = mounted ? unreadNotificationCount.value : 0;
  const preview = list.slice(0, 6);
  const hasRead = list.some((n) => n.read);
  const lang = mounted ? locale.value : 'id';

  return (
    <div ref={wrapRef} class="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="tq-notification-menu"
        aria-label={
          unread > 0 ? t('shell.notificationsUnread', { count: unread }) : t('shell.notifications')
        }
        class="relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors cursor-pointer sm:size-9"
      >
        <Bell class="size-[18px]" />
        {unread > 0 && (
          <span class="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold leading-4 text-[var(--primary-foreground)] tabular-nums">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id="tq-notification-menu"
          role="dialog"
          aria-label={t('shell.notifications')}
          class="tq-popover fixed inset-x-2 top-16 z-50 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--popover)] text-[var(--popover-foreground)] shadow-[0_18px_48px_-18px_rgba(12,23,38,0.4)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[22rem]"
        >
          <div class="flex items-center justify-between gap-2 border-b border-[var(--border)] px-3.5 py-2.5">
            <p class="flex items-center gap-2 text-sm font-bold tracking-tight">
              {t('shell.notifications')}
              {unread > 0 && (
                <span class="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-foreground)] tabular-nums">
                  {unread}
                </span>
              )}
            </p>
            <div class="flex items-center gap-0.5">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  title={t('notif.markAllRead')}
                  aria-label={t('notif.markAllRead')}
                  class="inline-flex size-7 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                >
                  <CheckCheck class="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('common.close')}
                class="inline-flex size-7 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
              >
                <X class="size-4" />
              </button>
            </div>
          </div>

          {preview.length === 0 ? (
            <div class="px-4 py-7 text-center">
              <Bell class="mx-auto size-5 text-[var(--muted-foreground)]" />
              <p class="mt-2 text-xs font-semibold text-[var(--foreground)]">{t('notif.emptyNone')}</p>
              <p class="mt-1 text-[11px] leading-relaxed text-[var(--muted-foreground)]">
                {t('notif.emptyDesc')}
              </p>
            </div>
          ) : (
            <div class="max-h-[min(60dvh,22rem)] overflow-y-auto overscroll-contain py-1">
              {preview.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  class={`flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--muted)] cursor-pointer ${
                    n.read ? '' : 'bg-[var(--accent)]/35'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    class={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                      n.read ? 'bg-transparent' : 'bg-[var(--primary)]'
                    }`}
                  />
                  <span class="min-w-0 flex-1">
                    <span class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                      <span>{t(KIND_LABELS[n.type])}</span>
                      <span aria-hidden="true">·</span>
                      <span class="normal-case tracking-normal">{formatWhen(n.timestamp, lang)}</span>
                    </span>
                    <span class="mt-0.5 block truncate text-xs font-semibold text-[var(--foreground)]">
                      {n.title}
                    </span>
                    <span class="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-[var(--muted-foreground)]">
                      {n.body}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}

          <div class="flex items-center justify-between gap-2 border-t border-[var(--border)] px-3.5 py-2">
            <a
              href="/app/notifikasi"
              onClick={() => setOpen(false)}
              class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline no-underline"
            >
              {t('notif.viewAll')}
              <ChevronRight class="size-3.5" />
            </a>
            {hasRead && (
              <button
                type="button"
                onClick={clearReadNotifications}
                class="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted-foreground)] hover:text-[var(--destructive)] cursor-pointer"
              >
                <Trash2 class="size-3.5" />
                {t('notif.clearRead')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
