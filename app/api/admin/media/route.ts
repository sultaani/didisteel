import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, desc, eq, ilike, sql } from 'drizzle-orm';
import { db, schema } from '@/db';
import { guard } from '@/lib/api-guard';
import { ALLOWED_TYPES, cloudName, folder, isCloudinaryConfigured, verifyUploadResult } from '@/lib/storage';

export const dynamic = 'force-dynamic';
const { media } = schema;

export async function GET(req: Request) {
  const bad = await guard(req, { mutating: false }); if (bad) return bad;
  const u = new URL(req.url);
  const kind = u.searchParams.get('kind'); const q = u.searchParams.get('q')?.trim(); const f = u.searchParams.get('filter');
  const page = Math.max(1, Number(u.searchParams.get('page') || 1)); const limit = Math.min(100, Number(u.searchParams.get('limit') || 48));
  const conds = [] as any[];
  if (kind === 'image' || kind === 'video') conds.push(eq(media.kind, kind));
  if (q) conds.push(ilike(media.filename, `%${q}%`));
  if (f === 'featured') conds.push(eq(media.featured, true));
  if (f === 'hidden') conds.push(eq(media.showInGallery, false));
  const where = conds.length ? and(...conds) : undefined;
  const items = await db.select().from(media).where(where).orderBy(desc(media.createdAt), desc(media.id)).limit(limit).offset((page - 1) * limit);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(media).where(where);
  return NextResponse.json({ items, total: n, page, pages: Math.max(1, Math.ceil(n / limit)) });
}

const cld = z.object({
  mode: z.literal('cloudinary'), publicId: z.string().min(1).max(300), version: z.union([z.number(), z.string()]), signature: z.string().min(10),
  resourceType: z.enum(['image', 'video']), secureUrl: z.string().url(), bytes: z.number().int().nonnegative(),
  width: z.number().int().positive().nullable().optional(), height: z.number().int().positive().nullable().optional(),
  format: z.string().max(10), filename: z.string().min(1).max(200),
});
const local = z.object({
  mode: z.literal('local'), key: z.string().regex(/^uploads\/\d{4}\/\d{2}\/[a-f0-9]{10}-[a-z0-9-]*\.[a-z0-9]{2,4}$/),
  filename: z.string().min(1).max(200), contentType: z.string(), size: z.number().int().nonnegative(),
  width: z.number().int().positive().nullable().optional(), height: z.number().int().positive().nullable().optional(),
});

const altFrom = (name: string) => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim().slice(0, 120);

export async function POST(req: Request) {
  const bad = await guard(req); if (bad) return bad;
  const body = await req.json().catch(() => null);
  const c = cld.safeParse(body);
  if (c.success) {
    const d = c.data;
    if (!isCloudinaryConfigured()) return NextResponse.json({ error: 'Cloudinary is not configured' }, { status: 400 });
    if (!verifyUploadResult(d.publicId, d.version, d.signature) || !d.publicId.startsWith(`${folder()}/`) || !d.secureUrl.startsWith(`https://res.cloudinary.com/${cloudName()}/`))
      return NextResponse.json({ error: 'Upload could not be verified' }, { status: 400 });
    const [row] = await db.insert(media).values({
      storageKey: d.publicId, url: d.secureUrl, kind: d.resourceType, filename: d.filename, mimeType: `${d.resourceType}/${d.format}`,
      size: d.bytes, width: d.width ?? null, height: d.height ?? null, alt: altFrom(d.filename),
    }).onConflictDoNothing().returning();
    if (!row) { const [ex] = await db.select().from(media).where(eq(media.storageKey, d.publicId)); return NextResponse.json({ item: ex }); }
    return NextResponse.json({ item: row });
  }
  const l = local.safeParse(body);
  if (l.success && !isCloudinaryConfigured()) {
    const d = l.data; const t = ALLOWED_TYPES[d.contentType];
    if (!t) return NextResponse.json({ error: 'Unsupported file type' }, { status: 415 });
    const [row] = await db.insert(media).values({ storageKey: d.key, url: `/${d.key}`, kind: t.kind, filename: d.filename, mimeType: d.contentType, size: d.size, width: d.width ?? null, height: d.height ?? null, alt: altFrom(d.filename) }).returning();
    return NextResponse.json({ item: row });
  }
  return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
}
