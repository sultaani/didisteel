'use server';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';

export async function setReadAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get('id')); const read = formData.get('read') === '1';
  await db.update(schema.contactMessages).set({ isRead: read }).where(eq(schema.contactMessages.id, id));
  revalidatePath('/admin', 'layout');
  redirect(String(formData.get('back') || '/admin/messages'));
}
export async function deleteMessageAction(formData: FormData) {
  await requireAdmin();
  await db.delete(schema.contactMessages).where(eq(schema.contactMessages.id, Number(formData.get('id'))));
  revalidatePath('/admin', 'layout');
  redirect('/admin/messages?saved=Message+deleted.');
}
