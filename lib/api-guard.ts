import { NextResponse } from 'next/server';
import { getSession, sameOrigin } from './auth';

/** Returns a NextResponse error if the request is not an authenticated, same-origin admin call. */
export async function guard(req: Request, opts: { mutating?: boolean } = { mutating: true }) {
  if (!(await getSession())) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  if (opts.mutating && !(await sameOrigin(req))) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  return null;
}
