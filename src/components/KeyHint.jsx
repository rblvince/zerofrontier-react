import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/useLanguage.js';

/** Where to go when the board cannot act for the viewer: no key yet, or one the API refused. */
export default function KeyHint({ hasKey, isKeyRejected }) {
  const { t } = useLanguage();
  if (hasKey && !isKeyRejected) return null;
  return <p><Link to="/me">{t(isKeyRejected ? 'key.invalidHint' : 'key.takeHint')}</Link></p>;
}
