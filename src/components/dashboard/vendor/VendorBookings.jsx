"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LuCalendarDays, LuClock, LuMapPin, LuSearch } from "react-icons/lu"
import { apiFetch } from "@/lib/api";
import {
  bookingStatusLabel,
  formatCurrency,
  formatDate,
  formatEventDate,
} from "@/lib/format";
import {
  DashboardLoading,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/dashboard/Shared";
import StatusBadge from "@/components/shared/StatusBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const STATUS_TABS = [
  { key: "", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
  { key: "cancelled", label: "Cancelled" },
];

export default function VendorBookings() {
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      const result = await apiFetch(
        `/api/vendor/bookings${params.toString() ? `?${params.toString()}` : ""}`
      );
      setData(result);
    } catch (err) {
      setError(err.message || "Could not load booking requests");
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = data?.counts || { all: 0, pending: 0, accepted: 0, rejected: 0, cancelled: 0 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Requests"
        description="Review incoming couple requests, accept or decline pending bookings, and track confirmed events."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatus(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                status === tab.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 text-[11px] ${
                  status === tab.key ? "bg-white/20" : "bg-muted"
                }`}
              >
                {counts[tab.key || "all"] || 0}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search couple or service..."
            className="h-9 pl-9"
            aria-label="Search booking requests"
          />
        </div>
      </div>

      {loading && !data ? (
        <DashboardLoading label="Loading booking requests..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data?.items?.length ? (
        <EmptyState
          icon={LuCalendarDays}
          title={status || search ? "No matching requests" : "No booking requests yet"}
          description={
            status || search
              ? "Try another status filter or clear your search."
              : "When couples request your approved services, their booking requests will appear here."
          }
          action={
            status || search ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStatus("");
                  setSearchInput("");
                  setSearch("");
                }}
              >
                Clear Filters
              </Button>
            ) : (
              <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/vendor/services" />}>
                Manage My Services
              </Button>
            )
          }
        />
      ) : (
        <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {data.items.map((booking) => (
            <article
              key={booking.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4"
            >
              <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                {booking.service?.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={booking.service.images[0]}
                    alt={booking.service.serviceName}
                    className="size-full object-cover"
                  />
                ) : null}
              </div>

              <div className="min-w-[220px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-medium text-primary">
                    {booking.service?.serviceName}
                  </p>
                  <span className="text-xs text-muted-foreground">· {booking.code}</span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <UserAvatar
                    name={booking.customer?.name || "Couple"}
                    image={booking.customer?.image}
                    size="sm"
                  />
                  <h2 className="font-serif text-lg font-semibold leading-snug">
                    {booking.customer?.name || "WedPlan Couple"}
                  </h2>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <LuCalendarDays className="size-3.5" /> {formatEventDate(booking.eventDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <LuMapPin className="size-3.5" /> {booking.eventLocation}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <LuClock className="size-3.5" /> {formatDate(booking.createdAt)}
                  </span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(booking.service?.price)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                <StatusBadge status={booking.status}>
                  {bookingStatusLabel(booking.status)}
                </StatusBadge>
                <Link
                  href={`/dashboard/vendor/bookings/${booking.id}`}
                  className="rounded-lg border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                >
                  {booking.status === "pending" ? "Review Request" : "View Details"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
