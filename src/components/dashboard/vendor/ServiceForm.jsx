"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuImagePlus, LuInfo, LuLoaderCircle, LuTrash2, LuCloudUpload } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch, uploadImage } from "@/lib/api";
import { CATEGORIES } from "@/lib/format";
import {
  BackLink,
  DashboardLoading,
  ErrorState,
  PageHeader,
} from "@/components/dashboard/Shared";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MAX_IMAGES = 6;

export default function ServiceForm({ mode = "new", serviceId = null }) {
  const isEdit = mode === "edit";
  const router = useRouter();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    serviceName: "",
    category: CATEGORIES[0],
    price: "",
    location: "",
    description: "",
    images: [],
    isActive: true,
  });
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadService = useCallback(async () => {
    if (!isEdit) return;
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/api/vendor/services/${serviceId}`);
      const service = data.service;
      setForm({
        serviceName: service.serviceName || "",
        category: service.category || CATEGORIES[0],
        price: service.price !== undefined && service.price !== null ? String(service.price) : "",
        location: service.location || "",
        description: service.description || "",
        images: service.images || [],
        isActive: service.isActive !== false,
      });
      setStatus(service.status || "pending");
    } catch (err) {
      setError(err.message || "Could not load this service");
    } finally {
      setLoading(false);
    }
  }, [isEdit, serviceId]);

  useEffect(() => {
    loadService();
  }, [loadService]);

  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const remaining = MAX_IMAGES - form.images.length;
    if (remaining <= 0) {
      toast.error(`A service can have at most ${MAX_IMAGES} images`);
      return;
    }

    const accepted = [];
    for (const file of files) {
      if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
        toast.error(`${file.name} is not a JPG, PNG or WEBP image`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5MB`);
        continue;
      }
      accepted.push(file);
    }

    const batch = accepted.slice(0, remaining);
    if (accepted.length > remaining) {
      toast.error(`Only ${remaining} more image${remaining === 1 ? "" : "s"} can be added`);
    }
    if (!batch.length) return;

    setUploading(true);
    try {
      const uploaded = [];
      for (const file of batch) {
        try {
          const url = await uploadImage(file, { maxMB: 5 });
          uploaded.push(url);
        } catch (err) {
          toast.error(err.message || `Could not upload ${file.name}`);
        }
      }
      if (uploaded.length) {
        setForm((current) => ({
          ...current,
          images: [...current.images, ...uploaded].slice(0, MAX_IMAGES),
        }));
        toast.success(
          `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded successfully`
        );
      }
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeImage = (index) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, i) => i !== index),
    }));
  };

  const makeCover = (index) => {
    setForm((current) => {
      if (index === 0) return current;
      const images = [...current.images];
      const [selected] = images.splice(index, 1);
      return { ...current, images: [selected, ...images] };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || uploading) return;

    if (form.serviceName.trim().length < 3) {
      toast.error("Service name must be at least 3 characters");
      return;
    }
    const numericPrice = Number(form.price);
    if (!form.price || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Starting price must be a positive number");
      return;
    }
    if (form.location.trim().length < 2) {
      toast.error("Service location is required");
      return;
    }
    if (form.description.trim().length < 10) {
      toast.error("Description must be at least 10 characters");
      return;
    }
    if (form.images.length === 0) {
      toast.error("Please upload at least one service image");
      return;
    }

    const payload = {
      serviceName: form.serviceName.trim(),
      category: form.category,
      price: numericPrice,
      location: form.location.trim(),
      description: form.description.trim(),
      images: form.images,
    };
    if (isEdit) payload.isActive = Boolean(form.isActive);

    setSubmitting(true);
    try {
      const result = await apiFetch(
        isEdit ? `/api/vendor/services/${serviceId}` : "/api/vendor/services",
        {
          method: isEdit ? "PATCH" : "POST",
          body: payload,
        }
      );
      toast.success(
        result.message || (isEdit ? "Service updated successfully" : "Service submitted for approval")
      );
      router.push("/dashboard/vendor/services");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Could not save this service");
      if (err.status === 401) router.push("/sign-in");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <DashboardLoading label="Loading service..." />;
  if (error) {
    return (
      <div className="space-y-4">
        <BackLink href="/dashboard/vendor/services">Back to My Services</BackLink>
        <ErrorState message={error} onRetry={loadService} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackLink href="/dashboard/vendor/services">Back to My Services</BackLink>

      <PageHeader
        title={isEdit ? "Edit Service" : "Add New Service"}
        description={
          isEdit
            ? "Update your service details, pricing, gallery images, and availability."
            : "Create a new wedding service listing for couples to discover and request."
        }
      />

      {isEdit ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Current approval status:</span>
          <StatusBadge status={status} />
          {status === "rejected" && (
            <span className="text-xs text-muted-foreground">
              Editing the service content resubmits it for admin approval.
            </span>
          )}
        </div>
      ) : (
        <div className="flex gap-3 rounded-xl border border-[#f0d6b5] bg-[#fff3e6] p-4 text-[#7a4a12]">
          <LuInfo className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Admin Approval Required</p>
            <p className="mt-0.5 text-sm">
              Newly submitted services are reviewed by our marketplace team before appearing in
              public search results.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border bg-card p-5 sm:p-6" noValidate>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="service-name">Service Name</Label>
            <Input
              id="service-name"
              value={form.serviceName}
              onChange={(event) => setField("serviceName", event.target.value)}
              placeholder="e.g. Wedding Photography & Cinematography Package"
              className="h-10"
              maxLength={120}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="service-category">Service Category</Label>
              <select
                id="service-category"
                value={form.category}
                onChange={(event) => setField("category", event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="service-price">Starting Price (USD)</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  $
                </span>
                <Input
                  id="service-price"
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => setField("price", event.target.value)}
                  placeholder="1200"
                  className="h-10 pl-7"
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-location">Service Location</Label>
            <Input
              id="service-location"
              value={form.location}
              onChange={(event) => setField("location", event.target.value)}
              placeholder="e.g. Dhaka, Bangladesh"
              className="h-10"
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-description">Full Description</Label>
            <Textarea
              id="service-description"
              value={form.description}
              onChange={(event) => setField("description", event.target.value)}
              placeholder="Describe what is included, hours of coverage, deliverables, and your approach..."
              rows={6}
              maxLength={3000}
              required
            />
            <p className="text-right text-xs text-muted-foreground">
              {form.description.length}/3000
            </p>
          </div>

          <div className="space-y-2">
            <Label>Service Gallery Images</Label>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(event) => handleFiles(event.target.files)}
            />
            <div
              role="button"
              tabIndex={0}
              onClick={() => !uploading && fileRef.current?.click()}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  if (!uploading) fileRef.current?.click();
                }
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                if (!uploading) handleFiles(event.dataTransfer.files);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                dragging ? "border-primary bg-primary/5" : "border-input bg-muted/20 hover:bg-muted/40"
              } ${uploading ? "pointer-events-none opacity-70" : ""}`}
            >
              {uploading ? (
                <LuLoaderCircle className="size-7 animate-spin text-primary" />
              ) : (
                <LuCloudUpload className="size-7 text-primary" />
              )}
              <p className="mt-2 text-sm font-semibold">
                {uploading ? "Uploading images..." : "Click to upload or drag & drop"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Upload up to 6 high-resolution JPG, PNG or WEBP photos (max 5MB each)
              </p>
            </div>

            {form.images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
                {form.images.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt={`Service image ${index + 1}`} className="size-full object-cover" />
                    {index === 0 ? (
                      <span className="absolute left-2 top-2 rounded-md bg-card/95 px-2 py-0.5 text-[10px] font-semibold shadow-sm">
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makeCover(index)}
                        className="absolute left-2 top-2 rounded-md bg-card/95 px-2 py-0.5 text-[10px] font-medium shadow-sm opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        Make Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-md bg-card/95 text-destructive shadow-sm transition-colors hover:bg-destructive hover:text-white"
                    >
                      <LuTrash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
                {form.images.length < MAX_IMAGES && !uploading && (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    <LuImagePlus className="size-5" /> Add More
                  </button>
                )}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              {form.images.length}/{MAX_IMAGES} images uploaded. The first image is used as the cover.
            </p>
          </div>

          {isEdit && (
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setField("isActive", event.target.checked)}
                className="mt-0.5 size-4 accent-[#722f45]"
              />
              <span>
                <span className="block text-sm font-medium">Service is active</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  Inactive services stay in your dashboard but are hidden from the public marketplace.
                  Free plan vendors can have up to 3 active services (pending and approved combined).
                </span>
              </span>
            </label>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t pt-5">
          <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/vendor/services" />}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting || uploading} className="px-5">
            {submitting ? (
              <>
                <LuLoaderCircle className="size-4 animate-spin" /> Saving...
              </>
            ) : isEdit ? (
              "Save Changes"
            ) : (
              "Submit for Approval"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
