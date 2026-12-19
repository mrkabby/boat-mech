import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminAuth } from '../firebaseAdmin';

export const adminCookie = 'boatmech_admin';

export async function requestUser(request: Request) {
  const token = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
  return token ? adminAuth.verifyIdToken(token, true).catch(() => null) : null;
}

export async function currentAdmin() {
  try {
    const session = (await cookies()).get(adminCookie)?.value;
    if (!session) return null;
    const { uid } = await adminAuth.verifySessionCookie(session, true);
    const user = await adminAuth.getUser(uid);
    return !user.disabled && user.customClaims?.role === 'admin' ? user : null;
  } catch {
    return null;
  }
}

export async function requireAdminPage() {
  if (!await currentAdmin()) redirect('/login?redirect=/admin');
}

export async function requireAdmin() {
  const user = await currentAdmin();
  if (!user) throw new Error('Administrator access required');
  return user;
}
