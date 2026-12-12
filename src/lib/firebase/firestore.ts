import type { DocumentData, Firestore } from 'firebase/firestore';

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

export async function upsertUserProfile(uid: string, patch: DocumentData): Promise<void> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db) return;
  await sdk.setDoc(sdk.doc(db, 'users', uid), { ...patch, updatedAt: Date.now() }, { merge: true });
}

export async function putUserSubDoc(
  uid: string,
  sub: string,
  id: string,
  data: DocumentData
): Promise<void> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db) return;
  await sdk.setDoc(sdk.doc(db, 'users', uid, sub, id), data, { merge: true });
}

export async function removeUserSubDoc(uid: string, sub: string, id: string): Promise<void> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db) return;
  await sdk.deleteDoc(sdk.doc(db, 'users', uid, sub, id));
}

export function listenUserSubCol<T>(
  uid: string,
  sub: string,
  cb: (items: Array<T & { id: string }>) => void
): () => void {
  let unsub = () => {};
  let cancelled = false;
  Promise.all([loadSdk(), getDb()])
    .then(([sdk, db]) => {
      if (cancelled || !db) return;
      unsub = sdk.onSnapshot(
        sdk.collection(db, 'users', uid, sub),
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

export function listenUserDoc<T>(uid: string, cb: (data: T | null) => void): () => void {
  let unsub = () => {};
  let cancelled = false;
  Promise.all([loadSdk(), getDb()])
    .then(([sdk, db]) => {
      if (cancelled || !db) return;
      unsub = sdk.onSnapshot(
        sdk.doc(db, 'users', uid),
        (snap) => {
          cb(snap.exists() ? (snap.data() as T) : null);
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

export async function exportFirestoreUserData(uid: string): Promise<Record<string, unknown>> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db) return {};
  const profileSnap = await sdk.getDoc(sdk.doc(db, 'users', uid));
  const subs = [
    'favorites',
    'saved_surahs',
    'notes',
    'collections',
    'reading_days',
    'khatam',
    'hafalan',
    'khataman_groups',
    'tasbih_presets',
    'tasbih_logs',
  ];
  const out: Record<string, unknown> = {
    profile: profileSnap.exists() ? profileSnap.data() : null,
  };
  for (const sub of subs) {
    const snap = await sdk.getDocs(sdk.collection(db, 'users', uid, sub));
    out[sub] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  const notifSnap = await sdk.getDocs(
    sdk.query(sdk.collection(db, 'notifications'), sdk.where('userId', '==', uid))
  );
  out.notifications = notifSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return out;
}

export async function deleteAllFirestoreUserData(uid: string): Promise<void> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db) return;
  const subs = [
    'favorites',
    'saved_surahs',
    'notes',
    'collections',
    'reading_days',
    'khatam',
    'hafalan',
    'khataman_groups',
    'tasbih_presets',
    'tasbih_logs',
  ];
  for (const sub of subs) {
    const snap = await sdk.getDocs(sdk.collection(db, 'users', uid, sub));
    const docs = snap.docs;
    for (let i = 0; i < docs.length; i += 400) {
      const batch = sdk.writeBatch(db);
      docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }
  const notifSnap = await sdk.getDocs(
    sdk.query(sdk.collection(db, 'notifications'), sdk.where('userId', '==', uid))
  );
  for (let i = 0; i < notifSnap.docs.length; i += 400) {
    const batch = sdk.writeBatch(db);
    notifSnap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await sdk.deleteDoc(sdk.doc(db, 'users', uid));
}

export async function getUserDocOnce<T>(uid: string): Promise<T | null> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db) return null;
  const snap = await sdk.getDoc(sdk.doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as T) : null;
}

export async function getUserSubColOnce<T>(
  uid: string,
  sub: string
): Promise<Array<T & { id: string }>> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db) return [];
  const snap = await sdk.getDocs(sdk.collection(db, 'users', uid, sub));
  return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
}

export interface BatchWriteOp {
  type: 'set' | 'delete';
  sub?: string; // omit for users/{uid} profile doc
  id?: string;
  data?: DocumentData;
}

export async function commitUserBatchOps(uid: string, ops: BatchWriteOp[]): Promise<void> {
  const [sdk, db] = await Promise.all([loadSdk(), getDb()]);
  if (!db || !ops.length) return;
  for (let i = 0; i < ops.length; i += 400) {
    const batch = sdk.writeBatch(db);
    for (const op of ops.slice(i, i + 400)) {
      const ref = op.sub
        ? sdk.doc(db, 'users', uid, op.sub, op.id!)
        : sdk.doc(db, 'users', uid);
      if (op.type === 'delete') {
        batch.delete(ref);
      } else {
        batch.set(ref, op.data ?? {}, { merge: true });
      }
    }
    await batch.commit();
  }
}
