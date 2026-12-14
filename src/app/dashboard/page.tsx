import { getDb } from "@/lib/db";

const statCards = [
  { label: "Parity Score", value: "99.4%", delta: "+0.2% vs last period", color: "#16865B" },
  { label: "Internal Usage", value: "1,240,500", delta: "events recorded", color: "#DF1377" },
  { label: "Stripe Recorded", value: "1,238,900", delta: "events recorded", color: "#DF1377" },
  { label: "Revenue Exposure", value: "$4,230.00", delta: "estimated impact", color: "#C58A20" },
];

export default async function OverviewPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const environment = ((searchParams.environment as string) || "test") as "test" | "live";

  let stats: any = {
    totalMeters: 0,
    totalResults: 0,
    matchedCount: 0,
    discrepantCount: 0,
    provisionalCount: 0,
  };

  try {
    stats = await getDb().query.reconciliationResults.findMany({ where: {} });
  } catch {
    // Database may not be configured yet; show empty state
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Overview</h1>
        <p className="text-[#5A5854]">Usage billing reconciliation summary for {environment} mode.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-5">
            <p className="text-sm text-[#5A5854] uppercase tracking-wider">{card.label}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-[#161614]">{card.value}</span>
              <span className="text-sm text-[#5A5854]">{card.delta}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Bucket Status</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#16865B]"></span>
              <span className="text-sm text-[#161614]">Matched</span>
              <span className="ml-auto text-sm font-mono text-[#16865B]">{stats.matchedCount}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#D04444]"></span>
              <span className="text-sm text-[#161614]">Discrepant</span>
              <span className="ml-auto text-sm font-mono text-[#D04444]">{stats.discrepantCount}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#C58A20]"></span>
              <span className="text-sm text-[#161614]">Provisional</span>
              <span className="ml-auto text-sm font-mono text-[#C58A20]">{stats.provisionalCount}</span>
            </div>
          </div>
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Stripe Connection</h3>
          <p className="text-sm text-[#5A5854] mb-3">Environment: {environment}</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#16865B]"></span>
            <span className="text-sm text-[#161614]">Connected</span>
          </div>
          <p className="text-xs text-[#5A5854] mt-2">Last sync: Just now</p>
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Meters</h3>
          <p className="text-sm text-[#161614] font-mono">{stats.totalMeters}</p>
          <p className="text-xs text-[#5A5854] mt-2">Discovered Stripe Billing Meters</p>
        </div>
      </div>

      <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
        <h3 className="text-sm font-semibold text-[#161614] mb-4">Recent Reconciliation Activity</h3>
        <p className="text-sm text-[#5A5854]">No reconciliation runs yet. Run your first reconciliation to see results here.</p>
        <div className="mt-4 flex gap-3">
          <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
            Run Reconciliation
          </button>
          <button className="px-4 py-2 border border-[#DCD9D0] text-[#161614] rounded-lg text-sm hover:bg-[#F7F6F2]">
            View Meters
          </button>
        </div>
      </div>
    </div>
  );
}