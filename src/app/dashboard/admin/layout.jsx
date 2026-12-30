import DashboardShell from "@/components/dashboard/DashboardShell";

export const instant = false;

export default function AdminDashboardLayout({ children }) {
  return <DashboardShell role="admin">{children}</DashboardShell>;
}
