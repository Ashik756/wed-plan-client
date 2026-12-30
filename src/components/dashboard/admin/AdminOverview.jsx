"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LuFileText, LuUsers, LuWallet } from "react-icons/lu"
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  EmptyState,
  ErrorState,
  PageHeader,
  StatCard,
  DashboardLoading,
} from "@/components/dashboard/Shared";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch("/api/admin/stats");
      setData(result);
    } catch (err) {
      setError(err.message || "Could not load marketplace overview");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <DashboardLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const stats = data.stats;
  const mix = data.vendorPlanMix;
  const pendingServices = data.pendingServices || [];
  const recentTransactions = data.recentTransactions || [];
  const freePercent = mix.total ? Math.round((mix.free / mix.total) * 100) : 0;
  const premiumPercent = mix.total ? 100 - freePercent : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketplace Overview"
        description="Monitor platform growth, review pending vendor listings, and oversee marketplace subscription transactions."
        actions={
          <>
            <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/admin/users" />}>
              Manage Users
            </Button>
            <Button nativeButton={false} render={<Link href="/dashboard/admin/services?status=pending" />}>
              <LuFileText className="size-4" />
              {stats.pendingServices > 0
                ? `Review ${stats.pendingServices} Service${stats.pendingServices === 1 ? "" : "s"}`
                : "Manage Services"}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          hint={`${stats.totalCustomers} customers · ${stats.totalAdmins} admin${stats.totalAdmins === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Active Vendors"
          value={stats.totalVendors}
          hint={`${mix.premium} Premium · ${mix.free} Free`}
        />
        <StatCard
          label="Pending Services"
          value={stats.pendingServices}
          hint={stats.pendingServices ? "Awaiting moderation" : "Queue is clear"}
          hintClass={stats.pendingServices ? "text-[#904d00]" : "text-muted-foreground"}
        />
        <StatCard
          label="Total Bookings"
          value={stats.totalBookings}
          hint="Across all vendors"
        />
        <div className="rounded-xl border border-[#d8b97f] bg-card p-5 ring-1 ring-[#e8d3aa]">
          <p className="text-xs font-medium text-muted-foreground">Total Revenue</p>
          <p className="mt-3 font-serif text-3xl font-semibold leading-none tracking-tight">
            {formatCurrency(stats.totalRevenue)}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#2c6a4a]">
            {stats.totalTransactions} transaction{stats.totalTransactions === 1 ? "" : "s"} recorded
          </p>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
            <h2 className="font-serif text-xl font-semibold">Pending Service Approvals</h2>
            <Link
              href="/dashboard/admin/services?status=pending"
              className="text-sm font-medium text-primary hover:underline"
            >
              View Queue ({stats.pendingServices})
            </Link>
          </div>

          {pendingServices.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={LuFileText}
                title="No pending services"
                description="Every vendor submission has been reviewed. New listings will appear here for moderation."
                action={
                  <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/admin/services" />}>
                    View All Services
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y">
              {pendingServices.map((service) => (
                <li key={service.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {service.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={service.images[0]}
                        alt={service.serviceName}
                        className="size-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{service.serviceName}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {service.vendor?.name || "Vendor"} · {service.category} ·{" "}
                      {formatCurrency(service.price)}
                    </p>
                  </div>
                  <StatusBadge status="pending" />
                  <Button nativeButton={false} size="sm" render={<Link href={`/dashboard/admin/services/${service.id}`} />}>
                    Review
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Vendor Plan Mix</h2>
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Free Tier (Up to 3 services)</span>
                  <span className="font-medium">
                    {mix.free} ({freePercent}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-[#dba5a9]"
                    style={{ width: `${freePercent}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Premium Tier (Unlimited)</span>
                  <span className="font-medium">
                    {mix.premium} ({premiumPercent}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-[#c9a96e]"
                    style={{ width: `${premiumPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-card">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
              <h2 className="font-serif text-xl font-semibold">Recent Transactions</h2>
              <Link
                href="/dashboard/admin/transactions"
                className="text-sm font-medium text-primary hover:underline"
              >
                View All
              </Link>
            </div>
            {recentTransactions.length === 0 ? (
              <div className="p-5 text-sm text-muted-foreground">
                No subscription transactions have been recorded yet.
              </div>
            ) : (
              <ul className="divide-y">
                {recentTransactions.map((tx) => (
                  <li key={tx.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">Premium Plan Subscription</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {tx.vendor?.name || "Vendor"} · {formatDate(tx.createdAt)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className={`text-sm font-semibold ${
                          tx.status === "completed"
                            ? "text-[#2c6a4a]"
                            : tx.status === "pending"
                              ? "text-[#904d00]"
                              : "text-[#a73737]"
                        }`}
                      >
                        +{formatCurrency(tx.amount)}
                      </p>
                      <p className="text-[11px] capitalize text-muted-foreground">{tx.status}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/30 px-5 py-4 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <LuUsers className="size-4 text-primary" />
          Manage couples, vendors, and account access from the user directory.
        </p>
        <div className="flex gap-2">
          <Button nativeButton={false} variant="outline" size="sm" render={<Link href="/dashboard/admin/users" />}>
            <LuUsers className="size-3.5" /> Users
          </Button>
          <Button nativeButton={false} variant="outline" size="sm" render={<Link href="/dashboard/admin/transactions" />}>
            <LuWallet className="size-3.5" /> Transactions
          </Button>
        </div>
      </div>
    </div>
  );
}
