import Link from "next/link";

export default function TopNav() {
  return (
    <nav className="border-b border-[#DCD9D0] bg-[#ECEAE4] sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button className="text-[#5A5854] hover:text-[#161614]">☰</button>
          <div className="hidden sm:flex items-center gap-6 text-sm text-[#5A5854]">
            <Link href="/dashboard" className="text-[#161614] font-medium hover:text-[#DF1377]">Dashboard</Link>
            <Link href="/dashboard/meters" className="text-[#161614] font-medium hover:text-[#DF1377]">Meters</Link>
            <Link href="/dashboard/reconciliation" className="text-[#161614] font-medium hover:text-[#DF1377]">Reconciliation</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-[#5A5854]">Demo Organization</span>
          <Link href="/dashboard/billing" className="px-4 py-2 bg-[#DF1377] text-white rounded-lg text-sm hover:bg-[#C20E66]">
            Manage Billing
          </Link>
        </div>
      </div>
    </nav>
  );
}
