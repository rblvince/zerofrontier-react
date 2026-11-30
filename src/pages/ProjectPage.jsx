import { useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useLanguage } from '../i18n/useLanguage.js';
import LoadState from '../components/LoadState.jsx';
import MissionCard from '../components/MissionCard.jsx';
import MissionActions from '../components/MissionActions.jsx';
import KeyHint from '../components/KeyHint.jsx';
import { lockedUntil } from '../missions/lockedUntil.js';
import ExternalLink from '../components/ExternalLink.jsx';
import { useMe } from '../key/useMe.js';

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
        {project.homeUrl && <>{' · '}<ExternalLink href={project.homeUrl}>{t('project.home')}</ExternalLink></>}
      </p>
      <Board id={id} project={project} />
      <Credits id={id} />
    </section>
  );
}

function Board({ id, project }) {
  const { t } = useLanguage();
  const { key, me, isKeyRejected } = useMe();
  const { data: missions, error, reload } = useApi(`/projects/${id}/missions`, { key });
  const isCaptain = Boolean(me) && me.id === project.captain?.id;
  return (
    <section aria-labelledby="board-title" className="project-section">
      <h2 id="board-title" className="section-title">{t('project.board')}</h2>
      <KeyHint hasKey={Boolean(key)} isKeyRejected={isKeyRejected} />
      {!missions ? <LoadState error={error} /> : (
        <div className="mission-grid">
          {missions.map((m) => (
            <MissionCard key={m.id} mission={m} isLocked={m.status === 'OPEN' && lockedUntil(m.size, me) !== null}>
              <MissionActions
                mission={m} license={project.license} me={me} volunteerKey={key} isCaptain={isCaptain} onChange={reload}
              />
            </MissionCard>
          ))}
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
