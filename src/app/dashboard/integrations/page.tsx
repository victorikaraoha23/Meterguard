export default function IntegrationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Integrations</h1>
        <p className="text-[#5A5854]">Connect external services for notifications and data export.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Slack Notifications</h3>
          <p className="text-sm text-[#5A5854] mb-4">Send alert notifications to a Slack channel via incoming webhook.</p>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Slack webhook URL"
              className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2 text-sm"
            />
            <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66] w-full">
              Connect Slack
            </button>
          </div>
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Stripe Integration</h3>
          <p className="text-sm text-[#5A5854] mb-4">Connect customer Stripe accounts for read-only reconciliation.</p>
          <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66] w-full">
            Manage Stripe Connections
          </button>
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Email Notifications</h3>
          <p className="text-sm text-[#5A5854] mb-4">Receive discrepancy alerts via email.</p>
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded text-[#DF1377]" />
              <span className="text-sm text-[#161614]">Enable email alerts</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
