/**
 * A link that may leave the site: https only. Other schemes (http, javascript:, data:) never become a link.
 * @param {string|null|undefined} url
 * @returns {boolean}
 */
export function isWebUrl(url) {
  try {
    return new URL(url ?? '').protocol === 'https:';
  } catch {
    return false;
  }
}
