import { computed, signal } from '@preact/signals';
import { readStorage, removeStorage, writeStorage } from '@/lib/storage';
import {
  deleteNotifications,
  listenUserNotifications,
  setNotificationRead,
  setNotificationsRead,
  writeNotification,
} from '@/lib/firebase/notifications';
import { currentUid } from './auth';
import { t } from './locale';

export interface AppNotification {
  id: string;
  userId?: string;
  title: string;
  body: string;
  type: 'account' | 'reminder' | 'info';
  read: boolean;
  timestamp: number;
}

const KEY = 'tq:guest:notifications';

export const notifications = signal<AppNotification[]>(
  readStorage<AppNotification[]>(KEY, [
    {
      id: 'welcome-teras-quran',
      title: t('notif.welcomeTitle'),
      body: t('notif.welcomeBody'),
      type: 'info',
      read: false,
      timestamp: Date.now(),
    },
  ])
);

export const unreadNotificationCount = computed(
  () => notifications.value.filter((n) => !n.read).length
);

export function addLocalNotification(
  input: Pick<AppNotification, 'title' | 'body' | 'type'>
): void {
  const item: AppNotification = {
    id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    userId: currentUid.value ?? undefined,
    title: input.title,
    body: input.body,
    type: input.type,
    read: false,
    timestamp: Date.now(),
  };
  notifications.value = [item, ...notifications.value].slice(0, 50);
  writeStorage(KEY, notifications.value);
  if (currentUid.value) writeNotification(currentUid.value, item);
}

export function markNotificationRead(id: string): void {
  notifications.value = notifications.value.map((n) => (n.id === id ? { ...n, read: true } : n));
  writeStorage(KEY, notifications.value);
  if (currentUid.value) setNotificationRead(id);
}

export function markAllNotificationsRead(): void {
  notifications.value = notifications.value.map((n) => ({ ...n, read: true }));
  writeStorage(KEY, notifications.value);
  if (currentUid.value) setNotificationsRead(notifications.value.map((n) => n.id));
}

export function clearLocalNotifications(): void {
  removeStorage(KEY);
  notifications.value = [];
}

export function clearReadNotifications(): void {
  const removed = notifications.value.filter((n) => n.read);
  if (!removed.length) return;
  notifications.value = notifications.value.filter((n) => !n.read);
  writeStorage(KEY, notifications.value);
  if (currentUid.value) deleteNotifications(removed.map((n) => n.id));
}

export function bindNotificationsSync(uid: string | null): () => void {
  if (!uid) return () => {};
  return listenUserNotifications<AppNotification>(uid, (items) => {
    const next = items.length
      ? items.sort((a, b) => b.timestamp - a.timestamp)
      : notifications.value.filter((n) => !n.userId);
    notifications.value = next;
    writeStorage(KEY, next);
  });
}
