export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#17191D]">Settings</h1>
        <p className="text-[#69717D]">Manage your organization and account settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
            <h3 className="text-sm font-semibold text-[#17191D] mb-4">Organization</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-[#69717D] mb-1">Organization Name</label>
                <input className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2" defaultValue="Demo Organization" />
              </div>
              <button className="px-4 py-2 bg-[#3157D5] text-white rounded-lg text-sm hover:bg-[#2848a8]">Save Changes</button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-6">
            <h3 className="text-sm font-semibold text-[#17191D] mb-4">Plan</h3>
            <p className="text-sm text-[#17191D] mb-3">Free Audit</p>
            <p className="text-xs text-[#69717D]">$0/month • 1 meter • 30 days history</p>
            <button className="w-full px-4 py-2 border border-[#E5E8EC] rounded-lg text-sm text-[#3157D5] hover:bg-[#F1F3F5]">Upgrade</button>
          </div>
        </div>
      </div>
    </div>
  );
}