import { httpError } from '../utils.js';

// Shared helper for NCBI E-utilities (MeSH + PubMed).
// NCBI allows 3 requests/second without an API key (10 with one). Calls are queued with a small
// gap, cached for 10 minutes, and retried when NCBI answers 429, so normal use never hits the limit.
const BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const TTL = 10 * 60 * 1000;
const cache = new Map();
let last = Promise.resolve();

const gap = () => (process.env.NCBI_API_KEY ? 120 : 380);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slot = () => (last = last.then(() => sleep(gap())));

export async function eutils(endpoint, params) {
  const url = new URL(`${BASE}/${endpoint}`);
  const all = { retmode: 'json', tool: 'mednexus-ai', email: process.env.NCBI_EMAIL, api_key: process.env.NCBI_API_KEY, ...params };
  Object.entries(all).forEach(([k, v]) => v && url.searchParams.set(k, v));

  const key = url.toString();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  let status = 0;
  for (let attempt = 0; attempt < 4; attempt++) {
    await slot();
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    status = res.status;
    if (status === 429 || status >= 500) { await sleep(800 * (attempt + 1)); continue; }
    if (!res.ok) break;
    const data = all.retmode === 'xml' ? await res.text() : await res.json();
    if (cache.size > 300) cache.delete(cache.keys().next().value);
    cache.set(key, { at: Date.now(), data });
    return data;
  }
  throw httpError(`NCBI request failed (${status})`, 502, 'The medical source is busy right now. Please try again in a few seconds.');
}
