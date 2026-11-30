import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/useLanguage.js';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <section aria-labelledby="not-found-title">
      <h1 id="not-found-title" className="page-title">{t('notFound.title')}</h1>
      <p className="lead-text">{t('notFound.lead')}</p>
      <Link to="/">{t('notFound.back')}</Link>
    </section>
  );
}
