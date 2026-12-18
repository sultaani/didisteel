import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { guard } from '@/lib/api-guard';
import { ALLOWED_TYPES, isCloudinaryConfigured } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/** Development-only fallback used when Cloudinary is not configured. */
export async function PUT(req: Request) {
  if (isCloudinaryConfigured()) return NextResponse.json({ error: 'Disabled' }, { status: 404 });
  const bad = await guard(req); if (bad) return bad;
  const key = new URL(req.url).searchParams.get('key') || '';
  if (!/^uploads\/\d{4}\/\d{2}\/[a-f0-9]{10}-[a-z0-9-]*\.[a-z0-9]{2,4}$/.test(key)) return NextResponse.json({ error: 'Bad key' }, { status: 400 });
  const type = req.headers.get('content-type') || '';
  const t = ALLOWED_TYPES[type];
  if (!t) return NextResponse.json({ error: 'Unsupported type' }, { status: 415 });
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length > t.max) return NextResponse.json({ error: 'Too large' }, { status: 413 });
  const dest = path.join(process.cwd(), 'public', key);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, buf);
  return new NextResponse(null, { status: 200 });
}
