import { signal } from '@preact/signals';
import { readStorage, removeStorage, writeStorage } from '@/lib/storage';
import { getFirebaseDb } from '@/lib/firebase/client';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore';
import { authUser, currentUid, userProfile } from './auth';
import { showToast } from './toast';
import { t } from './locale';

export interface KhatamanSlot {
  uid: string | null;
  name: string | null;
  claimedAt: number;
  doneAt: number | null;
}

export interface KhatamanGroup {
  id: string;
  title: string;
  createdBy: string;
  createdAt: number;
  round: number;
  doneCount: number;
  slots: Record<string, KhatamanSlot>;
}

interface CloudGroupDoc {
  title: string;
  createdBy: string;
  createdAt: number;
  round: number;
  slots?: Record<string, KhatamanSlot>;
}

interface CloudSlotDoc extends KhatamanSlot {
  juz: number;
  juzKey: string;
  round: number;
}

const LOCAL_KEY = 'tq:guest:khatamanGroups';
export const myKhatamanGroups = signal<KhatamanGroup[]>(
  readStorage<KhatamanGroup[]>(LOCAL_KEY, [])
);

function getActor(): { uid: string; name: string } {
  const uid = currentUid.value ?? 'local-user';
  const name =
    userProfile.value?.displayName || authUser.value?.displayName || 'Pembaca Lokal';
  return { uid, name };
}

function saveLocalGroups(groups: KhatamanGroup[]) {
  myKhatamanGroups.value = groups;
  writeStorage(LOCAL_KEY, groups);
}

function withDerivedCount(g: KhatamanGroup): KhatamanGroup {
  const doneCount = Object.values(g.slots ?? {}).filter((s) => s.doneAt !== null).length;
  return doneCount === g.doneCount ? g : { ...g, doneCount };
}

function mergeCloudGroup(
  groupId: string,
  data: CloudGroupDoc,
  slotDocs: CloudSlotDoc[]
): KhatamanGroup {
  const merged: Record<string, KhatamanSlot> = {
    ...(data.round === 1 ? (data.slots ?? {}) : {}),
  };
  for (const slot of slotDocs) {
    const key = String(slot.juz);
    if (slot.uid === null && slot.doneAt === null) {
      delete merged[key];
    } else {
      merged[key] = {
        uid: slot.uid,
        name: slot.name,
        claimedAt: slot.claimedAt,
        doneAt: slot.doneAt,
      };
    }
  }
  const doneCount = Object.values(merged).filter((s) => s.doneAt !== null).length;
  return {
    id: groupId,
    title: data.title,
    createdBy: data.createdBy,
    createdAt: data.createdAt,
    round: data.round,
    doneCount,
    slots: merged,
  };
}

function slotDocRef(db: Firestore, groupId: string, round: number, juz: number) {
  return doc(db, 'khataman', groupId, 'slots', `${round}_${juz}`);
}

function slotDocData(
  actorUid: string | null,
  name: string | null,
  juz: number,
  round: number,
  claimedAt: number,
  doneAt: number | null
) {
  return {
    uid: actorUid,
    name,
    juz,
    juzKey: String(juz),
    round,
    claimedAt,
    doneAt,
  };
}

async function loadCloudGroup(db: Firestore, groupId: string): Promise<KhatamanGroup | null> {
  const snap = await getDoc(doc(db, 'khataman', groupId));
  if (!snap.exists()) return null;
  const data = snap.data() as CloudGroupDoc;
  const slotSnap = await getDocs(
    query(collection(db, 'khataman', groupId, 'slots'), where('round', '==', data.round))
  );
  return mergeCloudGroup(
    groupId,
    data,
    slotSnap.docs.map((d) => d.data() as CloudSlotDoc)
  );
}

export async function createKhatamanGroup(rawTitle: string): Promise<KhatamanGroup | null> {
  const title = rawTitle.replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!title) return null;
  const actor = getActor();
  const id = `kh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const group: KhatamanGroup = {
    id,
    title,
    createdBy: actor.uid,
    createdAt: Date.now(),
    round: 1,
    doneCount: 0,
    slots: {},
  };

  const db = getFirebaseDb();
  if (db && currentUid.value) {
    await setDoc(doc(db, 'khataman', id), {
      title,
      createdBy: actor.uid,
      createdAt: group.createdAt,
      round: 1,
      slots: {},
    });
    await setDoc(doc(db, 'khataman', id, 'participants', actor.uid), {
      uid: actor.uid,
      name: actor.name,
      joinedAt: group.createdAt,
    });
    await setDoc(doc(db, 'users', actor.uid, 'khataman_groups', id), {
      title,
      joinedAt: group.createdAt,
    });
  }

  saveLocalGroups([group, ...myKhatamanGroups.value.filter((g) => g.id !== id)]);
  showToast(t('toast.khatamanCreated'), { variant: 'success' });
  return group;
}

export async function loadKhatamanGroup(groupId: string): Promise<KhatamanGroup | null> {
  const db = getFirebaseDb();
  if (db && currentUid.value) {
    const cloud = await loadCloudGroup(db, groupId);
    if (cloud) return cloud;
  }
  const local = myKhatamanGroups.value.find((g) => g.id === groupId) ?? null;
  return local ? withDerivedCount(local) : null;
}

export function subscribeKhatamanGroup(
  groupId: string,
  cb: (group: KhatamanGroup | null) => void
): () => void {
  const db = getFirebaseDb();
  if (db && currentUid.value) {
    let unsubSlots = () => {};
    const unsubGroup = onSnapshot(
      doc(db, 'khataman', groupId),
      (snap) => {
        unsubSlots();
        unsubSlots = () => {};
        if (!snap.exists()) {
          cb(null);
          return;
        }
        const data = snap.data() as CloudGroupDoc;
        unsubSlots = onSnapshot(
          query(
            collection(db, 'khataman', groupId, 'slots'),
            where('round', '==', data.round)
          ),
          (slotSnap) => {
            cb(
              mergeCloudGroup(
                groupId,
                data,
                slotSnap.docs.map((d) => d.data() as CloudSlotDoc)
              )
            );
          },
          () => cb(null)
        );
      },
      () => cb(myKhatamanGroups.value.find((g) => g.id === groupId) ?? null)
    );
    return () => {
      unsubSlots();
      unsubGroup();
    };
  }
  const local = myKhatamanGroups.value.find((g) => g.id === groupId) ?? null;
  cb(local ? withDerivedCount(local) : null);
  return () => {};
}

function mutateLocalGroup(
  groupId: string,
  updater: (g: KhatamanGroup) => KhatamanGroup
): KhatamanGroup | null {
  const found = myKhatamanGroups.value.find((g) => g.id === groupId);
  if (!found) return null;
  const updated = withDerivedCount(updater(found));
  saveLocalGroups(myKhatamanGroups.value.map((g) => (g.id === groupId ? updated : g)));
  return updated;
}

export async function claimKhatamanJuz(
  groupId: string,
  juz: number,
  customName?: string
): Promise<KhatamanGroup | null> {
  const actor = getActor();
  const displayName = (customName?.trim() || actor.name).slice(0, 60);
  const db = getFirebaseDb();

  if (db && currentUid.value) {
    await runTransaction(db, async (tx) => {
      const groupRef = doc(db, 'khataman', groupId);
      const groupSnap = await tx.get(groupRef);
      if (!groupSnap.exists()) throw new Error('not-found');
      const data = groupSnap.data() as CloudGroupDoc;
      const ref = slotDocRef(db, groupId, data.round, juz);
      const slotSnap = await tx.get(ref);
      const tombstone =
        slotSnap.exists() &&
        (slotSnap.data() as CloudSlotDoc).uid === null &&
        (slotSnap.data() as CloudSlotDoc).doneAt === null;
      if (slotSnap.exists() && !tombstone) throw new Error('taken');
      if (data.round === 1 && data.slots?.[String(juz)] && !tombstone) {
        throw new Error('taken');
      }
      tx.set(
        ref,
        slotDocData(actor.uid, displayName, juz, data.round, Date.now(), null)
      );
    });
    return loadCloudGroup(db, groupId);
  }

  return mutateLocalGroup(groupId, (g) => {
    const key = String(juz);
    if (g.slots[key]) throw new Error('taken');
    return {
      ...g,
      slots: {
        ...g.slots,
        [key]: { uid: actor.uid, name: displayName, claimedAt: Date.now(), doneAt: null },
      },
    };
  });
}

export async function toggleKhatamanJuzDone(
  groupId: string,
  juz: number,
  done: boolean
): Promise<KhatamanGroup | null> {
  const actor = getActor();
  const db = getFirebaseDb();

  if (db && currentUid.value) {
    await runTransaction(db, async (tx) => {
      const groupRef = doc(db, 'khataman', groupId);
      const groupSnap = await tx.get(groupRef);
      if (!groupSnap.exists()) throw new Error('not-found');
      const data = groupSnap.data() as CloudGroupDoc;
      const ref = slotDocRef(db, groupId, data.round, juz);
      const slotSnap = await tx.get(ref);
      let slot: KhatamanSlot | null = null;
      if (slotSnap.exists()) {
        slot = slotSnap.data() as KhatamanSlot;
      } else if (data.round === 1 && data.slots?.[String(juz)]) {
        slot = data.slots[String(juz)];
      }
      if (!slot || slot.uid !== actor.uid) throw new Error('not-yours');
      const wasDone = slot.doneAt !== null;
      if (wasDone === done) return;
      tx.set(
        ref,
        slotDocData(
          actor.uid,
          slot.name,
          juz,
          data.round,
          slot.claimedAt,
          done ? Date.now() : null
        )
      );
    });
    return loadCloudGroup(db, groupId);
  }

  return mutateLocalGroup(groupId, (g) => {
    const key = String(juz);
    const slot = g.slots[key];
    if (!slot || slot.uid !== actor.uid) throw new Error('not-yours');
    const wasDone = slot.doneAt !== null;
    if (wasDone === done) return g;
    return {
      ...g,
      slots: { ...g.slots, [key]: { ...slot, doneAt: done ? Date.now() : null } },
      doneCount: Math.max(0, g.doneCount + (done ? 1 : -1)),
    };
  });
}

export async function releaseKhatamanJuz(
  groupId: string,
  juz: number
): Promise<KhatamanGroup | null> {
  const actor = getActor();
  const db = getFirebaseDb();

  if (db && currentUid.value) {
    await runTransaction(db, async (tx) => {
      const groupRef = doc(db, 'khataman', groupId);
      const groupSnap = await tx.get(groupRef);
      if (!groupSnap.exists()) throw new Error('not-found');
      const data = groupSnap.data() as CloudGroupDoc;
      const ref = slotDocRef(db, groupId, data.round, juz);
      const slotSnap = await tx.get(ref);
      if (slotSnap.exists()) {
        const slot = slotSnap.data() as KhatamanSlot;
        if (slot.uid !== actor.uid || slot.doneAt !== null) return;
        tx.delete(ref);
        return;
      }
      if (data.round === 1) {
        const legacy = data.slots?.[String(juz)];
        if (legacy && legacy.uid === actor.uid && legacy.doneAt === null) {
          // Tombstone hides the legacy slot without editing the group document.
          tx.set(
            ref,
            slotDocData(null, null, juz, 1, legacy.claimedAt, null)
          );
        }
      }
    });
    return loadCloudGroup(db, groupId);
  }

  return mutateLocalGroup(groupId, (g) => {
    const key = String(juz);
    const slot = g.slots[key];
    if (!slot || slot.uid !== actor.uid || slot.doneAt !== null) return g;
    const { [key]: _removed, ...rest } = g.slots;
    return { ...g, slots: rest };
  });
}

export async function startNextKhatamanRound(
  groupId: string
): Promise<KhatamanGroup | null> {
  const db = getFirebaseDb();

  if (db && currentUid.value) {
    const group = await loadCloudGroup(db, groupId);
    if (!group) return null;
    if (group.createdBy !== currentUid.value) throw new Error('not-creator');
    // Round-scoped slot IDs keep the old round intact; new slots start empty.
    await updateDoc(doc(db, 'khataman', groupId), { round: group.round + 1 });
    return loadCloudGroup(db, groupId);
  }

  return mutateLocalGroup(groupId, (g) => ({
    ...g,
    round: g.round + 1,
    slots: {},
    doneCount: 0,
  }));
}

export async function renameKhatamanGroup(
  groupId: string,
  rawTitle: string
): Promise<KhatamanGroup | null> {
  const title = rawTitle.replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!title) return null;
  const db = getFirebaseDb();

  if (db && currentUid.value) {
    const group = await loadCloudGroup(db, groupId);
    if (!group) return null;
    if (group.createdBy !== currentUid.value) throw new Error('not-creator');
    await updateDoc(doc(db, 'khataman', groupId), { title });
    showToast(t('toast.khatamanRenamed'), { variant: 'success' });
    return loadCloudGroup(db, groupId);
  }

  const updated = mutateLocalGroup(groupId, (g) => ({ ...g, title }));
  if (updated) showToast(t('toast.khatamanRenamed'), { variant: 'success' });
  return updated;
}

export async function deleteKhatamanGroup(groupId: string): Promise<void> {
  const db = getFirebaseDb();

  if (db && currentUid.value) {
    const group = await loadCloudGroup(db, groupId);
    if (group && group.createdBy !== currentUid.value) throw new Error('not-creator');
    await deleteDoc(doc(db, 'khataman', groupId));
    await deleteDoc(doc(db, 'khataman', groupId, 'participants', currentUid.value)).catch(() => {});
    await deleteDoc(doc(db, 'users', currentUid.value, 'khataman_groups', groupId)).catch(() => {});
  }

  saveLocalGroups(myKhatamanGroups.value.filter((g) => g.id !== groupId));
  showToast(t('toast.khatamanDeleted'));
}

export async function leaveKhatamanGroup(groupId: string): Promise<void> {
  const actor = getActor();
  const db = getFirebaseDb();

  if (db && currentUid.value) {
    const group = await loadCloudGroup(db, groupId);
    if (group) {
      for (const [key, slot] of Object.entries(group.slots)) {
        if (slot.uid !== actor.uid) continue;
        const juz = Number(key);
        const ref = slotDocRef(db, groupId, group.round, juz);
        if (slot.doneAt === null) {
          const existing = await getDoc(ref);
          if (existing.exists()) {
            await deleteDoc(ref);
          } else {
            await setDoc(
              ref,
              slotDocData(null, null, juz, group.round, slot.claimedAt, null)
            );
          }
        } else {
          await setDoc(
            ref,
            slotDocData(null, null, juz, group.round, slot.claimedAt, slot.doneAt)
          );
        }
      }
    }
    await deleteDoc(doc(db, 'khataman', groupId, 'participants', actor.uid)).catch(() => {});
    await deleteDoc(doc(db, 'users', actor.uid, 'khataman_groups', groupId)).catch(() => {});
  } else {
    mutateLocalGroup(groupId, (g) => {
      const nextSlots: Record<string, KhatamanSlot> = {};
      for (const [k, slot] of Object.entries(g.slots)) {
        if (slot.uid === actor.uid) {
          if (slot.doneAt !== null) {
            nextSlots[k] = { ...slot, uid: null, name: null };
          }
        } else {
          nextSlots[k] = slot;
        }
      }
      return { ...g, slots: nextSlots };
    });
  }

  saveLocalGroups(myKhatamanGroups.value.filter((g) => g.id !== groupId));
  showToast(t('toast.khatamanLeft'));
}

export function clearLocalKhataman(): void {
  removeStorage(LOCAL_KEY);
  myKhatamanGroups.value = [];
}

export function bindKhatamanListSync(uid: string | null): () => void {
  const db = getFirebaseDb();
  if (!db || !uid) return () => {};
  return onSnapshot(
    collection(db, 'users', uid, 'khataman_groups'),
    async (snap) => {
      const loaded: KhatamanGroup[] = [];
      for (const d of snap.docs) {
        const g = await loadKhatamanGroup(d.id);
        if (g) loaded.push(g);
      }
      if (loaded.length) saveLocalGroups(loaded);
    },
    () => {}
  );
}
