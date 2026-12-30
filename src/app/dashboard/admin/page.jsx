import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import AdminOverview from "@/components/dashboard/admin/AdminOverview";

async function Content() {
  await requireRole("admin");
  return <AdminOverview />;
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
