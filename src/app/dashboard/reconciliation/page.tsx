import { getDb } from "@/lib/db";
import { reconciliationResults } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export default async function ReconciliationPage({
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
      limit: 50,
    });
  } catch {
    results = [];
  }

  const statusColors: Record<string, string> = {
    matched: "#16865B",
    under_recorded: "#D04444",
    over_recorded: "#D04444",
    missing_internal_data: "#C58A20",
    missing_stripe_data: "#C58A20",
    provisional: "#C58A20",
    pending: "#69717D",
    api_error: "#D04444",
    unsupported_configuration: "#69717D",
    investigation_required: "#C58A20",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#17191D]">Reconciliation</h1>
          <p className="text-[#69717D]">Compare internal usage against Stripe Billing Meters.</p>
        </div>
        <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">
          Run Reconciliation
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E8EC]">
              <th className="pb-3 text-xs text-[#69717D] font-medium">Customer</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Meter</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Event</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Bucket</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium text-right">Internal</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium text-right">Stripe</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium text-right">Delta</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium text-right">Variance</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {results.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-[#69717D]">
                  No reconciliation results yet. Connect Stripe and ingest usage data to begin.
                </td>
              </tr>
            ) : (
              results.map((r) => (
                <tr key={r.id} className="border-b border-[#E5E8EC] hover:bg-[#F7F8FA] transition-colors">
                  <td className="py-4 text-sm text-[#17191D] font-mono">{r.stripeCustomerId}</td>
                  <td className="py-4 text-sm text-[#17191D] font-mono">{r.stripeMeterId}</td>
                  <td className="py-4 text-sm text-[#17191D]">{r.meterEventName}</td>
                  <td className="py-4 text-sm text-[#17191D]">{new Date(r.bucketStart).toLocaleDateString()}</td>
                  <td className="py-4 text-sm text-[#17191D] font-mono text-right">{r.internalQuantity}</td>
                  <td className="py-4 text-sm text-[#17191D] font-mono text-right">{r.stripeQuantity}</td>
                  <td className="py-4 text-sm font-mono text-right">{r.deltaQuantity >= 0 ? "+" : ""}{r.deltaQuantity}</td>
                  <td className="py-4 text-sm font-mono text-right">{r.variancePercentage ? Number(r.variancePercentage).toFixed(2) + "%" : "—"}</td>
                  <td className="py-4 text-sm">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[r.reconciliationStatus] ? "bg-" + (statusColors[r.reconciliationStatus] === "#16865B" ? "bg-[#16865B]/10 text-[#16865B]" : statusColors[r.reconciliationStatus] === "#D04444" ? "bg-[#D04444]/10 text-[#D04444]" : "bg-[#C58A20]/10 text-[#C58A20]") : "bg-[#E5E8EC] text-[#69717D]"}`}>
                      {r.reconciliationStatus.replace(/_/g, " ").toUpperCase()}
                    </span>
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