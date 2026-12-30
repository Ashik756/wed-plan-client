import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import CustomerOverview from "@/components/dashboard/customer/CustomerOverview";

async function Content() {
  await requireRole("customer");
  return <CustomerOverview />;
}

export default function CustomerOverviewPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
