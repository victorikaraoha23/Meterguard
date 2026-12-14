export default function MetersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Meters</h1>
          <p className="text-[#5A5854]">Discovered Stripe Billing Meters for your connected accounts.</p>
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
            <tr>
              <td colSpan={7} className="py-8 text-center text-[#5A5854]">
                No meters discovered yet. Connect Stripe and sync to discover Billing Meters.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
