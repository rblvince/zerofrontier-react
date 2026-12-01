import { useId, useState } from 'react';
import { apiGet, apiSend } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useLanguage } from '../i18n/useLanguage.js';
import { NICKNAME_PATTERN } from '../constants.js';
import ActionError from '../components/ActionError.jsx';

/**
 * No key in this browser: sign up for one, bring the one already held (checked before it is kept),
 * or recover a lost one with the recovery password (f12).
 */
export default function KeyForms({ onKeyIssued, onKey }) {
  return (
    <div className="key-forms">
      <SignUpForm onSignedUp={onKeyIssued} />
      <PasteForm onKey={onKey} />
      <RecoverForm onRecovered={onKeyIssued} />
    </div>
  );
}

function SignUpForm({ onSignedUp }) {
  const { t } = useLanguage();
  const id = useId();
  const [nickname, setNickname] = useState('');
  const signUp = useAction(async () => {
    const volunteer = await apiSend('POST', '/volunteers', { body: { nickname: nickname.trim() } });
    onSignedUp(volunteer.key);
  });
  const submit = (event) => {
    event.preventDefault();
    signUp.run();
  };
  return (
    <form className="desk-form" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="section-title">{t('key.signUpTitle')}</h2>
      <label htmlFor={`${id}-nickname`} className="chart-label">{t('key.nickname')}</label>
      <input
        id={`${id}-nickname`} className="form-control chart-input" value={nickname} required
        pattern={NICKNAME_PATTERN} maxLength={24} autoComplete="nickname" aria-describedby={`${id}-hint`}
        onChange={(e) => setNickname(e.target.value)}
      />
      <p id={`${id}-hint`} className="annotation">{t('key.nicknameHint')}</p>
      <button type="submit" className="chart-button" disabled={signUp.isBusy}>{t('key.signUp')}</button>
      <ActionError error={signUp.error} />
    </form>
  );
}

function PasteForm({ onKey }) {
  const { t } = useLanguage();
  const id = useId();
  const [value, setValue] = useState('');
  const check = useAction(async () => {
    const key = value.trim();
    await apiGet('/me', { key });
    onKey(key);
  });
  const submit = (event) => {
    event.preventDefault();
    check.run();
  };
  return (
    <form className="desk-form" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="section-title">{t('key.pasteTitle')}</h2>
      <label htmlFor={`${id}-key`} className="chart-label">{t('key.paste')}</label>
      <input
        id={`${id}-key`} className="form-control chart-input" type="password" value={value} required
        autoComplete="off" spellCheck={false} onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit" className="chart-button" disabled={check.isBusy}>{t('key.use')}</button>
      <ActionError error={check.error} />
    </form>
  );
}

function RecoverForm({ onRecovered }) {
  const { t } = useLanguage();
  const id = useId();
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const recover = useAction(async () => {
    const { key } = await apiSend('POST', '/login', { body: { nickname: nickname.trim(), password } });
    onRecovered(key);
  });
  const submit = (event) => {
    event.preventDefault();
    recover.run();
  };
  return (
    <form className="desk-form" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="section-title">{t('recovery.lostTitle')}</h2>
      <p className="annotation">{t('recovery.lostHint')}</p>
      <label htmlFor={`${id}-nickname`} className="chart-label">{t('recovery.nickname')}</label>
      <input
        id={`${id}-nickname`} className="form-control chart-input" value={nickname} required
        maxLength={24} autoComplete="username" onChange={(e) => setNickname(e.target.value)}
      />
      <label htmlFor={`${id}-password`} className="chart-label">{t('recovery.password')}</label>
      <input
        id={`${id}-password`} className="form-control chart-input" type="password" value={password} required
        autoComplete="current-password" onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" className="chart-button" disabled={recover.isBusy}>{t('recovery.recover')}</button>
      <ActionError error={recover.error} />
    </form>
  );
}
