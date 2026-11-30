import { vi } from 'vitest';

/**
 * A fake API for fetch: routes are "METHOD /path" → body, or (request) → { status, body }.
 * Every call is recorded with its method, path, query, key header and JSON body.
 */
export function fakeApi(routes) {
  const calls = [];
  const fetch = vi.fn(async (url, init = {}) => {
    const { pathname, searchParams } = new URL(url);
    const method = init.method ?? 'GET';
    const call = {
      method, path: pathname, query: searchParams,
      key: init.headers?.['X-Volunteer-Key'] ?? null,
      body: init.body ? JSON.parse(init.body) : null,
    };
    calls.push(call);
    const route = routes[`${method} ${pathname}`];
    const answer = typeof route === 'function' ? route(call) : route && { status: 200, body: route };
    const { status, body } = answer ?? { status: 404, body: { code: 'NOT_FOUND', message: 'Nothing here.' } };
    return { ok: status < 400, status, json: async () => body };
  });
  return { fetch, calls, last: (method, path) => calls.findLast((c) => c.method === method && c.path === path) };
}
