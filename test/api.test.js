import { describe, it, expect, vi, afterEach } from 'vitest';
import { apiGet, ApiError } from '../src/api/client.js';

afterEach(() => vi.unstubAllGlobals());

const respond = (status, body) => vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });

describe('apiGet', () => {
  it('reads JSON from the API base url', async () => {
    const fetch = respond(200, { data: [] });
    vi.stubGlobal('fetch', fetch);
    await expect(apiGet('/projects')).resolves.toEqual({ data: [] });
    expect(fetch.mock.calls[0][0]).toMatch(/\/projects$/);
  });

  it('turns an error envelope into an ApiError with its code', async () => {
    vi.stubGlobal('fetch', respond(404, { code: 'NOT_FOUND', message: 'No such project.' }));
    const error = await apiGet('/projects/99').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, code: 'NOT_FOUND' });
  });

  it('a body that is not JSON still fails cleanly', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => { throw new SyntaxError('x'); } }));
    await expect(apiGet('/projects')).rejects.toMatchObject({ status: 502, code: 'UNKNOWN' });
  });
});
