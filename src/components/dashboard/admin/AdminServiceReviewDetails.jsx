"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatMemberSince,
} from "@/lib/format";
import {
  BackLink,
  DashboardLoading,
  ErrorState,
  StatCard,
} from "@/components/dashboard/Shared";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";

const STATUS_NOTICES = {
  pending: {
    className: "border-[#f3d3a8] bg-[#fff6ea] text-[#904d00]",
    icon: AlertCircle,
    title: "Pending Moderation",
    text: "This service is hidden from the public marketplace until you approve it. Review the gallery, description, and pricing carefully before deciding.",
  },
  approved: {
    className: "border-[#bfe0cc] bg-[#f1faf5] text-[#2c6a4a]",
    icon: CheckCircle2,
    title: "Approved & Published",
    text: "This service is approved. If the vendor marks it active, it appears in public search results and featured listings.",
  },
  rejected: {
    className: "border-[#efc4bf] bg-[#fff6f5] text-[#a73737]",
    icon: XCircle,
    title: "Rejected",
    text: "This service is hidden from the public marketplace. The vendor can edit the listing to resubmit it for approval.",
  },
};

export default function AdminServiceReviewDetails({ serviceId }) {
  const router = useRouter();
  const [service, setService] = useState(null);
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [actionTarget, setActionTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/api/admin/services/${serviceId}`);
      setService(data.service);
      setVendor(data.vendor || data.service?.vendor || null);
      setActiveImage(0);
    } catch (err) {
      setError(err.message || "Could not load this service");
    } finally {
      setLoading(false);
    }
  }, [serviceId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async () => {
    if (!actionTarget) return;
    setProcessing(true);
    try {
      if (actionTarget === "delete") {
        const result = await apiFetch(`/api/admin/services/${serviceId}`, { method: "DELETE" });
        toast.success(result.message || "Service deleted successfully");
        router.push("/dashboard/admin/services");
        return;
      }
      const result = await apiFetch(`/api/admin/services/${serviceId}/status`, {
        method: "PATCH",
        body: { status: actionTarget },
      });
      setService(result.service);
      setActionTarget(null);
      toast.success(result.message || "Service status updated");
    } catch (err) {
      toast.error(err.message || "Could not update this service");
      setActionTarget(null);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <DashboardLoading label="Loading service review..." />;
  if (error || !service) {
    return (
      <div className="space-y-4">
        <BackLink href="/dashboard/admin/services">Back to Manage Services</BackLink>
        <ErrorState message={error || "Service not found"} onRetry={load} />
      </div>
    );
  }

  const notice = STATUS_NOTICES[service.status] || STATUS_NOTICES.pending;
  const NoticeIcon = notice.icon;
  const images = service.images || [];
  const vendorName = vendor?.businessName || vendor?.name || service.vendor?.name || "WedPlan Vendor";

  return (
    <div className="space-y-6">
      <BackLink href="/dashboard/admin/services">Back to Manage Services</BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-primary">{service.category}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              {service.serviceName}
            </h1>
            <StatusBadge status={service.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Submitted by {vendorName} · {formatDate(service.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {service.status !== "approved" && (
            <Button onClick={() => setActionTarget("approved")}>
              <CheckCircle2 className="size-4" /> Approve Service
            </Button>
          )}
          {service.status !== "rejected" && (
            <Button variant="destructive" onClick={() => setActionTarget("rejected")}>
              <XCircle className="size-4" /> Reject Service
            </Button>
          )}
          <Button variant="outline" onClick={() => setActionTarget("delete")}>
            <Trash2 className="size-4" /> Delete
          </Button>
        </div>
      </div>

      <div className={`flex gap-3 rounded-xl border p-4 ${notice.className}`}>
        <NoticeIcon className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="text-sm font-semibold">{notice.title}</p>
          <p className="mt-0.5 text-sm opacity-90">{notice.text}</p>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="overflow-hidden rounded-xl border bg-card">
            <div className="aspect-[16/9] bg-muted">
              {images.length ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={images[activeImage] || images[0]}
                  alt={service.serviceName}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
                  No images provided
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 p-3 sm:grid-cols-6">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                    className={`aspect-[4/3] overflow-hidden rounded-lg border-2 transition-colors ${
                      activeImage === index ? "border-primary" : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Service Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {service.description}
            </p>
            <dl className="mt-5 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Starting Price</dt>
                <dd className="mt-1 font-serif text-2xl font-semibold">
                  {formatCurrency(service.price)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="size-4 text-primary" /> {service.location}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Created</dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
                  <CalendarDays className="size-4 text-primary" /> {formatDate(service.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Last Updated</dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 font-medium">
                  <CalendarDays className="size-4 text-primary" /> {formatDate(service.updatedAt)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-semibold">Vendor</h2>
              {vendor?.id ? (
                <Link
                  href={`/dashboard/admin/users/${vendor.id}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Full Profile
                </Link>
              ) : null}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <UserAvatar name={vendorName} image={vendor?.image} className="size-12" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{vendorName}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {vendor?.name || "Wedding Professional"}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
                <ShieldCheck className="size-3" />
                {vendor?.isBlocked ? "Blocked Account" : "Active Account"}
              </span>
              {vendor?.subscriptionPlan === "premium" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f3dfb8] px-2.5 py-0.5 text-xs font-semibold text-[#412d00]">
                  <Sparkles className="size-3" /> Premium Vendor
                </span>
              ) : (
                <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  Free Plan
                </span>
              )}
            </div>
            <dl className="mt-4 space-y-2.5 border-t pt-4 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-primary" />
                <span className="break-all">{vendor?.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-primary" />
                <span>{vendor?.phone || "Phone not provided"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-primary" />
                <span>{vendor?.location || "Location not provided"}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                Member since {formatMemberSince(vendor?.createdAt || vendor?.memberSince)}
              </div>
            </dl>
          </section>

          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Price" value={formatCurrency(service.price)} hint="Starting at" />
            <StatCard
              label="Availability"
              value={service.isActive ? "Active" : "Inactive"}
              hint={service.isActive ? "Visible when approved" : "Hidden by vendor"}
              hintClass={service.isActive ? "text-[#2c6a4a]" : "text-muted-foreground"}
            />
          </div>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-lg font-semibold">Moderation Guidelines</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li>• Approve complete listings with clear pricing, location, and real portfolio images.</li>
              <li>• Reject listings that are misleading, incomplete, or violate marketplace standards.</li>
              <li>
                • Free Plan vendors can have at most 3 active services (pending and approved
                combined); approval is blocked when that limit is exceeded.
              </li>
            </ul>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(actionTarget)}
        onOpenChange={(open) => !open && setActionTarget(null)}
        title={
          actionTarget === "approved"
            ? "Approve Service"
            : actionTarget === "rejected"
              ? "Reject Service"
              : "Delete Service"
        }
        description={
          actionTarget === "approved"
            ? `Approve "${service.serviceName}" by ${vendorName}? It will become publicly visible if the vendor has marked it active.`
            : actionTarget === "rejected"
              ? `Reject "${service.serviceName}"? It will be hidden from the public marketplace and the vendor can resubmit after editing.`
              : `Permanently delete "${service.serviceName}"? This also removes it from vendor dashboards and cannot be undone.`
        }
        confirmLabel={
          actionTarget === "approved"
            ? "Approve Service"
            : actionTarget === "rejected"
              ? "Reject Service"
              : "Delete Service"
        }
        onConfirm={handleConfirm}
        loading={processing}
        destructive={actionTarget !== "approved"}
      />
    </div>
  );
}
