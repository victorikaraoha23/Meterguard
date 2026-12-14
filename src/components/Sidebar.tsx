import Link from "next/link";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/dashboard/meters", label: "Meters", icon: "⚡" },
  { href: "/dashboard/reconciliation", label: "Reconciliation", icon: "🔄" },
  { href: "/dashboard/discrepancies", label: "Discrepancies", icon: "⚠️" },
  { href: "/dashboard/ingestion", label: "Ingestion", icon: "📥" },
  { href: "/dashboard/alerts", label: "Alerts", icon: "🔔" },
  { href: "/dashboard/reports", label: "Reports", icon: "📄" },
  { href: "/dashboard/audit", label: "Audit Log", icon: "📋" },
  { href: "/dashboard/team", label: "Team", icon: "👥" },
  { href: "/dashboard/billing", label: "Billing", icon: "💳" },
  { href: "/dashboard/integrations", label: "Integrations", icon: "🔌" },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙️" },
];

export default function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 z-40 h-screen w-64 border-r border-[#DCD9D0] bg-[#ECEAE4] text-[#161614]">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-[#DF1377] font-semibold text-lg">MG</span>
          <span className="font-bold text-lg">MeterGuard</span>
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-[#5A5854] hover:bg-[#F7F6F2] hover:text-[#DF1377] transition-colors"
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
