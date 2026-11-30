import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useFilters } from '../hooks/useFilters.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { LANGUAGES } from '../constants.js';
import FilterSelect from '../components/FilterSelect.jsx';
import LoadState from '../components/LoadState.jsx';

export default function ProjectsPage() {
  const { t } = useLanguage();
  const { params, query, setFilter } = useFilters(['category', 'language']);
  const projects = useApi(`/projects${query}`);
  const categories = useApi('/categories');

  const categoryOptions = (categories.data ?? []).map(({ name }) => ({ value: name, label: name }));
  const languageOptions = LANGUAGES.map((code) => ({ value: code, label: t(`languages.${code}`) }));

  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">{t('pages.projects.title')}</h1>
      <p className="lead-text">{t('pages.projects.lead')}</p>
      <div className="filters">
        <FilterSelect name="category" label={t('filters.category')} options={categoryOptions} params={params} onChange={setFilter} />
        <FilterSelect name="language" label={t('filters.language')} options={languageOptions} params={params} onChange={setFilter} />
      </div>
      {!projects.data ? <LoadState error={projects.error} /> : <ProjectList projects={projects.data.data} />}
    </section>
  );
}

function ProjectList({ projects }) {
  const { t } = useLanguage();
  if (projects.length === 0) return <p className="annotation">{t('projects.none')}</p>;
  return (
    <ul className="project-list">
      {projects.map((p) => (
        <li key={p.id} className="project-row">
          <p className="chart-label">{p.category} · {t(`licenses.${p.license}`)} · {t(`languages.${p.language}`)}</p>
          <h2 className="project-title"><Link to={`/projects/${p.id}`}>{p.title}</Link></h2>
          <p>{p.pitch}</p>
          <p className="annotation">
            {t('projects.captain')} <span className="person">{p.captain}</span>
            {' · '}{t('projects.open', { count: p.openMissions })}
          </p>
        </li>
      ))}
    </ul>
  );
}
