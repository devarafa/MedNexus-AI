export const shortUrl = (u = '') => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
export const clip = (s = '', n = 400) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);
