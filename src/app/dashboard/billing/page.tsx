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
        <h1 className="text-2xl font-semibold text-[#17191D]">Subscription & Billing</h1>
        <p className="text-[#69717D]">Manage your MeterGuard subscription and plan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlan;
          return (
            <div key={plan.id} className={`rounded-xl border p-6 ${
              isCurrent
                ? "border-[#3157D5] bg-[#F1F3F5]"
                : "border-[#E5E8EC] bg-white hover:border-[#3157D5]/50 transition-colors"
            }`}>
              <h3 className="text-sm font-semibold text-[#17191D] mb-1">{plan.name}</h3>
              <p className="text-sm font-mono text-[#3157D5] mb-3">{plan.price}</p>
              <p className="text-xs text-[#69717D] mb-4">{plan.meters}</p>
              <p className="text-xs text-[#69717D] mb-4">{plan.frequency} reconciliation</p>
              <button
                className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                  isCurrent
                    ? "bg-[#3157D5] text-white"
                    : "bg-[#F7F8FA] text-[#17191D] border border-[#E5E8EC] hover:bg-[#F1F3F5]"
                }`}
              >
                {isCurrent ? "Current Plan" : "Select Plan"}
              </button>
            </div>
          );
        })}
      </div>

      {subscription && (
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
          <h3 className="text-sm font-semibold text-[#17191D] mb-4">Current Subscription</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-[#69717D]">Status</span>
              <span className="text-sm text-[#17191D] font-mono">{subscription.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-[#69717D]">Plan</span>
              <span className="text-sm text-[#17191D] font-mono">{currentPlan}</span>
            </div>
            {subscription.currentPeriodEnd && (
              <div className="flex justify-between">
                <span className="text-sm text-[#69717D]">Period Ends</span>
                <span className="text-sm text-[#17191D] font-mono">{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
        <h3 className="text-sm font-semibold text-[#17191D] mb-4">MeterGuard Platform Billing</h3>
        <p className="text-sm text-[#69717D] mb-4">MeterGuard uses a separate Stripe account for its own subscription billing. This is completely isolated from your customer Stripe accounts used for reconciliation.</p>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">
            Manage Subscription
          </button>
          <button className="px-4 py-2 border border-[#E5E8EC] text-[#17191D] rounded-lg text-sm hover:bg-[#F1F3F5]">
            Customer Portal
          </button>
        </div>
      </div>
    </div>
  );
}