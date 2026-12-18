import { defineConfig } from 'drizzle-kit';
import { dbUrl } from './db/url';
import { config } from 'dotenv';
config({ path: '.env.local' }); config();
export default defineConfig({
  schema: './db/schema.ts',
  out: './db/migrations',
  dialect: 'postgresql',
  dbCredentials: { url: dbUrl() },
});
