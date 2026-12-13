import { getDb } from "@/lib/db";
import { organizationMembers, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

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
    });
  } catch {
    members = [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#17191D]">Team Members</h1>
          <p className="text-[#69717D]">Manage organization members and their roles.</p>
        </div>
        <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">
          Invite Member
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E8EC]">
              <th className="pb-3 text-xs text-[#69717D] font-medium">Name</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Email</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Role</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Joined</th>
              <th className="pb-3 text-xs text-[#69717D] font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#69717D]">
                  No team members yet.
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.id} className="border-b border-[#E5E8EC] hover:bg-[#F7F8FA] transition-colors">
                  <td className="py-4 text-sm text-[#17191D]">{m.user?.name || "Unknown"}</td>
                  <td className="py-4 text-sm text-[#17191D] font-mono">{m.user?.email}</td>
                  <td className="py-4 text-sm text-[#17191D]">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                      m.role === "owner" ? "bg-[#3157D5]/10 text-[#3157D5]" : "bg-[#E5E8EC] text-[#69717D]"
                    }`}>
                      {m.role.charAt(0).toUpperCase() + m.role.slice(1)}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-[#17191D]">
                    {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : "Unknown"}
                  </td>
                  <td className="py-4 text-sm">
                    {m.role !== "owner" ? (
                      <button className="text-[#D04444] text-sm hover:underline">Remove</button>
                    ) : (
                      <span className="text-xs text-[#69717D]">Owner</span>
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