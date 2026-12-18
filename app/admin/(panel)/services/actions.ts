'use server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';
import { bool, bounce, numOrNull, str, uniqueSlug } from '@/lib/admin-helpers';

const { services } = schema;

export async function saveServiceAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get('id') || 0); const back = id ? `/admin/services/${id}` : '/admin/services/new';
  const name = str(f, 'name', 160);
  if (!name) bounce(back, { error: 'Service name is required.' });
  const values = {
    name, slug: await uniqueSlug(services, name, id || undefined), shortDescription: str(f, 'shortDescription', 300), description: str(f, 'description', 5000),
    imageId: numOrNull(f, 'imageId'), published: bool(f, 'published'), featured: bool(f, 'featured'),
  };
  let sid = id;
  if (id) await db.update(services).set(values).where(eq(services.id, id));
  else sid = (await db.insert(services).values({ ...values, sortOrder: (await db.$count(services)) + 1 }).returning({ id: services.id }))[0].id;
  revalidatePath('/', 'layout');
  redirect(`/admin/services/${sid}?saved=1`);
}

export async function deleteServiceAction(f: FormData) {
  await requireAdmin();
  await db.delete(services).where(eq(services.id, Number(f.get('id'))));
  revalidatePath('/', 'layout');
  redirect('/admin/services?saved=Service+deleted.');
}

export async function moveServiceAction(f: FormData) {
  await requireAdmin();
  const id = Number(f.get('id')); const dir = f.get('dir') === 'up' ? -1 : 1;
  const all = await db.select({ id: services.id }).from(services).orderBy(services.sortOrder, services.id);
  const i = all.findIndex((s) => s.id === id); const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) redirect('/admin/services');
  [all[i], all[j]] = [all[j], all[i]];
  await db.transaction(async (tx) => { for (let k = 0; k < all.length; k++) await tx.update(services).set({ sortOrder: k + 1 }).where(eq(services.id, all[k].id)); });
  revalidatePath('/', 'layout');
  redirect('/admin/services');
}
