"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LuEye, LuMapPin, LuPencil, LuPlus, LuSearch, LuStore, LuTrash2 } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  DashboardLoading,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/dashboard/Shared";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const TABS = [
  { key: "", label: "All" },
  { key: "approved", label: "Approved" },
  { key: "pending", label: "Pending" },
  { key: "rejected", label: "Rejected" },
];

export default function VendorServices() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("");
  const [search, setSearch] = useState("");
  const [peek, setPeek] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch("/api/vendor/services");
      setData(result);
    } catch (err) {
      setError(err.message || "Could not load your services");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const items = useMemo(() => data?.items || [], [data]);
  const counts = data?.counts || { all: 0, approved: 0, pending: 0, rejected: 0 };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((service) => {
      if (tab && service.status !== tab) return false;
      if (!term) return true;
      return [service.serviceName, service.category, service.location]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [items, tab, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const result = await apiFetch(`/api/vendor/services/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(result.message || "Service deleted successfully");
      setDeleteTarget(null);
      setPeek(null);
      await load();
    } catch (err) {
      toast.error(err.message || "Could not delete this service");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Services"
        description="Manage your published wedding packages, availability, and admin approval status."
        actions={
          <Button nativeButton={false} render={<Link href="/dashboard/vendor/services/new" />}>
            <LuPlus className="size-4" /> Add New Service
          </Button>
        }
      />

      {!loading && data && !data.isPremium && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f0d6b5] bg-[#fff7ed] px-4 py-3 text-sm">
          <p className="text-[#7a4a12]">
            Free Plan:{" "}
            <span className="font-semibold">
              {data.activeCount} of {data.activeLimit}
            </span>{" "}
            active service slots used (pending and approved active listings count toward the limit).
          </p>
          <Link
            href="/dashboard/vendor/subscription"
            className="font-semibold text-primary hover:underline"
          >
            Upgrade to Premium
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="relative w-full sm:w-80">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your services..."
            className="h-9 pl-9"
            aria-label="Search services"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === item.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.label} ({counts[item.key || "all"] || 0})
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <DashboardLoading label="Loading services..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={LuStore}
          title={items.length === 0 ? "No services yet" : "No matching services"}
          description={
            items.length === 0
              ? "Create your first wedding service listing. New services are reviewed by an admin before appearing publicly."
              : "Try another search term or status filter."
          }
          action={
            items.length === 0 ? (
              <Button nativeButton={false} render={<Link href="/dashboard/vendor/services/new" />}>
                <LuPlus className="size-4" /> Add New Service
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setTab("");
                  setSearch("");
                }}
              >
                Clear Filters
              </Button>
            )
          }
        />
      ) : (
        <div className={`overflow-hidden rounded-xl border bg-card transition-opacity ${loading ? "opacity-60" : ""}`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Approval</th>
                  <th className="px-4 py-3 font-medium">Availability</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((service) => (
                  <tr key={service.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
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
                        <div className="min-w-0">
                          <p className="font-semibold leading-snug">{service.serviceName}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <LuMapPin className="size-3" /> {service.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{service.category}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(service.price)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={service.status} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={service.isActive ? "active" : "inactive"}>
                        {service.isActive ? "Active" : "Inactive"}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(service.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="sm" onClick={() => setPeek(service)}>
                          <LuEye className="size-3.5" /> View
                        </Button>
                        <Button nativeButton={false}
                          variant="outline"
                          size="sm"
                          render={<Link href={`/dashboard/vendor/services/${service.id}/edit`} />}
                        >
                          <LuPencil className="size-3.5" /> Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeleteTarget(service)}
                        >
                          <LuTrash2 className="size-3.5" /> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={Boolean(peek)} onOpenChange={(open) => !open && setPeek(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {peek && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl">{peek.serviceName}</DialogTitle>
                <DialogDescription>
                  {peek.category} · {peek.location}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(peek.images || []).map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className={`aspect-[4/3] overflow-hidden rounded-lg bg-muted ${
                      index === 0 ? "col-span-2 sm:col-span-3" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="" className="size-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={peek.status} />
                <StatusBadge status={peek.isActive ? "active" : "inactive"}>
                  {peek.isActive ? "Active" : "Inactive"}
                </StatusBadge>
                <span className="ml-auto font-serif text-xl font-semibold">
                  {formatCurrency(peek.price)}
                </span>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {peek.description}
              </p>
              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => setPeek(null)}>
                  Close
                </Button>
                <Button nativeButton={false} render={<Link href={`/dashboard/vendor/services/${peek.id}/edit`} />}>
                  <LuPencil className="size-3.5" /> Edit Service
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Service"
        description={`Delete "${deleteTarget?.serviceName}"? This removes the listing permanently and cannot be undone.`}
        confirmLabel="Delete Service"
        onConfirm={handleDelete}
        loading={deleting}
        destructive
      />
    </div>
  );
}
