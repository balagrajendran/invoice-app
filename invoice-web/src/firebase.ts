import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, onIdTokenChanged, signOut } from 'firebase/auth';

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export { onAuthStateChanged, signOut };

// keep token fresh in localStorage (handy for debugging)
onIdTokenChanged(auth, async (u) => {
  const t = u ? await u.getIdToken() : null;
  if (t) localStorage.setItem('idToken', t);
  else localStorage.removeItem('idToken');
});
