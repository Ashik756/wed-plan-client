import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import { DashboardLoading } from "@/components/dashboard/Shared";
import AdminTransactions from "@/components/dashboard/admin/AdminTransactions";

async function Content() {
  await requireRole("admin");
  return <AdminTransactions />;
}

export default function AdminTransactionsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
