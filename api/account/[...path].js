import app from '../../server/index.js';
export default function handler(req, res) {
  const rawUrl = req.url || '/';
  const q = rawUrl.indexOf('?');
  const pathname = q >= 0 ? rawUrl.slice(0, q) : rawUrl;
  const search = q >= 0 ? rawUrl.slice(q) : '';
  const seg = req.query?.path ?? req.query?.all;
  const rest = Array.isArray(seg) ? seg.join('/') : (seg || pathname.replace(/^\/api\/account\/?/, '') || '');
  req.url = `/api/account${rest ? '/' + rest : ''}${search}`;
  return app(req, res);
}
