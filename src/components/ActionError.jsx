import { ApiError } from '../api/client.js';
import { useLanguage } from '../i18n/useLanguage.js';

/** Why a write failed: the API's own words, or the offline note. */
export default function ActionError({ error }) {
  const { t } = useLanguage();
  if (!error) return null;
  return <p className="load-error" role="alert">{error instanceof ApiError ? error.message : t('load.offline')}</p>;
}
