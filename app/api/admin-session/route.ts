import { NextResponse } from 'next/server';
import { adminCookie, currentAdmin, hasAdminAccess, isSuperAdmin, requestUser } from '../../lib/server/auth';
import { adminAuth } from '../../lib/firebaseAdmin';

const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' } as const;

export async function POST(request: Request) {
  const identity = await requestUser(request);
  if (!identity) return NextResponse.json({ error: 'Invalid sign-in' }, { status: 401 });

  // Read current permissions, not the claims cached in a previously issued token.
  const user = await adminAuth.getUser(identity.uid);
  if (user.disabled || !user.emailVerified || !hasAdminAccess(user)) {
    return clearSession();
  }
  const role = isSuperAdmin(user) ? 'superadmin' : 'admin';
  if (Date.now() / 1000 - identity.auth_time > 300) {
    // Account role survives expiry, but dashboard access still requires recent sign-in.
    const existing = await currentAdmin();
    if (existing?.uid !== user.uid) return clearSession(role);
    return NextResponse.json({ ok: true, role });
  }
  const maxAge = 8 * 60 * 60;
  const token = request.headers.get('authorization')!.slice(7);
  const session = await adminAuth.createSessionCookie(token, { expiresIn: maxAge * 1000 });
  const response = NextResponse.json({ ok: true, role });
  response.cookies.set(adminCookie, session, { ...options, maxAge });
  return response;
}

export async function DELETE() {
  return clearSession();
}

function clearSession(role = 'user') {
  const response = NextResponse.json({ ok: true, role });
  response.cookies.set(adminCookie, '', { ...options, maxAge: 0 });
  return response;
}
