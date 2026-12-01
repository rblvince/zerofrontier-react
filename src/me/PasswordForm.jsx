import { useId, useState } from 'react';
import { apiSend } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { PASSWORD_MIN } from '../constants.js';
import ActionError from '../components/ActionError.jsx';

/** The optional recovery password (SPEC §2, f12): set or change it; the desk only learns whether it exists. */
export default function PasswordForm({ nickname, hasPassword, volunteerKey, onDone }) {
  const { t } = useLanguage();
  const id = useId();
  const [password, setPassword] = useState('');
  const [isDone, setDone] = useState(false);
  const save = useAction(async () => {
    await apiSend('POST', '/me/password', { key: volunteerKey, body: { password } });
    setPassword('');
    setDone(true);
    onDone();
  });
  const submit = (event) => {
    event.preventDefault();
    save.run();
  };
  const type = (event) => {
    setPassword(event.target.value);
    setDone(false);
  };
  return (
    <form className="desk-form desk-section" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="section-title">{t('recovery.title')}</h2>
      <p className="annotation">{t(hasPassword ? 'recovery.isSet' : 'recovery.notSet')}</p>
      {/* Tells password managers which account the new password belongs to. */}
      <input type="text" name="username" autoComplete="username" value={nickname} readOnly hidden />
      <label htmlFor={`${id}-password`} className="chart-label">{t('recovery.newPassword')}</label>
      <input
        id={`${id}-password`} className="form-control chart-input" type="password" value={password} required
        minLength={PASSWORD_MIN} autoComplete="new-password" aria-describedby={`${id}-hint`} onChange={type}
      />
      <p id={`${id}-hint`} className="annotation">{t('recovery.hint')}</p>
      <button type="submit" className="chart-button" disabled={save.isBusy}>
        {t(hasPassword ? 'recovery.change' : 'recovery.set')}
      </button>
      <p role="status" className="annotation">{isDone ? t('recovery.done') : ''}</p>
      <ActionError error={save.error} />
    </form>
  );
}
