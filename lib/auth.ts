import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

export const COOKIE = 'dd_session';
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error('AUTH_SECRET must be set (16+ characters)');
  return new TextEncoder().encode(s);
}

export async function createSession(adminId: number, email: string) {
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' }).setSubject(String(adminId))
    .setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE,
  });
}

export async function destroySession() { (await cookies()).delete(COOKIE); }

export async function getSession(): Promise<{ id: number; email: string } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: Number(payload.sub), email: String(payload.email) };
  } catch { return null; }
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  const s = await getSession();
  if (!s) redirect('/admin/login');
  return s;
}

/** CSRF defence for JSON API routes: request Origin must match Host. */
export async function sameOrigin(req: Request): Promise<boolean> {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  const host = (await headers()).get('x-forwarded-host') || (await headers()).get('host');
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}
