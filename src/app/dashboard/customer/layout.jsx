import DashboardShell from "@/components/dashboard/DashboardShell";

export const instant = false;

export default function CustomerDashboardLayout({ children }) {
  return <DashboardShell role="customer">{children}</DashboardShell>;
}
