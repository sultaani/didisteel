import { redirect } from 'next/navigation';
import { and, eq, ne } from 'drizzle-orm';
import { db } from '@/db';
import { slugify } from './utils';

export function bounce(path: string, params: Record<string, string>): never {
  redirect(`${path}?${new URLSearchParams(params).toString()}`);
}
export const str = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? '').trim().slice(0, max);
export const bool = (f: FormData, k: string) => f.get(k) === 'on';
export const numOrNull = (f: FormData, k: string) => { const v = Number(f.get(k)); return Number.isInteger(v) && v > 0 ? v : null; };

export function parseList(f: FormData, k: string, keys: string[], maxItems = 12): Record<string, string>[] {
  try {
    const raw = JSON.parse(String(f.get(k) || '[]'));
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, maxItems).map((o) => Object.fromEntries(keys.map((key) => [key, String(o?.[key] ?? '').trim().slice(0, 1000)]))).filter((o) => keys.some((key) => o[key]));
  } catch { return []; }
}

/** Unique slug within a table that has `slug` and `id` columns. */
export async function uniqueSlug(table: any, base: string, excludeId?: number): Promise<string> {
  const root = slugify(base); let slug = root; let n = 2;
  for (;;) {
    const rows = await db.select({ id: table.id }).from(table).where(excludeId ? and(eq(table.slug, slug), ne(table.id, excludeId)) : eq(table.slug, slug)).limit(1);
    if (!rows.length) return slug;
    slug = `${root}-${n++}`;
  }
}
