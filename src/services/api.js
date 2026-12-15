// All calls go to our own backend (/api). API keys never reach the browser.
const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options) {
  const res = await fetch(`${BASE}/api/${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 402) window.dispatchEvent(new Event('paywall'));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

const post = (path, payload) =>
  request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const api = {
  search: (type, q) => request(`${type}?${new URLSearchParams({ q })}`),
  explain: (payload) => post('explain', payload),
  aiStatus: () => request('ai/status'),
  chat: (payload) => post('chat', payload),
  quiz: (payload) => post('quiz', payload),
  breakdown: (payload) => post('breakdown', payload),
  trials: (payload) => post('trials', payload),
  trialSummary: (payload) => post('trials/summary', payload),
  drugs: (payload) => post('drugs', payload),
  xray: (payload) => post('xray', payload),
};
