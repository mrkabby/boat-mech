"use server";

import { requireSuperAdmin } from '../lib/server/auth';

import { updateUserRole, toggleUserStatus } from '../lib/server/users';
import { revalidatePath } from 'next/cache';

export async function updateUserRoleAction(uid: string, role: 'user' | 'admin'): Promise<void> {
  const actor = await requireSuperAdmin();
  try {
    await updateUserRole(uid, role, actor);
    revalidatePath('/admin/users');
  } catch (error) {
    console.error('Error in updateUserRoleAction:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to update user role');
  }
}

export async function toggleUserStatusAction(uid: string, disabled: boolean): Promise<void> {
  const actor = await requireSuperAdmin();
  try {
    await toggleUserStatus(uid, disabled, actor);
    revalidatePath('/admin/users');
  } catch (error) {
    console.error('Error in toggleUserStatusAction:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to update user status');
  }
}
