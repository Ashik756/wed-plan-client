import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import CustomerBookingDetails from "@/components/dashboard/customer/CustomerBookingDetails";

async function Content({ params }) {
  await requireRole("customer");
  const { id } = await params;
  return <CustomerBookingDetails bookingId={id} />;
}

export default function CustomerBookingDetailsPage({ params }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
