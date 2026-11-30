import { isWebUrl } from '../lib/webUrl.js';

// A link out of the site: only https, always in a new tab without an opener.
export default function ExternalLink({ href, children }) {
  if (!isWebUrl(href)) return null;
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
