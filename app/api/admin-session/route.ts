import { NextResponse } from 'next/server';
import { adminCookie, currentAdmin, hasAdminAccess, isSuperAdmin, requestUser } from '../../lib/server/auth';
import { adminAuth } from '../../lib/firebaseAdmin';

const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' } as const;

export async function POST(request: Request) {
  const user = await requestUser(request);
  if (!user || !hasAdminAccess(user) || Date.now() / 1000 - user.auth_time > 300) {
    return NextResponse.json({ error: 'Sign in again as an administrator' }, { status: 403 });
  }
  const maxAge = 8 * 60 * 60;
  const token = request.headers.get('authorization')!.slice(7);
  const session = await adminAuth.createSessionCookie(token, { expiresIn: maxAge * 1000 });
  const response = NextResponse.json({ ok: true, role: isSuperAdmin(user) ? 'superadmin' : 'admin' });
  response.cookies.set(adminCookie, session, { ...options, maxAge });
  return response;
}

export async function GET() {
  const user = await currentAdmin();
  if (!user) return NextResponse.json({ role: 'user' });
  return NextResponse.json({ role: isSuperAdmin(user) ? 'superadmin' : 'admin' });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookie, '', { ...options, maxAge: 0 });
  return response;
}
