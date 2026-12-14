export default function Home() {
  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#17191D]">
      <nav className="border-b border-[#E5E8EC] bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#3157D5] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/auth/login" className="text-sm text-[#69717D] hover:text-[#3157D5]">Sign in</a>
            <a href="/auth/register" className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">Start Free Audit</a>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
            Usage Billing. Independently Verified.
          </h1>
          <p className="text-xl text-[#69717D] mb-8 max-w-2xl mx-auto">
            MeterGuard compares your application&apos;s internal usage against Stripe Billing Meters to
            detect discrepancies that cause lost revenue or customer overbilling. Read-only access —
            we never modify your Stripe data.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/auth/register" className="px-6 py-3 bg-[#3157D5] text-white rounded-lg text-lg font-medium hover:bg-[#2848a8]">
              Start Free Audit
            </a>
            <a href="#how-it-works" className="px-6 py-3 border border-[#E5E8EC] rounded-lg text-lg font-medium text-[#17191D] hover:bg-[#F1F3F5]">
              How It Works
            </a>
          </div>
        </div>

        <section id="how-it-works" className="mb-16">
          <h2 className="text-2xl font-semibold mb-8">How MeterGuard Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
              <h3 className="text-lg font-semibold mb-3">1. Connect Stripe</h3>
              <p className="text-[#69717D]">Connect your Stripe restricted API key (read-only). Test and live modes are kept separate.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
              <h3 className="text-lg font-semibold mb-3">2. Ingest Usage</h3>
              <p className="text-[#69717D]">Send your internal usage snapshots via our authenticated ingestion API.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
              <h3 className="text-lg font-semibold mb-3">3. Reconcile</h3>
              <p className="text-[#69717D]">We compare internal vs Stripe usage per customer, meter, and time bucket.</p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-8">What We Detect</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
              <h3 className="text-lg font-semibold mb-3">Missing Usage Events</h3>
              <p className="text-[#69717D]">Internal records show usage that Stripe never recorded — lost revenue.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
              <h3 className="text-lg font-semibold mb-3">Duplicate Usage</h3>
              <p className="text-[#69717D]">Stripe recorded more usage than you sent — potential customer overbilling.</p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
              <h3 className="text-lg font-semibold mb-3">Meter Misconfiguration</h3>
              <p className="text-[#69717D]">Aggregation formula or event name mismatches between systems.</p>
            </div>
          </div>
        </section>
      </section>

      <footer className="border-t border-[#E5E8EC] bg-white py-8">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <p className="text-sm text-[#69717D]">MeterGuard. Read-only billing reconciliation.</p>
          <div className="flex gap-6 text-sm text-[#69717D]">
            <a href="/pricing" className="hover:text-[#3157D5]">Pricing</a>
            <a href="/docs" className="hover:text-[#3157D5]">Documentation</a>
            <a href="/security" className="hover:text-[#3157D5]">Security</a>
            <a href="/contact" className="hover:text-[#3157D5]">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}