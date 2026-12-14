export default async function OverviewPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const environment = ((searchParams.environment as string) || "test") as "test" | "live";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Dashboard</h1>
        <p className="text-[#5A5854]">Overview of your billing reconciliation status for {environment} mode.</p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <p className="text-xs text-[#5A5854] uppercase tracking-wider mb-2">Parity Score</p>
          <p className="text-2xl font-bold text-[#161614] mb-1">99.4%</p>
          <p className="text-xs text-[#16865B]">+0.2% vs last period</p>
        </div>
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <p className="text-xs text-[#5A5854] uppercase tracking-wider mb-2">Internal Usage</p>
          <p className="text-2xl font-bold text-[#161614] mb-1">1,240,500</p>
          <p className="text-xs text-[#5A5854]">events recorded</p>
        </div>
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <p className="text-xs text-[#5A5854] uppercase tracking-wider mb-2">Stripe Recorded</p>
          <p className="text-2xl font-bold text-[#161614] mb-1">1,238,900</p>
          <p className="text-xs text-[#5A5854]">events recorded</p>
        </div>
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <p className="text-xs text-[#5A5854] uppercase tracking-wider mb-2">Revenue Exposure</p>
          <p className="text-2xl font-bold text-[#161614] mb-1">$4,230.00</p>
          <p className="text-xs text-[#C58A20]">estimated impact</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="text-[#DF1377]">🔄</span>
              <div>
                <p className="text-sm text-[#161614] font-medium">Reconciliation completed</p>
                <p className="text-xs text-[#5A5854]">3 meters compared, 2 discrepancies found</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-[#C58A20]">⚠️</span>
              <div>
                <p className="text-sm text-[#161614] font-medium">Usage snapshot ingested</p>
                <p className="text-xs text-[#5A5854]">1,420,500 events from production worker</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between px-4 py-3 bg-[#F7F6F2] border border-[#DCD9D0] rounded-lg text-sm text-[#161614] hover:bg-[#ECEAE4]">
              <span>Run Reconciliation</span>
              <span className="text-[#DF1377]">▶</span>
            </button>
            <button className="w-full flex items-center justify-between px-4 py-3 bg-[#F7F6F2] border border-[#DCD9D0] rounded-lg text-sm text-[#161614] hover:bg-[#ECEAE4]">
              <span>Ingest Usage</span>
              <span className="text-[#DF1377]">▶</span>
            </button>
            <button className="w-full flex items-center justify-between px-4 py-3 bg-[#F7F6F2] border border-[#DCD9D0] rounded-lg text-sm text-[#161614] hover:bg-[#ECEAE4]">
              <span>View Discrepancies</span>
              <span className="text-[#DF1377]">▶</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
