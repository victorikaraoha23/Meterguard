"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const navItems = [
  { name: "Overview", href: "/dashboard", icon: "grid" },
  { name: "Reconciliation", href: "/dashboard/reconciliation", icon: "refresh-cw" },
  { name: "Discrepancies", href: "/dashboard/discrepancies", icon: "alert-triangle" },
  { name: "Meters", href: "/dashboard/meters", icon: "gauge" },
  { name: "Customers", href: "/dashboard/customers", icon: "users" },
  { name: "Usage Ingestion", href: "/dashboard/ingestion", icon: "database" },
  { name: "Reports", href: "/dashboard/reports", icon: "file-text" },
  { name: "Alerts", href: "/dashboard/alerts", icon: "bell" },
  { name: "Audit Log", href: "/dashboard/audit", icon: "clipboard" },
  { name: "Integrations", href: "/dashboard/integrations", icon: "slack" },
  { name: "Team", href: "/dashboard/team", icon: "users" },
  { name: "Billing", href: "/dashboard/billing", icon: "credit-card" },
  { name: "Settings", href: "/dashboard/settings", icon: "settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-[#ECEAE4] border-r border-[#DCD9D0] flex flex-col">
      <div className="p-6">
        <Link href="/dashboard" className="flex items-center gap-2 text-[#161614] font-semibold text-lg mb-6">
          <span className="text-[#DF1377]">MG</span>
          <span>MeterGuard</span>
        </Link>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const baseClasses = "flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-colors";
          const activeClasses = active
            ? "bg-[#F9D5E5] text-[#DF1377]"
            : "text-[#5A5854] hover:bg-[#ECEAE4] hover:text-[#DF1377]";
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`${baseClasses} ${activeClasses}`}
            >
              <span className="w-5 text-center">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}