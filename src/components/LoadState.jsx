import { ApiError } from '../api/client.js';
import { useLanguage } from '../i18n/useLanguage.js';

// What a page shows while its data is on the way, or when it never came.
export default function LoadState({ error }) {
  const { t } = useLanguage();
  if (!error) return <p className="annotation" aria-live="polite">{t('load.loading')}</p>;
  const reason = error instanceof ApiError ? error.message : t('load.offline');
  return <p className="load-error" role="alert">{reason}</p>;
}
