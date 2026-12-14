export default function FAQPage() {
  const faqs = [
    {
      q: "What is MeterGuard?",
      a: "MeterGuard is an independent, read-only billing reconciliation platform for SaaS, AI, API, and infrastructure companies using Stripe Billing Meters. It compares your internal usage records against Stripe's recorded usage to detect discrepancies before they become revenue leakage.",
    },
    {
      q: "How does MeterGuard connect to Stripe?",
      a: "You connect a Stripe restricted API key with read-only permissions. The key is encrypted at rest using AES-256-GCM and never sent to the browser. MeterGuard only reads data — it never modifies your Stripe resources.",
    },
    {
      q: "What discrepancies does MeterGuard detect?",
      a: "MeterGuard detects under-recorded usage (Stripe recorded less than you sent), over-recorded usage (Stripe recorded more than you sent), missing internal data, missing Stripe data, meter misconfigurations, and aggregation discrepancies.",
    },
    {
      q: "What is provisional reconciliation?",
      a: "Stripe's meter event summaries are eventually consistent. MeterGuard marks recently closed buckets as provisional during a configurable grace period, so you don't act on incomplete data.",
    },
    {
      q: "How is my data protected?",
      a: "MeterGuard uses tenant isolation at the database layer, encrypts Stripe credentials at rest, stores only hashed API keys, and never collects customer payment information. All access is logged in an append-only audit trail.",
    },
    {
      q: "Can I try MeterGuard before paying?",
      a: "Yes. The Free Audit plan includes one meter, up to 30 days of historical comparison, and a basic discrepancy report at no cost.",
    },
    {
      q: "How do I send my usage data to MeterGuard?",
      a: "Through our authenticated HTTPS ingestion API. You generate an ingestion API key from your dashboard and POST usage snapshots with customer ID, meter event name, time bucket, and quantity.",
    },
    {
      q: "What if I find a discrepancy?",
      a: "MeterGuard provides a detailed discrepancy view with suggested investigation steps. You can export reports as CSV or JSON and configure alerts to notify you when variances exceed thresholds.",
    },
  ];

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

      <section className="max-w-3xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Frequently Asked Questions</h1>
          <p className="text-xl text-[#5A5854]">Everything you need to know about MeterGuard.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-[#DCD9D0] rounded-lg overflow-hidden">
              <div className="bg-[#F7F6F2] px-6 py-4 cursor-pointer">
                <h3 className="font-semibold text-[#161614]">{faq.q}</h3>
              </div>
              <div className="px-6 py-4 text-sm text-[#5A5854]">
                {faq.a}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}