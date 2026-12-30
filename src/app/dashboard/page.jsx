import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getDashboardPath } from "@/lib/format";
import { DashboardLoading } from "@/components/dashboard/Shared";

async function DashboardRedirect() {
  const user = await requireUser();
  redirect(getDashboardPath(user.role));
}

export default function DashboardIndexPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardRedirect />
    </Suspense>
  );
}
