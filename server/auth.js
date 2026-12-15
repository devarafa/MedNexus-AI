// Accounts, sessions, subscriptions, admin API and the premium gate.
import { Router } from 'express';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { connect } from './db.js';
import { httpError } from './utils.js';

const DAYS = { monthly: 30, yearly: 365 };
// Anything NOT listed here needs an active subscription.
const FREE = new Set(['GET /ai/status', 'GET /ping', 'GET /terms', 'GET /research', 'GET /health',
  'GET /trials', 'GET /drugs', 'POST /trials', 'POST /drugs']);

const hash = (pw, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
const verify = (pw, stored) => timingSafeEqual(Buffer.from(hash(pw, stored.split(':')[0])), Buffer.from(stored));
const sha = (s) => createHash('sha256').update(s).digest('hex');
const active = (u) => u.plan !== 'free' && Number(u.until) > Date.now();
const view = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, plan: active(u) ? u.plan : 'free',
  until: active(u) ? Number(u.until) : null, requested: u.requested, blocked: !!u.blocked, createdAt: u.createdAt });

const insert = (q, id, name, email, password, role = 'user') => q(
  'INSERT INTO users(id,name,email,pass,role,createdAt) VALUES(?,?,?,?,?,?)',
  id, name, email, hash(password), role, new Date().toISOString());

// The admin comes only from environment variables, never from public sign-up.
async function seed(q) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 10) return console.warn('ADMIN_PASSWORD must be at least 10 characters. Admin not created.');
  const [u] = await q('SELECT id FROM users WHERE email=?', email);
  if (u) await q("UPDATE users SET role='admin', pass=? WHERE id=?", hash(password), u.id);
  else await insert(q, randomUUID(), 'Admin', email, password, 'admin');
}
const db = () => connect(seed);

const token = (req) => /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1];
// Every AI request needs to know who is asking. Asking the database each time adds a network round trip
// (noticeable with a hosted database), so the answer is kept briefly. Changes by the admin or a logout
// clear it at once on this server; other servers catch up within 20 seconds.
const sessionCache = new Map();
const SESSION_TTL = 20_000;
let settingsCache = { openAccess: true, until: 0 };
async function getSettings() {
  if (settingsCache.until > Date.now()) return settingsCache;
  const q = await db();
  const [row] = await q("SELECT value FROM settings WHERE key='open_access'");
  settingsCache = { openAccess: row ? row.value === '1' : true, until: Date.now() + SESSION_TTL };
  return settingsCache;
}
async function setOpenAccess(value) {
  const q = await db();
  await q("INSERT OR REPLACE INTO settings(key, value) VALUES('open_access', ?)", value ? '1' : '0');
  settingsCache = { openAccess: !!value, until: Date.now() + SESSION_TTL };
  return settingsCache;
}

async function currentUser(req) {
  const t = token(req);
  if (!t) return null;
  const key = sha(t);
  const hit = sessionCache.get(key);
  if (hit && hit.until > Date.now()) return hit.user;
  const q = await db();
  const [u] = await q('SELECT u.* FROM sessions s JOIN users u ON u.id=s.userId WHERE s.token=? AND s.expires>?', key, Date.now());
  const user = u && !u.blocked ? u : null;
  if (sessionCache.size > 500) sessionCache.clear();
  sessionCache.set(key, { user, until: Date.now() + SESSION_TTL });
  return user;
}

const cookie = (res, value, maxAge) => res.cookie('sid', value, {
  httpOnly: true, sameSite: 'lax', path: '/', maxAge,
  secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
});
async function signIn(res, id) {
  const q = await db();
  const t = randomBytes(32).toString('hex');
  const week = 7 * 86400_000;
  await q('DELETE FROM sessions WHERE expires<?', Date.now());
  await q('INSERT INTO sessions VALUES(?,?,?)', sha(t), id, Date.now() + week);
  cookie(res, t, week);
  const [u] = await q('SELECT * FROM users WHERE id=?', id);
  res.json(view(u));
}

const text = (v, min, max) => {
  if (typeof v !== 'string' || v.trim().length < min || v.length > max) throw httpError('Check the fields and try again.');
  return v;
};
const forgetSessions = () => sessionCache.clear();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const need = wrap(async (req, _res, next) => {
  req.user = await currentUser(req);
  if (!req.user) throw httpError('Log in first.', 401);
  next();
});
const adminOnly = [need, (req, _res, next) => next(req.user.role === 'admin' ? undefined : httpError('Not allowed.', 403))];

export function authRoutes(rateLimit) {
  const r = Router();

  r.use((req, _res, next) => next(req.method === 'GET' || req.is('application/json') || !req.headers['content-type']
    ? undefined : httpError('Invalid request.', 415)));

  r.get('/auth/me', wrap(async (req, res) => {
    const u = await currentUser(req);
    const settings = await getSettings();
    res.json({ user: u ? view(u) : null, payment: process.env.PAYMENT_INFO || '', openAccess: settings.openAccess });
  }));

  r.post('/auth/register', rateLimit(10, 15 * 60_000), wrap(async (req, res) => {
    const email = text(req.body.email, 5, 200).trim().toLowerCase();
    const password = text(req.body.password, 8, 200);
    const name = text(req.body.name, 2, 80).trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError('Check the fields and try again.');
    const q = await db();
    const [found] = await q('SELECT id FROM users WHERE email=?', email);
    if (found) throw httpError('This email already has an account. Log in instead.', 409);
    const id = randomUUID();
    await insert(q, id, name, email, password);
    await signIn(res, id);
  }));

  r.post('/auth/login', rateLimit(10, 15 * 60_000), wrap(async (req, res) => {
    const email = text(req.body.email, 5, 200).trim().toLowerCase();
    const password = text(req.body.password, 8, 200);
    const q = await db();
    const [u] = await q('SELECT * FROM users WHERE email=?', email);
    if (!u || !verify(password, u.pass)) throw httpError('Wrong email or password.', 401);
    if (u.blocked) throw httpError('This account is blocked. Contact the admin.', 403);
    await signIn(res, u.id);
  }));

  r.post('/auth/logout', wrap(async (req, res) => {
    if (token(req)) await (await db())('DELETE FROM sessions WHERE token=?', sha(token(req)));
    forgetSessions();
    cookie(res, '', 0);
    res.json({});
  }));

  r.patch('/account', need, wrap(async (req, res) => {
    await (await db())('UPDATE users SET name=? WHERE id=?', text(req.body.name, 2, 80).trim(), req.user.id);
    res.json({});
  }));

  r.post('/account/password', rateLimit(10, 15 * 60_000), need, wrap(async (req, res) => {
    if (!verify(text(req.body.old, 1, 200), req.user.pass)) throw httpError('Current password is wrong.');
    const q = await db();
    await q('UPDATE users SET pass=? WHERE id=?', hash(text(req.body.password, 8, 200)), req.user.id);
    await q('DELETE FROM sessions WHERE userId=? AND token<>?', req.user.id, sha(token(req)));
    forgetSessions();
    res.json({});
  }));

  // Creates a request only. The admin approves it after receiving the payment.
  r.post('/account/subscribe', need, wrap(async (req, res) => {
    if (!Object.hasOwn(DAYS, req.body.plan)) throw httpError('Invalid request.');
    await (await db())('UPDATE users SET requested=? WHERE id=?', req.body.plan, req.user.id);
    res.json({});
  }));

  r.get('/admin/users', adminOnly, wrap(async (_req, res) => {
    res.json((await (await db())('SELECT * FROM users ORDER BY createdAt DESC')).map(view));
  }));

  r.patch('/admin/settings', adminOnly, wrap(async (req, res) => {
    const settings = await setOpenAccess(Boolean(req.body.openAccess));
    res.json({ openAccess: settings.openAccess });
  }));

  r.patch('/admin/users/:id', adminOnly, wrap(async (req, res) => {
    const q = await db();
    const { id } = req.params;
    const { plan, role, blocked } = req.body;
    if (plan !== undefined) {
      const days = Object.hasOwn(DAYS, plan) ? DAYS[plan] : 0;
      await q('UPDATE users SET plan=?, until=?, requested=NULL WHERE id=?', days ? plan : 'free', days ? Date.now() + days * 86400_000 : null, id);
    }
    if (id !== req.user.id) {
      if (['user', 'admin'].includes(role)) await q('UPDATE users SET role=? WHERE id=?', role, id);
      if (blocked !== undefined) await q('UPDATE users SET blocked=? WHERE id=?', blocked ? 1 : 0, id);
    }
    forgetSessions();
    res.json({});
  }));

  r.delete('/admin/users/:id', adminOnly, wrap(async (req, res) => {
    if (req.params.id === req.user.id) throw httpError('Not allowed.', 403);
    const q = await db();
    await q('DELETE FROM sessions WHERE userId=?', req.params.id);
    await q('DELETE FROM users WHERE id=?', req.params.id);
    forgetSessions();
    res.json({});
  }));

  return r;
}

export const premiumGate = wrap(async (req, _res, next) => {
  if (req.method === 'OPTIONS' || FREE.has(`${req.method === 'HEAD' ? 'GET' : req.method} ${req.path}`)) return next();
  const settings = await getSettings();
  if (settings.openAccess) return next();
  const u = await currentUser(req);
  if (!u) throw httpError('Log in first.', 401);
  if (u.role !== 'admin' && !active(u)) throw httpError('Subscribe first.', 402);
  next();
});
