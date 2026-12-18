'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';
import { bounce, numOrNull, str } from '@/lib/admin-helpers';

export async function saveSettingsAction(f: FormData) {
  await requireAdmin();
  const siteTitle = str(f, 'siteTitle', 120), whatsappDefaultMessage = str(f, 'whatsappDefaultMessage', 500), footerCopyright = str(f, 'footerCopyright', 300);
  if (!siteTitle || !whatsappDefaultMessage || !footerCopyright) bounce('/admin/settings', { error: 'Title, WhatsApp message and footer text are required.' });
  const v = { siteTitle, siteDescription: str(f, 'siteDescription', 300), faviconId: numOrNull(f, 'faviconId'), ogImageId: numOrNull(f, 'ogImageId'), whatsappDefaultMessage, footerCopyright };
  await db.insert(schema.websiteSettings).values({ id: 1, ...v }).onConflictDoUpdate({ target: schema.websiteSettings.id, set: v });
  revalidatePath('/', 'layout');
  redirect('/admin/settings?saved=1');
}
