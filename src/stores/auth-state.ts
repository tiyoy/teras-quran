import { computed, signal } from '@preact/signals';
import type { User } from 'firebase/auth';
import { isFirebaseConfigured } from '@/lib/firebase/config';
import { readStorage } from '@/lib/storage';

export interface UserProfileDoc {
  displayName?: string;
  email?: string;
  photoURL?: string | null;
  createdAt?: number;
  updatedAt?: number;
  lastRead?: {
    surahId: number;
    ayahNumber: number;
    globalAyahId: number;
    page: number;
    juz: number;
    updatedAt: number;
  };
  readingGoal?: {
    unit: 'ayah' | 'page' | 'juz';
    amount: number;
    targetDate?: string | null;
  } | null;
  reminder?: {
    enabled: boolean;
    time: string;
    days: number[];
    timezone: string;
    skipIfGoalMet: boolean;
    includeHifz: boolean;
  };
}

const isClient = typeof window !== 'undefined';
const hasCloudSessionHint =
  isClient &&
  (readStorage<boolean>('tq:auth:hasSession', false) ||
    readStorage<string | null>('tq:sync:ownerUid', null) !== null);

export const authUser = signal<User | null>(null);
export const authReady = signal<boolean>(!isFirebaseConfigured || (isClient && !hasCloudSessionHint));
export const userProfile = signal<UserProfileDoc | null>(null);

export const isAuthenticated = computed(() => authUser.value !== null);
export const isVerified = computed(() => Boolean(authUser.value?.emailVerified));
export const currentUid = computed(() => authUser.value?.uid ?? null);
export const userInitials = computed(() => {
  const name = userProfile.value?.displayName || authUser.value?.displayName || authUser.value?.email || '';
  if (!name) return 'TQ';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
});

export function resolveAuthPhotoUrl(user: User | null): string | null {
  if (!user) return null;
  const raw =
    user.photoURL ||
    user.providerData?.find((p) => Boolean(p?.photoURL))?.photoURL ||
    null;
  return raw && /^https?:\/\//i.test(raw) ? raw : null;
}

export const userPhotoUrl = computed<string | null>(() => {
  const fromAuth = resolveAuthPhotoUrl(authUser.value);
  if (fromAuth) return fromAuth;
  const fromProfile = userProfile.value?.photoURL ?? null;
  return fromProfile && /^https?:\/\//i.test(fromProfile) ? fromProfile : null;
});

export { isFirebaseConfigured };
