// The one door to the Zero Frontier API (SPEC §5). Errors keep the API's own { code, message }.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  /**
   * @param {number} status HTTP status
   * @param {string} code the API's error code, or UNKNOWN
   * @param {string} message readable reason
   */
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * @param {string} path API path with its query, e.g. "/missions?size=S"
 * @param {{ signal?: AbortSignal, key?: string|null }} [options]
 * @returns {Promise<unknown>} the parsed JSON body
 */
export function apiGet(path, { signal, key } = {}) {
  return request('GET', path, { signal, key });
}

/**
 * A write: JSON body, volunteer key in X-Volunteer-Key (SPEC §5).
 * @param {'POST'|'PATCH'|'PUT'} method
 * @param {string} path
 * @param {{ body?: object, key?: string|null }} [options]
 * @returns {Promise<unknown>}
 */
export function apiSend(method, path, { body, key } = {}) {
  return request(method, path, { body, key });
}

async function request(method, path, { signal, key, body }) {
  const headers = {
    ...(body && { 'Content-Type': 'application/json' }),
    ...(key && { 'X-Volunteer-Key': key }),
  };
  const res = await fetch(`${API_URL}${path}`, { method, headers, signal, body: body && JSON.stringify(body) });
  const parsed = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, parsed?.code ?? 'UNKNOWN', parsed?.message ?? `Request failed (${res.status}).`);
  }
  return parsed;
}
