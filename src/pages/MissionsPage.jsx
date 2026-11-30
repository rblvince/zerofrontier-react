import { useApi } from '../hooks/useApi.js';
import { useFilters } from '../hooks/useFilters.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { ROLES, SIZES } from '../constants.js';
import FilterSelect from '../components/FilterSelect.jsx';
import LoadState from '../components/LoadState.jsx';
import MissionCard from '../components/MissionCard.jsx';
import MissionActions from '../components/MissionActions.jsx';
import KeyHint from '../components/KeyHint.jsx';
import { lockedUntil } from '../missions/lockedUntil.js';
import { useMe } from '../key/useMe.js';

const asOptions = (values) => values.map((value) => ({ value, label: value }));

export default function MissionsPage() {
  const { t } = useLanguage();
  const { params, query, setFilter } = useFilters(['role', 'size']);
  const { data, error, reload } = useApi(`/missions${query}`);

  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">{t('pages.missions.title')}</h1>
      <p className="lead-text">{t('pages.missions.lead')}</p>
      <div className="filters">
        <FilterSelect name="role" label={t('filters.role')} options={asOptions(ROLES)} params={params} onChange={setFilter} />
        <FilterSelect name="size" label={t('filters.size')} options={asOptions(SIZES)} params={params} onChange={setFilter} />
      </div>
      {!data ? <LoadState error={error} /> : <MissionList missions={data.data} total={data.meta.total} onChange={reload} />}
    </section>
  );
}

function MissionList({ missions, total, onChange }) {
  const { t } = useLanguage();
  const { key, me, isKeyRejected } = useMe();
  if (missions.length === 0) return <p className="annotation">{t('missions.none')}</p>;
  return (
    <>
      <p className="chart-label">{t('missions.count', { total })}</p>
      <KeyHint hasKey={Boolean(key)} isKeyRejected={isKeyRejected} />
      <div className="mission-grid">
        {missions.map((m) => (
          <MissionCard key={m.id} mission={m} showProject isLocked={lockedUntil(m.size, me) !== null}>
            <MissionActions mission={m} license={m.project.license} me={me} volunteerKey={key} onChange={onChange} />
          </MissionCard>
        ))}
      </div>
    </>
  );
}
