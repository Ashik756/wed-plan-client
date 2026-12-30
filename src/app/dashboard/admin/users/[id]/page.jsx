import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import AdminUserDetails from "@/components/dashboard/admin/AdminUserDetails";

async function Content({ params }) {
  await requireRole("admin");
  const { id } = await params;
  return <AdminUserDetails userId={id} />;
}

export default function AdminUserDetailsPage({ params }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
