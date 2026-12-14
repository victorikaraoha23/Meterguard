export default function PrivacyPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold mb-8 tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-[#5A5854] mb-6">Effective date: December 13, 2026</p>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">1. What Data We Collect</h2>
            <p className="text-sm text-[#5A5854]">MeterGuard collects the minimum data necessary to provide usage billing reconciliation:</p>
            <ul className="list-disc list-inside text-sm text-[#5A5854] mt-2 space-y-1">
              <li>Organization name and slug</li>
              <li>User email addresses and names (for authentication)</li>
              <li>Stripe customer IDs (not customer names, emails, or payment details)</li>
              <li>Stripe meter IDs, event names, and aggregation formulas</li>
              <li>Usage quantities and timestamps (normalized, not raw Stripe responses)</li>
              <li>Encrypted Stripe restricted API keys (never stored in plaintext)</li>
              <li>Reconciliation results and discrepancy data</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">2. What Data We Do NOT Collect</h2>
            <ul className="list-disc list-inside text-sm text-[#5A5854] mt-2 space-y-1">
              <li>Customer payment information or credit card numbers</li>
              <li>Stripe API keys in plaintext</li>
              <li>Customer email addresses or names from your Stripe account</li>
              <li>Raw Stripe API responses (we store only normalized fields)</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">3. How We Use Your Data</h2>
            <p className="text-sm text-[#5A5854]">Your data is used solely to:</p>
            <ul className="list-disc list-inside text-sm text-[#5A5854] mt-2 space-y-1">
              <li>Compare your internal usage against Stripe Billing Meters</li>
              <li>Detect and report billing discrepancies</li>
              <li>Send alerts when you configure them</li>
              <li>Generate reconciliation reports</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">4. Data Storage and Security</h2>
            <p className="text-sm text-[#5A5854]">All data is stored in PostgreSQL with tenant isolation. Stripe credentials are encrypted at rest using AES-256-GCM with a customer-managed encryption key. API keys are hashed before storage.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">5. Data Retention</h2>
            <p className="text-sm text-[#5A5854]">Reconciliation results and audit logs are retained indefinitely for audit purposes. You can delete your organization at any time, which will delete all associated data.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">6. Contact</h2>
            <p className="text-sm text-[#5A5854]">For privacy questions, contact us at privacy@meterguard.io.</p>
          </div>
        </div>
      </section>
    </div>
  );
}