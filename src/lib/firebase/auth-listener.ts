import { getFirebaseAuth } from './client';
import { subscribeAuth } from './auth';
import { listenUserDoc, upsertUserProfile } from './firestore';
import { removeStorage, writeStorage } from '@/lib/storage';
import {
  authReady,
  authUser,
  resolveAuthPhotoUrl,
  userProfile,
  type UserProfileDoc,
} from '@/stores/auth-state';

let started = false;
let unsubProfile: (() => void) | null = null;

export function startAuthListener(): void {
  if (started) return;
  started = true;

  const current = getFirebaseAuth()?.currentUser ?? null;
  if (current) {
    authUser.value = current;
    authReady.value = true;
  }

  // Offline-first safety timeout: never leave auth gates stuck loading if Firebase stalls.
  const fallbackTimer = setTimeout(() => {
    if (!authReady.value) authReady.value = true;
  }, 2500);

  subscribeAuth((user) => {
    clearTimeout(fallbackTimer);
    authUser.value = user;
    authReady.value = true;
    unsubProfile?.();
    unsubProfile = null;

    if (user) {
      writeStorage('tq:auth:hasSession', true);
      const authPhoto = resolveAuthPhotoUrl(user);
      unsubProfile = listenUserDoc<UserProfileDoc>(user.uid, (docData) => {
        if (!docData) {
          const initial: UserProfileDoc = {
            displayName: user.displayName || user.email?.split('@')[0] || 'Pembaca',
            email: user.email || '',
            photoURL: authPhoto,
            createdAt: Date.now(),
          };
          userProfile.value = initial;
          upsertUserProfile(user.uid, initial).catch(() => {});
        } else {
          userProfile.value = docData;
          if (authPhoto && docData.photoURL !== authPhoto) {
            upsertUserProfile(user.uid, { photoURL: authPhoto }).catch(() => {});
          }
        }
      });
    } else {
      userProfile.value = null;
      removeStorage('tq:auth:hasSession');
    }
  });
}
