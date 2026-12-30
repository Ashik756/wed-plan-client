import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import ServiceForm from "@/components/dashboard/vendor/ServiceForm";

async function Content() {
  await requireRole("vendor");
  return <ServiceForm mode="new" />;
}

export default function AddVendorServicePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
