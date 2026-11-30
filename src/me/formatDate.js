/** A short date in the page's language: "2 Dec". Empty when there is none. */
export function formatDate(iso, lang) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(lang, { day: 'numeric', month: 'short' });
}
