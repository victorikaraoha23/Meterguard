export default function DiscrepanciesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Discrepancies</h1>
          <p className="text-[#5A5854]">Investigate and resolve billing discrepancies.</p>
        </div>
      </div>

      <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
        <div className="text-center py-12">
          <span className="text-4xl mb-3">⚠️</span>
          <h3 className="text-lg font-semibold text-[#161614] mb-2">No discrepancies detected</h3>
          <p className="text-[#5A5854]">All usage buckets are matched between your internal records and Stripe.</p>
        </div>
      </div>
    </div>
  );
}