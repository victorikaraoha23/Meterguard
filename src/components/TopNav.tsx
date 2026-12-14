import Link from "next/link";

export default function TopNav() {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-[#E5E8EC] flex items-center justify-between px-6 py-4">
      <div className="flex items-center gap-4">
        <select className="border border-[#E5E8EC] rounded-lg px-3 py-2 text-sm bg-[#F7F8FA] focus:outline-none focus:ring-2 focus:ring-[#3157D5]">
          <option>acme-corp (Production)</option>
        </select>
        <select className="border border-[#E5E8EC] rounded-lg px-3 py-2 text-sm bg-[#F7F8FA] focus:outline-none focus:ring-2 focus:ring-[#3157D5]">
          <option>Test Mode</option>
          <option>Live Mode</option>
        </select>
        <select className="border border-[#E5E8EC] rounded-lg px-3 py-2 text-sm bg-[#F7F8FA] focus:outline-none focus:ring-2 focus:ring-[#3157D5]">
          <option>Last 30 days</option>
          <option>Last 7 days</option>
          <option>Last 90 days</option>
        </select>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-[#69717D] hover:text-[#17191D]" aria-label="Notifications">
          <span className="w-2 h-2 rounded-full bg-[#D04444] absolute top-1 right-1 border-2 border-white"></span>
          🔔
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-[#E5E8EC]">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-[#17191D]">Alex Rivera</p>
            <p className="text-xs text-[#69717D]">billing@acme-corp.io</p>
          </div>
          <Link href="/auth/logout" className="text-sm text-[#3157D5] hover:underline">Sign out</Link>
        </div>
      </div>
    </header>
  );
}