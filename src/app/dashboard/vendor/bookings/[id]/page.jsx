import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import VendorBookingDetails from "@/components/dashboard/vendor/VendorBookingDetails";

async function Content({ params }) {
  await requireRole("vendor");
  const { id } = await params;
  return <VendorBookingDetails bookingId={id} />;
}

export default function VendorBookingDetailsPage({ params }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
