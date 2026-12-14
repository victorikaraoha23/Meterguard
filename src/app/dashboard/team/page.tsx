import { getDb } from "@/lib/db";
import { organizationMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function TeamPage({
  searchParams,
}: Readonly<{
  searchParams: { [key: string]: string | string[] | undefined };
}>) {
  const orgId = (searchParams.organizationId as string) || "demo-org";

  let members: any[] = [];
  try {
    members = await getDb().query.organizationMembers.findMany({
      where: eq(organizationMembers.organizationId, orgId),
      with: { user: true },
    } as any);
  } catch {
    members = [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#161614]">Team Members</h1>
          <p className="text-[#5A5854]">Manage organization members and their roles.</p>
        </div>
        <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
          Invite Member
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD9D0]">
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Name</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Email</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Role</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Joined</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#5A5854]">
                  No team members yet.
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.id} className="border-b border-[#DCD9D0] hover:bg-[#F7F6F2] transition-colors">
                  <td className="py-4 text-sm text-[#161614]">{m.user?.name || "Unknown"}</td>
                  <td className="py-4 text-sm text-[#161614] font-mono">{m.user?.email}</td>
                  <td className="py-4 text-sm text-[#161614]">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${m.role === "owner" ? "bg-[#DF1377]/10 text-[#DF1377]" : "bg-[#DCD9D0] text-[#5A5854]"}`}>
                      {m.role.charAt(0).toUpperCase() + m.role.slice(1)}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-[#161614]">
                    {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : "Unknown"}
                  </td>
                  <td className="py-4 text-sm">
                    {m.role !== "owner" ? (
                      <button className="text-[#D04444] text-sm hover:underline">Remove</button>
                    ) : (
                      <span className="text-xs text-[#5A5854]">Owner</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}