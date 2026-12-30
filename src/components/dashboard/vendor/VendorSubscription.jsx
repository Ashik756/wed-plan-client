"use client";

import { useCallback, useEffect, useState } from "react";
import { LuCheck, LuCreditCard, LuCrown, LuInfo, LuLoaderCircle, LuSparkles } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatEventDate } from "@/lib/format";
import { DashboardLoading, ErrorState, PageHeader } from "@/components/dashboard/Shared";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";

const FREE_FEATURES = [
  "Maximum 3 Active Services",
  "Basic Vendor Dashboard",
  "Booking Request Management",
  "Free subscription forever",
];

const PREMIUM_FEATURES = [
  "Unlimited Active Services",
  "Premium Vendor Badge on all listings",
  "All Free Plan Features included",
  "Priority placement in Featured Services",
];

export default function VendorSubscription() {
  const [plan, setPlan] = useState("free");
  const [expiresAt, setExpiresAt] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [upgrading, setUpgrading] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const [me, vendorStats] = await Promise.all([
        apiFetch("/api/auth/me"),
        apiFetch("/api/vendor/stats"),
      ]);
      setPlan(me.user.subscriptionPlan || "free");
      setExpiresAt(me.user.subscriptionExpiresAt || null);
      setStats(vendorStats.stats);
    } catch (err) {
      setError(err.message || "Could not load subscription details");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpgrade = async () => {
    if (upgrading) return;
    setUpgrading(true);
    try {
      const data = await apiFetch("/api/subscription/checkout", { method: "POST" });
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      toast.error("Could not start checkout. Please try again.");
    } catch (err) {
      toast.error(err.message || "Could not start checkout");
    } finally {
      setUpgrading(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const data = await apiFetch("/api/subscription/cancel", { method: "POST" });
      toast.success(data.message || "Subscription cancellation requested");
      setCancelOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || "Could not cancel subscription");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <DashboardLoading label="Loading subscription plans..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const premium = plan === "premium";
  const used = stats?.activeSlotsUsed ?? 0;
  const limit = premium ? "Unlimited" : stats?.activeSlotsLimit ?? 3;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Plans"
        description="Choose the plan that fits your wedding business. Upgrade anytime to publish unlimited services."
      />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5">
        <div className="flex items-center gap-4">
          <span className="flex size-11 items-center justify-center rounded-full bg-[#f3ece8] text-primary">
            <LuCreditCard className="size-5" />
          </span>
          <div>
            <p className="font-semibold">Current Plan: {premium ? "Premium Plan" : "Free Plan"}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {premium
                ? `${used} active service slots used · ${
                    expiresAt ? `Next renewal ${formatEventDate(String(expiresAt).slice(0, 10))}` : "Unlimited listings active"
                  }`
                : `${used} of ${limit} active service slots used · Next renewal N/A`}
            </p>
          </div>
        </div>
        <StatusBadge status="active">Active</StatusBadge>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col rounded-xl border bg-card p-6">
          <h2 className="font-serif text-2xl font-semibold">Free Plan</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Essential tools to launch your studio on WedPlan.
          </p>
          <p className="mt-5 flex items-baseline gap-1.5">
            <span className="font-serif text-4xl font-semibold">$0</span>
            <span className="text-sm text-muted-foreground">/ month</span>
          </p>

          <ul className="mt-5 flex-1 space-y-3 border-t pt-5 text-sm">
            {FREE_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ec] text-[#2c6a4a]">
                  <LuCheck className="size-3" />
                </span>
                {feature}
              </li>
            ))}
          </ul>

          <Button
            variant="secondary"
            className="mt-6 h-10 w-full"
            disabled={!premium}
          >
            {premium ? "Included in Premium" : "Current Plan"}
          </Button>
        </section>

        <section className="flex flex-col rounded-xl border border-[#d8b97f] bg-card p-6 ring-1 ring-[#e8d3aa]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold">Premium Plan</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Stand out to couples with unlimited listings and verified prestige.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ecd6ae] px-2.5 py-1 text-[11px] font-semibold text-[#412d00]">
              <LuCrown className="size-3" /> Recommended
            </span>
          </div>

          <p className="mt-5 flex items-baseline gap-1.5 text-primary">
            <span className="font-serif text-4xl font-semibold">$49</span>
            <span className="text-sm text-muted-foreground">/ month</span>
          </p>

          <ul className="mt-5 flex-1 space-y-3 border-t pt-5 text-sm">
            {PREMIUM_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5">
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
                    feature.startsWith("All Free")
                      ? "bg-[#e6f4ec] text-[#2c6a4a]"
                      : "bg-[#f3dfb8] text-[#8a641f]"
                  }`}
                >
                  <LuCheck className="size-3" />
                </span>
                {feature}
              </li>
            ))}
          </ul>

          {premium ? (
            <div className="mt-6 space-y-2">
              <Button variant="outline" className="h-10 w-full" onClick={() => setCancelOpen(true)}>
                Cancel Subscription
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                {expiresAt
                  ? `Premium access is active through ${formatEventDate(String(expiresAt).slice(0, 10))}.`
                  : "Premium access is active."}
              </p>
            </div>
          ) : (
            <Button className="mt-6 h-10 w-full" onClick={handleUpgrade} disabled={upgrading}>
              {upgrading ? (
                <>
                  <LuLoaderCircle className="size-4 animate-spin" /> Redirecting to Stripe...
                </>
              ) : (
                <>
                  <LuSparkles className="size-4" /> Upgrade to Premium
                </>
              )}
            </Button>
          )}
        </section>
      </div>

      <div className="flex gap-3 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        <LuInfo className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Premium is activated automatically after Stripe confirms your payment through a verified
          webhook. Payment status cannot be changed manually by vendors or administrators. You may
          cancel a Premium subscription at any time; access remains until the subscription is
          cancelled in Stripe.
        </p>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel Premium Subscription"
        description="This requests cancellation of your Stripe subscription. Your plan will return to the Free Plan once Stripe confirms the cancellation."
        confirmLabel="Cancel Subscription"
        cancelLabel="Keep Premium"
        onConfirm={handleCancel}
        loading={cancelling}
        destructive
      />
    </div>
  );
}
