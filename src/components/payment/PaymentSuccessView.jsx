"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuCircleCheckBig, LuClock, LuLoaderCircle, LuSparkles, LuCircleX } from "react-icons/lu"
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatEventDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import Logo from "@/components/shared/Logo";

export default function PaymentSuccessView() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const [state, setState] = useState({
    status: "loading",
    plan: "free",
    transaction: null,
    subscriptionExpiresAt: null,
    error: "",
  });
  const [attempts, setAttempts] = useState(0);

  const checkStatus = useCallback(async () => {
    if (!sessionId) {
      setState((current) => ({
        ...current,
        status: "error",
        error: "Missing checkout session reference.",
      }));
      return;
    }
    try {
      const data = await apiFetch(
        `/api/subscription/session-status?sessionId=${encodeURIComponent(sessionId)}`
      );
      setState((current) => ({
        ...current,
        status: data.status === "completed" ? "completed" : data.status,
        plan: data.plan || "free",
        transaction: data.transaction || null,
        subscriptionExpiresAt: data.subscriptionExpiresAt || null,
        error: "",
      }));
      if (data.status === "pending") setAttempts((value) => value + 1);
    } catch (err) {
      setState((current) => ({
        ...current,
        status: "error",
        error: err.message || "Could not verify your payment.",
      }));
    }
  }, [sessionId]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  // Poll briefly while the Stripe webhook finishes fulfilling the subscription.
  useEffect(() => {
    if (state.status !== "pending" || attempts >= 10) return;
    const timer = setTimeout(() => checkStatus(), 2000);
    return () => clearTimeout(timer);
  }, [state.status, attempts, checkStatus]);

  const completed = state.status === "completed" && state.plan === "premium";

  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center border-b bg-card px-4 lg:px-8">
        <Logo />
      </header>
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-[0_10px_40px_rgba(41,37,37,0.06)]">
          {state.status === "loading" ? (
            <>
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-primary">
                <LuLoaderCircle className="size-6 animate-spin" />
              </span>
              <h1 className="mt-5 font-serif text-3xl font-semibold">Verifying Payment</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Checking your Stripe checkout session and subscription status...
              </p>
            </>
          ) : completed ? (
            <>
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e6f4ec] text-[#2c6a4a]">
                <LuCircleCheckBig className="size-7" />
              </span>
              <h1 className="mt-5 font-serif text-3xl font-semibold">Premium Plan Activated</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Payment confirmed. Your account now has unlimited active service listings, the
                Premium Vendor badge, and priority placement in featured services.
              </p>
              <div className="mt-5 space-y-2 rounded-xl border bg-muted/30 p-4 text-left text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Plan</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#8a641f]">
                    <LuSparkles className="size-3.5" /> Premium Vendor
                  </span>
                </div>
                {state.transaction && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Amount Paid</span>
                    <span className="font-semibold">
                      {formatCurrency(state.transaction.amount)} / month
                    </span>
                  </div>
                )}
                {state.subscriptionExpiresAt && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Active Through</span>
                    <span className="font-medium">
                      {formatEventDate(String(state.subscriptionExpiresAt).slice(0, 10))}
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button nativeButton={false} className="h-10 flex-1" render={<Link href="/dashboard/vendor/services" />}>
                  Go to My Services
                </Button>
                <Button nativeButton={false}
                  variant="outline"
                  className="h-10 flex-1"
                  render={<Link href="/dashboard/vendor/subscription" />}
                >
                  View Subscription
                </Button>
              </div>
            </>
          ) : state.status === "pending" ? (
            <>
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#ffe9d6] text-[#904d00]">
                <LuClock className="size-7" />
              </span>
              <h1 className="mt-5 font-serif text-3xl font-semibold">Payment Processing</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {attempts >= 10
                  ? "Stripe has not confirmed the payment yet. Premium access is activated automatically once the verified webhook arrives — check your subscription page again shortly."
                  : "Stripe is still confirming your payment. Premium access activates automatically as soon as the verified webhook is received."}
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button className="h-10 flex-1" onClick={checkStatus}>
                  Check Again
                </Button>
                <Button nativeButton={false}
                  variant="outline"
                  className="h-10 flex-1"
                  render={<Link href="/dashboard/vendor/subscription" />}
                >
                  Subscription Plans
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#ffedeb] text-[#a73737]">
                <LuCircleX className="size-7" />
              </span>
              <h1 className="mt-5 font-serif text-3xl font-semibold">Payment Not Confirmed</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {state.error || "This checkout session was not completed or has expired. You have not been charged for an active subscription."}
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button nativeButton={false}
                  className="h-10 flex-1"
                  render={<Link href="/dashboard/vendor/subscription" />}
                >
                  Try Again
                </Button>
                <Button nativeButton={false}
                  variant="outline"
                  className="h-10 flex-1"
                  render={<Link href="/dashboard/vendor" />}
                >
                  Back to Dashboard
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
