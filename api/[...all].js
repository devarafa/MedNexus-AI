// Vercel serverless entry point for the Express API.
// Vercel routes every /api/* request to this catch-all function; the Express
// app lives in server/index.js and is imported without opening a port.
import app from '../server/index.js';

export default function handler(req, res) {
  const rawUrl = req.url || '/';
  const queryIndex = rawUrl.indexOf('?');
  const pathname = queryIndex >= 0 ? rawUrl.slice(0, queryIndex) : rawUrl;

  // Vercel exposes catch-all segments on the bracket name (req.query.all),
  // while req.url normally keeps the original /api/... path. Support both so
  // the Express routes always receive a real /api path.
  const segments = req.query?.all ?? req.query?.path;

  let apiPath;
  if (Array.isArray(segments) && segments.length) apiPath = `/${segments.join('/')}`;
  else if (typeof segments === 'string' && segments) apiPath = `/${segments}`;
  else if (pathname.startsWith('/api')) apiPath = pathname.slice(4) || '/';
  else apiPath = pathname || '/';

  // Preserve the query string for Express (e.g. /api/terms?q=...).
  let search = queryIndex >= 0 ? rawUrl.slice(queryIndex) : '';
  if (!search && req.query) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(req.query)) {
      if (key === 'all' || key === 'path') continue;
      for (const item of Array.isArray(value) ? value : [value]) {
        if (item !== undefined && item !== null) params.append(key, String(item));
      }
    }
    const query = params.toString();
    if (query) search = `?${query}`;
  }

  req.url = `/api${apiPath.startsWith('/') ? '' : '/'}${apiPath}${search}`;
  return app(req, res);
}
