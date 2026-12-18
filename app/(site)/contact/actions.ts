'use server';
import { z } from 'zod';
import { db, schema } from '@/db';
import { clientIp } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';

export type ContactState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

const form = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z.string().trim().regex(/^[+\d][\d\s()-]{6,24}$/, 'Enter a valid phone number'),
  email: z.string().trim().max(255).refine((v) => v === '' || /^\S+@\S+\.\S+$/.test(v), 'Enter a valid email address'),
  subject: z.string().trim().min(3, 'Please enter a subject').max(160),
  message: z.string().trim().min(10, 'Please write a little more (at least 10 characters)').max(3000),
});

export async function submitContactAction(_prev: ContactState, f: FormData): Promise<ContactState> {
  // Spam protection: honeypot, minimum fill time, per-IP rate limit.
  if (String(f.get('website') || '').length > 0) return { ok: true }; // bots get a fake success
  const ts = Number(f.get('ts')); const age = Date.now() - ts;
  if (!Number.isFinite(ts) || age < 2500 || age > 1000 * 60 * 60 * 12) return { error: 'Please wait a moment and try sending again.' };
  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000)) return { error: 'You have sent several messages recently. Please try again later or call us.' };
  const parsed = form.safeParse({ name: f.get('name'), phone: f.get('phone'), email: f.get('email') ?? '', subject: f.get('subject'), message: f.get('message') });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors };
  }
  await db.insert(schema.contactMessages).values(parsed.data);
  return { ok: true };
}
