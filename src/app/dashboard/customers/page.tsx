import { getDb } from "@/lib/db";
import { stripeCustomers } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";

export default async function CustomersPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";
  const environment = ((searchParams.environment as string) || "test") as "test" | "live";

  let customers: any[] = [];
  try {
    customers = await getDb().query.stripeCustomers.findMany({
      where: eq(stripeCustomers.organizationId, orgId),
      orderBy: [asc(stripeCustomers.stripeCustomerId)],
    });
  } catch {
    customers = [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Customers</h1>
          <p className="text-[#5A5854]">Discovered Stripe customers for {environment} mode.</p>
        </div>
        <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
          Sync from Stripe
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD9D0]">
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Customer ID</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Created</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Meters</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Last Reconciled</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[#5A5854]">
                  No customers discovered yet. Connect Stripe and sync to discover customers.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="border-b border-[#DCD9D0] hover:bg-[#F7F6F2] transition-colors">
                  <td className="py-4 text-sm text-[#161614] font-mono">{c.stripeCustomerId}</td>
                  <td className="py-4 text-sm text-[#161614]">
                    {c.createdAtStripe ? new Date(c.createdAtStripe).toLocaleDateString() : "Unknown"}
                  </td>
                  <td className="py-4 text-sm text-[#161614] font-mono">—</td>
                  <td className="py-4 text-sm text-[#161614]">—</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}