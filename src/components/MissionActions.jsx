import { useId, useState } from 'react';
import { apiSend } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { lockedUntil } from '../missions/lockedUntil.js';
import ActionError from './ActionError.jsx';

/**
 * What the viewer can do with a square of the board: open a draft (captain), take an open one, or
 * read the level that unlocks it. Nothing without a key: the page says where to get one.
 */
export default function MissionActions({ mission, license, me, volunteerKey, isCaptain = false, onChange }) {
  if (!me) return null;
  if (mission.status === 'DRAFT') return isCaptain ? <OpenDraft mission={mission} volunteerKey={volunteerKey} onChange={onChange} /> : null;
  if (mission.status !== 'OPEN') return null;
  const level = lockedUntil(mission.size, me);
  if (level !== null) return <LockedNote level={level} />;
  return <TakeForm mission={mission} license={license} volunteerKey={volunteerKey} onChange={onChange} />;
}

function LockedNote({ level }) {
  const { t } = useLanguage();
  return <p className="annotation">{t('take.locked', { level })}</p>;
}

function TakeForm({ mission, license, volunteerKey, onChange }) {
  const { t } = useLanguage();
  const checkId = useId();
  const [accepted, setAccepted] = useState(false);
  const [isTaken, setTaken] = useState(false);
  const take = useAction(async () => {
    await apiSend('PATCH', `/missions/${mission.id}/take`, { body: { acceptLicense: true }, key: volunteerKey });
    setTaken(true);
    onChange?.();
  });

  if (isTaken) return <p role="status" className="mission-done">{t('take.done')}</p>;

  const submit = (event) => {
    event.preventDefault();
    take.run();
  };

  return (
    <form className="mission-form" onSubmit={submit}>
      <div className="check">
        <input id={checkId} type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        <label htmlFor={checkId}>{t('take.accept', { license: t(`licenses.${license}`) })}</label>
      </div>
      <button type="submit" className="chart-button" disabled={!accepted || take.isBusy}>{t('take.button')}</button>
      <ActionError error={take.error} />
    </form>
  );
}

function OpenDraft({ mission, volunteerKey, onChange }) {
  const { t } = useLanguage();
  const open = useAction(async () => {
    await apiSend('PATCH', `/missions/${mission.id}/open`, { key: volunteerKey });
    onChange?.();
  });
  return (
    <div className="mission-form">
      <button type="button" className="chart-button" disabled={open.isBusy} onClick={() => open.run()}>{t('take.open')}</button>
      <ActionError error={open.error} />
    </div>
  );
}
