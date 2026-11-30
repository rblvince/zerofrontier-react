import { useLanguage } from '../i18n/useLanguage.js';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="container d-flex flex-wrap justify-content-between gap-2">
        <span className="annotation">{t('footer.line')}</span>
        <span className="chart-label">{t('footer.sheet')}</span>
      </div>
    </footer>
  );
}
