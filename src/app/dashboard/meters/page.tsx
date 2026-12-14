import { getDb } from "@/lib/db";
import { stripeMeters } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function MetersPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";
  const environment = ((searchParams.environment as string) || "test") as "test" | "live";

  let meters: any[] = [];
  try {
    meters = await getDb().query.stripeMeters.findMany({
      where: eq(stripeMeters.organizationId, orgId),
    });
  } catch {
    meters = [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Meters</h1>
          <p className="text-[#5A5854]">Discovered Stripe Billing Meters for {environment} mode.</p>
        </div>
        <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
          Sync from Stripe
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD9D0]">
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Meter</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Meter ID</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Event Name</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Aggregation</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Status</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Supported</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Last Synced</th>
            </tr>
          </thead>
          <tbody>
            {meters.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#5A5854]">
                  No meters discovered yet. Connect Stripe and sync to discover Billing Meters.
                </td>
              </tr>
            ) : (
              meters.map((m) => (
                <tr key={m.id} className="border-b border-[#DCD9D0] hover:bg-[#F7F6F2] transition-colors">
                  <td className="py-4 text-sm text-[#161614]">{m.displayName}</td>
                  <td className="py-4 text-sm text-[#161614] font-mono">{m.stripeMeterId}</td>
                  <td className="py-4 text-sm text-[#161614] font-mono">{m.eventName}</td>
                  <td className="py-4 text-sm text-[#161614] font-mono">{m.aggregationFormula}</td>
                  <td className="py-4 text-sm text-[#161614]">{m.status}</td>
                  <td className="py-4 text-sm">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${m.isSupported ? "bg-[#16865B]/10 text-[#16865B]" : "bg-[#D04444]/10 text-[#D04444]"}`}>
                      {m.isSupported ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-[#161614]">{m.lastSyncedAt ? new Date(m.lastSyncedAt).toLocaleDateString() : "Never"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {(meters.length === 0 || meters.some((m) => !m.isSupported)) && (
        <div className="bg-[#FDF3F2] border border-[#F2CFC8] rounded-xl p-4">
          <h3 className="text-sm font-semibold text-[#D04444] mb-2">Unsupported Meters</h3>
          <p className="text-sm text-[#5A5854]">
            Some meters have aggregation formulas that MeterGuard cannot reconcile (only SUM, COUNT, and LAST are supported).
          </p>
        </div>
      )}
    </div>
  );
}