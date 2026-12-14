import Link from "next/link";

export default function TopNav() {
  return (
    <header className="sticky top-0 z-20 bg-[#ECEAE4] border-b border-[#DCD9D0] flex items-center justify-between px-6 py-4">
      <div className="flex items-center gap-4">
        <select className="border border-[#DCD9D0] rounded-lg px-3 py-2 text-sm bg-[#F7F6F2] focus:outline-none focus:ring-2 focus:ring-[#DF1377]">
          <option>acme-corp (Production)</option>
        </select>
        <select className="border border-[#DCD9D0] rounded-lg px-3 py-2 text-sm bg-[#F7F6F2] focus:outline-none focus:ring-2 focus:ring-[#DF1377]">
          <option>Test Mode</option>
          <option>Live Mode</option>
        </select>
        <select className="border border-[#DCD9D0] rounded-lg px-3 py-2 text-sm bg-[#F7F6F2] focus:outline-none focus:ring-2 focus:ring-[#DF1377]">
          <option>Last 30 days</option>
          <option>Last 7 days</option>
          <option>Last 90 days</option>
        </select>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-[#5A5854] hover:text-[#161614]" aria-label="Notifications">
          <span className="w-2 h-2 rounded-full bg-[#DF1377] absolute top-1 right-1 border-2 border-white"></span>
          🔔
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-[#DCD9D0]">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-[#161614]">Alex Rivera</p>
            <p className="text-xs text-[#5A5854]">billing@acme-corp.io</p>
          </div>
          <Link href="/auth/logout" className="text-sm text-[#DF1377] hover:underline">Sign out</Link>
        </div>
      </div>
    </header>
  );
}