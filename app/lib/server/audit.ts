import * as admin from 'firebase-admin';
import { adminDb } from '../firebaseAdmin';

export type AuditAction = 'create' | 'update' | 'delete' | 'role_change' | 'status_change' | 'refund';

export async function writeAuditLog(input: {
  actor: admin.auth.UserRecord;
  action: AuditAction;
  entityType: 'product' | 'user' | 'order';
  entityId: string;
  entityLabel?: string;
  changes?: Record<string, unknown>;
}) {
  await adminDb.collection('auditLogs').add({
    actor: {
      uid: input.actor.uid,
      email: input.actor.email ?? null,
      displayName: input.actor.displayName ?? null,
      role: input.actor.customClaims?.role ?? (input.actor.email?.toLowerCase() === process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() ? 'superadmin' : 'admin'),
    },
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    entityLabel: input.entityLabel ?? null,
    changes: input.changes ?? null,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

export interface AuditLog {
  id: string;
  actor: { uid: string; email?: string | null; displayName?: string | null; role?: string | null };
  action: AuditAction;
  entityType: 'product' | 'user' | 'order';
  entityId: string;
  entityLabel?: string | null;
  changes?: Record<string, unknown> | null;
  createdAt: Date;
}

export async function getAuditLogs(limit = 100): Promise<AuditLog[]> {
  const snapshot = await adminDb.collection('auditLogs').orderBy('createdAt', 'desc').limit(limit).get();
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    const timestamp = data.createdAt as admin.firestore.Timestamp | undefined;
    return {
      id: doc.id,
      actor: data.actor,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      entityLabel: data.entityLabel,
      changes: data.changes,
      createdAt: timestamp?.toDate?.() ?? new Date(),
    };
  });
}
