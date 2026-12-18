import '../db/env';
import { pool } from '../db';
import { isCloudinaryConfigured } from '../lib/storage';
import { importFromCloudinary } from '../lib/cloudinary-import';

(async () => {
  if (!isCloudinaryConfigured()) throw new Error('Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET first.');
  const prefix = process.argv[2] || '';
  const r = await importFromCloudinary(prefix);
  console.log(`Found ${r.found} file(s) on Cloudinary${prefix ? ` under "${prefix}"` : ''}. Added ${r.added}, already present ${r.skipped}.`);
  await pool.end();
})().catch(async (e) => { console.error(e.message || e); await pool.end(); process.exit(1); });
