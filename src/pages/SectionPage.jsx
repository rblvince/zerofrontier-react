import { useParams } from 'react-router-dom';
import { useLanguage } from '../i18n/useLanguage.js';

// One placeholder for every page of f9: title and purpose now, content from f10.
export default function SectionPage({ page }) {
  const { t } = useLanguage();
  const params = useParams();
  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">{t(`pages.${page}.title`)}</h1>
      <p className="lead-text">{t(`pages.${page}.lead`, params)}</p>
      <p className="annotation">{t('soon')}</p>
    </section>
  );
}
