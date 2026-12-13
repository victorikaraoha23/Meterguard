import { getDb } from "@/lib/db";
import { reconciliationResults } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export default async function ReportsPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";
  const environment = ((searchParams.environment as string) || "test") as "test" | "live";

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
          <h1 className="text-2xl font-semibold text-[#17191D]">Reports</h1>
          <p className="text-[#69717D]">Export reconciliation data in CSV or JSON format.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">
            Export CSV
          </button>
          <button className="px-4 py-2 border border-[#E5E8EC] text-[#17191D] rounded-lg text-sm hover:bg-[#F1F3F5]">
            Export JSON
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
          <h3 className="text-sm font-semibold text-[#17191D] mb-4">Daily Report</h3>
          <p className="text-sm text-[#69717D] mb-4">Summary of all reconciliation activity for the past 24 hours.</p>
          <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8] w-full">
            Generate Daily Report
          </button>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
          <h3 className="text-sm font-semibold text-[#17191D] mb-4">Monthly Report</h3>
          <p className="text-sm text-[#69717D] mb-4">Comprehensive monthly reconciliation summary with trend analysis.</p>
          <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8] w-full">
            Generate Monthly Report
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
        <h3 className="text-sm font-semibold text-[#17191D] mb-4">Recent Reports</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E8EC]">
                <th className="pb-3 text-xs text-[#69717D] font-medium">Report Type</th>
                <th className="pb-3 text-xs text-[#69717D] font-medium">Period</th>
                <th className="pb-3 text-xs text-[#69717D] font-medium">Generated</th>
                <th className="pb-3 text-xs text-[#69717D] font-medium text-right">Records</th>
                <th className="pb-3 text-xs text-[#69717D] font-medium">Format</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#69717D]">
                    No reports generated yet. Run a reconciliation to create report data.
                  </td>
                </tr>
              ) : (
                results.slice(0, 10).map((r) => (
                  <tr key={r.id} className="border-b border-[#E5E8EC]">
                    <td className="py-4 text-sm text-[#17191D]">Reconciliation</td>
                    <td className="py-4 text-sm text-[#17191D] font-mono">{new Date(r.bucketStart).toLocaleDateString()}</td>
                    <td className="py-4 text-sm text-[#17191D]">{new Date(r.reconciledAt).toLocaleDateString()}</td>
                    <td className="py-4 text-sm text-[#17191D] font-mono text-right">1</td>
                    <td className="py-4 text-sm text-[#17191D]">JSON</td>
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