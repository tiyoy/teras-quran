import { useEffect, useState } from 'preact/hooks';
import { Bell, CheckCheck, Trash2 } from 'lucide-preact';
import {
  clearReadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notifications,
  unreadNotificationCount,
} from '@/stores/notifications';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';
import { locale, t } from '@/stores/locale';
import { Segmented } from '@/components/ui/motion';

const KIND_LABELS = {
  account: 'notif.kindAccount',
  reminder: 'notif.kindReminder',
  info: 'notif.kindInfo',
} as const;

export function NotificationsView() {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const list = mounted ? notifications.value : [];
  const unread = mounted ? unreadNotificationCount.value : 0;

  const filtered = list.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  return (
    <div>
      <PageHeader
        title={t('page.notifications.title')}
        description={unread > 0 ? t('page.notifications.unread', { count: unread }) : t('page.notifications.empty')}
        actions={
          <div class="flex flex-wrap items-center gap-2">
            {unread > 0 && (
              <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
                <CheckCheck class="size-4" />
                {t('notif.markAllRead')}
              </Button>
            )}
            {list.some((n) => n.read) && (
              <Button size="sm" variant="ghost" onClick={clearReadNotifications}>
                <Trash2 class="size-4" />
                {t('notif.clearRead')}
              </Button>
            )}
          </div>
        }
      />

      <Segmented
        class="mb-5"
        size="sm"
        ariaLabel={t('notif.filterAria')}
        value={filter}
        onChange={(next) => setFilter(next)}
        items={[
          { id: 'all', label: t('notif.tabAll') },
          { id: 'unread', label: t('notif.tabUnread', { count: unread }) },
          { id: 'read', label: t('notif.tabRead') },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell class="size-5" />}
          title={
            filter === 'unread'
              ? t('notif.emptyAllRead')
              : filter === 'read'
                ? t('notif.emptyRead')
                : t('notif.emptyNone')
          }
          description={t('notif.emptyDesc')}
        />
      ) : (
        <div class="space-y-2.5">
          {filtered.map((n) => (
            <Card
              key={n.id}
              class={`p-4 ${!n.read ? 'border-[var(--primary)]/50 bg-[var(--accent)]/35' : ''}`}
            >
              <div class="flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <Badge variant={n.type === 'reminder' ? 'primary' : 'default'}>
                      {t(KIND_LABELS[n.type])}
                    </Badge>
                    {!n.read && (
                      <span
                        key="unread-dot"
                        aria-hidden="true"
                        class="size-2 shrink-0 rounded-full bg-[var(--primary)]"
                      />
                    )}
                    <time
                      key="created-at"
                      dateTime={new Date(n.timestamp).toISOString()}
                      class="whitespace-nowrap text-[11px] tabular-nums text-[var(--muted-foreground)]"
                    >
                      {new Intl.DateTimeFormat(locale.value === 'en' ? 'en-US' : 'id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(n.timestamp))}
                    </time>
                  </div>
                  <p class="text-sm font-semibold text-[var(--foreground)]">{n.title}</p>
                  <p class="text-xs leading-relaxed text-[var(--muted-foreground)]">{n.body}</p>
                </div>
                {!n.read && (
                  <Button size="sm" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                    {t('notif.markRead')}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
