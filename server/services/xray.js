import { httpError } from '../utils.js';

const SPACE = process.env.XRAY_SPACE_URL || 'https://ianpan-chest-x-ray-ai.hf.space';
const API = `${SPACE}/gradio_api`;
const MODELS = ['Basic', 'Opacity', 'Pneumothorax', 'Lines / tubes'];
const FOLDS = [5, 3, 3, 3];

const request = (url, options) =>
  fetch(url, { ...options, signal: AbortSignal.timeout(180_000) });

async function upload(buffer, name, mime) {
  const form = new FormData();
  form.append('files', new Blob([buffer], { type: mime || 'application/octet-stream' }), name);
  const res = await request(`${API}/upload`, { method: 'POST', body: form });
  if (!res.ok) throw httpError('The image could not be sent for analysis.', 502, 'The image could not be sent. Please try again.');
  const paths = await res.json();
  if (!Array.isArray(paths) || !paths[0]) throw httpError('Upload returned no file path.', 502, 'The image could not be sent. Please try again.');
  return paths[0];
}

function ssePayload(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trim());
  const payload = lines.find((line) => line && line !== 'null');
  if (!payload) throw httpError('The imaging service returned no result.', 502, 'The analysis did not return a result. Please try again.');
  let data;
  try { data = JSON.parse(payload); } catch { throw httpError('Bad imaging response.', 502, 'The analysis did not return a readable result. Please try again.'); }
  if (data?.error) throw httpError(String(data.error), 502, 'The analysis could not be completed. Please try again.');
  if (!Array.isArray(data)) throw httpError('Unexpected imaging response.', 502, 'The analysis did not return a readable result. Please try again.');
  return data;
}

function shape(data) {
  const raw = data[6] ?? {};
  const metrics = [];
  if (raw.basic) {
    const b = raw.basic;
    if (b.view) metrics.push({ label: 'View position', value: String(b.view).toUpperCase() });
    if (b.predicted_age_years != null) metrics.push({ label: 'Estimated age', value: `${b.predicted_age_years} yr` });
    if (b.predicted_sex) metrics.push({ label: 'Estimated sex', value: String(b.predicted_sex).replace(/^./, (c) => c.toUpperCase()) });
    if (b.estimated_cardiothoracic_ratio != null) metrics.push({ label: 'Cardiothoracic ratio', value: Number(b.estimated_cardiothoracic_ratio).toFixed(3) });
  }

  const findings = [];
  const add = (label, score) => {
    const n = Number(score);
    if (Number.isFinite(n)) findings.push({ label, score: Math.min(1, Math.max(0, n)) });
  };
  if (raw.opacity?.['Lung opacity'] != null) add('Lung opacity', raw.opacity['Lung opacity']);
  if (raw.pneumothorax?.Pneumothorax != null) add('Pneumothorax', raw.pneumothorax.Pneumothorax);
  for (const [label, score] of Object.entries(raw.lines_tubes?.presence ?? {})) {
    add(`Device · ${label}`, score);
  }

  const images = (Array.isArray(data[4]) ? data[4] : [])
    .filter((entry) => entry?.image?.path)
    .map((entry) => ({ caption: entry.caption || '', path: entry.image.path }));

  return {
    meta: {
      models: raw.runtime?.selected_models ?? [],
      inputType: raw.runtime?.input_type ?? '',
      profile: raw.runtime?.ensemble_profile ?? '',
    },
    metrics,
    findings,
    images,
  };
}

// Runs the public imaging models through our own backend. The browser never
// opens the provider site and never handles a provider URL directly.
export async function analyzeXray({ data, name, mime, models }) {
  if (typeof data !== 'string' || !/^[A-Za-z0-9+/=\s]+$/.test(data)) {
    throw httpError('Invalid image data.', 400, 'Please choose an image file.');
  }
  const buffer = Buffer.from(data.replace(/\s+/g, ''), 'base64');
  if (!buffer.length || buffer.length > 12 * 1024 * 1024) {
    throw httpError('Image is empty or too large.', 413, 'Please choose an image under 12 MB.');
  }

  const isDicom = /\.dcm$/i.test(name || '') || /dicom/i.test(mime || '');
  const selected = Array.isArray(models) && models.length
    ? MODELS.filter((model) => models.includes(model))
    : ['Basic'];
  if (!selected.length) throw httpError('No valid model selected.', 400, 'Please choose at least one model.');

  const file = await upload(buffer, name || (isDicom ? 'radiograph.dcm' : 'radiograph.png'), mime);
  const fileData = { path: file, meta: { _type: 'gradio.FileData' }, orig_name: name || 'radiograph' };
  const payload = {
    data: [
      isDicom ? null : fileData,
      isDicom ? fileData : null,
      selected,
      'balanced',
      ...FOLDS,
      false,
    ],
  };

  const started = await request(`${API}/call/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!started.ok) throw httpError('The analysis could not be started.', 502, 'The analysis could not be started. Please try again.');
  const startedText = await started.text();
  let eventId;
  try { eventId = JSON.parse(startedText).event_id; } catch { /* handled below */ }
  if (!eventId) throw httpError('The analysis returned no event.', 502, 'The analysis could not be started. Please try again.');

  const stream = await request(`${API}/call/predict/${encodeURIComponent(eventId)}`);
  if (!stream.ok) throw httpError('The analysis stream failed.', 502, 'The analysis could not be completed. Please try again.');
  return shape(ssePayload(await stream.text()));
}

// Images produced by the analysis are proxied so the browser stays on our domain.
export async function xrayImage(path) {
  if (typeof path !== 'string' || !/^\/tmp\/gradio\/[A-Za-z0-9._/-]+$/.test(path)) {
    throw httpError('Invalid result image path.', 400, 'Invalid result image.');
  }
  const res = await request(`${API}/file=${path}`);
  if (!res.ok) throw httpError('Result image not found.', 404, 'Result image is no longer available.');
  return {
    body: Buffer.from(await res.arrayBuffer()),
    type: res.headers.get('content-type') || 'image/webp',
  };
}
