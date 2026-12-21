import { adminAuth, adminDb } from '../firebaseAdmin';
import * as admin from 'firebase-admin';
import { writeAuditLog } from './audit';

export interface UserRecord {
  uid: string;
  email: string | undefined;
  displayName: string | undefined;
  role: 'user' | 'admin';
  emailVerified: boolean;
  disabled: boolean;
  creationTime: string;
  lastSignInTime: string | undefined;
}

export async function getUsers(): Promise<UserRecord[]> {
  try {
    const listUsersResult = await adminAuth.listUsers(100); // Get up to 100 users
    const users: UserRecord[] = [];

    for (const userRecord of listUsersResult.users) {
      // Get custom claims to check role
      const customClaims = userRecord.customClaims || {};
      const isConfiguredSuperAdmin = userRecord.email?.trim().toLowerCase() === process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
      const role: 'user' | 'admin' = isConfiguredSuperAdmin ? 'admin' : ((customClaims.role as 'user' | 'admin') || 'user');

      users.push({
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        role,
        emailVerified: userRecord.emailVerified,
        disabled: userRecord.disabled,
        creationTime: userRecord.metadata.creationTime,
        lastSignInTime: userRecord.metadata.lastSignInTime,
      });
    }

    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw new Error('Failed to fetch users');
  }
}

export async function updateUserRole(uid: string, role: 'user' | 'admin', actor: admin.auth.UserRecord): Promise<void> {
  try {
    if (role !== 'user' && role !== 'admin') throw new Error('Invalid role');
    const user = await adminAuth.getUser(uid);
    // Set custom claims
    await adminAuth.setCustomUserClaims(uid, { ...user.customClaims, role });

    // Also update Firestore for consistency
    const userDocRef = adminDb.collection('users').doc(uid);
    await userDocRef.set({
      role,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    await writeAuditLog({ actor, action: 'role_change', entityType: 'user', entityId: uid, entityLabel: user.email, changes: { role } });

    console.log(`Successfully updated role for user ${uid} to ${role}`);
  } catch (error) {
    console.error('Error updating user role:', error);
    throw new Error(`Failed to update user role: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function toggleUserStatus(uid: string, disabled: boolean, actor: admin.auth.UserRecord): Promise<void> {
  try {
    await adminAuth.updateUser(uid, { disabled });
    const user = await adminAuth.getUser(uid);
    await writeAuditLog({ actor, action: 'status_change', entityType: 'user', entityId: uid, entityLabel: user.email, changes: { disabled } });
    console.log(`Successfully ${disabled ? 'disabled' : 'enabled'} user ${uid}`);
  } catch (error) {
    console.error('Error updating user status:', error);
    throw new Error(`Failed to update user status: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
