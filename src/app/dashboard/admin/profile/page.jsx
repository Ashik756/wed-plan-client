import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import ProfileSettings from "@/components/dashboard/ProfileSettings";

async function Content() {
  await requireRole("admin");
  return <ProfileSettings role="admin" />;
}

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
