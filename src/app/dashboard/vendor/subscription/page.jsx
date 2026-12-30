import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import VendorSubscription from "@/components/dashboard/vendor/VendorSubscription";

async function Content() {
  await requireRole("vendor");
  return <VendorSubscription />;
}

export default function VendorSubscriptionPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
