/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { RegisterPayload } from '../services/api';
import { loginUser, registerUser } from '../services/api';
import { clearStoredSession, getStoredSession, storeSession } from '../services/session';
import type { Role, User } from '../types';

type AuthSession = { token: string; user: User };

interface AuthContextValue {
  session: AuthSession | null;
  user: User | null;
  role: Role | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSession(getStoredSession());
  }, []);

  async function login(email: string, password: string) {
    setLoading(true);
    try {
      const auth = await loginUser(email, password);
      setSession(auth);
      storeSession(auth);
    } finally {
      setLoading(false);
    }
  }

  async function register(payload: RegisterPayload) {
    setLoading(true);
    try {
      const auth = await registerUser(payload);
      setSession(auth);
      storeSession(auth);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setSession(null);
    clearStoredSession();
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user || null,
      role: session?.user?.role || null,
      loading,
      login,
      register,
      logout,
    }),
    [loading, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
