"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuArrowLeft, LuCalendarDays, LuCircleCheckBig, LuChevronRight, LuLoaderCircle, LuMapPin, LuSend, LuSparkles } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch, publicFetch } from "@/lib/api";
import { formatCurrency, formatMemberSince } from "@/lib/format";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
      <div className="space-y-5">
        <div className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="h-[460px] animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export default function ServiceDetailsView({ serviceId, currentUser }) {
  const router = useRouter();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const canBook = currentUser?.role === "customer";

  useEffect(() => {
    let active = true;
    const run = async () => {
      await Promise.resolve();
      if (!active) return;
      setLoading(true);
      try {
        const data = await publicFetch(`/api/services/${serviceId}`);
        if (!active) return;
        setService(data.service);
        setActiveImage(0);
        setError("");
      } catch (err) {
        if (active) setError(err.message || "Service not found");
      } finally {
        if (active) setLoading(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [serviceId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!eventDate) {
      toast.error("Please choose your event date");
      return;
    }
    if (eventDate < today) {
      toast.error("Event date cannot be in the past");
      return;
    }
    if (eventLocation.trim().length < 2) {
      toast.error("Please enter your event location");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch("/api/bookings", {
        method: "POST",
        body: {
          serviceId,
          eventDate,
          eventLocation: eventLocation.trim(),
          message: message.trim(),
        },
      });
      toast.success(data.message || "Booking request submitted");
      router.push(`/dashboard/customer/bookings/${data.booking.id}`);
    } catch (err) {
      toast.error(err.message || "Could not submit booking request");
      if (err.status === 401) router.push(`/sign-in?next=/services/${serviceId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const images = service?.images?.length ? service.images : [];
  const vendor = service?.vendor;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 lg:px-6 lg:py-10">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <LuChevronRight className="size-3.5" />
        <Link href="/services" className="hover:text-primary">
          Browse Services
        </Link>
        <LuChevronRight className="size-3.5" />
        <span className="max-w-[220px] truncate text-foreground">
          {service?.serviceName || "Service Details"}
        </span>
      </nav>

      {loading ? (
        <div className="mt-6">
          <DetailSkeleton />
        </div>
      ) : error || !service ? (
        <div className="mt-6 rounded-xl border border-dashed bg-card p-12 text-center">
          <h1 className="font-serif text-2xl font-semibold">Service Not Available</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {error || "This service is no longer available for booking. It may have been removed or unapproved."}
          </p>
          <Link
            href="/services"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <LuArrowLeft className="size-4" /> Back to Browse Services
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-6">
            <div className="overflow-hidden rounded-xl border bg-card">
              <div className="aspect-[4/3] bg-muted">
                {images.length ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={images[activeImage] || images[0]}
                    alt={service.serviceName}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
                    No image provided
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2 p-3">
                  {images.slice(0, 8).map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      aria-label={`View image ${index + 1}`}
                      className={`aspect-[4/3] overflow-hidden rounded-lg border-2 transition-colors ${
                        activeImage === index ? "border-primary" : "border-transparent opacity-80 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image} alt="" className="size-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <section className="rounded-xl border bg-card p-6">
              <p className="text-xs font-medium text-primary">{service.category}</p>
              <h1 className="mt-1.5 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                {service.serviceName}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-b pb-5">
                <p className="font-serif text-3xl font-semibold text-foreground">
                  {formatCurrency(service.price)}
                </p>
                <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <LuMapPin className="size-4" /> {service.location}
                </p>
              </div>

              <h2 className="mt-6 font-serif text-xl font-semibold">About This Service</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {service.description}
              </p>

              <div className="mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
                {[
                  { title: "Verified Marketplace Listing", text: "Reviewed and approved by the WedPlan team." },
                  { title: "Direct Vendor Response", text: "Your request goes straight to the vendor dashboard." },
                  { title: "No Payment Upfront", text: "No payment is charged until the vendor accepts your request." },
                  { title: "Track Every Request", text: "Follow status updates in your customer dashboard." },
                ].map((item) => (
                  <div key={item.title} className="flex gap-2.5">
                    <LuCircleCheckBig className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <UserAvatar name={vendor?.name || "Vendor"} image={vendor?.image} className="size-12" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-xl font-semibold">
                      {vendor?.businessName || vendor?.name || "WedPlan Vendor"}
                    </h2>
                    {vendor?.isPremium ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f3dfb8] px-2.5 py-0.5 text-[11px] font-semibold text-[#412d00]">
                        <LuSparkles className="size-3" /> Premium Vendor
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {vendor?.location ? `${vendor.location} · ` : ""}
                    Member since {formatMemberSince(vendor?.memberSince)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {vendor?.contactName ? `Contact: ${vendor.contactName}` : ""}
              </p>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="rounded-xl border bg-card p-6">
              <p className="text-xs font-medium text-primary">Request Booking</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold">Plan Your Event</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Share your date and venue, and {vendor?.name || "the vendor"} will respond from their dashboard.
              </p>

              {canBook ? (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                  <div className="space-y-1.5">
                    <Label htmlFor="eventDate">Event Date</Label>
                    <div className="relative">
                      <LuCalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="eventDate"
                        type="date"
                        min={today}
                        value={eventDate}
                        onChange={(event) => setEventDate(event.target.value)}
                        className="h-10 pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="eventLocation">Event Location</Label>
                    <div className="relative">
                      <LuMapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="eventLocation"
                        value={eventLocation}
                        onChange={(event) => setEventLocation(event.target.value)}
                        placeholder="e.g. Community Center, Dhanmondi, Dhaka"
                        className="h-10 pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message">Additional Message</Label>
                    <Textarea
                      id="message"
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Tell the vendor about your celebration, vision, and must-haves."
                      rows={4}
                      maxLength={2000}
                    />
                  </div>

                  <Button type="submit" className="h-10 w-full" disabled={submitting}>
                    {submitting ? (
                      <>
                        <LuLoaderCircle className="size-4 animate-spin" /> Submitting...
                      </>
                    ) : (
                      <>
                        <LuSend className="size-4" /> Submit Booking Request
                      </>
                    )}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    No payment is charged until the vendor accepts your request.
                  </p>
                </form>
              ) : (
                <div className="mt-5 rounded-lg border border-dashed bg-muted/40 p-4 text-sm text-muted-foreground">
                  <p>
                    Only customer accounts can submit booking requests. You are signed in as{" "}
                    <span className="font-medium text-foreground">{currentUser?.role}</span>.
                  </p>
                  <Link
                    href={currentUser?.role === "vendor" ? "/dashboard/vendor" : "/dashboard/admin"}
                    className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
                  >
                    Go to your dashboard
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
