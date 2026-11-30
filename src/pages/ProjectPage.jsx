import { useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useLanguage } from '../i18n/useLanguage.js';
import LoadState from '../components/LoadState.jsx';
import MissionCard from '../components/MissionCard.jsx';

// Only links the API checked as http(s) reach an href; anything else is shown as text.
const isWebUrl = (url) => /^https?:\/\//i.test(url ?? '');

export default function ProjectPage() {
  const { t } = useLanguage();
  const { id } = useParams();
  const { data: project, error } = useApi(`/projects/${id}`);

  if (!project) {
    return (
      <section aria-labelledby="page-title">
        <h1 id="page-title" className="page-title">{t('pages.project.title')}</h1>
        <LoadState error={error} />
      </section>
    );
  }

  return (
    <section aria-labelledby="page-title">
      <p className="chart-label">{project.category.name} · {t(`licenses.${project.license}`)} · {t(`languages.${project.language}`)}</p>
      <h1 id="page-title" className="page-title">{project.title}</h1>
      <p className="lead-text">{project.pitch}</p>
      <p>{project.description}</p>
      <p className="annotation">
        {t('projects.captain')} <span className="person">{project.captain.nickname}</span>
        {isWebUrl(project.homeUrl) && (
          <>{' · '}<a href={project.homeUrl} target="_blank" rel="noopener noreferrer">{t('project.home')}</a></>
        )}
      </p>
      <Board id={id} />
      <Credits id={id} />
    </section>
  );
}

function Board({ id }) {
  const { t } = useLanguage();
  const { data: missions, error } = useApi(`/projects/${id}/missions`);
  return (
    <section aria-labelledby="board-title" className="project-section">
      <h2 id="board-title" className="section-title">{t('project.board')}</h2>
      {!missions ? <LoadState error={error} /> : (
        <div className="mission-grid">
          {missions.map((m) => <MissionCard key={m.id} mission={m} />)}
        </div>
      )}
    </section>
  );
}

function Credits({ id }) {
  const { t } = useLanguage();
  const { data: credits, error } = useApi(`/projects/${id}/credits`);
  const roles = Object.entries(credits ?? {});
  return (
    <section aria-labelledby="credits-title" className="project-section">
      <h2 id="credits-title" className="section-title">{t('project.credits')}</h2>
      {!credits && <LoadState error={error} />}
      {credits && roles.length === 0 && <p className="annotation">{t('project.noCredits')}</p>}
      {roles.length > 0 && (
        <dl className="credits">
          {roles.map(([role, names]) => (
            <div key={role}>
              <dt className="chart-label">{role}</dt>
              <dd className="person">{names.join(', ')}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
