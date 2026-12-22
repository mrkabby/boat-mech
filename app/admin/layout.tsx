import type { ReactNode } from 'react';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { isSuperAdmin, requireAdminPage } from '../lib/server/auth';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const superAdmin = isSuperAdmin(await requireAdminPage());
  return (
    <div className="flex min-h-screen bg-muted/30">
      <AdminSidebar superAdmin={superAdmin} />
      <main className="flex-1 p-6 pl-16 lg:p-8">{children}</main>
    </div>
  );
}
