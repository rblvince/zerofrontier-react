import { useState } from 'react';
import { useLanguage } from '../i18n/useLanguage.js';
import { useKey } from '../key/useKey.js';
import KeyDialog from '../components/KeyDialog.jsx';
import Desk from '../me/Desk.jsx';
import KeyForms from '../me/KeyForms.jsx';

/** /me: without a key, the way to get one; with it, the desk. A new key is kept at once, then shown once. */
export default function MePage() {
  const { t } = useLanguage();
  const { key, saveKey } = useKey();
  const [shownKey, setShownKey] = useState(null);
  const keepAndShow = (next) => {
    const isKept = saveKey(next);
    setShownKey({ value: next, isKept });
  };

  return (
    <section aria-labelledby="page-title">
      {key ? <Desk onNewKey={keepAndShow} /> : (
        <>
          <h1 id="page-title" className="page-title" tabIndex={-1}>{t('pages.me.title')}</h1>
          <p className="lead-text">{t('pages.me.lead')}</p>
          <KeyForms onKeyIssued={keepAndShow} onKey={saveKey} />
        </>
      )}
      {shownKey && <KeyDialog value={shownKey.value} isKept={shownKey.isKept} onClose={() => setShownKey(null)} />}
    </section>
  );
}
