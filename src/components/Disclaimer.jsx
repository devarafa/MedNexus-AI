import { ShieldAlert } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function Disclaimer() {
  const { t } = useLang();
  return (
    <aside className="disclaimer" role="note">
      <ShieldAlert size={18} aria-hidden />
      <span>
        <strong>{t('For education only, not medical care.')}</strong>
        {t('For education only. AI can make mistakes. This information does not replace professional medical advice and does not provide diagnosis or treatment recommendations.')}
      </span>
    </aside>
  );
}
