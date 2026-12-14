import { getDb } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export default async function AuditPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";

  let logs: any[] = [];
  try {
    logs = await getDb().query.auditLogs.findMany({
      where: eq(auditLogs.organizationId, orgId),
      orderBy: [desc(auditLogs.createdAt)],
      limit: 100,
    });
  } catch {
    logs = [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Audit Log</h1>
        <p className="text-[#5A5854]">Append-only audit trail of all organization actions.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD9D0]">
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Timestamp</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Action</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Entity</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Entity ID</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#5A5854]">
                  No audit events yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b border-[#DCD9D0] hover:bg-[#F7F6F2] transition-colors">
                  <td className="py-4 text-sm text-[#161614] font-mono">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : "Unknown"}
                  </td>
                  <td className="py-4 text-sm text-[#161614]">{log.action}</td>
                  <td className="py-4 text-sm text-[#161614] font-mono">{log.entityType}</td>
                  <td className="py-4 text-sm text-[#161614] font-mono">{log.entityId || "—"}</td>
                  <td className="py-4 text-sm text-[#161614]">
                    {log.newValues ? (
                      <span className="text-xs text-[#5A5854]">
                        {log.newValues.length > 100 ? log.newValues.substring(0, 100) + "..." : log.newValues}
                      </span>
                    ) : (
                      <span className="text-xs text-[#5A5854]">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}