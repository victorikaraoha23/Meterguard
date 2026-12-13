export default function ContactPage() {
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
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Contact Us</h1>
          <p className="text-xl text-[#69717D]">Have questions about MeterGuard? We'd love to hear from you.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-semibold text-[#17191D] mb-6">Get in Touch</h2>
            <p className="text-sm text-[#69717D] mb-6">
              Whether you're evaluating MeterGuard for your billing infrastructure or need help with integration, our team is here to help.
            </p>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-[#3157D5]/10 flex items-center justify-center shrink-0">
                  <span className="text-[#3157D5]">📧</span>
                </div>
                <div>
                  <p className="font-semibold text-[#17191D]">Email</p>
                  <p className="text-sm text-[#69717D]">support@meterguard.io</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-[#3157D5]/10 flex items-center justify-center shrink-0">
                  <span className="text-[#3157D5]">📚</span>
                </div>
                <div>
                  <p className="font-semibold text-[#17191D]">Documentation</p>
                  <p className="text-sm text-[#69717D]">docs.meterguard.io</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-[#3157D5]/10 flex items-center justify-center shrink-0">
                  <span className="text-[#3157D5]">🔒</span>
                </div>
                <div>
                  <p className="font-semibold text-[#17191D]">Security</p>
                  <p className="text-sm text-[#69717D]">security@meterguard.io</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E8EC] p-8">
            <h3 className="text-lg font-semibold text-[#17191D] mb-6">Request a Demo</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm text-[#69717D] mb-1">Full Name</label>
                <input type="text" required className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-[#69717D] mb-1">Work Email</label>
                <input type="email" required className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-[#69717D] mb-1">Company</label>
                <input type="text" required className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-[#69717D] mb-1">Monthly Metered Volume</label>
                <select className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2">
                  <option>Under $50,000</option>
                  <option>$50,000 - $250,000</option>
                  <option>Over $250,000</option>
                </select>
              </div>
              <button className="w-full py-3 bg-[#3157D5] text-white rounded-lg font-semibold hover:bg-[#2848a8]">
                Request Demo
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}