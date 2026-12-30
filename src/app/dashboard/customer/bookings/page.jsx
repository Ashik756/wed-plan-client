import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import CustomerBookings from "@/components/dashboard/customer/CustomerBookings";

async function Content() {
  await requireRole("customer");
  return <CustomerBookings />;
}

export default function CustomerBookingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
