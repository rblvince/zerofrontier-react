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
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<unknown>} the parsed JSON body
 */
export async function apiGet(path, { signal } = {}) {
  const res = await fetch(`${API_URL}${path}`, { signal });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.code ?? 'UNKNOWN', body?.message ?? `Request failed (${res.status}).`);
  }
  return body;
}
