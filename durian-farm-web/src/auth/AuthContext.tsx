import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { apiClient } from '../api/client';
import { createAuthSession } from './authSession';
import { tokenStorage } from './tokenStorage';
import type { ApiUser, RegisterRequestPayload } from '../types/api';

interface AuthState {
  user: ApiUser | null;
  roles: string[];
  permissions: string[];
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterRequestPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useMemo(() => createAuthSession(apiClient, tokenStorage), []);
  const snapshot = useSyncExternalStore(
    (onStoreChange) => session.subscribe(onStoreChange),
    () => session.getSnapshot(),
  );

  useEffect(() => {
    const unsubscribeUnauthorized = session.start();
    void session.restoreSession();
    return unsubscribeUnauthorized;
  }, [session]);

  const login = useCallback(
    (email: string, password: string) => session.login(email, password),
    [session],
  );

  const register = useCallback(
    (payload: RegisterRequestPayload) => session.register(payload),
    [session],
  );

  const logout = useCallback(() => session.logout(), [session]);

  const value = useMemo<AuthState>(
    () => ({
      user: snapshot.user,
      roles: snapshot.roles,
      permissions: snapshot.permissions,
      loading: snapshot.loading,
      login,
      register,
      logout,
    }),
    [snapshot, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
