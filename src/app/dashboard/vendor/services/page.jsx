import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import VendorServices from "@/components/dashboard/vendor/VendorServices";

async function Content() {
  await requireRole("vendor");
  return <VendorServices />;
}

export default function VendorServicesPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
