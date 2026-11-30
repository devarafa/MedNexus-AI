import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare, RotateCw, Send, Sparkles, Trash2 } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

const SUGGESTIONS = [
  'What is hypertension?',
  'Explain clinical trials in simple terms',
  'How do medication labels describe a drug?',
];

export default function ChatTool() {
  const { t, lang } = useLang();
  const [messages, setMessages] = useState(() => [{
    role: 'assistant',
    content: 'Ask about a medical term, a research idea, or a general health topic.',
  }]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy]);
  useEffect(() => {
    setMessages([{ role: 'assistant', content: t('Ask about a medical term, a research idea, or a general health topic.') }]);
    setError('');
  }, [lang]);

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
    setMessages([{ role: 'assistant', content: t('Ask about a medical term, a research idea, or a general health topic.') }]);
    setError('');
    setDraft('');
  };

  return (
    <div className="wrap page tools-page">
      <Link to="/tools" className="tool-back">
        <ArrowLeft size={16} className="flip-rtl" aria-hidden />{t('All tools')}
      </Link>

      <header className="page__head text-center">
        <p className="eyebrow"><span className="tool-card__num">02</span> · {t('AI')}</p>
        <h1 className="h1">{t('AI Chatbot')}</h1>
        <p className="lead measure">{t('Ask a medical question in plain language. The same online AI powers Search explanations.')}</p>
      </header>

      <section className="chat-workbench card pad" aria-live="polite">
        <div className="chat-workbench__head">
          <span className="tag tag--ai"><Sparkles size={13} aria-hidden />{t('AI · learning aid')}</span>
          <button type="button" className="icon-btn" aria-label={t('Clear conversation')} onClick={clear} disabled={busy}>
            <Trash2 size={15} aria-hidden />
          </button>
        </div>

        <div className="chat-thread">
          {messages.map((m, index) => (
            <div key={`${m.role}-${index}`} className={`chat-bubble chat-bubble--${m.role}`}>
              <span className="chat-bubble__icon">
                {m.role === 'assistant' ? <Sparkles size={14} aria-hidden /> : <MessageSquare size={14} aria-hidden />}
              </span>
              <p>{m.content}</p>
            </div>
          ))}
          {busy && (
            <div className="chat-bubble chat-bubble--assistant">
              <span className="chat-bubble__icon"><Sparkles size={14} aria-hidden /></span>
              <p className="muted">{t('Writing a reply…')}</p>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="chat-error">
            <span>{error}</span>
            <button type="button" className="btn btn--ghost" onClick={retry}>
              <RotateCw size={14} className="flip-rtl" aria-hidden />{t('Retry')}
            </button>
          </div>
        )}

        {messages.length === 1 && (
          <div className="chat-suggestions">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send([{ role: 'user', content: t(s) }])}
                disabled={busy}
              >
                {t(s)}
              </button>
            ))}
          </div>
        )}

        <form className="chat-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="chat-input">{t('Your question')}</label>
          <textarea
            id="chat-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) submit(e);
            }}
            placeholder={t('Write your question here')}
            rows={2}
          />
          <button type="submit" className="btn btn--primary" disabled={!draft.trim() || busy}>
            <Send size={16} className="flip-rtl" aria-hidden />{t('Send')}
          </button>
        </form>
      </section>
    </div>
  );
}
