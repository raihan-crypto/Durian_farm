import { env } from '../config/env';
import { tokenStorage, type TokenStorage } from '../auth/tokenStorage';
import type { ApiEnvelope, DashboardSummary, LoginPayload, MePayload } from '../types/api';

export class ApiError extends Error {
  status: number;
  validationErrors?: Record<string, string[]>;

  constructor(message: string, status: number, validationErrors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

export type UnauthorizedListener = () => void;

export interface ApiClientOptions {
  baseUrl?: string;
  storage?: TokenStorage;
  fetchImpl?: typeof fetch;
}

export interface ApiClient {
  onUnauthorized(listener: UnauthorizedListener): () => void;
  login(email: string, password: string): Promise<LoginPayload>;
  me(): Promise<MePayload>;
  logout(): Promise<void>;
  dashboardSummary(): Promise<DashboardSummary>;
}

export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  const baseUrl = (options.baseUrl ?? env.apiBaseUrl).replace(/\/+$/, '');
  const storage = options.storage ?? tokenStorage;
  const fetchImpl = options.fetchImpl ?? fetch;
  const unauthorizedListeners = new Set<UnauthorizedListener>();
  let isNotifyingUnauthorized = false;

  function notifyUnauthorized(): void {
    if (isNotifyingUnauthorized) {
      return;
    }
    isNotifyingUnauthorized = true;
    try {
      for (const listener of Array.from(unauthorizedListeners)) {
        listener();
      }
    } finally {
      isNotifyingUnauthorized = false;
    }
  }

  async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (auth) {
      const token = storage.get();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    let response: Response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, { ...init, headers });
    } catch {
      throw new ApiError('Tidak dapat terhubung ke server API. Periksa koneksi dan URL server.', 0);
    }

    let body: ApiEnvelope<T> | null = null;
    try {
      body = (await response.json()) as ApiEnvelope<T>;
    } catch {
      body = null;
    }

    if (!response.ok) {
      if (response.status === 401 && auth) {
        storage.clear();
        notifyUnauthorized();
      }
      const msg = body?.message || `Permintaan gagal dengan kode HTTP ${response.status}`;
      throw new ApiError(msg, response.status, body?.errors);
    }

    return (body?.data as T) ?? (undefined as T);
  }

  return {
    onUnauthorized(listener: UnauthorizedListener): () => void {
      unauthorizedListeners.add(listener);
      return () => {
        unauthorizedListeners.delete(listener);
      };
    },

    login(email: string, password: string): Promise<LoginPayload> {
      return request<LoginPayload>(
        '/api/v1/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password, device_name: 'durian-farm-web' }),
        },
        false,
      );
    },

    me(): Promise<MePayload> {
      return request<MePayload>('/api/v1/auth/me', { method: 'GET' }, true);
    },

    logout(): Promise<void> {
      return request<void>('/api/v1/auth/logout', { method: 'POST' }, true);
    },

    dashboardSummary(): Promise<DashboardSummary> {
      return request<DashboardSummary>('/api/v1/dashboard/summary', { method: 'GET' }, true);
    },
  };
}

export const apiClient = createApiClient();
