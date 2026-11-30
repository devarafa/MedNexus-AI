import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, ImagePlus, ScanLine, Sparkles } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

const MODELS = ['Basic', 'Opacity', 'Pneumothorax', 'Lines / tubes'];

function readBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

export default function XrayTool() {
  const { t, lang } = useLang();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [models, setModels] = useState(['Basic']);
  const [state, setState] = useState({ status: 'idle' });

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const choose = (next) => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(next ? URL.createObjectURL(next) : '');
    setState({ status: 'idle' });
  };

  const toggle = (model) => {
    setModels((current) => current.includes(model)
      ? current.filter((item) => item !== model)
      : MODELS.filter((item) => item === model || current.includes(item)));
    setState({ status: 'idle' });
  };

  const analyze = async (event) => {
    event.preventDefault();
    if (!file) { inputRef.current?.focus(); return; }
    setState({ status: 'loading' });
    try {
      const data = await readBase64(file);
      const result = await api.xray({ data, name: file.name, mime: file.type, models });
      setState({ status: 'done', result });
    } catch (e) {
      setState({ status: 'error', message: e.message });
    }
  };

  const result = state.status === 'done' ? state.result : null;

  return (
    <div className="wrap page tools-page">
      <Link to="/tools" className="tool-back">
        <ArrowLeft size={16} className="flip-rtl" aria-hidden />{t('All tools')}
      </Link>

      <header className="page__head text-center">
        <p className="eyebrow"><span className="tool-card__num">01</span> · {t('Imaging')}</p>
        <h1 className="h1">{t('Chest X-ray Insight')}</h1>
        <p className="lead measure">{t('Upload a chest radiograph and review structured findings here in MedNexus AI.')}</p>
      </header>

      <div className="xray-workbench">
        <form className="card pad xray-workbench__form" onSubmit={analyze}>
          <h2 className="h3">{t('Your radiograph')}</h2>
          <label className={`xray-drop ${file ? 'xray-drop--filled' : ''}`} htmlFor="xray-file">
            <input
              ref={inputRef}
              id="xray-file"
              type="file"
              accept="image/png,image/jpeg,.dcm,.dicom"
              onChange={(e) => choose(e.target.files?.[0] ?? null)}
            />
            <ImagePlus size={26} aria-hidden />
            <strong>{file ? file.name : t('Choose an image or DICOM file')}</strong>
            <span className="muted small">{file ? t('Ready to analyze') : t('PNG, JPEG or DICOM')}</span>
          </label>

          <fieldset className="xray-models">
            <legend>{t('Models to run')}</legend>
            <div className="xray-models__list">
              {MODELS.map((model) => (
                <label key={model} className={models.includes(model) ? 'on' : ''}>
                  <input type="checkbox" checked={models.includes(model)} onChange={() => toggle(model)} />
                  <span className="xray-models__check"><Check size={12} aria-hidden /></span>
                  {t(model)}
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" className="btn btn--primary xray-submit" disabled={!file || state.status === 'loading'}>
            <Sparkles size={16} aria-hidden />
            {state.status === 'loading' ? t('Analyzing…') : t('Analyze radiograph')}
          </button>
        </form>

        <section className="card pad xray-workbench__result" aria-live="polite" aria-busy={state.status === 'loading'}>
          <div className="xray-result__head">
            <span className="tag tag--ai"><ScanLine size={13} aria-hidden />{t('Findings')}</span>
            {result && <span className="tiny muted">{result.meta.models.map((model) => t(model)).join(' · ')}</span>}
          </div>

          {state.status === 'idle' && (
            <div className="xray-state">
              <span className="icon"><ScanLine size={24} aria-hidden /></span>
              <h2 className="h3">{t('Ready when you are')}</h2>
              <p className="muted small">{t('Choose a radiograph, pick the models, then review the results here.')}</p>
            </div>
          )}

          {state.status === 'loading' && (
            <div className="xray-state">
              <span className="icon spinning"><Sparkles size={24} aria-hidden /></span>
              <h2 className="h3">{t('Analyzing radiograph')}</h2>
              <p className="muted small">{t('This can take a little while. Your results stay on this page.')}</p>
            </div>
          )}

          {state.status === 'error' && (
            <div className="xray-state">
              <span className="icon"><ScanLine size={24} aria-hidden /></span>
              <h2 className="h3">{t('Please try again')}</h2>
              <p className="muted small">{state.message}</p>
              <button type="button" className="btn btn--ghost" onClick={() => setState({ status: 'idle' })}>{t('Start over')}</button>
            </div>
          )}

          {result && (
            <div className="xray-result">
              {result.metrics.length > 0 && (
                <div className="xray-metrics">
                  {result.metrics.map((metric) => (
                    <div className="xray-metric" key={metric.label}>
                      <span>{t(metric.label)}</span>
                      <strong>{metric.value}</strong>
                    </div>
                  ))}
                </div>
              )}

              {result.findings.length > 0 && (
                <div className="xray-findings">
                  <h3>{t('Detection scores')}</h3>
                  {result.findings.map((finding) => (
                    <div className="xray-finding" key={`${lang}-${finding.label}`}>
                      <div className="xray-finding__label">
                        <strong>{t(finding.label)}</strong>
                        <span>{Math.round(finding.score * 100)}%</span>
                      </div>
                      <div className="xray-finding__track">
                        <span style={{ width: `${finding.score * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {result.images.length > 0 && (
                <div className="xray-gallery">
                  <h3>{t('Visual overlays')}</h3>
                  <div className="xray-gallery__grid">
                    {result.images.map((image, index) => (
                      <figure key={`${image.path}-${index}`}>
                        <img
                          src={`/api/xray/image?path=${encodeURIComponent(image.path)}`}
                          alt={t(image.caption || 'Radiograph')}
                          loading="lazy"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                        <figcaption>{t(image.caption || 'Radiograph')}</figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
