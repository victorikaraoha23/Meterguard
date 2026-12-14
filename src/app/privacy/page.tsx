export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#161614]">
      <nav className="border-b border-[#DCD9D0] bg-[#ECEAE4] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#DF1377] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="text-sm text-[#5A5854]">Privacy Policy</div>
        </div>
      </nav>

      <section className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-8 tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-[#5A5854] mb-6">Effective date: December 14, 2026</p>
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">1. What Data We Collect</h2>
            <p className="text-sm text-[#5A5854]">MeterGuard collects the minimum data necessary to provide usage billing reconciliation.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">2. Data Protection</h2>
            <p className="text-sm text-[#5A5854]">All data is stored in PostgreSQL with tenant isolation. Stripe credentials are encrypted at rest using AES-256-GCM.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">3. Contact</h2>
            <p className="text-sm text-[#5A5854]">For privacy questions, contact us at privacy@meterguard.io.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
