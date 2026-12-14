export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#161614]">
      <nav className="border-b border-[#DCD9D0] bg-[#ECEAE4] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#DF1377] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="text-sm text-[#5A5854]">Terms of Service</div>
        </div>
      </nav>

      <section className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-8 tracking-tight">Terms of Service</h1>
        <p className="text-sm text-[#5A5854] mb-6">Effective date: December 14, 2026</p>
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">1. Agreement</h2>
            <p className="text-sm text-[#5A5854]">By accessing or using MeterGuard, you agree to these Terms of Service.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#161614] mb-3">2. Read-Only Access</h2>
            <p className="text-sm text-[#5A5854]">MeterGuard is a read-only billing reconciliation platform. We do not modify your Stripe resources.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
