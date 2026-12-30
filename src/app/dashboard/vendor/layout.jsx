import DashboardShell from "@/components/dashboard/DashboardShell";

export const instant = false;

export default function VendorDashboardLayout({ children }) {
  return <DashboardShell role="vendor">{children}</DashboardShell>;
}
