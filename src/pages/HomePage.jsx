import { Link } from 'react-router-dom';
import AtollChart from '../components/AtollChart.jsx';
import { useLanguage } from '../i18n/useLanguage.js';

export default function HomePage() {
  const { t } = useLanguage();
  return (
    <section className="home" aria-labelledby="home-title">
      <figure className="home-chart">
        <AtollChart label={t('home.atoll')} />
        <figcaption className="home-chart-caption">
          <span className="chart-label">{t('brand.name')}</span>
          <span className="annotation">{t('footer.line')}</span>
        </figcaption>
      </figure>
      <div className="home-text">
        <p className="chart-label">{t('footer.sheet')}</p>
        <h1 id="home-title" className="display-title">{t('home.motto')}</h1>
        <p className="lead-text">{t('home.lead')}</p>
        <Link to="/missions" className="chart-button">{t('home.cta')}</Link>
      </div>
    </section>
  );
}
