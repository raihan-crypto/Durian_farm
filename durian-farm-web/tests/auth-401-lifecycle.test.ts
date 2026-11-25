import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError, createApiClient } from '../src/api/client';
import { createAuthSession } from '../src/auth/authSession';
import type { TokenStorage } from '../src/auth/tokenStorage';
import type { ApiUser, LoginPayload, MePayload } from '../src/types/api';

function createMemoryStorage(initialToken: string | null = null): TokenStorage & { clearCount: number } {
  let value = initialToken;
  return {
    clearCount: 0,
    get() {
      return value;
    },
    set(token: string) {
      value = token;
    },
    clear() {
      this.clearCount += 1;
      value = null;
    },
  };
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const sampleUser: ApiUser = {
  id: 'usr-1',
  name: 'Admin Kebun',
  email: 'admin@durian.test',
  is_active: true,
};

const sampleLoginPayload: LoginPayload = {
  token: 'sanctum-token-123',
  token_type: 'Bearer',
  user: sampleUser,
  roles: ['admin'],
  permissions: ['dashboard.view'],
};

const sampleMePayload: MePayload = {
  user: sampleUser,
  roles: ['admin'],
  permissions: ['dashboard.view'],
  is_farmer: false,
};

test('preserves agreed API endpoints and payloads', async () => {
  const calls: Array<{ url: string; method: string; auth: string | null; body: string | null }> = [];
  const storage = createMemoryStorage();

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async (input, init) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      calls.push({
        url,
        method: init?.method ?? 'GET',
        auth: headers.get('Authorization'),
        body: typeof init?.body === 'string' ? init.body : null,
      });

      if (url.endsWith('/api/v1/auth/login')) {
        return jsonResponse(200, { success: true, message: 'ok', data: sampleLoginPayload });
      }
      if (url.endsWith('/api/v1/auth/me')) {
        return jsonResponse(200, { success: true, message: 'ok', data: sampleMePayload });
      }
      if (url.endsWith('/api/v1/dashboard/summary')) {
        return jsonResponse(200, { success: true, message: 'ok', data: { totals: { trees: 42 } } });
      }
      return jsonResponse(200, { success: true, message: 'ok' });
    },
  });

  const loginRes = await client.login('admin@durian.test', 'secret');
  storage.set(loginRes.token);
  await client.me();
  await client.dashboardSummary();
  await client.logout();

  assert.deepEqual(calls, [
    {
      url: 'http://api.test/api/v1/auth/login',
      method: 'POST',
      auth: null,
      body: JSON.stringify({
        email: 'admin@durian.test',
        password: 'secret',
        device_name: 'durian-farm-web',
      }),
    },
    {
      url: 'http://api.test/api/v1/auth/me',
      method: 'GET',
      auth: 'Bearer sanctum-token-123',
      body: null,
    },
    {
      url: 'http://api.test/api/v1/dashboard/summary',
      method: 'GET',
      auth: 'Bearer sanctum-token-123',
      body: null,
    },
    {
      url: 'http://api.test/api/v1/auth/logout',
      method: 'POST',
      auth: 'Bearer sanctum-token-123',
      body: null,
    },
  ]);
});

test('401 on authenticated API call clears token deterministically and resets AuthSession without calling logout', async () => {
  const storage = createMemoryStorage('expired-token');
  const requestedUrls: string[] = [];
  let tokenObservedInsideUnauthorized: string | null = 'not-called';

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async (input) => {
      const url = String(input);
      requestedUrls.push(url);
      if (url.endsWith('/api/v1/auth/me')) {
        return jsonResponse(200, { success: true, message: 'ok', data: sampleMePayload });
      }
      if (url.endsWith('/api/v1/dashboard/summary')) {
        return jsonResponse(401, { success: false, message: 'Unauthenticated.' });
      }
      return jsonResponse(200, { success: true, message: 'ok' });
    },
  });

  const session = createAuthSession(client, storage);
  const stop = session.start();
  const unsubObserver = client.onUnauthorized(() => {
    tokenObservedInsideUnauthorized = storage.get();
  });

  await session.restoreSession();
  assert.equal(session.getSnapshot().user?.email, 'admin@durian.test');
  assert.deepEqual(session.getSnapshot().roles, ['admin']);

  await assert.rejects(
    () => client.dashboardSummary(),
    (err: unknown) => err instanceof ApiError && err.status === 401,
  );

  // Token must be cleared BEFORE unauthorized callbacks run
  assert.equal(tokenObservedInsideUnauthorized, null);
  assert.equal(storage.get(), null);

  // AuthSession must be cleared so AppRouter redirects to LoginPage
  assert.deepEqual(session.getSnapshot(), {
    user: null,
    roles: [],
    permissions: [],
    loading: false,
  });

  // Must NOT call /api/v1/auth/logout in response to 401
  assert.equal(requestedUrls.some((u) => u.endsWith('/api/v1/auth/logout')), false);

  unsubObserver();
  stop();
});

test('401 on login (unauthenticated endpoint) does not fire unauthorized callback', async () => {
  const storage = createMemoryStorage();
  let unauthorizedCalls = 0;

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async () => jsonResponse(401, { success: false, message: 'Kredensial tidak valid.' }),
  });

  const unsub = client.onUnauthorized(() => {
    unauthorizedCalls += 1;
  });

  await assert.rejects(
    () => client.login('wrong@durian.test', 'bad-pass'),
    (err: unknown) =>
      err instanceof ApiError && err.status === 401 && err.message === 'Kredensial tidak valid.',
  );

  assert.equal(unauthorizedCalls, 0);
  unsub();
});

test('401 on restoreSession clears token and resets auth state', async () => {
  const storage = createMemoryStorage('stale-token');

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async () => jsonResponse(401, { success: false, message: 'Unauthenticated.' }),
  });

  const session = createAuthSession(client, storage);
  const stop = session.start();

  await session.restoreSession();

  assert.equal(storage.get(), null);
  assert.deepEqual(session.getSnapshot(), {
    user: null,
    roles: [],
    permissions: [],
    loading: false,
  });

  stop();
});

test('401 on explicit logout clears state cleanly without triggering logout loop', async () => {
  const storage = createMemoryStorage('token-abc');
  let logoutRequests = 0;

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async (input) => {
      const url = String(input);
      if (url.endsWith('/api/v1/auth/me')) {
        return jsonResponse(200, { success: true, message: 'ok', data: sampleMePayload });
      }
      if (url.endsWith('/api/v1/auth/logout')) {
        logoutRequests += 1;
        return jsonResponse(401, { success: false, message: 'Token already revoked.' });
      }
      return jsonResponse(200, { success: true, message: 'ok' });
    },
  });

  const session = createAuthSession(client, storage);
  const stop = session.start();
  await session.restoreSession();
  assert.ok(session.getSnapshot().user);

  await session.logout();

  assert.equal(logoutRequests, 1);
  assert.equal(storage.get(), null);
  assert.deepEqual(session.getSnapshot(), {
    user: null,
    roles: [],
    permissions: [],
    loading: false,
  });

  stop();
});

test('concurrent 401 responses clear state once without loops or redundant notifications', async () => {
  const storage = createMemoryStorage('token-concurrent');
  let stateNotificationsAfterAuth = 0;

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async (input) => {
      const url = String(input);
      if (url.endsWith('/api/v1/auth/me')) {
        return jsonResponse(200, { success: true, message: 'ok', data: sampleMePayload });
      }
      return jsonResponse(401, { success: false, message: 'Unauthenticated.' });
    },
  });

  const session = createAuthSession(client, storage);
  const stop = session.start();
  await session.restoreSession();

  const unsub = session.subscribe(() => {
    stateNotificationsAfterAuth += 1;
  });

  const results = await Promise.allSettled([
    client.dashboardSummary(),
    client.dashboardSummary(),
    client.dashboardSummary(),
  ]);

  assert.equal(results.every((r) => r.status === 'rejected'), true);
  assert.equal(stateNotificationsAfterAuth, 1);
  assert.equal(storage.get(), null);
  assert.equal(session.getSnapshot().user, null);

  unsub();
  stop();
});

test('stale in-flight restoreSession response is ignored if 401 cleared session in the meantime', async () => {
  const storage = createMemoryStorage('token-race');
  let resolveMe!: (res: Response) => void;

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async (input) => {
      const url = String(input);
      if (url.endsWith('/api/v1/auth/me')) {
        return new Promise<Response>((resolve) => {
          resolveMe = resolve;
        });
      }
      return jsonResponse(401, { success: false, message: 'Unauthenticated.' });
    },
  });

  const session = createAuthSession(client, storage);
  const stop = session.start();

  const restorePromise = session.restoreSession();

  // Trigger a 401 while /me is still in flight
  await assert.rejects(() => client.dashboardSummary());
  assert.equal(storage.get(), null);
  assert.equal(session.getSnapshot().user, null);

  // Now the stale /me resolves with old user data
  resolveMe(jsonResponse(200, { success: true, message: 'ok', data: sampleMePayload }));
  await restorePromise;

  // State must remain cleared (no stale user restored)
  assert.equal(storage.get(), null);
  assert.deepEqual(session.getSnapshot(), {
    user: null,
    roles: [],
    permissions: [],
    loading: false,
  });

  stop();
});

test('non-401 errors (403, 500, network) do not clear token or trigger unauthorized logout', async () => {
  const storage = createMemoryStorage('valid-token');
  let unauthorizedCount = 0;
  let mode: '403' | '500' | 'network' = '403';

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async () => {
      if (mode === '403') return jsonResponse(403, { success: false, message: 'Forbidden' });
      if (mode === '500') return jsonResponse(500, { success: false, message: 'Server error' });
      throw new TypeError('Network failure');
    },
  });

  const unsub = client.onUnauthorized(() => {
    unauthorizedCount += 1;
  });

  await assert.rejects(() => client.dashboardSummary(), (e: unknown) => e instanceof ApiError && e.status === 403);
  mode = '500';
  await assert.rejects(() => client.dashboardSummary(), (e: unknown) => e instanceof ApiError && e.status === 500);
  mode = 'network';
  await assert.rejects(() => client.dashboardSummary(), (e: unknown) => e instanceof ApiError && e.status === 0);

  assert.equal(unauthorizedCount, 0);
  assert.equal(storage.get(), 'valid-token');
  unsub();
});

test('user can log in again cleanly after a 401 session expiration', async () => {
  const storage = createMemoryStorage('old-token');

  const client = createApiClient({
    baseUrl: 'http://api.test',
    storage,
    fetchImpl: async (input) => {
      const url = String(input);
      if (url.endsWith('/api/v1/dashboard/summary')) {
        return jsonResponse(401, { success: false, message: 'Expired' });
      }
      if (url.endsWith('/api/v1/auth/login')) {
        return jsonResponse(200, { success: true, message: 'ok', data: sampleLoginPayload });
      }
      return jsonResponse(200, { success: true, message: 'ok', data: sampleMePayload });
    },
  });

  const session = createAuthSession(client, storage);
  const stop = session.start();
  await session.restoreSession();
  assert.equal(session.getSnapshot().user?.id, 'usr-1');

  await assert.rejects(() => client.dashboardSummary());
  assert.equal(session.getSnapshot().user, null);
  assert.equal(storage.get(), null);

  await session.login('admin@durian.test', 'secret');
  assert.equal(storage.get(), 'sanctum-token-123');
  assert.equal(session.getSnapshot().user?.id, 'usr-1');
  assert.deepEqual(session.getSnapshot().roles, ['admin']);

  stop();
});
