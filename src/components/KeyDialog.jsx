import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/useLanguage.js';

/**
 * The key, shown once (SPEC §6): copy it, then close. A native modal <dialog> keeps focus inside and
 * the page inert; Escape is refused (and a forced close reopens it), since closing by accident would lose the key. On close, focus
 * goes back to what opened it, or to the page title when that is gone.
 */
export default function KeyDialog({ value, isKept = true, onClose }) {
  const { t } = useLanguage();
  const [copyNote, setCopyNote] = useState('');
  const dialogRef = useRef(null);
  const codeRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    dialogRef.current?.showModal();
    closeRef.current?.focus();
    return () => {
      const target = opener?.isConnected && opener !== document.body ? opener : document.getElementById('page-title');
      target?.focus();
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyNote(t('key.copied'));
    } catch {
      window.getSelection()?.selectAllChildren(codeRef.current);
      setCopyNote(t('key.copyFailed'));
    }
  };

  return (
    <dialog
      ref={dialogRef} aria-labelledby="key-title" aria-describedby="key-once" className="key-dialog"
      onCancel={(event) => event.preventDefault()}
      // Chromium may close a modal on a second Escape anyway; until the app closes it, it opens again.
      onClose={() => { if (!dialogRef.current?.open) dialogRef.current?.showModal(); }}
    >
      <h2 id="key-title" className="section-title">{t('key.title')}</h2>
      <p id="key-once">{t('key.once')}</p>
      {!isKept && <p className="load-error" role="alert">{t('key.notKept')}</p>}
      <code ref={codeRef} className="key-value">{value}</code>
      <p className="annotation" aria-live="polite">{copyNote}</p>
      <div className="actions">
        <button type="button" className="chart-button" onClick={copy}>{t('key.copy')}</button>
        <button type="button" ref={closeRef} className="chart-button is-quiet" onClick={onClose}>{t('key.saved')}</button>
      </div>
    </dialog>
  );
}
