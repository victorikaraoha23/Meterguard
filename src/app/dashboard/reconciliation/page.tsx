export default function ReconciliationPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Reconciliation</h1>
          <p className="text-[#5A5854]">Compare internal usage against Stripe Billing Meters.</p>
        </div>
        <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
          Run Reconciliation
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD9D0]">
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Customer</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Meter</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Event</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Bucket</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium text-right">Internal</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium text-right">Stripe</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium text-right">Delta</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium text-right">Variance</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={9} className="py-8 text-center text-[#5A5854]">
                No reconciliation results yet. Connect Stripe and ingest usage data to begin.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
