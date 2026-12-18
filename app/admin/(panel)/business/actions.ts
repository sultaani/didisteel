'use server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db, schema } from '@/db';
import { requireAdmin } from '@/lib/auth';
import { bounce, numOrNull, parseList, str } from '@/lib/admin-helpers';

const url = z.string().max(300).refine((v) => v === '' || /^https?:\/\//i.test(v), 'Links must start with http:// or https://');

export async function saveBusinessAction(f: FormData) {
  await requireAdmin();
  const parsed = z.object({
    businessName: z.string().min(2, 'Business name is required').max(200),
    rcNumber: z.string().max(50), email: z.string().max(255).refine((v) => v === '' || /^\S+@\S+\.\S+$/.test(v), 'Enter a valid email address'),
    primaryPhone: z.string().min(5, 'Primary phone is required').max(40), whatsappNumber: z.string().max(40),
    facebook: url, instagram: url, twitter: url, tiktok: url, youtube: url, linkedin: url,
  }).safeParse({
    businessName: str(f, 'businessName'), rcNumber: str(f, 'rcNumber'), email: str(f, 'email'), primaryPhone: str(f, 'primaryPhone'), whatsappNumber: str(f, 'whatsappNumber'),
    facebook: str(f, 'facebook'), instagram: str(f, 'instagram'), twitter: str(f, 'twitter'), tiktok: str(f, 'tiktok'), youtube: str(f, 'youtube'), linkedin: str(f, 'linkedin'),
  });
  if (!parsed.success) bounce('/admin/business', { error: parsed.error.issues[0].message });
  const year = Number(f.get('yearEstablished'));
  const phones = str(f, 'additionalPhones').split(/[\n,]/).map((s) => s.trim()).filter(Boolean).slice(0, 6);
  const values = {
    ...parsed.data, yearEstablished: Number.isInteger(year) && year > 1900 && year <= new Date().getFullYear() ? year : null,
    shortDescription: str(f, 'shortDescription', 400), fullDescription: str(f, 'fullDescription', 4000),
    logoId: numOrNull(f, 'logoId'), additionalPhones: phones,
  };
  await db.insert(schema.businessSettings).values({ id: 1, ...values }).onConflictDoUpdate({ target: schema.businessSettings.id, set: values });
  const locs = parseList(f, 'locations', ['label', 'note', 'address', 'city', 'state', 'country', 'mapsLink'], 8).filter((l) => l.label && l.address);
  await db.transaction(async (tx) => {
    await tx.delete(schema.locations);
    if (locs.length) await tx.insert(schema.locations).values(locs.map((l, i) => ({ label: l.label, note: l.note, address: l.address, city: l.city, state: l.state, country: l.country || 'Nigeria', mapsLink: /^https?:\/\//i.test(l.mapsLink) ? l.mapsLink : '', sortOrder: i + 1 })));
  });
  revalidatePath('/', 'layout');
  redirect('/admin/business?saved=1');
}
