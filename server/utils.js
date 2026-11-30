import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };

export const stripTags = (s = '') =>
  String(s)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, (m) => ENTITIES[m] ?? m)
    .replace(/\s+/g, ' ')
    .trim();

export const clip = (s = '', n = 400) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);

// Removes control characters before user-derived text reaches a prompt or the UI.
export const cleanText = (s = '') => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();

export const httpError = (message, status = 400, publicMessage = message) =>
  Object.assign(new Error(message), { status, publicMessage });

// Search results carry a short-lived signature of their source payload. The explain
// endpoint verifies it before using client-supplied text, so a caller cannot inject
// an arbitrary "source" into the AI prompt.
const secret = process.env.SOURCE_SIGNING_SECRET || randomBytes(32).toString('hex');

const canonical = ({ type, id, name, text }) =>
  JSON.stringify(type === 'research' ? { type, id: String(id), name } : { type, id: String(id), name, text: clip(cleanText(text), 4000) });

const digest = (value) => createHmac('sha256', secret).update(value).digest('hex');

export const signSource = (source) => digest(canonical(source));

export function verifySource(source, token) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return false;
  const expected = Buffer.from(digest(canonical(source)), 'hex');
  const actual = Buffer.from(token, 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
