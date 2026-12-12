import { readFileSync } from 'node:fs';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';

const rules = readFileSync('firestore.rules', 'utf8');
const env = await initializeTestEnvironment({
  projectId: 'demo-teras',
  firestore: { rules },
});

const aliceDb = env.authenticatedContext('alice').firestore();
const bobDb = env.authenticatedContext('bob').firestore();
const groupRef = (db, id = 'g1') => doc(db, 'khataman', id);
const slotRef = (db, round, juz, id = 'g1') =>
  doc(db, 'khataman', id, 'slots', `${round}_${juz}`);

const slot = (juz, uid, name, claimedAt, doneAt, round = 1) => ({
  uid,
  name,
  juz,
  juzKey: String(juz),
  round,
  claimedAt,
  doneAt,
});

const base = {
  title: 'Khatam',
  createdBy: 'alice',
  createdAt: 1000,
  round: 1,
  slots: {},
};

await assertSucceeds(setDoc(groupRef(aliceDb), base));

// Bob claims juz 1 for himself.
await assertSucceeds(setDoc(slotRef(bobDb, 1, 1), slot(1, 'bob', 'Bob', 1000, null)));

// Alice cannot claim a slot for Bob, or edit Bob's slot.
await assertFails(setDoc(slotRef(aliceDb, 1, 2), slot(2, 'bob', 'Bob', 1000, null)));
await assertFails(updateDoc(slotRef(aliceDb, 1, 1), { doneAt: 2000 }));

// Bob can mark his own slot done, but cannot rename it or move it.
await assertSucceeds(updateDoc(slotRef(bobDb, 1, 1), { doneAt: 2000 }));
await assertFails(updateDoc(slotRef(bobDb, 1, 1), { name: 'Hacked' }));
await assertFails(updateDoc(slotRef(bobDb, 1, 1), { juz: 2, juzKey: '2' }));

// Bob can release an unfinished slot and anonymise a finished one.
await assertSucceeds(setDoc(slotRef(bobDb, 1, 2), slot(2, 'bob', 'Bob', 1000, null)));
await assertSucceeds(deleteDoc(slotRef(bobDb, 1, 2)));
await assertSucceeds(updateDoc(slotRef(bobDb, 1, 1), { uid: null, name: null }));

// Group metadata is immutable and only the creator may start a new round.
await assertFails(updateDoc(groupRef(bobDb), { title: 'Hacked' }));
await assertFails(updateDoc(groupRef(bobDb), { createdBy: 'bob' }));
await assertFails(updateDoc(groupRef(bobDb), { round: 2 }));
await assertSucceeds(updateDoc(groupRef(aliceDb), { round: 2 }));

// New round slots must use the current round id and cannot overwrite old ones.
await assertSucceeds(setDoc(slotRef(bobDb, 2, 1), slot(1, 'bob', 'Bob', 3000, null, 2)));
await assertFails(setDoc(slotRef(bobDb, 1, 1), slot(1, 'bob', 'Bob', 4000, null, 1)));

// Legacy embedded slots: another member cannot override them, the owner can
// migrate their own slot, leave a tombstone, or anonymise a finished slot.
await env.withSecurityRulesDisabled(async (context) => {
  const db = context.firestore();
  await setDoc(doc(db, 'khataman', 'g2'), {
    ...base,
    slots: { '1': { uid: 'alice', name: 'Alice', claimedAt: 1000, doneAt: null } },
  });
  await setDoc(doc(db, 'khataman', 'g3'), {
    ...base,
    slots: { '1': { uid: 'alice', name: 'Alice', claimedAt: 1000, doneAt: null } },
  });
  await setDoc(doc(db, 'khataman', 'g4'), {
    ...base,
    slots: { '1': { uid: 'alice', name: 'Alice', claimedAt: 1000, doneAt: 2000 } },
  });
});

await assertFails(setDoc(slotRef(bobDb, 1, 1, 'g2'), slot(1, 'bob', 'Bob', 1000, null)));
await assertSucceeds(
  setDoc(slotRef(aliceDb, 1, 1, 'g2'), slot(1, 'alice', 'Alice', 1000, null))
);

await assertSucceeds(
  setDoc(slotRef(aliceDb, 1, 1, 'g3'), slot(1, null, null, 1000, null))
);

// A released legacy slot is represented by a tombstone and can be claimed
// by any signed-in reader.
await assertSucceeds(
  setDoc(slotRef(bobDb, 1, 1, 'g3'), slot(1, 'bob', 'Bob', 5000, null))
);

await assertSucceeds(
  setDoc(slotRef(aliceDb, 1, 1, 'g4'), slot(1, null, null, 1000, 2000))
);

// The creator can rename or delete the group; other members cannot.
await assertSucceeds(
  setDoc(groupRef(aliceDb, 'g5'), { ...base, title: 'Editable' })
);
await assertFails(updateDoc(groupRef(bobDb, 'g5'), { title: 'Hacked' }));
await assertSucceeds(updateDoc(groupRef(aliceDb, 'g5'), { title: 'Renamed' }));
await assertFails(deleteDoc(groupRef(bobDb, 'g5')));
await assertSucceeds(deleteDoc(groupRef(aliceDb, 'g5')));

// Notifications remain private.
await assertSucceeds(
  setDoc(doc(aliceDb, 'notifications', 'n1'), {
    userId: 'alice',
    title: 'Info',
    body: 'Halo',
    type: 'info',
    read: false,
    timestamp: 1000,
  })
);
await assertFails(
  setDoc(doc(bobDb, 'notifications', 'n2'), {
    userId: 'alice',
    title: 'Palsu',
    body: 'Halo',
    type: 'info',
    read: false,
    timestamp: 1000,
  })
);

await env.cleanup();
console.log('Firestore rules: all Khataman per-slot and notification checks passed.');
