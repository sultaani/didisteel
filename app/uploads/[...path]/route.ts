import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { isCloudinaryConfigured } from '@/lib/storage';

export const dynamic = 'force-dynamic';
const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' };

/** Serves locally stored uploads (development fallback only; production uses Cloudinary). */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (isCloudinaryConfigured()) return new NextResponse('Not found', { status: 404 });
  const parts = (await params).path;
  if (parts.some((p) => p.includes('..') || p.includes('\\'))) return new NextResponse('Bad path', { status: 400 });
  const file = path.join(process.cwd(), 'public', 'uploads', ...parts);
  try {
    const buf = await fs.readFile(file);
    return new NextResponse(buf, { headers: { 'Content-Type': TYPES[file.split('.').pop() || ''] || 'application/octet-stream', 'Cache-Control': 'public, max-age=3600' } });
  } catch { return new NextResponse('Not found', { status: 404 }); }
}
