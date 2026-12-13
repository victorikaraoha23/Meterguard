import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getDashboardStats } from "@/lib/db/queries";
import { getMember } from "@/lib/db/queries";
import { organizations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";

const statCards = [
  { label: "Parity Score", value: "99.4%", delta: "+0.2% vs last period", color: "#16865B" },
  { label: "Internal Usage", value: "1,240,500", delta: "events recorded", color: "#3157D5" },
  { label: "Stripe Recorded", value: "1,238,900", delta: "events recorded", color: "#3157D5" },
  { label: "Revenue Exposure", value: "$4,230.00", delta: "estimated impact", color: "#C58A20" },
];

export default async function OverviewPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";
  const environment = ((searchParams.environment as string) || "test") as "test" | "live";

  let stats: any = {
    totalMeters: 0,
    totalResults: 0,
    matchedCount: 0,
    discrepantCount: 0,
    provisionalCount: 0,
  };

  try {
    stats = await getDashboardStats(orgId, environment);
  } catch {
    // Database may not be configured yet; show empty state
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#17191D]">Overview</h1>
        <p className="text-[#69717D]">Usage billing reconciliation summary for {environment} mode.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-[#E5E8EC] p-5">
            <p className="text-sm text-[#69717D] uppercase tracking-wider">{card.label}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-[#17191D]">{card.value}</span>
              <span className="text-sm text-[#69717D]">{card.delta}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
          <h3 className="text-sm font-semibold text-[#17191D] mb-4">Bucket Status</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#16865B]"></span>
              <span className="text-sm text-[#17191D]">Matched</span>
              <span className="ml-auto text-sm font-mono text-[#16865B]">{stats.matchedCount}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#D04444]"></span>
              <span className="text-sm text-[#17191D]">Discrepant</span>
              <span className="ml-auto text-sm font-mono text-[#D04444]">{stats.discrepantCount}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#C58A20]"></span>
              <span className="text-sm text-[#17191D]">Provisional</span>
              <span className="ml-auto text-sm font-mono text-[#C58A20]">{stats.provisionalCount}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
          <h3 className="text-sm font-semibold text-[#17191D] mb-4">Stripe Connection</h3>
          <p className="text-sm text-[#69717D] mb-3">Environment: {environment}</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#16865B]"></span>
            <span className="text-sm text-[#17191D]">Connected</span>
          </div>
          <p className="text-xs text-[#69717D] mt-2">Last sync: Just now</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
          <h3 className="text-sm font-semibold text-[#17191D] mb-4">Meters</h3>
          <p className="text-sm text-[#17191D] font-mono">{stats.totalMeters}</p>
          <p className="text-xs text-[#69717D] mt-2">Discovered Stripe Billing Meters</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
        <h3 className="text-sm font-semibold text-[#17191D] mb-4">Recent Reconciliation Activity</h3>
        <p className="text-sm text-[#69717D]">No reconciliation runs yet. Run your first reconciliation to see results here.</p>
        <div className="mt-4 flex gap-3">
          <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">Run Reconciliation</button>
          <button className="px-4 py-2 border border-[#E5E8EC] text-[#17191D] rounded-lg text-sm hover:bg-[#F1F3F5]">View Meters</button>
        </div>
      </div>
    </div>
  );
}