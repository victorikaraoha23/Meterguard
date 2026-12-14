export default function AuditPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Audit Log</h1>
        <p className="text-[#5A5854]">Append-only audit trail of all organization actions.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DCD9D0]">
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Timestamp</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Action</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Entity</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Entity ID</th>
              <th className="pb-3 text-xs text-[#5A5854] font-medium">Details</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="py-8 text-center text-[#5A5854]">
                No audit events yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
