import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, Sparkles, Send, X, RotateCw, Trash2 } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

const GREETING = 'Ask about a medical term, a research idea, or a general health topic.';
const SUGGESTIONS = [
  'What is hypertension?',
  'Explain clinical trials in simple terms',
  'How do medication labels describe a drug?',
];

/*
 * A floating AI assistant available on every page. It talks to the same
 * /api/chat endpoint as the full AI Chatbot tool, so it uses the exact same
 * provider as Search — no separate key or configuration.
 */
export default function AiDock() {
  const { t, lang } = useLang();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [{ role: 'assistant', content: t(GREETING) }]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);
  const inputRef = useRef(null);

  // Fresh greeting when the site language changes.
  useEffect(() => {
    setMessages([{ role: 'assistant', content: t(GREETING) }]);
    setError('');
    setDraft('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, busy, open]);

  // Close with Escape and focus the input when opened.
  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // The full chat has its own page; don't stack a second chat on top of it.
  if (pathname === '/tools/chat') return null;

  const send = async (next) => {
    if (busy || next.length === 0) return;
    setMessages(next);
    setDraft('');
    setError('');
    setBusy(true);
    try {
      const { reply } = await api.chat({ messages: next, language: lang });
      setMessages([...next, { role: 'assistant', content: reply }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    send([...messages, { role: 'user', content: text }]);
  };

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) send([...messages, { role: 'user', content: lastUser.content }]);
  };

  const clear = () => {
    setMessages([{ role: 'assistant', content: t(GREETING) }]);
    setError('');
    setDraft('');
  };

  return (
    <div className={`ai-dock${open ? ' ai-dock--open' : ''}`}>
      {open && (
        <section className="ai-dock__panel" role="dialog" aria-label={t('AI assistant')}>
          <header className="ai-dock__head">
            <span className="ai-dock__title"><Sparkles size={15} aria-hidden /> {t('AI assistant')}</span>
            <div className="ai-dock__actions">
              <button type="button" className="ai-dock__icon" aria-label={t('Clear conversation')} onClick={clear} disabled={busy}>
                <Trash2 size={15} aria-hidden />
              </button>
              <button type="button" className="ai-dock__icon" aria-label={t('Close')} onClick={() => setOpen(false)}>
                <X size={16} aria-hidden />
              </button>
            </div>
          </header>

          <div className="ai-dock__thread" aria-live="polite">
            {messages.map((m, index) => (
              <div key={`${m.role}-${index}`} className={`chat-bubble chat-bubble--${m.role}`}>
                <span className="chat-bubble__icon">
                  {m.role === 'assistant' ? <Sparkles size={13} aria-hidden /> : <MessageCircle size={13} aria-hidden />}
                </span>
                <p>{m.content}</p>
              </div>
            ))}
            {busy && (
              <div className="chat-bubble chat-bubble--assistant">
                <span className="chat-bubble__icon"><Sparkles size={13} aria-hidden /></span>
                <p className="muted">{t('Writing a reply…')}</p>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {error && (
            <div className="chat-error">
              <span>{error}</span>
              <button type="button" className="btn btn--ghost" onClick={retry}>
                <RotateCw size={13} className="flip-rtl" aria-hidden />{t('Retry')}
              </button>
            </div>
          )}

          {messages.length === 1 && (
            <div className="ai-dock__suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" disabled={busy} onClick={() => send([{ role: 'user', content: t(s) }])}>
                  {t(s)}
                </button>
              ))}
            </div>
          )}

          <form className="ai-dock__form" onSubmit={submit}>
            <label className="sr-only" htmlFor="ai-dock-input">{t('Your question')}</label>
            <input
              id="ai-dock-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t('Write your question here')}
              autoComplete="off"
            />
            <button type="submit" className="ai-dock__send" aria-label={t('Send')} disabled={!draft.trim() || busy}>
              <Send size={16} className="flip-rtl" aria-hidden />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="ai-dock__fab"
        aria-label={open ? t('Close') : t('Ask the AI assistant')}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={22} aria-hidden /> : <MessageCircle size={22} aria-hidden />}
      </button>
    </div>
  );
}
