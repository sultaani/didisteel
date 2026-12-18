'use server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';
import { bounce, numOrNull, str, uniqueSlug } from '@/lib/admin-helpers';

const { categories, products } = schema;

export async function saveCategoryAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get('id') || 0); const name = str(f, 'name', 120);
  if (!name) bounce('/admin/categories', { error: 'Category name is required.' });
  const values = { name, slug: await uniqueSlug(categories, name, id || undefined), description: str(f, 'description', 500), imageId: numOrNull(f, 'imageId'), sortOrder: Number(f.get('sortOrder')) || 0 };
  if (id) await db.update(categories).set(values).where(eq(categories.id, id));
  else await db.insert(categories).values({ ...values, sortOrder: (await db.$count(categories)) + 1 });
  revalidatePath('/', 'layout');
  redirect('/admin/categories?saved=1');
}

export async function deleteCategoryAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get('id'));
  const n = await db.$count(products, eq(products.categoryId, id));
  if (n > 0) bounce('/admin/categories', { error: `This category still contains ${n} product(s). Move or delete them first, then delete the category.` });
  await db.delete(categories).where(eq(categories.id, id));
  revalidatePath('/', 'layout');
  redirect('/admin/categories?saved=Category+deleted.');
}
