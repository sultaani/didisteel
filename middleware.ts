import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();
  const token = req.cookies.get('dd_session')?.value;
  let ok = false;
  if (token && process.env.AUTH_SECRET) {
    try { await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET)); ok = true; } catch { ok = false; }
  }
  if (!ok) {
    const url = req.nextUrl.clone(); url.pathname = '/admin/login'; url.search = '';
    const res = NextResponse.redirect(url); res.headers.set('Cache-Control', 'no-store'); return res;
  }
  const res = NextResponse.next(); res.headers.set('Cache-Control', 'no-store'); return res;
}
export const config = { matcher: ['/admin/:path*'] };
