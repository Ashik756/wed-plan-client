import { Suspense } from "react";
import BrowseServices from "@/components/services/BrowseServices";

export const metadata = {
  title: "Browse Wedding Services | WedPlan",
  description: "Discover vetted wedding venues, photographers, florists, and stylists.",
};

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-10 lg:px-6">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-muted" />
          <div className="mt-8 h-24 animate-pulse rounded-xl bg-muted" />
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      }
    >
      <BrowseServices />
    </Suspense>
  );
}
