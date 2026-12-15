import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { authRoutes, premiumGate } from './auth.js';
import { searchTerms } from './services/mesh.js';
import { searchResearch, getAbstract } from './services/pubmed.js';
import { searchHealth } from './services/medlineplus.js';
import { explain, toEnglishTerm, chat, summarize, aiStatus, quiz, breakdown, aiConfigSummary } from './services/ai.js';
import { analyzeXray, xrayImage } from './services/xray.js';
import { searchTrials, getTrial } from './services/trials.js';
import { searchDrugs } from './services/drugs.js';
import { httpError, cleanText, clip, signSource, verifySource } from './utils.js';

const app = express();
app.disable('x-powered-by');
// Behind Vercel or another proxy, read the visitor's real IP for rate limiting.
if (process.env.VERCEL || process.env.TRUST_PROXY) app.set('trust proxy', 1);
// CLIENT_ORIGIN may hold a comma-separated list. When it is not set (for
// example on Vercel, where the frontend and API share one origin) allow any.
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true }));
app.use(express.json({ limit: '12mb' }));
app.use((_, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

// Small in-memory limiter. CORS only protects browsers; this also stops direct clients.
const hits = new Map();
const rateLimit = (limit, windowMs) => (req, res, next) => {
  // One bucket per route, so searching does not use up the login or chat limit.
  const key = `${req.route?.path}|${req.ip || req.socket.remoteAddress}`;
  const now = Date.now();
  const bucket = hits.get(key) ?? { count: 0, reset: now + windowMs };
  if (now >= bucket.reset) Object.assign(bucket, { count: 0, reset: now + windowMs });
  bucket.count += 1;
  hits.set(key, bucket);
  if (bucket.count > limit) {
    res.setHeader('Retry-After', Math.ceil((bucket.reset - now) / 1000));
    return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
  }
  next();
};
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of hits) if (now >= bucket.reset) hits.delete(key);
}, 60_000).unref();

app.use('/api', authRoutes(rateLimit));
app.use('/api', premiumGate);

const handler = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};

// GET /api/<terms|research|health>?q=...  → { query, englishQuery, results }
const searchRoute = (type, search) =>
  handler(async (req) => {
    const query = cleanText(req.query.q ?? '').slice(0, 100);
    if (!query) throw httpError('Missing query');
    const englishQuery = await toEnglishTerm(query);
    const results = await search(englishQuery);
    return {
      query,
      englishQuery,
      results: results.map((item) => ({
        ...item,
        token: signSource({ type, id: item.id, name: item.source, text: item.text }),
      })),
    };
  });

app.get('/api/terms', rateLimit(30, 60_000), searchRoute('terms', searchTerms));
app.get('/api/research', rateLimit(30, 60_000), searchRoute('research', searchResearch));
app.get('/api/health', rateLimit(30, 60_000), searchRoute('health', searchHealth));

// The two lookup services use POST in their dedicated tools. Search uses these
// GET views so every source can share the same central search flow and cards.
const lookupRoute = (type, search) =>
  handler(async (req) => {
    const query = cleanText(req.query.q ?? '').slice(0, 100);
    if (!query) throw httpError('Missing query');
    const englishQuery = await toEnglishTerm(query);
    const data = await search(englishQuery);
    return {
      query,
      englishQuery,
      results: (data.results ?? []).map((item) => ({
        ...item,
        text: item.text || '',
        token: signSource({ type, id: item.id, name: item.source, text: item.text || '' }),
      })),
    };
  });

app.get('/api/trials', rateLimit(20, 60_000), lookupRoute('trials', (q) => searchTrials({ condition: q, status: 'ALL' })));
app.get('/api/drugs', rateLimit(20, 60_000), lookupRoute('drugs', (q) => searchDrugs({ query: q })));

// POST /api/explain  { type, language, topic, source: { name, id, text, token } }
app.post('/api/explain', rateLimit(10, 60_000), handler(async ({ body }) => {
  const { type, language, topic, source = {} } = body ?? {};
  if (!['terms', 'research', 'health', 'trials', 'drugs'].includes(type)) throw httpError('Unknown source type.');
  if (typeof topic !== 'string' || !cleanText(topic)) throw httpError('Missing topic');
  if (!verifySource({ type, id: source.id, name: source.name, text: source.text }, source.token)) {
    throw httpError('That source has expired. Please search again.', 422);
  }

  const name = clip(cleanText(source.name), 100);
  if (type === 'research') {
    // Research cards have no text: fetch the abstract from PubMed by numeric id only.
    const text = await getAbstract(String(source.id).replace(/\D/g, ''));
    if (!text) throw httpError('This publication has no abstract available to explain.', 422);
    return explain({ topic: clip(cleanText(topic), 200), language, source: { name, text } });
  }

  const text = clip(cleanText(source.text), 4000);
  if (!text) throw httpError('This record has no text available to explain.', 422);
  return explain({ topic: clip(cleanText(topic), 200), language, source: { name, text } });
}));

// POST /api/ai  { topic, type, language }
// Direct AI tool: the server retrieves a real source, signs it internally and
// explains it. Source text never comes from the client, so it cannot be injected.
const SEARCHERS = { terms: searchTerms, research: searchResearch, health: searchHealth };
app.post('/api/ai', rateLimit(6, 60_000), handler(async ({ body }) => {
  const { type = 'terms', language = 'en', topic } = body ?? {};
  if (!SEARCHERS[type]) throw httpError('Unknown source type.');
  const query = cleanText(topic ?? '').slice(0, 100);
  if (!query) throw httpError('Missing topic', 400, 'Please enter a topic.');

  const englishQuery = await toEnglishTerm(query);
  const results = await SEARCHERS[type](englishQuery);
  const first = results?.[0];
  if (!first) {
    throw httpError('No source found', 404, 'No source was found for that topic. Try a shorter or more general term.');
  }

  const text = type === 'research'
    ? await getAbstract(String(first.id).replace(/\D/g, ''))
    : cleanText(first.text ?? first.summary ?? first.definition ?? '');
  if (!text) {
    throw httpError('Source has no text', 422, 'This source has no text available to explain. Try another type or topic.');
  }

  const source = { name: first.source, title: first.title, link: first.link, id: first.id };
  const explanation = await explain({
    topic: clip(query, 200),
    language,
    source: { name: source.name, text: clip(text, 4000) },
  });
  return { topic: query, englishQuery, type, source, explanation };
}));

app.get('/api/ai/status', (_, res) => res.json(aiStatus()));

// Tool 02 — a text chatbot using the same hosted AI adapter as Search.
app.post('/api/chat', rateLimit(8, 60_000), handler(async ({ body }) => {
  const { messages, language = 'en' } = body ?? {};
  return chat({ messages, language });
}));

// Study — AI quiz (grounded in the top MeSH definition when one exists) and word builder.
app.post('/api/quiz', rateLimit(6, 60_000), handler(async ({ body }) => {
  const topic = cleanText(body?.topic ?? '').slice(0, 100);
  if (!topic) throw httpError('Missing topic', 400, 'Please enter a topic.');
  let reference = '';
  try { reference = (await searchTerms(await toEnglishTerm(topic)))[0]?.definition ?? ''; } catch { /* grounding is optional */ }
  return quiz({ topic, language: body?.language, count: Math.min(Number(body?.count) || 5, 8), reference });
}));

app.post('/api/breakdown', rateLimit(10, 60_000), handler(async ({ body }) => {
  const term = cleanText(body?.term ?? '').slice(0, 60);
  if (!term) throw httpError('Missing term', 400, 'Please enter a term.');
  return breakdown({ term, language: body?.language });
}));

// Tool 03 — Clinical Trial Finder. Records come from our server; AI runs only
// on an explicit summary request and only on server-retrieved text.
app.post('/api/trials', rateLimit(20, 60_000), handler(async ({ body }) => {
  const { condition, status } = body ?? {};
  return searchTrials({ condition, status });
}));

app.post('/api/trials/summary', rateLimit(6, 60_000), handler(async ({ body }) => {
  const { id, language = 'en' } = body ?? {};
  const trial = await getTrial(id);
  const summary = await summarize({
    label: 'clinical trial record',
    language,
    source: { name: trial.source, text: trial.text },
  });
  return { id: trial.id, summary, source: { name: trial.source, title: trial.title } };
}));

// Tool 04 — Medication Label Lookup. RxNorm and openFDA are called only here.
app.post('/api/drugs', rateLimit(20, 60_000), handler(async ({ body }) => {
  return searchDrugs({ query: body?.query });
}));

// Tool 01 — chest X-ray analysis. The provider API is called only from here;
// the browser talks to our own backend and never opens the provider site.
app.post('/api/xray', rateLimit(6, 60_000), handler(async ({ body }) => {
  const { data, name, mime, models } = body ?? {};
  return analyzeXray({ data, name, mime, models });
}));

app.get('/api/xray/image', rateLimit(60, 60_000), async (req, res, next) => {
  try {
    const image = await xrayImage(req.query.path);
    res.setHeader('Content-Type', image.type);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(image.body);
  } catch (e) { next(e); }
});

app.get('/api/ping', (_, res) => res.json({ ok: true }));

app.use('/api', (_, res) => res.status(404).json({ error: 'Endpoint not found.' }));

// `npm run build && npm start` serves the website and the API from one port.
const dist = fileURLToPath(new URL('../dist', import.meta.url));
if (!process.env.VERCEL && existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_, res) => res.sendFile(join(dist, 'index.html')));
}

// Centralized error handler: log details on the server, return safe messages.
const NETWORK_CODES = new Set(['ENOTFOUND', 'ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_SOCKET']);
// A failed fetch() (no internet, DNS problem, firewall, or a slow service) throws a plain error.
// Explain it instead of showing a bare "Internal server error".
function networkProblem(err) {
  const code = err?.cause?.code;
  const timedOut = err?.name === 'TimeoutError' || err?.name === 'AbortError';
  if (!timedOut && !NETWORK_CODES.has(code) && err?.message !== 'fetch failed') return null;
  const host = err?.cause?.hostname;
  return timedOut
    ? 'An external service took too long to answer. Please try again.'
    : `Could not reach ${host || 'an external service'}. Check your internet connection and try again.`;
}

app.use((err, req, res, _next) => {
  const network = err.status ? null : networkProblem(err);
  const status = err.status ?? (network ? 504 : err.type === 'entity.parse.failed' ? 400 : 500);
  // Refused logins and locked features are expected; log real failures only.
  if (![401, 402, 403].includes(status)) console.error(`[${req.method} ${req.path}]`, err);
  let message = err.publicMessage ?? network ?? (status >= 500 ? 'Internal server error.' : err.message);
  // While developing locally, say what failed (the full trace is in the terminal). Never on a live site.
  if (!err.publicMessage && !network && status >= 500 && !process.env.VERCEL && process.env.NODE_ENV !== 'production') {
    message += ` (${err.name}: ${String(err.message).slice(0, 140)}. See the terminal.)`;
  }
  res.status(status).json({ error: message });
});

// Vercel imports this module from api/[...all].js, so export the app there.
// Only open a port when the file is run directly (local development).
export default app;

if (!process.env.VERCEL) {
  const port = process.env.PORT || 8787;
  app.listen(port, () => {
    console.log(`MedNexus API listening on http://localhost:${port}`);
    const ai = aiConfigSummary();
    console.log(`AI provider: ${ai.provider}${ai.model ? ` (${ai.model})` : ''}`);
    if (ai.free) console.warn('WARNING: the free Pollinations provider allows about 1 AI request per minute. Set AI_PROVIDER=gemini and GEMINI_API_KEY in .env for fast answers.');
    else if (!ai.hasKey) console.warn('WARNING: no AI key found in .env, so AI features will fail. Run "npm run check".');
  });
}
