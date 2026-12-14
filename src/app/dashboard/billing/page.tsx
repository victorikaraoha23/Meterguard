export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Subscription & Billing</h1>
        <p className="text-[#5A5854]">Manage your MeterGuard subscription and plan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="rounded-xl border border-[#DF1377] bg-[#F9D5E5] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-1">Free Audit</h3>
          <p className="text-sm font-mono text-[#DF1377] mb-3">$0/month</p>
          <p className="text-xs text-[#5A5854] mb-4">1 meter</p>
          <p className="text-xs text-[#5A5854] mb-4">Daily reconciliation</p>
          <button className="w-full py-2 rounded-lg text-sm font-medium bg-[#DF1377] text-white">Current Plan</button>
        </div>
        <div className="rounded-xl border border-[#DCD9D0] bg-[#ECEAE4] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-1">Starter</h3>
          <p className="text-sm font-mono text-[#DF1377] mb-3">$299/month</p>
          <p className="text-xs text-[#5A5854] mb-4">Up to 3 meters</p>
          <p className="text-xs text-[#5A5854] mb-4">Daily reconciliation</p>
          <button className="w-full py-2 rounded-lg text-sm font-medium bg-[#F7F6F2] border border-[#DCD9D0] text-[#161614] hover:bg-[#ECEAE4]">
            Select Plan
          </button>
        </div>
        <div className="rounded-xl border border-[#DCD9D0] bg-[#ECEAE4] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-1">Growth</h3>
          <p className="text-sm font-mono text-[#DF1377] mb-3">$699/month</p>
          <p className="text-xs text-[#5A5854] mb-4">Unlimited meters</p>
          <p className="text-xs text-[#5A5854] mb-4">Hourly reconciliation</p>
          <button className="w-full py-2 rounded-lg text-sm font-medium bg-[#F7F6F2] border border-[#DCD9D0] text-[#161614] hover:bg-[#ECEAE4]">
            Select Plan
          </button>
        </div>
        <div className="rounded-xl border border-[#DCD9D0] bg-[#ECEAE4] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-1">Scale</h3>
          <p className="text-sm font-mono text-[#DF1377] mb-3">$1,499/month</p>
          <p className="text-xs text-[#5A5854] mb-4">Multi-workspace</p>
          <p className="text-xs text-[#5A5854] mb-4">Hourly reconciliation</p>
          <button className="w-full py-2 rounded-lg text-sm font-medium bg-[#F7F6F2] border border-[#DCD9D0] text-[#161614] hover:bg-[#ECEAE4]">
            Select Plan
          </button>
        </div>
      </div>

      <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
        <h3 className="text-sm font-semibold text-[#161614] mb-4">Current Subscription</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-[#5A5854]">Status</span>
            <span className="text-sm text-[#161614] font-mono">Active</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-[#5A5854]">Plan</span>
            <span className="text-sm text-[#161614] font-mono">Free Audit</span>
          </div>
        </div>
      </div>
    </div>
  );
}
