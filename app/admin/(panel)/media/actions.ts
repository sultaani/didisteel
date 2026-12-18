'use server';
import { eq, inArray, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';
import { deleteStored, isCloudinaryConfigured } from '@/lib/storage';
import { importFromCloudinary } from '@/lib/cloudinary-import';

const { media, products, productImages, services, categories, businessSettings, websiteSettings, pageContents } = schema;

export async function mediaUsage(id: number): Promise<string[]> {
  const uses: string[] = [];
  const c = async (t: any, cond: any) => (await db.$count(t, cond)) > 0;
  if (await c(products, eq(products.mainImageId, id)) || await c(productImages, eq(productImages.mediaId, id))) uses.push('a product');
  if (await c(services, eq(services.imageId, id))) uses.push('a service');
  if (await c(categories, eq(categories.imageId, id))) uses.push('a category');
  if (await c(businessSettings, eq(businessSettings.logoId, id))) uses.push('the company logo');
  if (await c(websiteSettings, sql`${websiteSettings.faviconId} = ${id} or ${websiteSettings.ogImageId} = ${id}`)) uses.push('website settings');
  const pages = await db.select().from(pageContents);
  for (const p of pages) {
    const d = p.data as Record<string, unknown>;
    const ids = [d.heroImageIds, d.introImageId, d.imageId, d.ownerImageId].flat().filter((x) => typeof x === 'number');
    if (ids.includes(id)) uses.push(`the ${p.key} page`);
  }
  return uses;
}

export async function updateMediaAction(id: number, alt: string, showInGallery: boolean, featured: boolean) {
  await requireAdmin();
  await db.update(media).set({ alt: alt.slice(0, 200), showInGallery, featured: featured && showInGallery }).where(eq(media.id, id));
  revalidatePath('/', 'layout');
  return { ok: true as const };
}

export async function deleteMediaAction(id: number): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const uses = await mediaUsage(id);
  if (uses.length) return { ok: false, error: `This file is used by ${[...new Set(uses)].join(', ')}. Replace it there first, then delete it.` };
  const [row] = await db.delete(media).where(eq(media.id, id)).returning();
  if (row?.storageKey) await deleteStored(row.storageKey, row.kind);
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function bulkMediaAction(ids: number[], op: 'feature' | 'unfeature' | 'show' | 'hide' | 'delete'): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  ids = ids.filter((n) => Number.isInteger(n)).slice(0, 500);
  if (!ids.length) return { ok: false, message: 'Nothing selected.' };
  if (op === 'delete') {
    let done = 0, blocked = 0;
    for (const id of ids) { const r = await deleteMediaAction(id); if (r.ok) done++; else blocked++; }
    return { ok: true, message: `${done} deleted${blocked ? `, ${blocked} skipped because they are in use` : ''}.` };
  }
  const set = op === 'feature' ? { featured: true, showInGallery: true } : op === 'unfeature' ? { featured: false } : op === 'show' ? { showInGallery: true } : { showInGallery: false, featured: false };
  await db.update(media).set(set).where(inArray(media.id, ids));
  revalidatePath('/', 'layout');
  return { ok: true, message: `${ids.length} item(s) updated.` };
}

export async function importCloudinaryAction(prefix: string): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  if (!isCloudinaryConfigured()) return { ok: false, message: 'Cloudinary is not configured on the server yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.' };
  try {
    const r = await importFromCloudinary(prefix.trim().replace(/^\/+/, ''));
    revalidatePath('/', 'layout');
    return { ok: true, message: `Found ${r.found} file(s) on Cloudinary. Added ${r.added} new, ${r.skipped} already in the library.` };
  } catch (e) { return { ok: false, message: e instanceof Error ? e.message : 'Import failed.' }; }
}
