"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LuCalendarDays, LuCreditCard, LuPlus, LuSparkles } from "react-icons/lu"
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import {
  bookingStatusLabel,
  formatCurrency,
  formatEventDate,
  isPremiumUser,
} from "@/lib/format";
import {
  DashboardLoading,
  EmptyState,
  ErrorState,
  PageHeader,
  StatCard,
} from "@/components/dashboard/Shared";
import StatusBadge from "@/components/shared/StatusBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";

function ProgressRow({ label, count, total, colorClass }) {
  const percent = total ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">
          {count} ({percent}%)
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${colorClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function VendorOverview() {
  const { data: session } = authClient.useSession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch("/api/vendor/stats");
      setData(result);
    } catch (err) {
      setError(err.message || "Could not load your overview");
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
  const premium = isPremiumUser({
    subscriptionPlan: stats.subscriptionPlan,
    subscriptionExpiresAt: stats.subscriptionExpiresAt,
  });
  const name = session?.user?.businessName || session?.user?.name || "there";
  const recentBookings = data.recentBookings || [];
  const recentServices = data.recentServices || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${name}`}
        description="Here is a summary of your published services and incoming couple booking requests."
        actions={
          <>
            <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/vendor/bookings" />}>
              View Requests
            </Button>
            <Button nativeButton={false} render={<Link href="/dashboard/vendor/services/new" />}>
              <LuPlus className="size-4" /> Add New Service
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Services"
          value={stats.totalServices}
          hint={`${stats.activeServices} approved · ${stats.pendingServices} pending`}
        />
        <StatCard
          label="Active Services"
          value={stats.activeServices}
          hint="Visible on marketplace"
          hintClass={stats.activeServices ? "text-[#2c6a4a]" : "text-muted-foreground"}
        />
        <StatCard
          label="Pending Requests"
          value={stats.pendingBookings}
          hint={stats.pendingBookings ? "Awaiting your response" : "No requests waiting"}
          hintClass={stats.pendingBookings ? "text-[#904d00]" : "text-muted-foreground"}
        />
        <StatCard
          label="Accepted Bookings"
          value={stats.acceptedBookings}
          hint={`${stats.rejectedBookings} declined requests`}
        />
        <div className="rounded-xl border border-[#d8b97f] bg-card p-5 ring-1 ring-[#e8d3aa]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Subscription Plan</p>
            {premium ? <LuSparkles className="size-4 text-[#b78c45]" /> : <LuCreditCard className="size-4 text-muted-foreground" />}
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold capitalize leading-none">
            {premium ? "Premium" : "Free"}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {premium
              ? stats.subscriptionExpiresAt
                ? `Renews ${formatEventDate(String(stats.subscriptionExpiresAt).slice(0, 10))}`
                : "Unlimited listings active"
              : `${stats.activeSlotsUsed || 0} of ${stats.activeSlotsLimit || 3} active slots used`}
          </p>
          <Link
            href="/dashboard/vendor/subscription"
            className="mt-2 inline-flex text-xs font-semibold text-primary hover:underline"
          >
            Manage Plan
          </Link>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
            <h2 className="font-serif text-xl font-semibold">Recent Booking Requests</h2>
            <Link
              href="/dashboard/vendor/bookings"
              className="text-sm font-medium text-primary hover:underline"
            >
              View All
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={LuCalendarDays}
                title="No booking requests yet"
                description="Once couples request your approved services, their requests will appear here."
                action={
                  <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/vendor/services/new" />}>
                    <LuPlus className="size-4" /> Add a Service
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y">
              {recentBookings.map((booking) => (
                <li key={booking.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <UserAvatar
                    name={booking.customer?.name || "Couple"}
                    image={booking.customer?.image}
                    className="size-10"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {booking.customer?.name || "WedPlan Couple"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {booking.service?.serviceName} · {formatEventDate(booking.eventDate)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status}>
                    {bookingStatusLabel(booking.status)}
                  </StatusBadge>
                  <Link
                    href={`/dashboard/vendor/bookings/${booking.id}`}
                    className="rounded-lg border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    {booking.status === "pending" ? "Review" : "Details"}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Booking Status Summary</h2>
            <div className="mt-4 space-y-4">
              <ProgressRow
                label="Accepted"
                count={stats.acceptedBookings}
                total={stats.totalBookings}
                colorClass="bg-[#2c6a4a]"
              />
              <ProgressRow
                label="Pending"
                count={stats.pendingBookings}
                total={stats.totalBookings}
                colorClass="bg-[#b8721e]"
              />
              <ProgressRow
                label="Declined"
                count={stats.rejectedBookings}
                total={stats.totalBookings}
                colorClass="bg-[#a73737]"
              />
            </div>
          </section>

          <section className="rounded-xl border bg-card">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
              <h2 className="font-serif text-xl font-semibold">Recent Services</h2>
              <Link
                href="/dashboard/vendor/services"
                className="text-sm font-medium text-primary hover:underline"
              >
                Manage
              </Link>
            </div>
            {recentServices.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">
                No services have been created yet.
              </p>
            ) : (
              <ul className="space-y-3 p-5">
                {recentServices.map((service) => (
                  <li key={service.id} className="flex items-center gap-3">
                    <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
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
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatCurrency(service.price)} ·{" "}
                        <span
                          className={
                            service.status === "approved"
                              ? "text-[#2c6a4a]"
                              : service.status === "rejected"
                                ? "text-[#a73737]"
                                : "text-[#904d00]"
                          }
                        >
                          {service.status === "pending"
                            ? "Pending Review"
                            : service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                        </span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
