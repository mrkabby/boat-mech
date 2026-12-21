import { requireSuperAdminPage } from '../../lib/server/auth';

import type { Metadata } from 'next';
import { getUsers } from '../../lib/server/users';
import UserManagement from '../../components/admin/UserManagement';
import { updateUserRoleAction, toggleUserStatusAction } from '../../actions/users';

export const metadata: Metadata = {
  title: 'Manage Users - Boat Mech Admin',
  description: 'View and manage user accounts and roles.',
};

// User records come from Firebase Admin and must be loaded at request time.
export const dynamic = 'force-dynamic';

export default async function ManageUsersPage() {
  await requireSuperAdminPage();
  const users = await getUsers();

  return (
    <div className="space-y-6">
      <UserManagement 
        initialUsers={users}
        onUpdateRole={updateUserRoleAction}
        onToggleStatus={toggleUserStatusAction}
      />
    </div>
  );
}
