"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LuCircleAlert, LuCalendarDays, LuCircleCheckBig, LuClock, LuMail, LuMapPin, LuMessageSquare, LuCircleX } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import {
  bookingStatusLabel,
  formatCurrency,
  formatDate,
  formatEventDate,
  formatMemberSince,
} from "@/lib/format";
import { BackLink, DashboardLoading, ErrorState } from "@/components/dashboard/Shared";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";

const STATUS_BANNERS = {
  pending: {
    icon: LuClock,
    className: "border-[#f3d3a8] bg-[#fff6ea] text-[#904d00]",
    title: "Awaiting your response",
    text: "Review the couple's event details below, then accept or decline this booking request.",
  },
  accepted: {
    icon: LuCircleCheckBig,
    className: "border-[#bfe0cc] bg-[#f1faf5] text-[#2c6a4a]",
    title: "Booking accepted",
    text: "You accepted this request. The couple can now see the confirmation in their dashboard.",
  },
  rejected: {
    icon: LuCircleX,
    className: "border-[#efc4bf] bg-[#fff6f5] text-[#a73737]",
    title: "Booking declined",
    text: "You declined this request. It remains on record for your booking history.",
  },
  cancelled: {
    icon: LuCircleAlert,
    className: "border-border bg-muted/50 text-muted-foreground",
    title: "Cancelled by customer",
    text: "The couple cancelled this request before it was processed.",
  },
};

export default function VendorBookingDetails({ bookingId }) {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionTarget, setActionTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/api/vendor/bookings/${bookingId}`);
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

  const handleStatusChange = async () => {
    if (!actionTarget) return;
    setProcessing(true);
    try {
      const data = await apiFetch(`/api/vendor/bookings/${bookingId}`, {
        method: "PATCH",
        body: { status: actionTarget },
      });
      setBooking(data.booking);
      setActionTarget(null);
      toast.success(data.message || "Booking request updated");
    } catch (err) {
      toast.error(err.message || "Could not update this booking");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <DashboardLoading label="Loading booking details..." />;
  if (error || !booking) {
    return (
      <div className="space-y-4">
        <BackLink href="/dashboard/vendor/bookings">Back to Booking Requests</BackLink>
        <ErrorState message={error || "Booking not found"} onRetry={load} />
      </div>
    );
  }

  const banner = STATUS_BANNERS[booking.status] || STATUS_BANNERS.pending;
  const BannerIcon = banner.icon;
  const customer = booking.customer;
  const service = booking.service;

  return (
    <div className="space-y-6">
      <BackLink href="/dashboard/vendor/bookings">Back to Booking Requests</BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Booking Details
            </h1>
            <StatusBadge status={booking.status}>
              {bookingStatusLabel(booking.status)}
            </StatusBadge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Request <span className="font-medium text-foreground">{booking.code}</span> · submitted{" "}
            {formatDate(booking.createdAt)}
          </p>
        </div>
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
              <h2 className="font-serif text-xl font-semibold">Customer</h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 p-5">
              <UserAvatar name={customer?.name || "Couple"} image={customer?.image} className="size-14" />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl font-semibold">
                  {customer?.name || "WedPlan Couple"}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <LuMail className="size-3.5" /> {customer?.email || "Email unavailable"}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Member since {formatMemberSince(customer?.createdAt)}
              </p>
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
                <dt className="text-xs font-medium text-muted-foreground">Customer Message</dt>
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

          <section className="rounded-xl border bg-card">
            <div className="border-b px-5 py-4">
              <h2 className="font-serif text-xl font-semibold">Requested Service</h2>
            </div>
            <div className="flex flex-wrap gap-4 p-5">
              <div className="aspect-[4/3] w-full max-w-[220px] shrink-0 overflow-hidden rounded-lg bg-muted">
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
                <p className="text-xs font-medium text-primary">{service?.category}</p>
                <h3 className="mt-1 font-serif text-xl font-semibold leading-snug">
                  {service?.serviceName}
                </h3>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <LuMapPin className="size-4" /> {service?.location}
                </p>
                <p className="mt-3 font-serif text-2xl font-semibold">
                  {formatCurrency(service?.price)}
                </p>
                <Link
                  href={`/dashboard/vendor/services/${booking.serviceId}/edit`}
                  className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
                >
                  View Service Listing
                </Link>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Take Action</h2>
            {booking.status === "pending" ? (
              <>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Accepting confirms this event on your calendar. Declining lets the couple know you
                  are unavailable for their date.
                </p>
                <div className="mt-4 space-y-2.5">
                  <Button
                    className="h-10 w-full"
                    onClick={() => setActionTarget("accepted")}
                    disabled={processing}
                  >
                    <LuCircleCheckBig className="size-4" /> Accept Booking Request
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 w-full"
                    onClick={() => setActionTarget("rejected")}
                    disabled={processing}
                  >
                    <LuCircleX className="size-4" /> Reject Request
                  </Button>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Only pending requests can be accepted or rejected. This decision is final.
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                This request is <span className="font-medium text-foreground">{booking.status}</span>{" "}
                and can no longer be changed. Only pending booking requests can be accepted or
                rejected.
              </p>
            )}
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-lg font-semibold">Request Summary</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge status={booking.status}>
                    {bookingStatusLabel(booking.status)}
                  </StatusBadge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Service Value</dt>
                <dd className="font-medium">{formatCurrency(service?.price)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Event Date</dt>
                <dd className="font-medium">{formatEventDate(booking.eventDate)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(actionTarget)}
        onOpenChange={(open) => !open && setActionTarget(null)}
        title={actionTarget === "accepted" ? "Accept Booking Request" : "Reject Booking Request"}
        description={
          actionTarget === "accepted"
            ? `Accept ${customer?.name || "this customer"}'s request for ${service?.serviceName} on ${formatEventDate(booking.eventDate)}?`
            : `Decline ${customer?.name || "this customer"}'s request for ${service?.serviceName}? This cannot be undone.`
        }
        confirmLabel={actionTarget === "accepted" ? "Accept Request" : "Reject Request"}
        cancelLabel="Go Back"
        onConfirm={handleStatusChange}
        loading={processing}
        destructive={actionTarget === "rejected"}
      />
    </div>
  );
}
