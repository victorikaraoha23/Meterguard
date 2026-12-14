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
          <h1 className="text-2xl font-semibold text-[#17191D]">Customers</h1>
          <p className="text-[#69717D]">Discovered Stripe customers for {environment} mode.</p>
        </div>
        <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">
          Sync from Stripe
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E8EC]">
              <th className="pb-3 text-xs text-[#69717D] font-medium">Customer ID</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Created</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Meters</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Last Reconciled</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[#69717D]">
                  No customers discovered yet. Connect Stripe and sync to discover customers.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="border-b border-[#E5E8EC] hover:bg-[#F7F8FA] transition-colors">
                  <td className="py-4 text-sm text-[#17191D] font-mono">{c.stripeCustomerId}</td>
                  <td className="py-4 text-sm text-[#17191D]">
                    {c.createdAtStripe ? new Date(c.createdAtStripe).toLocaleDateString() : "Unknown"}
                  </td>
                  <td className="py-4 text-sm text-[#17191D] font-mono">—</td>
                  <td className="py-4 text-sm text-[#17191D]">—</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}