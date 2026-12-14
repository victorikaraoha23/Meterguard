import { getDb } from "@/lib/db";
import { notificationIntegrations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function IntegrationsPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";

  let integrations: any[] = [];
  try {
    integrations = await getDb().query.notificationIntegrations.findMany({
      where: eq(notificationIntegrations.organizationId, orgId),
    });
  } catch {
    integrations = [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Integrations</h1>
          <p className="text-[#5A5854]">Connect external services for notifications and data export.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Slack Notifications</h3>
          <p className="text-sm text-[#5A5854] mb-4">Send alert notifications to a Slack channel via incoming webhook.</p>
          
          {integrations.find((i) => i.type === "slack") ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#16865B]"></span>
                <span className="text-sm text-[#161614]">Connected</span>
              </div>
              <button className="px-4 py-2 border border-[#DCD9D0] text-[#161614] rounded-lg text-sm hover:bg-[#F7F6F2]">
                Disconnect
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Slack webhook URL"
                className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2 text-sm"
              />
              <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66] w-full">
                Connect Slack
              </button>
            </div>
          )}
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Stripe Integration</h3>
          <p className="text-sm text-[#5A5854] mb-4">Connect customer Stripe accounts for read-only reconciliation.</p>
          <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66] w-full">
            Manage Stripe Connections
          </button>
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
          <h3 className="text-sm font-semibold text-[#161614] mb-4">Email Notifications</h3>
          <p className="text-sm text-[#5A5854] mb-4">Receive discrepancy alerts via email.</p>
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded text-[#DF1377]" />
              <span className="text-sm text-[#161614]">Enable email alerts</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}