import { getDb } from "@/lib/db";
import { reconciliationResults } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export default async function ReportsPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";

  let results: any[] = [];
  try {
    results = await getDb().query.reconciliationResults.findMany({
      where: eq(reconciliationResults.organizationId, orgId),
      orderBy: [desc(reconciliationResults.reconciledAt)],
      limit: 100,
    });
  } catch {
    results = [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Reports</h1>
          <p className="text-[#5A5854]">Export reconciliation data in CSV or JSON format.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
            Export CSV
          </button>
          <button className="px-4 py-2 border border-[#DCD9D0] text-[#161614] rounded-lg text-sm hover:bg-[#F7F6F2]">
            Export JSON
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Daily Report</h3>
          <p className="text-sm text-[#5A5854] mb-4">Summary of all reconciliation activity for the past 24 hours.</p>
          <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66] w-full">
            Generate Daily Report
          </button>
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Monthly Report</h3>
          <p className="text-sm text-[#5A5854] mb-4">Comprehensive monthly reconciliation summary with trend analysis.</p>
          <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66] w-full">
            Generate Monthly Report
          </button>
        </div>
      </div>

      <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
        <h3 className="text-sm font-semibold text-[#161614] mb-4">Recent Reports</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD9D0]">
                <th className="pb-3 text-xs text-[#5A5854] font-medium">Report Type</th>
                <th className="pb-3 text-xs text-[#5A5854] font-medium">Period</th>
                <th className="pb-3 text-xs text-[#5A5854] font-medium">Generated</th>
                <th className="pb-3 text-xs text-[#5A5854] font-medium text-right">Records</th>
                <th className="pb-3 text-xs text-[#5A5854] font-medium">Format</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#5A5854]">
                    No reports generated yet. Run a reconciliation to create report data.
                  </td>
                </tr>
              ) : (
                results.slice(0, 10).map((r) => (
                  <tr key={r.id} className="border-b border-[#DCD9D0]">
                    <td className="py-4 text-sm text-[#161614]">Reconciliation</td>
                    <td className="py-4 text-sm text-[#161614] font-mono">{new Date(r.bucketStart).toLocaleDateString()}</td>
                    <td className="py-4 text-sm text-[#161614]">{new Date(r.reconciledAt).toLocaleDateString()}</td>
                    <td className="py-4 text-sm text-[#161614] font-mono text-right">1</td>
                    <td className="py-4 text-sm text-[#161614]">JSON</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}