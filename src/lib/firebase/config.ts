function readPublicEnv(key: string): string {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return (metaEnv?.[key] ?? '').trim();
}

export const firebaseConfig = {
  apiKey: readPublicEnv('PUBLIC_FIREBASE_API_KEY'),
  authDomain: readPublicEnv('PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: readPublicEnv('PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: readPublicEnv('PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readPublicEnv('PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readPublicEnv('PUBLIC_FIREBASE_APP_ID'),
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
