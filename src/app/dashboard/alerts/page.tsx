export default function AlertsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#17191D]">Alerts</h1>
        <p className="text-[#69717D]">Configure alerts for billing discrepancies and system events.</p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
        <h3 className="text-sm font-semibold text-[#17191D] mb-4">Alert Rules</h3>
        <p className="text-sm text-[#69717D]">No alert rules configured. Create rules to monitor for:</p>
        <ul className="list-disc list-inside text-sm text-[#69717D] mt-2 space-y-1">
          <li>Percentage variance thresholds</li>
          <li>Absolute quantity variance</li>
          <li>Estimated financial exposure</li>
          <li>Missing usage (internal or Stripe)</li>
          <li>Unknown meter event names</li>
          <li>Reconciliation failures</li>
          <li>Stripe connection failures</li>
        </ul>
        <button className="mt-4 px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">
          Create Alert Rule
        </button>
      </div>
    </div>
  );
}