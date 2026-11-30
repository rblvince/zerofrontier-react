// localStorage can be missing or refuse (private windows, blocked site data): never let that break a page.

/** @param {string} name @returns {string|null} */
export function readItem(name) {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}

/**
 * @param {string} name
 * @param {string|null} value null removes it
 * @returns {boolean} whether the browser kept it, so the page can say when it will not remember
 */
export function writeItem(name, value) {
  try {
    if (value === null) localStorage.removeItem(name);
    else localStorage.setItem(name, value);
    return true;
  } catch {
    return false;
  }
}
