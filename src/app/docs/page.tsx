export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#161614]">
      <nav className="border-b border-[#DCD9D0] bg-[#ECEAE4] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#DF1377] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/" className="text-sm text-[#5A5854] hover:text-[#DF1377]">Back to Home</a>
            <a href="/auth/register" className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">Start Free Audit</a>
          </div>
        </div>
      </nav>

      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Documentation</h1>
          <p className="text-xl text-[#5A5854]">Everything you need to integrate and use MeterGuard.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#161614] mb-4">Getting Started</h3>
            <ul className="space-y-3 text-sm text-[#5A5854]">
              <li><a href="#" className="hover:text-[#DF1377]">Quickstart Guide</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Connecting Stripe</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Usage Ingestion API</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Running Reconciliation</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#161614] mb-4">API Reference</h3>
            <ul className="space-y-3 text-sm text-[#5A5854]">
              <li><a href="#" className="hover:text-[#DF1377]">Authentication</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Usage Snapshots</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">API Keys</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Reconciliation Results</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Alert Rules</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#161614] mb-4">Guides</h3>
            <ul className="space-y-3 text-sm text-[#5A5854]">
              <li><a href="#" className="hover:text-[#DF1377]">SUM/COUNT/LAST Aggregation</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Grace Periods</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Financial Impact</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Webhook Integration</a></li>
              <li><a href="#" className="hover:text-[#DF1377]">Exporting Reports</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-8">
          <h3 className="text-lg font-semibold text-[#161614] mb-4">Example: Submit Usage Snapshot</h3>
          <pre className="bg-[#F7F6F2] rounded-lg p-4 text-sm font-mono text-[#161614] overflow-x-auto">{`POST /api/usage-snapshots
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