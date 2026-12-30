"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LuArrowRight, LuCalendarDays, LuCircleCheckBig, LuClock, LuSparkles } from "react-icons/lu"
import { apiFetch, publicFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import {
  bookingStatusLabel,
  formatCurrency,
  formatEventDate,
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

const CHECKLIST_GROUPS = [
  { label: "Venue & Florals", categories: ["Wedding Venues", "Decoration & Florist"] },
  {
    label: "Photography & Beauty",
    categories: ["Photography & Videography", "Makeup & Styling"],
  },
  { label: "Catering & Attire", categories: ["Catering Services", "Wedding Fashion"] },
];

function checklistState(bookings, categories) {
  const relevant = bookings.filter((booking) => categories.includes(booking.service?.category));
  if (relevant.some((booking) => booking.status === "accepted")) {
    return { label: "Confirmed", className: "text-[#2c6a4a]" };
  }
  if (relevant.some((booking) => booking.status === "pending")) {
    return { label: "Pending Reply", className: "text-[#904d00]" };
  }
  return { label: "Not booked", className: "text-muted-foreground" };
}

export default function CustomerOverview() {
  const { data: session } = authClient.useSession();
  const [data, setData] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const [statsData, featuredData] = await Promise.all([
        apiFetch("/api/customer/stats"),
        publicFetch("/api/services/featured?limit=2").catch(() => ({ items: [] })),
      ]);
      setData(statsData);
      setFeatured(featuredData.items || []);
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
  const recentBookings = data.recentBookings || [];
  const allCount = stats.totalBookings;

  return (
    <div className="space-y-6">
      <PageHeader
        title={session?.user?.name ? `Welcome back, ${session.user.name}` : "Welcome back"}
        description="Track your wedding vendor requests, confirmed bookings, and upcoming planning milestones."
        actions={
          <>
            {stats.pendingBookings > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ffe9d6] px-3 py-1.5 text-xs font-medium text-[#904d00]">
                <LuClock className="size-3.5" /> {stats.pendingBookings} awaiting vendor reply
              </span>
            )}
            <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/customer/bookings" />}>
              View All Bookings
            </Button>
            <Button nativeButton={false} render={<Link href="/services" />}>
              <LuSparkles className="size-4" /> Browse Services
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={allCount}
          hint={allCount ? "Across all categories" : "Send your first request"}
        />
        <StatCard
          label="Pending Requests"
          value={stats.pendingBookings}
          hint={stats.pendingBookings ? "Awaiting vendor reply" : "No requests waiting"}
          hintClass={stats.pendingBookings ? "text-[#904d00]" : "text-muted-foreground"}
        />
        <StatCard
          label="Confirmed Vendors"
          value={stats.acceptedBookings}
          hint={
            stats.acceptedBookings
              ? "Accepted by vendors"
              : "Accepted bookings will appear here"
          }
          hintClass={stats.acceptedBookings ? "text-[#2c6a4a]" : "text-muted-foreground"}
        />
        <StatCard
          label="Estimated Budget"
          value={formatCurrency(stats.estimatedBudget)}
          hint="Committed & pending requests"
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
            <h2 className="font-serif text-xl font-semibold">Recent Booking Requests</h2>
            <Link
              href="/dashboard/customer/bookings"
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
                description="Browse approved wedding services and send your first request to a vendor."
                action={
                  <Button nativeButton={false} render={<Link href="/services" />}>
                    <LuSparkles className="size-4" /> Browse Services
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y">
              {recentBookings.map((booking) => (
                <li key={booking.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {booking.service?.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={booking.service.images[0]}
                        alt={booking.service.serviceName}
                        className="size-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{booking.service?.serviceName}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {booking.vendor?.name || "Vendor"} · {formatEventDate(booking.eventDate)} ·{" "}
                      {formatCurrency(booking.service?.price)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status}>{bookingStatusLabel(booking.status)}</StatusBadge>
                  <Link
                    href={`/dashboard/customer/bookings/${booking.id}`}
                    className="rounded-lg border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    Details
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-xl border bg-card">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
              <h2 className="font-serif text-xl font-semibold">Wedding Checklist</h2>
            </div>
            <ul className="space-y-3 p-5 text-sm">
              {CHECKLIST_GROUPS.map((group) => {
                const state = checklistState(recentBookings, group.categories);
                return (
                  <li key={group.label} className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">{group.label}</span>
                    <span className={`text-xs font-semibold ${state.className}`}>{state.label}</span>
                  </li>
                );
              })}
            </ul>
            <div className="border-t px-5 py-3">
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <LuCircleCheckBig className="size-3.5 text-[#2c6a4a]" />
                Based on your latest booking requests
              </p>
            </div>
          </section>

          {featured.length > 0 && (
            <section className="rounded-xl border bg-card">
              <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
                <h2 className="font-serif text-xl font-semibold">Complete Your Team</h2>
                <Link href="/services" className="text-sm font-medium text-primary hover:underline">
                  Explore
                </Link>
              </div>
              <ul className="space-y-3 p-5">
                {featured.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/services/${service.id}`}
                      className="flex items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-muted/50"
                    >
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
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {service.category} · {formatCurrency(service.price)}
                        </p>
                      </div>
                      <LuArrowRight className="size-4 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="border-t px-5 py-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <UserAvatar name="WedPlan" size="sm" />
                  Curated by the WedPlan team
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
