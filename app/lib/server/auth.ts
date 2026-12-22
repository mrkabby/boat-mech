import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminAuth } from '../firebaseAdmin';

export const adminCookie = 'boatmech_admin';

const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();

export function isSuperAdmin(user: { email?: string | null; customClaims?: Record<string, unknown> | null; role?: string | null }) {
  return Boolean(
    superAdminEmail &&
    user.email?.trim().toLowerCase() === superAdminEmail
  ) || user.customClaims?.role === 'superadmin' || user.role === 'superadmin';
}

export function hasAdminAccess(user: { email?: string | null; customClaims?: Record<string, unknown> | null; role?: string | null }) {
  return user.customClaims?.role === 'admin' || user.customClaims?.role === 'superadmin' ||
    user.role === 'admin' || user.role === 'superadmin' || isSuperAdmin(user);
}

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
    return !user.disabled && user.emailVerified && hasAdminAccess(user) ? user : null;
  } catch {
    return null;
  }
}

export async function requireAdminPage() {
  const user = await currentAdmin();
  if (!user) redirect('/login?redirect=/admin');
  return user;
}

export async function requireSuperAdminPage() {
  const user = await currentAdmin();
  if (!user) redirect('/login?redirect=/admin');
  if (!isSuperAdmin(user)) redirect('/admin');
}

export async function requireAdmin() {
  const user = await currentAdmin();
  if (!user) throw new Error('Administrator access required');
  return user;
}

export async function requireSuperAdmin() {
  const user = await requireAdmin();
  if (!isSuperAdmin(user)) throw new Error('Super administrator access required');
  return user;
}
