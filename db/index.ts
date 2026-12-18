import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import { dbUrl } from './url';

const globalForDb = globalThis as unknown as { pgPool?: Pool };

const TRANSIENT = /terminat|ECONNRESET|ETIMEDOUT|EPIPE|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|timeout|Connection (closed|ended)|57P01|57P02|08006|08003|08001|53300/i;

function makePool() {
  const url = dbUrl();
  const local = /localhost|127\.0\.0\.1/.test(url);
  const pool = new Pool({
    connectionString: url,
    max: process.env.VERCEL ? 3 : 5,
    ssl: local ? undefined : { rejectUnauthorized: false },
    // Serverless Postgres (Neon) drops idle connections and sleeps when idle: drop ours first, wait for wake-ups.
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 20_000,
    keepAlive: true,
  });
  pool.on('error', (e) => console.error('[db] idle client error:', e.message)); // never crash on a dropped idle connection

  // Retry read-only queries once or twice when the connection (not the SQL) failed.
  const orig = pool.query.bind(pool) as any;
  (pool as any).query = async (...args: any[]) => {
    const text = typeof args[0] === 'string' ? args[0] : args[0]?.text || '';
    const readOnly = /^\s*select\b/i.test(text);
    for (let i = 0; ; i++) {
      try { return await orig(...args); }
      catch (e: any) {
        const msg = `${e?.message || ''} ${e?.code || ''}`;
        const transient = TRANSIENT.test(msg);
        console.error(`[db] query failed${transient ? ' (connection)' : ''}: ${e?.message}${e?.code ? ' [' + e.code + ']' : ''}`);
        if (!(readOnly && transient && i < 2)) throw e;
        await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      }
    }
  };
  return pool;
}

export const pool = globalForDb.pgPool ?? makePool();
if (process.env.NODE_ENV !== 'production') globalForDb.pgPool = pool;
export const db = drizzle(pool, { schema });
export { schema };
