/**
 * Looks up a dotted key ("nav.missions") and fills its {placeholders}.
 * A missing string shows the key itself, so the gap is visible on the page.
 * @param {object} strings the language file
 * @param {string} key dotted path
 * @param {Record<string, string|number>} [vars] placeholder values
 * @returns {string}
 */
export function translate(strings, key, vars = {}) {
  const found = key.split('.').reduce((node, part) => node?.[part], strings);
  if (typeof found !== 'string') return key;
  return found.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}
