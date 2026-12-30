import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import ProfileSettings from "@/components/dashboard/ProfileSettings";

async function Content() {
  await requireRole("vendor");
  return <ProfileSettings role="vendor" />;
}

export default function VendorProfilePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
