export default function AlertsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Alerts</h1>
        <p className="text-[#5A5854]">Configure alerts for billing discrepancies and system events.</p>
      </div>

      <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
        <h3 className="text-sm font-semibold text-[#161614] mb-4">Alert Rules</h3>
        <p className="text-sm text-[#5A5854]">No alert rules configured. Create rules to monitor for:</p>
        <ul className="list-disc list-inside text-sm text-[#5A5854] mt-2 space-y-1">
          <li>Percentage variance thresholds</li>
          <li>Absolute quantity variance</li>
          <li>Estimated financial exposure</li>
          <li>Missing usage (internal or Stripe)</li>
          <li>Unknown meter event names</li>
          <li>Reconciliation failures</li>
          <li>Stripe connection failures</li>
        </ul>
        <button className="mt-4 px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
          Create Alert Rule
        </button>
      </div>
    </div>
  );
}
