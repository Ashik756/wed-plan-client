import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import AdminUsers from "@/components/dashboard/admin/AdminUsers";

async function Content() {
  await requireRole("admin");
  return <AdminUsers />;
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
