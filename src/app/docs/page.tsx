export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#17191D]">
      <nav className="border-b border-[#E5E8EC] bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#3157D5] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/" className="text-sm text-[#69717D] hover:text-[#3157D5]">Back to Home</a>
            <a href="/auth/register" className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">Start Free Audit</a>
          </div>
        </div>
      </nav>

      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Documentation</h1>
          <p className="text-xl text-[#69717D]">Everything you need to integrate and use MeterGuard.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#17191D] mb-4">Getting Started</h3>
            <ul className="space-y-3 text-sm text-[#69717D]">
              <li><a href="#" className="hover:text-[#3157D5]">Quickstart Guide</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Connecting Stripe</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Usage Ingestion API</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Running Reconciliation</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#17191D] mb-4">API Reference</h3>
            <ul className="space-y-3 text-sm text-[#69717D]">
              <li><a href="#" className="hover:text-[#3157D5]">Authentication</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Usage Snapshots</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">API Keys</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Reconciliation Results</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Alert Rules</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#17191D] mb-4">Guides</h3>
            <ul className="space-y-3 text-sm text-[#69717D]">
              <li><a href="#" className="hover:text-[#3157D5]">SUM/COUNT/LAST Aggregation</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Grace Periods</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Financial Impact</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Webhook Integration</a></li>
              <li><a href="#" className="hover:text-[#3157D5]">Exporting Reports</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 bg-white rounded-xl border border-[#E5E8EC] p-8">
          <h3 className="text-lg font-semibold text-[#17191D] mb-4">Example: Submit Usage Snapshot</h3>
          <pre className="bg-[#F7F8FA] rounded-lg p-4 text-sm font-mono text-[#17191D] overflow-x-auto">{`POST /api/usage-snapshots
Authorization: Bearer mg_live_your_key_here
Idempotency-Key: unique-batch-123

{
  "source": "production-usage-worker",
  "environment": "production",
  "snapshots": [
    {
      "stripe_customer_id": "cus_1234567890",
      "meter_event_name": "api_requests",
      "bucket_start": "2026-12-13T00:00:00Z",
      "bucket_end": "2026-12-13T01:00:00Z",
      "quantity": 1420500
    }
  ]
}`}</pre>
        </div>
      </section>
    </div>
  );
}