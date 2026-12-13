import { signal } from '@preact/signals';

export const swUpdateReady = signal(false);
export const swUpdateDismissed = signal(false);

let initialized = false;
let registration: ServiceWorkerRegistration | null = null;

function markUpdateReady(force = false): void {
  if (swUpdateReady.value && !force) return;
  swUpdateDismissed.value = false;
  swUpdateReady.value = true;
}

function watchInstallingWorker(worker: ServiceWorker | null): void {
  if (!worker) return;
  worker.addEventListener('statechange', () => {
    if (worker.state === 'installed' && navigator.serviceWorker.controller) {
      markUpdateReady();
    }
  });
}

function bindRegistration(reg: ServiceWorkerRegistration): void {
  registration = reg;
  if (reg.waiting && navigator.serviceWorker.controller) {
    markUpdateReady();
    return;
  }
  watchInstallingWorker(reg.installing);
  reg.addEventListener('updatefound', () => watchInstallingWorker(reg.installing));
}

/**
 * Detects when a newly built service worker takes over an already-controlled
 * page. The generated `sw.js` injects a fresh build id on every `astro build`,
 * so any deployment installs a new worker and fires `controllerchange`.
 */
export function initSwUpdateWatcher(): void {
  if (initialized || typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  initialized = true;

  let hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) markUpdateReady(true);
    hadController = true;
  });

  navigator.serviceWorker
    .getRegistration()
    .then((reg) => {
      if (reg) bindRegistration(reg);
      else navigator.serviceWorker.ready.then(bindRegistration).catch(() => {});
    })
    .catch(() => {});

  const checkForUpdate = () => {
    if (document.visibilityState === 'hidden') return;
    registration?.update().catch(() => {});
  };

  document.addEventListener('visibilitychange', checkForUpdate);
  window.addEventListener('online', checkForUpdate);
  window.setInterval(checkForUpdate, 30 * 60_000);
}

export function dismissSwUpdate(): void {
  swUpdateDismissed.value = true;
}

export function reloadForUpdate(): void {
  window.location.reload();
}
