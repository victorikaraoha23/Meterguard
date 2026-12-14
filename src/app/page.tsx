export default function Home() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#161614]">
      <nav className="border-b border-[#DCD9D0] bg-[#ECEAE4] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#DF1377] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/auth/login" className="text-sm text-[#5A5854] hover:text-[#DF1377]">Sign in</a>
            <a href="/auth/register" className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">Start Free Audit</a>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
            Usage Billing. Independently Verified.
          </h1>
          <p className="text-xl text-[#5A5854] mb-8 max-w-2xl mx-auto">
            MeterGuard compares your application&apos;s internal usage against Stripe Billing Meters to
            detect discrepancies that cause lost revenue or customer overbilling. Read-only access —
            we never modify your Stripe data.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/auth/register" className="px-6 py-3 bg-[#DF1377] text-white rounded-lg text-lg font-medium hover:bg-[#C20E66]">
              Start Free Audit
            </a>
            <a href="#how-it-works" className="px-6 py-3 border border-[#DCD9D0] rounded-lg text-lg font-medium text-[#161614] hover:bg-[#F7F6F2]">
              How It Works
            </a>
          </div>
        </div>

        <section id="how-it-works" className="mb-16">
          <h2 className="text-2xl font-semibold mb-8">How MeterGuard Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
              <h3 className="text-lg font-semibold mb-3">1. Connect Stripe</h3>
              <p className="text-[#5A5854]">Connect your Stripe restricted API key (read-only). Test and live modes are kept separate.</p>
            </div>
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
              <h3 className="text-lg font-semibold mb-3">2. Ingest Usage</h3>
              <p className="text-[#5A5854]">Send your internal usage snapshots via our authenticated ingestion API.</p>
            </div>
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
              <h3 className="text-lg font-semibold mb-3">3. Reconcile</h3>
              <p className="text-[#5A5854]">We compare internal vs Stripe usage per customer, meter, and time bucket.</p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-8">What We Detect</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
              <h3 className="text-lg font-semibold mb-3">Missing Usage Events</h3>
              <p className="text-[#5A5854]">Internal records show usage that Stripe never recorded — lost revenue.</p>
            </div>
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
              <h3 className="text-lg font-semibold mb-3">Duplicate Usage</h3>
              <p className="text-[#5A5854]">Stripe recorded more usage than you sent — potential customer overbilling.</p>
            </div>
            <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
              <h3 className="text-lg font-semibold mb-3">Meter Misconfiguration</h3>
              <p className="text-[#5A5854]">Aggregation formula or event name mismatches between systems.</p>
            </div>
          </div>
        </section>
      </section>

      <footer className="border-t border-[#DCD9D0] bg-[#ECEAE4] py-8">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <p className="text-sm text-[#5A5854]">MeterGuard. Read-only billing reconciliation.</p>
          <div className="flex gap-6 text-sm text-[#5A5854]">
            <a href="/pricing" className="hover:text-[#DF1377]">Pricing</a>
            <a href="/docs" className="hover:text-[#DF1377]">Documentation</a>
            <a href="/security" className="hover:text-[#DF1377]">Security</a>
            <a href="/contact" className="hover:text-[#DF1377]">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
