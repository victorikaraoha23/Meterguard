import React from "react";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#F7F6F2]">
      <Sidebar />
      <div className="ml-64">
        <TopNav />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
