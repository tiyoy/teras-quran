import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, getGoogleProvider, isFirebaseConfigured } from './client';
import { t } from '@/stores/locale';

export function mapAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return t('auth.errInvalidCredential');
    case 'auth/invalid-email':
      return t('auth.errInvalidEmail');
    case 'auth/email-already-in-use':
      return t('auth.errEmailInUse');
    case 'auth/weak-password':
      return t('auth.errWeakPassword');
    case 'auth/network-request-failed':
      return t('auth.errNetwork');
    case 'auth/too-many-requests':
      return t('auth.errTooMany');
    case 'auth/requires-recent-login':
      return t('auth.errRecentLogin');
    case 'auth/popup-closed-by-user':
      return t('auth.errPopupClosed');
    case 'auth/popup-blocked':
      return t('auth.errPopupBlocked');
    default:
      return t('auth.errGeneric');
  }
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loginWithGoogle(): Promise<User> {
  const auth = getFirebaseAuth();
  const provider = getGoogleProvider();
  if (!auth || !provider) throw new Error(t('auth.errNotConfigured'));
  const res = await signInWithPopup(auth, provider);
  return res.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error(t('auth.errNotConfigured'));
  const res = await signInWithEmailAndPassword(auth, email.trim(), password);
  return res.user;
}

export async function registerWithEmail(name: string, email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error(t('auth.errNotConfigured'));
  const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (name.trim()) {
    await updateProfile(res.user, { displayName: name.trim() });
  }
  await sendEmailVerification(res.user).catch(() => {});
  return res.user;
}

export async function logoutAccount(): Promise<void> {
  const auth = getFirebaseAuth();
  if (auth) await signOut(auth);
}

export async function sendResetEmail(email: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error(t('auth.errNotConfigured'));
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerification(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error(t('auth.errNoSession'));
  await sendEmailVerification(auth.currentUser);
}

export async function refreshCurrentUser(): Promise<User | null> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) return null;
  await reload(auth.currentUser);
  return auth.currentUser;
}

export async function updateDisplayName(name: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error(t('auth.errNoSession'));
  await updateProfile(auth.currentUser, { displayName: name.trim() });
}

export async function requestEmailChange(newEmail: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error(t('auth.errNoSession'));
  await verifyBeforeUpdateEmail(auth.currentUser, newEmail.trim());
}

export async function changeAccountPassword(newPassword: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error(t('auth.errNoSession'));
  await updatePassword(auth.currentUser, newPassword);
}

export async function reauthenticateUser(password?: string): Promise<void> {
  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!user) throw new Error(t('auth.errNoSession'));
  const hasPassword = user.providerData.some((p) => p.providerId === 'password');
  if (hasPassword) {
    if (!password || !user.email) throw new Error(t('auth.errPasswordRequired'));
    const cred = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, cred);
    return;
  }
  const provider = getGoogleProvider();
  if (!provider) throw new Error(t('auth.errNotConfigured'));
  await reauthenticateWithPopup(user, provider);
}

export async function deleteCurrentFirebaseUser(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) return;
  await deleteUser(auth.currentUser);
}

export { isFirebaseConfigured };
