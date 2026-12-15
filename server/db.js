// SQLite everywhere: a local file while developing, Turso (hosted SQLite) online.
import { mkdirSync } from 'node:fs';
import { createClient } from '@libsql/client';

let ready;
async function open() {
  let url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    if (process.env.VERCEL) throw new Error('Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Vercel.');
    mkdirSync('data', { recursive: true });
    url = 'file:data/app.db';
  }
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  await client.execute(`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, pass TEXT,
    role TEXT DEFAULT 'user', plan TEXT DEFAULT 'free', until INTEGER, requested TEXT, blocked INTEGER DEFAULT 0, createdAt TEXT)`);
  await client.execute('CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, userId TEXT, expires INTEGER)');
  await client.execute('CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT)');
  await client.execute("INSERT OR IGNORE INTO settings(key, value) VALUES('open_access', '1')");
  return client;
}

export async function connect(seed) {
  ready ??= open().then(async (client) => {
    const all = async (sql, ...args) => (await client.execute({ sql, args })).rows;
    await seed(all);
    return all;
  }).catch((e) => { ready = undefined; throw e; });
  return ready;
}
