import { ApiError, type ApiClient } from '../api/client';
import type { TokenStorage } from './tokenStorage';
import type { ApiUser, RegisterRequestPayload } from '../types/api';

export interface AuthSnapshot {
  user: ApiUser | null;
  roles: string[];
  permissions: string[];
  loading: boolean;
}

export type AuthSnapshotListener = (snapshot: AuthSnapshot) => void;

export interface AuthSession {
  getSnapshot(): AuthSnapshot;
  subscribe(listener: AuthSnapshotListener): () => void;
  start(): () => void;
  restoreSession(): Promise<void>;
  login(email: string, password: string): Promise<void>;
  register(payload: RegisterRequestPayload): Promise<void>;
  logout(): Promise<void>;
  clearState(): void;
}

export function createAuthSession(client: ApiClient, storage: TokenStorage): AuthSession {
  let snapshot: AuthSnapshot = {
    user: null,
    roles: [],
    permissions: [],
    loading: true,
  };
  let sessionVersion = 0;
  let isLoggingOut = false;
  const listeners = new Set<AuthSnapshotListener>();

  function setSnapshot(next: AuthSnapshot): void {
    snapshot = next;
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  }

  function clearState(): void {
    sessionVersion += 1;
    storage.clear();
    if (
      snapshot.user === null &&
      snapshot.roles.length === 0 &&
      snapshot.permissions.length === 0 &&
      snapshot.loading === false
    ) {
      return;
    }
    setSnapshot({
      user: null,
      roles: [],
      permissions: [],
      loading: false,
    });
  }

  return {
    getSnapshot(): AuthSnapshot {
      return snapshot;
    },

    subscribe(listener: AuthSnapshotListener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    start(): () => void {
      return client.onUnauthorized(() => {
        clearState();
      });
    },

    async restoreSession(): Promise<void> {
      const version = ++sessionVersion;
      const token = storage.get();
      if (!token) {
        if (snapshot.loading || snapshot.user !== null) {
          setSnapshot({
            user: null,
            roles: [],
            permissions: [],
            loading: false,
          });
        }
        return;
      }

      try {
        const res = await client.me();
        if (version !== sessionVersion) {
          return;
        }
        setSnapshot({
          user: res.user,
          roles: res.roles,
          permissions: res.permissions,
          loading: false,
        });
      } catch {
        if (version !== sessionVersion) {
          return;
        }
        clearState();
      }
    },

    async login(email: string, password: string): Promise<void> {
      const version = ++sessionVersion;
      const res = await client.login(email, password);
      if (version !== sessionVersion) {
        return;
      }
      storage.set(res.token);
      setSnapshot({
        user: res.user,
        roles: res.roles,
        permissions: res.permissions,
        loading: false,
      });
    },

    async register(payload: RegisterRequestPayload): Promise<void> {
      const version = ++sessionVersion;
      const res = await client.register(payload);
      if (version !== sessionVersion) {
        return;
      }
      storage.set(res.token);
      setSnapshot({
        user: res.user,
        roles: res.roles,
        permissions: res.permissions,
        loading: false,
      });
    },

    async logout(): Promise<void> {
      if (isLoggingOut) {
        return;
      }
      isLoggingOut = true;
      sessionVersion += 1;
      try {
        await client.logout();
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 401)) {
          // Proceed with local token cleanup even when offline or server fails
        }
      } finally {
        isLoggingOut = false;
        clearState();
      }
    },

    clearState,
  };
}
