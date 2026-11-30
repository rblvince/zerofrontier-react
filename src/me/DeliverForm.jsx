import { useId, useState } from 'react';
import { apiSend } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { TOOLS_MAX } from '../constants.js';
import ActionError from '../components/ActionError.jsx';

/** Link + tools + originality box (SPEC §6); the API checks the link sits inside the project's home. */
export default function DeliverForm({ missionId, volunteerKey, onDone }) {
  const { t } = useLanguage();
  const id = useId();
  const [form, setForm] = useState({ deliveryUrl: '', toolsUsed: '', original: false });
  const deliver = useAction(async () => {
    await apiSend('PATCH', `/missions/${missionId}/deliver`, {
      body: { deliveryUrl: form.deliveryUrl.trim(), toolsUsed: form.toolsUsed.trim(), original: true },
      key: volunteerKey,
    });
    onDone();
  });
  const set = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };
  const isReady = form.deliveryUrl.trim() && form.toolsUsed.trim() && form.original;
  const submit = (event) => {
    event.preventDefault();
    deliver.run();
  };

  return (
    <form className="mission-form" onSubmit={submit}>
      <label htmlFor={`${id}-url`} className="chart-label">{t('deliver.url')}</label>
      <input
        id={`${id}-url`} type="url" className="form-control chart-input" value={form.deliveryUrl} required
        placeholder="https://" aria-describedby={`${id}-hint`} onChange={set('deliveryUrl')}
      />
      <p id={`${id}-hint`} className="annotation">{t('deliver.urlHint')}</p>
      <label htmlFor={`${id}-tools`} className="chart-label">{t('deliver.tools')}</label>
      <input
        id={`${id}-tools`} className="form-control chart-input" value={form.toolsUsed} required
        maxLength={TOOLS_MAX} onChange={set('toolsUsed')}
      />
      <div className="check">
        <input id={`${id}-original`} type="checkbox" checked={form.original} onChange={set('original')} />
        <label htmlFor={`${id}-original`}>{t('deliver.original')}</label>
      </div>
      <button type="submit" className="chart-button" disabled={!isReady || deliver.isBusy}>{t('deliver.button')}</button>
      <ActionError error={deliver.error} />
    </form>
  );
}
