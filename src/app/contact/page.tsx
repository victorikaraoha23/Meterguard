export default function ContactPage() {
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
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Contact Us</h1>
          <p className="text-xl text-[#5A5854]">We&apos;d love to hear from you.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-semibold text-[#161614] mb-6">Get in Touch</h2>
            <p className="text-sm text-[#5A5854] mb-6">
              Whether you&apos;re evaluating MeterGuard for your billing infrastructure or need help with integration, our team is here to help.
            </p>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-[#DF1377]/10 flex items-center justify-center shrink-0">
                  <span className="text-[#DF1377]">📧</span>
                </div>
                <div>
                  <p className="font-semibold text-[#161614]">Email</p>
                  <p className="text-sm text-[#5A5854]">support@meterguard.io</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-[#DF1377]/10 flex items-center justify-center shrink-0">
                  <span className="text-[#DF1377]">📚</span>
                </div>
                <div>
                  <p className="font-semibold text-[#161614]">Documentation</p>
                  <p className="text-sm text-[#5A5854]">docs.meterguard.io</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-[#DF1377]/10 flex items-center justify-center shrink-0">
                  <span className="text-[#DF1377]">🔒</span>
                </div>
                <div>
                  <p className="font-semibold text-[#161614]">Security</p>
                  <p className="text-sm text-[#5A5854]">security@meterguard.io</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-8">
            <h3 className="text-lg font-semibold text-[#161614] mb-6">Request a Demo</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm text-[#5A5854] mb-1">Full Name</label>
                <input type="text" required className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-[#5A5854] mb-1">Work Email</label>
                <input type="email" required className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-[#5A5854] mb-1">Company</label>
                <input type="text" required className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-[#5A5854] mb-1">Monthly Metered Volume</label>
                <select className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2">
                  <option>Under $50,000</option>
                  <option>$50,000 - $250,000</option>
                  <option>Over $250,000</option>
                </select>
              </div>
              <button className="w-full py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
                Request Demo
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}