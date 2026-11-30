import { useId } from 'react';
import { Link } from 'react-router-dom';
import { apiSend } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import ActionError from '../components/ActionError.jsx';

/**
 * A proposed project waiting on the curator: read it, then publish it on the chart.
 * @param {{ project: { id: number, title: string, pitch: string, captain: { nickname: string }, missionCount: number }, volunteerKey: string, onDone: () => void }} props
 */
export default function UnpublishedItem({ project, volunteerKey, onDone }) {
  const { t } = useLanguage();
  const id = useId();
  const publish = useAction(async () => {
    await apiSend('PATCH', `/projects/${project.id}/moderate`, { body: { isPublished: true }, key: volunteerKey });
    onDone();
  });

  return (
    <article className="mission-card" aria-labelledby={`${id}-title`}>
      <p className="chart-label mission-meta">
        <span>{t('curator.missionCount', { count: project.missionCount })}</span>
      </p>
      <h3 id={`${id}-title`} className="mission-title">{project.title}</h3>
      <p>{project.pitch}</p>
      <p className="annotation">
        {t('curator.captain')} <span className="person">{project.captain.nickname}</span>
        {' · '}<Link to={`/projects/${project.id}`}>{t('curator.read')}</Link>
      </p>
      <button type="button" className="chart-button" disabled={publish.isBusy} onClick={() => publish.run()}>
        {t('curator.publish')}
      </button>
      <ActionError error={publish.error} />
    </article>
  );
}
