import { getDb } from "@/lib/db";
import { billingSubscriptions, usageEntitlements } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const PLANS = [
  { id: "free", name: "Free Audit", price: "$0/month", meters: "1 meter", frequency: "Daily" },
  { id: "starter", name: "Starter", price: "$299/month", meters: "Up to 3 meters", frequency: "Daily" },
  { id: "growth", name: "Growth", price: "$699/month", meters: "Unlimited meters", frequency: "Hourly" },
  { id: "scale", name: "Scale", price: "$1,499/month", meters: "Multi-workspace", frequency: "Hourly" },
];

export default async function BillingPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";

  let subscription: any = null;
  let entitlements: any = null;
  try {
    [subscription, entitlements] = await Promise.all([
      getDb().query.billingSubscriptions.findFirst({
        where: eq(billingSubscriptions.organizationId, orgId),
      }),
      getDb().query.usageEntitlements.findFirst({
        where: eq(usageEntitlements.organizationId, orgId),
      }),
    ]);
  } catch {}

  const currentPlan = entitlements?.plan || "free";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Subscription & Billing</h1>
        <p className="text-[#5A5854]">Manage your MeterGuard subscription and plan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlan;
          return (
            <div key={plan.id} className={`rounded-xl border p-6 ${
              isCurrent
                ? `border-[#DF1377] bg-[#F9D5E5]`
                : `border-[#DCD9D0] bg-[#ECEAE4] hover:border-[#DF1377]/50 transition-colors`
            }`}>
              <h3 className="text-sm font-semibold text-[#161614] mb-1">{plan.name}</h3>
              <p className="text-sm font-mono text-[#DF1377] mb-3">{plan.price}</p>
              <p className="text-xs text-[#5A5854] mb-4">{plan.meters}</p>
              <p className="text-xs text-[#5A5854] mb-4">{plan.frequency} reconciliation</p>
              <button
                className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                  isCurrent
                    ? "bg-[#DF1377] text-white"
                    : "bg-[#F7F6F2] text-[#161614] border border-[#DCD9D0] hover:bg-[#F7F6F2]"
                }`}
              >
                {isCurrent ? "Current Plan" : "Select Plan"}
              </button>
            </div>
          );
        })}
      </div>

      {subscription && (
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Current Subscription</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-[#5A5854]">Status</span>
              <span className="text-sm text-[#161614] font-mono">{subscription.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-[#5A5854]">Plan</span>
              <span className="text-sm text-[#161614] font-mono">{currentPlan}</span>
            </div>
            {subscription.currentPeriodEnd && (
              <div className="flex justify-between">
                <span className="text-sm text-[#5A5854]">Period Ends</span>
                <span className="text-sm text-[#161614] font-mono">{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
        <h3 className="text-sm font-semibold text-[#161614] mb-4">MeterGuard Platform Billing</h3>
        <p className="text-sm text-[#5A5854] mb-4">MeterGuard uses a separate Stripe account for its own subscription billing. This is completely isolated from your customer Stripe accounts used for reconciliation.</p>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
            Manage Subscription
          </button>
          <button className="px-4 py-2 border border-[#DCD9D0] text-[#161614] rounded-lg text-sm hover:bg-[#F7F6F2]">
            Customer Portal
          </button>
        </div>
      </div>
    </div>
  );
}