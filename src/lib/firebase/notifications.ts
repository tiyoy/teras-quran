import type { Firestore } from 'firebase/firestore';

type FirestoreSdk = typeof import('firebase/firestore');

let sdkPromise: Promise<FirestoreSdk> | null = null;
let dbPromise: Promise<Firestore | null> | null = null;

function loadSdk(): Promise<FirestoreSdk> {
  sdkPromise ??= import('firebase/firestore');
  return sdkPromise;
}

function getDb(): Promise<Firestore | null> {
  dbPromise ??= import('./client').then(({ getFirebaseDb }) => getFirebaseDb());
  return dbPromise;
}

export function writeNotification<T extends { id: string }>(uid: string, item: T): void {
  Promise.all([loadSdk(), getDb()])
    .then(([sdk, db]) => {
      if (!db) return;
      return sdk.setDoc(sdk.doc(db, 'notifications', item.id), { ...item, userId: uid });
    })
    .catch(() => {});
}

export function setNotificationRead(id: string, read = true): void {
  Promise.all([loadSdk(), getDb()])
    .then(([sdk, db]) => {
      if (!db) return;
      return sdk.setDoc(sdk.doc(db, 'notifications', id), { read }, { merge: true });
    })
    .catch(() => {});
}

export function setNotificationsRead(ids: string[]): void {
  Promise.all([loadSdk(), getDb()])
    .then(([sdk, db]) => {
      if (!db) return;
      for (const id of ids) {
        sdk.setDoc(sdk.doc(db, 'notifications', id), { read: true }, { merge: true }).catch(() => {});
      }
    })
    .catch(() => {});
}

export function deleteNotifications(ids: string[]): void {
  Promise.all([loadSdk(), getDb()])
    .then(([sdk, db]) => {
      if (!db) return;
      const batch = sdk.writeBatch(db);
      for (const id of ids) batch.delete(sdk.doc(db, 'notifications', id));
      return batch.commit();
    })
    .catch(() => {});
}

export function listenUserNotifications<T>(
  uid: string,
  cb: (items: Array<T & { id: string }>) => void
): () => void {
  let unsub = () => {};
  let cancelled = false;
  Promise.all([loadSdk(), getDb()])
    .then(([sdk, db]) => {
      if (cancelled || !db) return;
      unsub = sdk.onSnapshot(
        sdk.query(sdk.collection(db, 'notifications'), sdk.where('userId', '==', uid)),
        (snap) => {
          cb(snap.docs.map((d) => ({ ...(d.data() as T), id: d.id })));
        },
        () => {}
      );
    })
    .catch(() => {});
  return () => {
    cancelled = true;
    unsub();
  };
}
