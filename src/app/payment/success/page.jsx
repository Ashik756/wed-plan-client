import { Suspense } from "react";
import { requireRole } from "@/lib/session";
import PaymentSuccessView from "@/components/payment/PaymentSuccessView";

async function Content() {
  await requireRole("vendor");
  return <PaymentSuccessView />;
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="h-64 w-full max-w-lg animate-pulse rounded-2xl bg-muted" />
        </div>
      }
    >
      <Content />
    </Suspense>
  );
}
