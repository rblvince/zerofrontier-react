import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/useLanguage.js';

export default function HomePage() {
  const { t } = useLanguage();
  return (
    <section className="home" aria-labelledby="home-title">
      <h1 id="home-title" className="display-title">{t('home.motto')}</h1>
      <p className="lead-text">{t('home.lead')}</p>
      <Link to="/missions" className="chart-button">{t('home.cta')}</Link>
    </section>
  );
}
