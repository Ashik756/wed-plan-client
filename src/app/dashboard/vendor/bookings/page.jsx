import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import VendorBookings from "@/components/dashboard/vendor/VendorBookings";

async function Content() {
  await requireRole("vendor");
  return <VendorBookings />;
}

export default function VendorBookingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
