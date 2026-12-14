export default function TermsPage() {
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
          </div>
        </div>
      </nav>

      <section className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-8 tracking-tight">Terms of Service</h1>
        <p className="text-sm text-[#5A5854] mb-6">Effective date: December 13, 2026</p>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">1. Agreement</h2>
            <p className="text-sm text-[#5A5854]">By accessing or using MeterGuard, you agree to these Terms of Service. If you do not agree, you may not use the service.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">2. Read-Only Access</h2>
            <p className="text-sm text-[#5A5854]">MeterGuard is a read-only billing reconciliation platform. We do not modify your Stripe subscriptions, prices, invoices, meters, or customer records. You are responsible for any actions you take based on our discrepancy reports.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">3. Your Responsibilities</h2>
            <p className="text-sm text-[#5A5854]">You are responsible for:</p>
            <ul className="list-disc list-inside text-sm text-[#5A5854] mt-2 space-y-1">
              <li>Providing accurate usage data through our ingestion API</li>
              <li>Maintaining the security of your Stripe restricted API key</li>
              <li>Reviewing and acting on discrepancy reports</li>
              <li>Complying with applicable laws and regulations</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">4. Pricing and Billing</h2>
            <p className="text-sm text-[#5A5854]">MeterGuard offers multiple pricing tiers including a Free Audit plan. Paid plans are billed monthly through Stripe. You may cancel at any time.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">5. No Warranty</h2>
            <p className="text-sm text-[#5A5854]">MeterGuard is provided &quot;as is&quot; without warranty of any kind. We do not guarantee the detection of all billing discrepancies or the accuracy of financial impact estimates where pricing models cannot be faithfully reproduced.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">6. Limitation of Liability</h2>
            <p className="text-sm text-[#5A5854]">MeterGuard shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">7. Termination</h2>
            <p className="text-sm text-[#5A5854]">We may terminate or suspend your account at any time, with or without notice. Upon termination, all your data will be deleted.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">8. Contact</h2>
            <p className="text-sm text-[#5A5854]">For questions about these Terms, contact us at legal@meterguard.io.</p>
          </div>
        </div>
      </section>
    </div>
  );
}