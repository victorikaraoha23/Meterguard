export default function IngestionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#17191D]">Usage Ingestion</h1>
        <p className="text-[#69717D]">Send your internal usage data to MeterGuard for reconciliation.</p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
        <h3 className="text-sm font-semibold text-[#17191D] mb-4">API Endpoint</h3>
        <p className="text-sm font-mono text-[#17191D] mb-3">POST /api/v1/usage-snapshots</p>
        <p className="text-sm text-[#69717D] mb-4">Send usage snapshots authenticated with your organization&apos;s ingestion API key.</p>

        <div className="bg-[#F7F8FA] rounded-lg p-4 border border-[#E5E8EC] mb-4">
          <p className="text-xs text-[#69717D] uppercase tracking-wider mb-1">Example Request</p>
          <pre className="text-sm font-mono text-[#17191D] overflow-x-auto">{`POST /api/v1/usage-snapshots
Authorization: Bearer mg_live_REDACTED
Idempotency-Key: unique-batch-identifier

{
  "source": "production-usage-worker",
  "environment": "production",
  "snapshots": [
    {
      "stripe_customer_id": "cus_example001",
      "meter_event_name": "ai_tokens_out",
      "bucket_start": "2026-12-13T00:00:00Z",
      "bucket_end": "2026-12-13T01:00:00Z",
      "quantity": 1420500
    }
  ]
}`}</pre>
        </div>

        <h3 className="text-sm font-semibold text-[#17191D] mb-4">API Keys</h3>
        <p className="text-sm text-[#69717D] mb-3">No ingestion API keys yet. Generate one to start sending usage data.</p>
        <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">
          Generate API Key
        </button>
      </div>
    </div>
  );
}