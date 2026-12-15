import { useEffect, useRef } from 'react';
import Locked from './Locked.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';

// Opens whenever the server refuses a premium action (buttons inside free pages).
export default function Paywall() {
  const ref = useRef(null);
  const { user } = useAuth();
  const { t } = useLang();
  const close = () => ref.current.close();
  useEffect(() => {
    const open = () => { if (!ref.current.open) ref.current.showModal(); };
    window.addEventListener('paywall', open);
    return () => window.removeEventListener('paywall', open);
  }, []);
  return (
    <dialog ref={ref} className="card pad paywall">
      <Locked guest={!user} onClick={close} />
      <button type="button" className="btn btn--ghost" onClick={close}>{t('Close')}</button>
    </dialog>
  );
}
