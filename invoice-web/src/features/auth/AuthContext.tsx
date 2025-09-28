import React from 'react';
import { auth, onAuthStateChanged } from '../../firebase';

type Ctx = { user: any, ready: boolean };
export const AuthContext = React.createContext<Ctx>({ user: null, ready: false });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<any>(null);
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const token = await u.getIdToken();
        localStorage.setItem('idToken', token);
      } else {
        localStorage.removeItem('idToken');
      }
      setReady(true);
    });
  }, []);
  return <AuthContext.Provider value={{ user, ready }}>{children}</AuthContext.Provider>;
}

export function useAuthState() { return React.useContext(AuthContext); }
