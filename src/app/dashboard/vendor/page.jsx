import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import VendorOverview from "@/components/dashboard/vendor/VendorOverview";

async function Content() {
  await requireRole("vendor");
  return <VendorOverview />;
}

export default function VendorOverviewPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
