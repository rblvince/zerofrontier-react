import { useId } from 'react';
import { Link } from 'react-router-dom';
import { apiSend } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { useKey } from '../key/useKey.js';
import ActionError from '../components/ActionError.jsx';
import LoadState from '../components/LoadState.jsx';
import TrustBadge from '../components/TrustBadge.jsx';
import DeliverForm from './DeliverForm.jsx';
import ReviewItem from './ReviewItem.jsx';
import { formatDate } from './formatDate.js';
import { useSinceLastVisit } from './useSinceLastVisit.js';

/** The volunteer's desk (SPEC §6): key, level, missions held, review queue, projects captained. */
export default function Desk({ onNewKey }) {
  const { t } = useLanguage();
  const { key, forgetKey } = useKey();
  const { data: desk, error, reload } = useApi('/me', { key });
  const changes = useSinceLastVisit(desk);
  const rotate = useAction(async () => {
    const { key: next } = await apiSend('POST', '/me/rotate-key', { key });
    onNewKey(next);
  });

  const keyActions = (
    <div className="actions">
      {desk && <button type="button" className="chart-button" disabled={rotate.isBusy} onClick={() => rotate.run()}>{t('key.rotate')}</button>}
      <button type="button" className="chart-button is-quiet" onClick={forgetKey}>{t('key.forget')}</button>
    </div>
  );

  if (!desk) {
    return (
      <>
        <h1 id="page-title" className="page-title" tabIndex={-1}>{t('pages.me.title')}</h1>
        <LoadState error={error} />
        {error && keyActions}
      </>
    );
  }

  return (
    <>
      <p className="chart-label">{t('desk.label')}</p>
      <h1 id="page-title" className="page-title" tabIndex={-1}><span className="person">{desk.volunteer.nickname}</span></h1>
      <TrustBadge volunteer={desk.volunteer} />
      {keyActions}
      <ActionError error={rotate.error} />
      <SinceLastVisit changes={changes} />
      <DeskSection title={t('desk.missions')} empty={desk.missions.length === 0 && t('desk.noMissions')}>
        <div className="mission-grid">
          {desk.missions.map((m) => <HeldMission key={m.id} mission={m} volunteerKey={key} onChange={reload} />)}
        </div>
      </DeskSection>
      <DeskSection title={t('desk.queue')} empty={desk.reviewQueue.length === 0 && t('desk.noQueue')}>
        <div className="mission-grid">
          {desk.reviewQueue.map((m) => <ReviewItem key={m.id} mission={m} volunteerKey={key} onDone={reload} />)}
        </div>
      </DeskSection>
      <DeskSection title={t('desk.projects')} empty={desk.projects.length === 0 && t('desk.noProjects')}>
        <ul className="desk-projects">
          {desk.projects.map((p) => (
            <li key={p.id}>
              <Link to={`/projects/${p.id}`}>{p.title}</Link>
              {!p.isPublished && <span className="annotation"> · {t('desk.unpublished')}</span>}
            </li>
          ))}
        </ul>
        <p className="annotation">{t('desk.drafts')}</p>
      </DeskSection>
    </>
  );
}

function DeskSection({ title, empty, children }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="project-section">
      <h2 id={id} className="section-title">{title}</h2>
      {empty ? <p className="annotation">{empty}</p> : children}
    </section>
  );
}

function SinceLastVisit({ changes }) {
  const { t } = useLanguage();
  if (changes.length === 0) return null;
  const line = (change) => {
    if (change.type === 'approved') return t('desk.approved', { title: change.title });
    if (change.type === 'reopened') return t('desk.reopened', { title: change.title, note: change.note ?? '' });
    return t('desk.levelUp', { level: change.level });
  };
  return (
    <aside className="since-visit" aria-labelledby="since-title">
      <h2 id="since-title" className="chart-label">{t('desk.since')}</h2>
      {/* Worked out once per visit and never reordered: the position is a stable key. */}
      <ul>{changes.map((c, i) => <li key={i}>{line(c)}</li>)}</ul>
    </aside>
  );
}

function HeldMission({ mission, volunteerKey, onChange }) {
  const { t, lang } = useLanguage();
  const titleId = `held-${mission.id}`;
  const release = useAction(async () => {
    await apiSend('PATCH', `/missions/${mission.id}/release`, { key: volunteerKey });
    onChange();
  });
  const isTaken = mission.status === 'TAKEN';
  return (
    <article className="mission-card" aria-labelledby={titleId}>
      <p className="chart-label mission-meta">
        <span>{t('missions.size', { size: mission.size })}</span>
        <span>{t(`status.${mission.status}`)}</span>
        {isTaken && mission.dueAt && <span>{t('desk.due', { date: formatDate(mission.dueAt, lang) })}</span>}
      </p>
      <h3 id={titleId} className="mission-title">{mission.title}</h3>
      <p className="annotation"><Link to={`/projects/${mission.project.id}`}>{mission.project.title}</Link></p>
      {isTaken && mission.reviewNote && <p className="review-note">{t('desk.note', { note: mission.reviewNote })}</p>}
      {isTaken && (
        <>
          <DeliverForm missionId={mission.id} volunteerKey={volunteerKey} onDone={onChange} />
          <button type="button" className="chart-button is-quiet" disabled={release.isBusy} onClick={() => release.run()}>
            {t('desk.release')}
          </button>
          <ActionError error={release.error} />
        </>
      )}
    </article>
  );
}
