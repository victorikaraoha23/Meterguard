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
        <h1 className="text-2xl font-semibold text-[#17191D]">Audit Log</h1>
        <p className="text-[#69717D]">Append-only audit trail of all organization actions.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E8EC]">
              <th className="pb-3 text-xs text-[#69717D] font-medium">Timestamp</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Action</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Entity</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Entity ID</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#69717D]">
                  No audit events yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b border-[#E5E8EC] hover:bg-[#F7F8FA] transition-colors">
                  <td className="py-4 text-sm text-[#17191D] font-mono">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : "Unknown"}
                  </td>
                  <td className="py-4 text-sm text-[#17191D]">{log.action}</td>
                  <td className="py-4 text-sm text-[#17191D] font-mono">{log.entityType}</td>
                  <td className="py-4 text-sm text-[#17191D] font-mono">{log.entityId || "—"}</td>
                  <td className="py-4 text-sm text-[#17191D]">
                    {log.newValues ? (
                      <span className="text-xs text-[#69717D]">
                        {log.newValues.length > 100 ? log.newValues.substring(0, 100) + "..." : log.newValues}
                      </span>
                    ) : (
                      <span className="text-xs text-[#69717D]">—</span>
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