'use server';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db, schema } from '@/db';
import { clientIp, createSession, destroySession, getSession } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';

export async function loginAction(formData: FormData) {
  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) redirect('/admin/login?error=Too+many+attempts.+Try+again+in+15+minutes.');
  const email = String(formData.get('email') || '').toLowerCase().trim();
  const password = String(formData.get('password') || '');
  const [admin] = await db.select().from(schema.admins).where(eq(schema.admins.email, email)).limit(1);
  // Compare against a dummy hash when the user does not exist to keep timing similar.
  const hash = admin?.passwordHash ?? '$2a$12$CwTycUXWue0Thq9StjUM0uJ8.hS2h3U5Kq7oJc4zS3sVqz0f9bW6u';
  const ok = await bcrypt.compare(password, hash);
  if (!admin || !ok) redirect('/admin/login?error=Incorrect+email+or+password.');
  await createSession(admin.id, admin.email);
  redirect('/admin');
}

export async function logoutAction() { await destroySession(); redirect('/admin/login'); }

export async function changePasswordAction(formData: FormData) {
  const s = await getSession(); if (!s) redirect('/admin/login');
  const cur = String(formData.get('current') || ''); const next = String(formData.get('next') || ''); const confirm = String(formData.get('confirm') || '');
  const [admin] = await db.select().from(schema.admins).where(eq(schema.admins.id, s.id)).limit(1);
  if (!admin || !(await bcrypt.compare(cur, admin.passwordHash))) redirect('/admin/account?error=Current+password+is+incorrect.');
  if (next.length < 10) redirect('/admin/account?error=New+password+must+be+at+least+10+characters.');
  if (next !== confirm) redirect('/admin/account?error=New+passwords+do+not+match.');
  await db.update(schema.admins).set({ passwordHash: await bcrypt.hash(next, 12) }).where(eq(schema.admins.id, s.id));
  redirect('/admin/account?saved=Password+updated.');
}
