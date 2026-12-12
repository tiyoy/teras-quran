export * from './auth-state';
import { authReady } from './auth-state';
import { isFirebaseConfigured } from '@/lib/firebase/config';

let listenerStarted = false;

/**
 * Firebase Auth + Firestore are loaded lazily so the initial /app bundle does
 * not include ~194 KB of SDK code. Guest browsing stays local-only until an
 * auth-capable page or the sync bootstrap actually needs the listener.
 */
export function initAuthListener(): void {
  if (typeof window === 'undefined') return;
  if (!isFirebaseConfigured) {
    authReady.value = true;
    return;
  }
  if (listenerStarted) return;
  listenerStarted = true;
  import('@/lib/firebase/auth-listener')
    .then((mod) => mod.startAuthListener())
    .catch(() => {
      authReady.value = true;
    });
}
