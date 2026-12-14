export default function PricingPage() {
  const plans = [
    {
      id: "free",
      name: "Free Audit",
      price: "$0",
      period: "/month",
      description: "For teams getting started with usage billing reconciliation",
      features: [
        "1 Stripe meter",
        "Up to 30 days of historical comparison",
        "Limited reconciliation runs",
        "Basic discrepancy report",
        "Read-only Stripe access",
      ],
      highlights: [] as string[],
      isFree: true,
    },
    {
      id: "starter",
      name: "Starter",
      price: "$299",
      period: "/month",
      description: "For growing SaaS businesses with metered revenue",
      features: [
        "Up to 3 Stripe meters",
        "Daily reconciliation",
        "Email alerts",
        "Slack alerts",
        "Up to $50,000 monthly metered billing volume",
        "Read-only Stripe access",
      ],
      highlights: [] as string[],
    },
    {
      id: "growth",
      name: "Growth",
      price: "$699",
      period: "/month",
      description: "For scaling businesses with high-volume usage billing",
      features: [
        "Unlimited meters (subject to fair-use limits)",
        "Hourly reconciliation",
        "Pre-invoice monitoring",
        "Advanced alerts",
        "Up to $250,000 monthly metered billing volume",
        "Read-only Stripe access",
      ],
      highlights: ["Most popular"],
    },
    {
      id: "scale",
      name: "Scale",
      price: "$1,499",
      period: "/month",
      description: "For enterprises with complex billing operations",
      features: [
        "Multi-workspace support",
        "Advanced reconciliation rules",
        "Higher execution limits",
        "Advanced audit exports",
        "Custom monitoring configuration",
        "Read-only Stripe access",
      ],
      highlights: [] as string[],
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

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            Simple, transparent pricing
          </h1>
          <p className="text-xl text-[#5A5854] mb-8 max-w-2xl mx-auto">
            Choose the plan that fits your usage billing reconciliation needs. All plans include read-only Stripe access — we never modify your Stripe data.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan) => (
            <div key={plan.id} className={`rounded-xl border p-8 ${plan.id === "growth" ? "border-[#DF1377] bg-[#F9D5E5]" : "border-[#DCD9D0] bg-[#ECEAE4]"}`}>
              {plan.highlights.includes("Most popular") && (
                <div className="mb-4">
                  <span className="px-2 py-1 text-xs font-semibold text-[#DF1377] bg-[#F9D5E5]/10 rounded">Most popular</span>
                </div>
              )}
              <h3 className="text-lg font-semibold text-[#161614] mb-2">{plan.name}</h3>
              <div className="flex items-baseline mb-6">
                <span className="text-3xl font-bold text-[#161614]">{plan.price}</span>
                <span className="text-sm text-[#5A5854] ml-1">{plan.period}</span>
              </div>
              <p className="text-sm text-[#5A5854] mb-6">{plan.description}</p>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[#5A5854]">
                    <span className="w-2 h-2 rounded-full bg-[#DF1377]/20 mt-2 shrink-0">{plan.isFree ? "✓" : ""}</span>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                className={`w-full py-3 rounded-lg text-sm font-semibold transition-colors ${
                  plan.isFree
                    ? "bg-[#DF1377] text-white hover:bg-[#C20E66]"
                    : "border border-[#DCD9D0] text-[#161614] hover:bg-[#F7F6F2]"
                }`}
              >
                {plan.isFree ? "Get Started Free" : "Contact Sales"}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-semibold text-[#161614] mb-8">Frequently Asked Questions</h2>
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="border border-[#DCD9D0] rounded-lg p-6">
              <h4 className="font-semibold text-[#161614] mb-2">Is MeterGuard read-only?</h4>
              <p className="text-sm text-[#5A5854]">Yes. MeterGuard never modifies your Stripe subscriptions, prices, invoices, meters, or customer records. We only read usage data for reconciliation.</p>
            </div>
            <div className="border border-[#DCD9D0] rounded-lg p-6">
              <h4 className="font-semibold text-[#161614] mb-2">What Stripe permissions do I need?</h4>
              <p className="text-sm text-[#5A5854]">We require a restricted API key with read-only access to Billing Meters. We never request write permissions.</p>
            </div>
            <div className="border border-[#DCD9D0] rounded-lg p-6">
              <h4 className="font-semibold text-[#161614] mb-2">Can I change plans later?</h4>
              <p className="text-sm text-[#5A5854]">Yes. You can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing period.</p>
            </div>
            <div className="border border-[#DCD9D0] rounded-lg p-6">
              <h4 className="font-semibold text-[#161614] mb-2">Do you store my Stripe API key?</h4>
              <p className="text-sm text-[#5A5854]">We store your Stripe restricted API key encrypted at rest using AES-256-GCM. The encryption key is managed by you and never stored in our database.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}