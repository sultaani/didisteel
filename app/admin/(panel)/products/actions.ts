'use server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';
import { bool, bounce, numOrNull, str, uniqueSlug } from '@/lib/admin-helpers';

const { products, productImages } = schema;

export async function saveProductAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get('id') || 0);
  const back = id ? `/admin/products/${id}` : '/admin/products/new';
  const name = str(f, 'name', 200); const categoryId = numOrNull(f, 'categoryId');
  if (!name) bounce(back, { error: 'Product name is required.' });
  if (!categoryId) bounce(back, { error: 'Please choose a category. Create one first if none exist.' });
  const gallery = [...new Set(f.getAll('galleryIds').map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 20);
  const mainImageId = numOrNull(f, 'mainImageId') ?? gallery[0] ?? null;
  const slug = await uniqueSlug(products, str(f, 'slug', 120) || name, id || undefined);
  const values = {
    name, slug, categoryId, mainImageId, shortDescription: str(f, 'shortDescription', 400), description: str(f, 'description', 6000),
    featured: bool(f, 'featured'), published: bool(f, 'published'), updatedAt: new Date(),
  };
  let pid = id;
  await db.transaction(async (tx) => {
    if (id) await tx.update(products).set(values).where(eq(products.id, id));
    else pid = (await tx.insert(products).values(values).returning({ id: products.id }))[0].id;
    await tx.delete(productImages).where(eq(productImages.productId, pid));
    const imgs = gallery.filter((g) => g !== mainImageId);
    if (imgs.length) await tx.insert(productImages).values(imgs.map((mediaId, i) => ({ productId: pid, mediaId, sortOrder: i })));
  });
  revalidatePath('/', 'layout');
  redirect(`/admin/products/${pid}?saved=1`);
}

export async function deleteProductAction(f: FormData) {
  await requireAdmin();
  await db.delete(products).where(eq(products.id, Number(f.get('id'))));
  revalidatePath('/', 'layout');
  redirect('/admin/products?saved=Product+deleted.');
}

export async function quickToggleAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get('id')); const field = String(f.get('field'));
  if (field !== 'featured' && field !== 'published') return;
  await db.update(products).set({ [field]: f.get('value') === '1', updatedAt: new Date() }).where(eq(products.id, id));
  revalidatePath('/', 'layout');
  redirect(String(f.get('back') || '/admin/products'));
}
