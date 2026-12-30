import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import ServiceDetailsView from "@/components/services/ServiceDetailsView";

async function ServiceDetailsContent({ params }) {
  const { id } = await params;
  const user = await requireUser({ next: `/services/${id}` });
  return <ServiceDetailsView serviceId={id} currentUser={user} />;
}

export default function ServiceDetailsPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-10 lg:px-6">
          <div className="h-5 w-56 animate-pulse rounded bg-muted" />
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
            <div className="space-y-5">
              <div className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
              <div className="h-40 animate-pulse rounded-xl bg-muted" />
            </div>
            <div className="h-[460px] animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      }
    >
      <ServiceDetailsContent params={params} />
    </Suspense>
  );
}
