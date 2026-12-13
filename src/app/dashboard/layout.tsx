import DashboardLayout from "@/components/DashboardLayout";

export const metadata = { title: "Dashboard — MeterGuard" };

export default async function DashboardLayoutRoute({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <DashboardLayout>{children}</DashboardLayout>;
}