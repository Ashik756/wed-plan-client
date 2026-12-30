"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuCircleAlert, LuCalendarDays, LuCircleCheckBig, LuClock, LuExternalLink, LuMapPin, LuMessageSquare, LuSparkles, LuCircleX } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import {
  bookingStatusLabel,
  formatCurrency,
  formatDate,
  formatEventDate,
  formatMemberSince,
} from "@/lib/format";
import {
  BackLink,
  DashboardLoading,
  ErrorState,
} from "@/components/dashboard/Shared";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";

const STATUS_BANNERS = {
  pending: {
    icon: LuClock,
    className: "border-[#f3d3a8] bg-[#fff6ea] text-[#904d00]",
    title: "Awaiting vendor response",
    text: "The vendor will review your event details and accept or decline your request from their dashboard.",
  },
  accepted: {
    icon: LuCircleCheckBig,
    className: "border-[#bfe0cc] bg-[#f1faf5] text-[#2c6a4a]",
    title: "Booking accepted",
    text: "The vendor has accepted your request. Reach out to confirm final details directly with them.",
  },
  rejected: {
    icon: LuCircleX,
    className: "border-[#efc4bf] bg-[#fff6f5] text-[#a73737]",
    title: "Booking declined",
    text: "The vendor could not take this booking. You can browse other approved services for your date.",
  },
  cancelled: {
    icon: LuCircleAlert,
    className: "border-border bg-muted/50 text-muted-foreground",
    title: "Booking cancelled",
    text: "You cancelled this pending request. You are welcome to submit a new request with updated details.",
  },
};

export default function CustomerBookingDetails({ bookingId }) {
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/api/customer/bookings/${bookingId}`);
      setBooking(data.booking);
    } catch (err) {
      setError(err.message || "Could not load this booking");
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const data = await apiFetch(`/api/customer/bookings/${bookingId}/cancel`, {
        method: "PATCH",
      });
      setBooking(data.booking);
      setConfirmOpen(false);
      toast.success(data.message || "Booking request cancelled");
    } catch (err) {
      toast.error(err.message || "Could not cancel this booking");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <DashboardLoading label="Loading booking details..." />;
  if (error || !booking) {
    return (
      <div className="space-y-4">
        <BackLink href="/dashboard/customer/bookings">Back to My Bookings</BackLink>
        <ErrorState message={error || "Booking not found"} onRetry={load} />
      </div>
    );
  }

  const banner = STATUS_BANNERS[booking.status] || STATUS_BANNERS.pending;
  const BannerIcon = banner.icon;
  const service = booking.service;
  const vendor = booking.vendor;

  return (
    <div className="space-y-6">
      <BackLink href="/dashboard/customer/bookings">Back to My Bookings</BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Booking Details
            </h1>
            <StatusBadge status={booking.status}>{bookingStatusLabel(booking.status)}</StatusBadge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Request <span className="font-medium text-foreground">{booking.code}</span> · submitted{" "}
            {formatDate(booking.createdAt)}
          </p>
        </div>
        {booking.status === "pending" && (
          <Button variant="outline" onClick={() => setConfirmOpen(true)}>
            <LuCircleX className="size-4" /> Cancel Request
          </Button>
        )}
      </div>

      <div className={`flex gap-3 rounded-xl border p-4 ${banner.className}`}>
        <BannerIcon className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="text-sm font-semibold">{banner.title}</p>
          <p className="mt-0.5 text-sm opacity-90">{banner.text}</p>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-xl border bg-card">
            <div className="border-b px-5 py-4">
              <h2 className="font-serif text-xl font-semibold">Service</h2>
            </div>
            <div className="flex flex-wrap gap-4 p-5">
              <div className="aspect-[4/3] w-full max-w-[240px] shrink-0 overflow-hidden rounded-lg bg-muted">
                {service?.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.images[0]}
                    alt={service.serviceName}
                    className="size-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-[200px] flex-1">
                <p className="text-xs font-medium text-primary">
                  {service?.category || "Wedding Service"}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold leading-snug">
                  {service?.serviceName}
                </h3>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <LuMapPin className="size-4" /> {service?.location || "Location not specified"}
                </p>
                <p className="mt-3 font-serif text-2xl font-semibold">
                  {formatCurrency(service?.price)}
                </p>
                {service?.status === "approved" && booking.serviceId && (
                  <Link
                    href={`/services/${booking.serviceId}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    View Service Page <LuExternalLink className="size-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-card">
            <div className="border-b px-5 py-4">
              <h2 className="font-serif text-xl font-semibold">Event Details</h2>
            </div>
            <dl className="grid gap-5 p-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Event Date</dt>
                <dd className="mt-1 inline-flex items-center gap-2 text-sm font-medium">
                  <LuCalendarDays className="size-4 text-primary" />
                  {formatEventDate(booking.eventDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Event Location</dt>
                <dd className="mt-1 inline-flex items-start gap-2 text-sm font-medium">
                  <LuMapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  {booking.eventLocation}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">Additional Message</dt>
                <dd className="mt-1 flex gap-2 text-sm leading-relaxed">
                  <LuMessageSquare className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="whitespace-pre-line">
                    {booking.message || "No additional message was included."}
                  </span>
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-x-6 gap-y-1 border-t px-5 py-3 text-xs text-muted-foreground">
              <span>Requested {formatDate(booking.createdAt)}</span>
              <span>Last updated {formatDate(booking.updatedAt)}</span>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Vendor</h2>
            <div className="mt-4 flex items-center gap-3">
              <UserAvatar name={vendor?.name || "Vendor"} image={vendor?.image} className="size-12" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold">{vendor?.name || "WedPlan Vendor"}</p>
                  {vendor?.isPremium ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f3dfb8] px-2 py-0.5 text-[10px] font-semibold text-[#412d00]">
                      <LuSparkles className="size-3" /> Premium
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {vendor?.contactName || "Wedding Professional"}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
              {vendor?.location ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="text-right font-medium">{vendor.location}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="text-right font-medium">{formatMemberSince(vendor?.memberSince)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-lg font-semibold">What Happens Next?</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li>1. The vendor reviews your date, location, and message.</li>
              <li>2. You will see the status update here once they respond.</li>
              <li>3. Pending requests can be cancelled at any time from this page.</li>
            </ul>
            <Button
              variant="outline"
              className="mt-4 w-full"
              onClick={() => router.push("/services")}
            >
              Browse More Services
            </Button>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Cancel Booking Request"
        description={`Cancel request ${booking.code} for ${service?.serviceName || "this service"}? This cannot be undone.`}
        confirmLabel="Cancel Request"
        cancelLabel="Keep Request"
        onConfirm={handleCancel}
        loading={cancelling}
        destructive
      />
    </div>
  );
}
