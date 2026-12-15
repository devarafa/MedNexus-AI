// Run with:  npm run check
// Tests the AI provider and the medical sources from this computer and shows exactly what fails.
import 'dotenv/config';
import { ping, aiConfigSummary, listGeminiModels } from './services/ai.js';

process.env.AI_DEBUG = '1'; // show every attempt: model, address, thinking setting, result, time
const ai = aiConfigSummary();
const line = (ok, text) => console.log(`${ok ? 'OK  ' : 'FAIL'}  ${text}`);
console.log(`\nAI provider: ${ai.provider}${ai.model ? ` / ${ai.model}` : ''}   key set: ${ai.hasKey ? 'yes' : 'no'}\n`);
if (ai.free) console.log('NOTE: the free provider is limited to about 1 request per minute. Use AI_PROVIDER=gemini for speed.\n');

async function timed(label, task) {
  const start = Date.now();
  try {
    const result = await task();
    timed.ok = (timed.ok ?? 0) + 1;
    line(true, `${label} — ${((Date.now() - start) / 1000).toFixed(1)}s ${result ? `(${result})` : ''}`);
  } catch (e) {
    line(false, `${label} — ${((Date.now() - start) / 1000).toFixed(1)}s`);
    console.log(`      ${e.message}`);
    if (e.publicMessage) console.log(`      → ${e.publicMessage}`);
    if (e.cause?.code) console.log(`      cause: ${e.cause.code} ${e.cause.hostname ?? ''}`);
  }
}

if (ai.provider === 'gemini' && ai.hasKey) {
  const key = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
  const names = await listGeminiModels(key).catch(() => []);
  console.log(names.length ? `Models this key can use: ${names.join(', ')}\n` : 'Could not list models for this key (Vertex "AQ." keys cannot list them; that is fine).\n');
}
let aiOk = false;
await timed('AI answer (first request)', async () => { const r = `reply: ${String(await ping()).slice(0, 30)}`; aiOk = true; return r; });
await timed('AI answer (second request)', async () => `reply: ${String(await ping()).slice(0, 30)}`);
await timed('NCBI (MeSH / PubMed)', async () => {
  const url = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/einfo.fcgi');
  url.searchParams.set('retmode', 'json');
  if (process.env.NCBI_API_KEY) url.searchParams.set('api_key', process.env.NCBI_API_KEY);
  const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw new Error(`NCBI answered ${res.status}${res.status === 400 ? ' (is NCBI_API_KEY correct?)' : ''}`);
});
await timed('MedlinePlus', async () => {
  const res = await fetch('https://wsearch.nlm.nih.gov/ws/query?db=healthTopics&term=sleep', { signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw new Error(`MedlinePlus answered ${res.status}`);
});
if (aiOk) console.log(`\nAI model that answered: ${aiConfigSummary().model}   <- put this in .env as GEMINI_MODEL`);
else console.log('\nNo AI model answered. See the [ai] lines above.');
console.log('\nSend this output to your helper if something shows FAIL.\n');
process.exit(0);
