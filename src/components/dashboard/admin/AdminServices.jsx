"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuChevronLeft, LuChevronRight, LuFileText, LuSearch, LuTrash2 } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import {
  DashboardLoading,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/dashboard/Shared";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const STATUS_TABS = [
  { key: "", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

export default function AdminServices() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "";
  const [status, setStatus] = useState(
    STATUS_TABS.some((tab) => tab.key === initialStatus) ? initialStatus : ""
  );
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      const result = await apiFetch(`/api/admin/services?${params.toString()}`);
      setData(result);
      if (result.page !== page) setPage(result.page);
    } catch (err) {
      setError(err.message || "Could not load services");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const result = await apiFetch(`/api/admin/services/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(result.message || "Service deleted");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message || "Could not delete service");
    } finally {
      setDeleting(false);
    }
  };

  const counts = data?.counts || { all: 0, pending: 0, approved: 0, rejected: 0 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Services"
        description="Review submitted wedding services, verify quality standards, and approve or reject listings."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="relative w-full sm:w-80">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search service or vendor..."
            className="h-9 pl-9"
            aria-label="Search services"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatus(tab.key);
                setPage(1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                status === tab.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label} ({counts[tab.key || "all"] || 0})
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <DashboardLoading label="Loading services..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data?.items?.length ? (
        <EmptyState
          icon={LuFileText}
          title={status || search ? "No matching services" : "No services submitted yet"}
          description={
            status === "pending"
              ? "The pending approval queue is empty. New vendor submissions will appear here."
              : "Try another search term or status filter."
          }
          action={
            status || search ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStatus("");
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className={`overflow-hidden rounded-xl border bg-card transition-opacity ${loading ? "opacity-60" : ""}`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Service</th>
                    <th className="px-4 py-3 font-medium">Vendor</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((service) => (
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
                            <p className="mt-0.5 text-xs text-muted-foreground">{service.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            name={service.vendor?.name || "Vendor"}
                            image={service.vendor?.image}
                            size="sm"
                          />
                          <span className="text-sm">{service.vendor?.name || "Vendor"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{service.category}</td>
                      <td className="px-4 py-3 font-medium">{formatCurrency(service.price)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={service.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button nativeButton={false}
                            variant={service.status === "pending" ? "default" : "outline"}
                            size="sm"
                            render={<Link href={`/dashboard/admin/services/${service.id}`} />}
                          >
                            {service.status === "pending" ? "Review" : "Details"}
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Showing {(data.page - 1) * data.limit + 1}–{Math.min(data.page * data.limit, data.total)} of{" "}
              {data.total} listings
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="inline-flex h-9 items-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <LuChevronLeft className="size-4" /> Previous
              </button>
              {Array.from({ length: data.pages }).slice(0, 7).map((_, index) => (
                <button
                  key={index + 1}
                  type="button"
                  onClick={() => setPage(index + 1)}
                  className={`size-9 rounded-lg border text-sm font-medium transition-colors ${
                    data.page === index + 1
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card hover:bg-muted"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
              <button
                type="button"
                disabled={data.page >= data.pages}
                onClick={() => setPage((current) => Math.min(data.pages, current + 1))}
                className="inline-flex h-9 items-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <LuChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Service"
        description={`Permanently delete "${deleteTarget?.serviceName || ""}"? Pending booking requests for this service will be cancelled, and this action cannot be undone.`}
        confirmLabel="Delete Service"
        onConfirm={handleDelete}
        loading={deleting}
        destructive
      />
    </div>
  );
}
