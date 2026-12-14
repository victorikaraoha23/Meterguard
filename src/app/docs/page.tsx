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
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
