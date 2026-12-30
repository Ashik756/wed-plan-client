import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import AdminServiceReviewDetails from "@/components/dashboard/admin/AdminServiceReviewDetails";

async function Content({ params }) {
  await requireRole("admin");
  const { id } = await params;
  return <AdminServiceReviewDetails serviceId={id} />;
}

export default function AdminServiceReviewPage({ params }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
