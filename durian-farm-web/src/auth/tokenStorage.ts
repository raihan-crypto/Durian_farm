const TOKEN_KEY = 'durian_web_sanctum_token';

export interface TokenStorage {
  get(): string | null;
  set(token: string): void;
  clear(): void;
}

function resolveSessionStorage(): Storage | null {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    return window.sessionStorage;
  }
  if (typeof globalThis !== 'undefined' && 'sessionStorage' in globalThis) {
    return (globalThis as { sessionStorage?: Storage }).sessionStorage ?? null;
  }
  return null;
}

/**
 * Stores Sanctum Bearer token in sessionStorage (cleared on tab close)
 * rather than persistent localStorage to minimize exposure window.
 */
export const tokenStorage: TokenStorage = {
  get(): string | null {
    return resolveSessionStorage()?.getItem(TOKEN_KEY) ?? null;
  },
  set(token: string): void {
    resolveSessionStorage()?.setItem(TOKEN_KEY, token);
  },
  clear(): void {
    resolveSessionStorage()?.removeItem(TOKEN_KEY);
  },
};
