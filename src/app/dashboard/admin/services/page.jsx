import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import AdminServices from "@/components/dashboard/admin/AdminServices";

async function Content() {
  await requireRole("admin");
  return <AdminServices />;
}

export default function AdminServicesPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
