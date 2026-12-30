import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import ProfileSettings from "@/components/dashboard/ProfileSettings";

async function Content() {
  await requireRole("customer");
  return <ProfileSettings role="customer" />;
}

export default function CustomerProfilePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
