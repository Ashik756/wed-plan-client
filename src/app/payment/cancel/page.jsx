import Link from "next/link";
import { Suspense } from "react";
import { LuArrowLeft, LuCircleX } from "react-icons/lu"
import { requireRole } from "@/lib/session";
import Logo from "@/components/shared/Logo";

async function Content() {
  await requireRole("vendor");
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center border-b bg-card px-4 lg:px-8">
        <Logo />
      </header>
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-[0_10px_40px_rgba(41,37,37,0.06)]">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#ffedeb] text-[#a73737]">
            <LuCircleX className="size-7" />
          </span>
          <h1 className="mt-5 font-serif text-3xl font-semibold">Checkout Cancelled</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your Premium Plan upgrade was cancelled before payment was completed. No charge was made
            and your current plan remains unchanged.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Link
              href="/dashboard/vendor/subscription"
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <LuArrowLeft className="size-4" /> Back to Plans
            </Link>
            <Link
              href="/dashboard/vendor"
              className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted"
            >
              Vendor Dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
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
