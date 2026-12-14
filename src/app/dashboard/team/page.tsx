export default function TeamPage() {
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
            <tr>
              <td colSpan={5} className="py-8 text-center text-[#5A5854]">
                No team members yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
