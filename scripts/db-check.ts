import '../db/env';
import { Pool } from 'pg';

const expected = ['admins','media','business_settings','locations','website_settings','page_contents','categories','products','product_images','services','contact_messages'];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) { console.error('DATABASE_URL is not set (.env.local).'); process.exit(1); }
  const host = (() => { try { return new URL(url).host; } catch { return '(unparseable)'; } })();
  console.log('Connecting to:', host, /-pooler\./.test(host) ? ' <-- POOLED url; use the direct one for db:push' : '');
  const pool = new Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false } });
  try {
    const r = await pool.query("select table_name from information_schema.tables where table_schema='public'");
    const have = new Set(r.rows.map((x: any) => x.table_name));
    let bad = 0;
    for (const t of expected) {
      if (!have.has(t)) { console.log(`MISSING  ${t}`); bad++; continue; }
      try { const c = await pool.query(`select count(*)::int n from "${t}"`); console.log(`ok       ${t} (${c.rows[0].n} rows)`); }
      catch (e: any) { console.log(`ERROR    ${t}: ${e.message}`); bad++; }
    }
    try { await pool.query('select is_read from contact_messages limit 1'); console.log('ok       contact_messages.is_read column'); }
    catch (e: any) { console.log('ERROR    contact_messages.is_read:', e.message); bad++; }
    console.log(bad ? `\n${bad} problem(s). Run: npm run db:push (direct, non-pooled URL), then re-run db:check.` : '\nAll good.');
  } catch (e: any) { console.error('Connection failed:', e.message, e.cause?.message ?? ''); process.exit(1); }
  finally { await pool.end(); }
}
main();
