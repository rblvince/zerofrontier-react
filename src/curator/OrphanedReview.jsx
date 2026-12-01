import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiSend } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import ActionError from '../components/ActionError.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import { formatDate } from '../me/formatDate.js';

/**
 * A delivery nobody reviewed for over a week: the curator can read it on the desk (/me)
 * or hand the project to a trusted volunteer who will look after it.
 * @param {{ mission: object, trusted: { id: number, nickname: string }[], volunteerKey: string, onDone: () => void }} props
 */
export default function OrphanedReview({ mission, trusted, volunteerKey, onDone }) {
  const { t, lang } = useLanguage();
  const id = useId();
  const [heirId, setHeirId] = useState('');
  const { project } = mission;
  const heirs = trusted.filter((v) => v.id !== project.captain.id);
  const handOver = useAction(async () => {
    await apiSend('PATCH', `/projects/${project.id}/captain`, { body: { volunteerId: Number(heirId) }, key: volunteerKey });
    setHeirId('');
    onDone();
  });

  return (
    <article className="mission-card" aria-labelledby={`${id}-title`}>
      <p className="chart-label mission-meta">
        <span>{t('missions.size', { size: mission.size })}</span>
        <span>{t('desk.submitted', { date: formatDate(mission.submittedAt, lang) })}</span>
      </p>
      <h3 id={`${id}-title`} className="mission-title">{mission.title}</h3>
      <p className="annotation">
        <Link to={`/projects/${project.id}`}>{project.title}</Link>
        {' · '}{t('curator.captain')} <span className="person">{project.captain.nickname}</span>
      </p>
      <p><ExternalLink href={mission.deliveryUrl}>{t('review.see')}</ExternalLink></p>
      <label htmlFor={`${id}-heir`} className="chart-label">{t('curator.heir')}</label>
      <select id={`${id}-heir`} className="form-select chart-select" value={heirId} onChange={(e) => setHeirId(e.target.value)}>
        <option value="">{t('propose.choose')}</option>
        {heirs.map((v) => <option key={v.id} value={v.id}>{v.nickname}</option>)}
      </select>
      <button type="button" className="chart-button is-quiet" disabled={!heirId || handOver.isBusy} onClick={() => handOver.run()}>
        {t('curator.handOver')}
      </button>
      <ActionError error={handOver.error} />
    </article>
  );
}
