import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import { dbUrl } from './url';

const globalForDb = globalThis as unknown as { pgPool?: Pool };

function makePool() {
  const url = dbUrl();
  const local = /localhost|127\.0\.0\.1/.test(url);
  return new Pool({
    connectionString: url,
    max: process.env.VERCEL ? 3 : 10,
    ssl: local ? undefined : { rejectUnauthorized: false },
  });
}

export const pool = globalForDb.pgPool ?? makePool();
if (process.env.NODE_ENV !== 'production') globalForDb.pgPool = pool;
export const db = drizzle(pool, { schema });
export { schema };
