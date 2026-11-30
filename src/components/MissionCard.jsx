import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/useLanguage.js';

/**
 * One square of the map: a mission, with its project when shown outside it.
 * `children` holds what the viewer can do with it; a locked square is greyed (SPEC §6).
 */
export default function MissionCard({ mission, showProject = false, isLocked = false, children }) {
  const { t } = useLanguage();
  const titleId = `mission-${mission.id}`;
  return (
    <article className={`mission-card${isLocked ? ' is-locked' : ''}`} aria-labelledby={titleId}>
      <p className="chart-label mission-meta">
        <span>{mission.role}</span>
        <span>{t('missions.size', { size: mission.size })}</span>
        <span>{t(`status.${mission.status}`)}</span>
      </p>
      <h3 id={titleId} className="mission-title">{mission.title}</h3>
      <p className="mission-brief">{mission.brief}</p>
      {showProject && (
        <p className="annotation">
          <Link to={`/projects/${mission.project.id}`}>{mission.project.title}</Link>
          {' · '}{t(`licenses.${mission.project.license}`)}
        </p>
      )}
      {mission.volunteer && <p className="person">{mission.volunteer}</p>}
      {children}
    </article>
  );
}
