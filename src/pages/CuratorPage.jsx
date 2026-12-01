import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { useKey } from '../key/useKey.js';
import { REVIEW_FALLBACK_DAYS } from '../constants.js';
import DeskSection from '../components/DeskSection.jsx';
import LoadState from '../components/LoadState.jsx';
import UnpublishedItem from '../curator/UnpublishedItem.jsx';
import OrphanedReview from '../curator/OrphanedReview.jsx';

/** /curator (SPEC §6): projects to publish, reviews waiting too long, captain handover. The API decides who enters. */
export default function CuratorPage() {
  const { t } = useLanguage();
  const { key } = useKey();

  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">{t('pages.curator.title')}</h1>
      <p className="lead-text">{t('pages.curator.lead')}</p>
      {key ? <CuratorDesk volunteerKey={key} /> : <p><Link to="/me">{t('curator.keyHint')}</Link></p>}
    </section>
  );
}

function CuratorDesk({ volunteerKey }) {
  const { t } = useLanguage();
  const { data: desk, error, reload } = useApi('/curator', { key: volunteerKey });
  if (!desk) return <LoadState error={error} />;

  return (
    <>
      <DeskSection title={t('curator.unpublished')} empty={desk.unpublished.length === 0 && t('curator.noUnpublished')}>
        <div className="mission-grid">
          {desk.unpublished.map((p) => <UnpublishedItem key={p.id} project={p} volunteerKey={volunteerKey} onDone={reload} />)}
        </div>
      </DeskSection>
      <DeskSection title={t('curator.orphans', { days: REVIEW_FALLBACK_DAYS })}
        empty={desk.orphanedReviews.length === 0 && t('curator.noOrphans', { days: REVIEW_FALLBACK_DAYS })}>
        <div className="mission-grid">
          {desk.orphanedReviews.map((m) => (
            <OrphanedReview key={m.id} mission={m} trusted={desk.trusted} volunteerKey={volunteerKey} onDone={reload} />
          ))}
        </div>
      </DeskSection>
    </>
  );
}
