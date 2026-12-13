export default function DiscrepanciesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#17191D]">Discrepancies</h1>
          <p className="text-[#69717D]">Investigate and resolve billing discrepancies.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
        <div className="text-center py-12">
          <span className="text-4xl mb-3">⚠️</span>
          <h3 className="text-lg font-semibold text-[#17191D] mb-2">No discrepancies detected</h3>
          <p className="text-[#69717D]">All usage buckets are matched between your internal records and Stripe.</p>
        </div>
      </div>
    </div>
  );
}