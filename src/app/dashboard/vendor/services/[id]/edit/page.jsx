import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import ServiceForm from "@/components/dashboard/vendor/ServiceForm";

async function Content({ params }) {
  await requireRole("vendor");
  const { id } = await params;
  return <ServiceForm mode="edit" serviceId={id} />;
}

export default function EditVendorServicePage({ params }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
