export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#161614]">Settings</h1>
        <p className="text-[#5A5854]">Manage your organization and account settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
            <h3 className="text-sm font-semibold text-[#161614] mb-4">Organization</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#5A5854] mb-1">Organization Name</label>
                <input className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" defaultValue="Demo Organization" />
              </div>
              <button className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
                Save Changes
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-6">
            <h3 className="text-sm font-semibold text-[#161614] mb-4">Plan</h3>
            <p className="text-sm text-[#161614] mb-3">Free Audit</p>
            <p className="text-xs text-[#5A5854]">$0/month • 1 meter • 30 days history</p>
            <button className="w-full px-4 py-2 border border-[#DCD9D0] rounded-lg text-sm text-[#DF1377] hover:bg-[#F7F6F2]">
              Upgrade
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
