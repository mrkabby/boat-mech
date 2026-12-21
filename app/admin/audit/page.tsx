import type { Metadata } from 'next';
import { requireSuperAdminPage } from '../../lib/server/auth';
import { getAuditLogs } from '../../lib/server/audit';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export const metadata: Metadata = { title: 'Audit Log - Boat Mech Admin' };
export const dynamic = 'force-dynamic';

export default async function AuditPage() {
  await requireSuperAdminPage();
  const logs = await getAuditLogs();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit log</CardTitle>
        <CardDescription>Recent changes made by administrators. Each entry records who made the change and what was affected.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {logs.length === 0 ? <p className="text-sm text-muted-foreground">No changes recorded yet.</p> : logs.map((log) => (
            <div key={log.id} className="flex flex-col gap-2 rounded-md border p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium capitalize">{log.action.replace('_', ' ')} {log.entityType}{log.entityLabel ? `: ${log.entityLabel}` : ''}</p>
                <p className="text-sm text-muted-foreground">by {log.actor.displayName || log.actor.email || log.actor.uid}</p>
                <p className="mt-1 text-xs text-muted-foreground">{log.createdAt.toLocaleString()}</p>
              </div>
              <Badge variant="outline">{log.actor.role || 'admin'}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
