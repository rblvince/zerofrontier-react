import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiSend } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { NOTE_MAX } from '../constants.js';
import ActionError from '../components/ActionError.jsx';
import ExternalLink from '../components/ExternalLink.jsx';
import { formatDate } from './formatDate.js';

/** A delivery waiting for my review: approve it, or reopen it with a note for the volunteer. */
export default function ReviewItem({ mission, volunteerKey, onDone }) {
  const { t, lang } = useLanguage();
  const id = useId();
  const [note, setNote] = useState('');
  const review = useAction(async (decision) => {
    const body = decision === 'reopen' ? { decision, note: note.trim() } : { decision };
    await apiSend('PATCH', `/missions/${mission.id}/review`, { body, key: volunteerKey });
    onDone();
  });

  return (
    <article className="mission-card" aria-labelledby={`${id}-title`}>
      <p className="chart-label mission-meta">
        <span>{t('missions.size', { size: mission.size })}</span>
        <span>{t('desk.submitted', { date: formatDate(mission.submittedAt, lang) })}</span>
      </p>
      <h3 id={`${id}-title`} className="mission-title">{mission.title}</h3>
      <p className="annotation"><Link to={`/projects/${mission.project.id}`}>{mission.project.title}</Link></p>
      <p><ExternalLink href={mission.deliveryUrl}>{t('review.see')}</ExternalLink></p>
      <label htmlFor={`${id}-note`} className="chart-label">{t('review.note')}</label>
      <textarea
        id={`${id}-note`} className="form-control chart-input" rows={2} value={note} maxLength={NOTE_MAX}
        aria-describedby={`${id}-hint`} onChange={(e) => setNote(e.target.value)}
      />
      <p id={`${id}-hint`} className="annotation">{t('review.noteHint')}</p>
      <div className="actions">
        <button type="button" className="chart-button" disabled={review.isBusy} onClick={() => review.run('approve')}>
          {t('review.approve')}
        </button>
        <button
          type="button" className="chart-button is-quiet" disabled={!note.trim() || review.isBusy}
          onClick={() => review.run('reopen')}
        >
          {t('review.reopen')}
        </button>
      </div>
      <ActionError error={review.error} />
    </article>
  );
}
