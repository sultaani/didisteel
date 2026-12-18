import { NextResponse } from 'next/server';
import { z } from 'zod';
import { guard } from '@/lib/api-guard';
import { ALLOWED_TYPES, isCloudinaryConfigured, makeLocalKey, presignCloudinary } from '@/lib/storage';

export const dynamic = 'force-dynamic';
const schema = z.object({ filename: z.string().min(1).max(200), contentType: z.string(), size: z.number().int().positive() });

export async function POST(req: Request) {
  const bad = await guard(req); if (bad) return bad;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const { filename, contentType, size } = parsed.data;
  const t = ALLOWED_TYPES[contentType];
  if (!t) return NextResponse.json({ error: 'Unsupported file type. Use JPG, PNG, WebP, AVIF, MP4, WebM or MOV.' }, { status: 415 });
  if (size > t.max) return NextResponse.json({ error: `File too large (max ${Math.round(t.max / 1048576)} MB for ${t.kind}s).` }, { status: 413 });
  if (isCloudinaryConfigured()) return NextResponse.json(presignCloudinary(t.kind));
  const key = makeLocalKey(filename, contentType);
  return NextResponse.json({ mode: 'local', key, uploadUrl: `/api/admin/media/local-upload?key=${encodeURIComponent(key)}`, headers: { 'Content-Type': contentType } });
}
