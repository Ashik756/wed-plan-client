"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LuChevronLeft, LuChevronRight, LuSearch, LuUsers } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, isPremiumUser } from "@/lib/format";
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

const ROLE_TABS = [
  { key: "", label: "All Users" },
  { key: "vendor", label: "Vendors" },
  { key: "customer", label: "Customers" },
  { key: "admin", label: "Admins" },
];

const ROLE_LABELS = { customer: "Customer", vendor: "Vendor", admin: "Admin" };

export default function AdminUsers() {
  const [role, setRole] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blockTarget, setBlockTarget] = useState(null);
  const [blocking, setBlocking] = useState(false);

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
      if (role) params.set("role", role);
      if (search) params.set("search", search);
      const result = await apiFetch(`/api/admin/users?${params.toString()}`);
      setData(result);
      if (result.page !== page) setPage(result.page);
    } catch (err) {
      setError(err.message || "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [page, role, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleBlock = async () => {
    if (!blockTarget) return;
    setBlocking(true);
    try {
      const result = await apiFetch(`/api/admin/users/${blockTarget.id}/block`, {
        method: "PATCH",
        body: { isBlocked: !blockTarget.isBlocked },
      });
      toast.success(result.message || "User updated");
      setBlockTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message || "Could not update this user");
    } finally {
      setBlocking(false);
    }
  };

  const counts = data?.counts || { all: 0, vendor: 0, customer: 0, admin: 0 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Users"
        description="View registered couples and wedding vendors, inspect account activity, or block/unblock accounts."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="relative w-full sm:w-80">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name or email..."
            className="h-9 pl-9"
            aria-label="Search users"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setRole(tab.key);
                setPage(1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                role === tab.key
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
        <DashboardLoading label="Loading users..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data?.items?.length ? (
        <EmptyState
          icon={LuUsers}
          title="No users found"
          description="Try adjusting your search or role filter."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setRole("");
                setPage(1);
              }}
            >
              Clear Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className={`overflow-hidden rounded-xl border bg-card transition-opacity ${loading ? "opacity-60" : ""}`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Subscription</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((user) => {
                    const premium = isPremiumUser(user);
                    return (
                      <tr key={user.id} className="border-b last:border-0">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={user.businessName || user.name}
                              image={user.image}
                              className="size-10"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">
                                {user.businessName || user.name || "WedPlan User"}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
                            {ROLE_LABELS[user.role] || "Customer"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {user.role === "vendor" ? (
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                premium
                                  ? "bg-[#f3dfb8] text-[#412d00]"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {premium ? "Premium" : "Free"}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={user.isBlocked ? "blocked" : "active"}>
                            {user.isBlocked ? "Blocked" : "Active"}
                          </StatusBadge>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <Button nativeButton={false}
                              variant="outline"
                              size="sm"
                              render={<Link href={`/dashboard/admin/users/${user.id}`} />}
                            >
                              View
                            </Button>
                            {user.role !== "admin" && (
                              <Button
                                variant={user.isBlocked ? "outline" : "destructive"}
                                size="sm"
                                onClick={() => setBlockTarget(user)}
                              >
                                {user.isBlocked ? "Unblock" : "Block"}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Showing {(data.page - 1) * data.limit + 1}–{Math.min(data.page * data.limit, data.total)} of{" "}
              {data.total} users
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
        open={Boolean(blockTarget)}
        onOpenChange={(open) => !open && setBlockTarget(null)}
        title={blockTarget?.isBlocked ? "Unblock User" : "Block User"}
        description={
          blockTarget?.isBlocked
            ? `Restore access for ${blockTarget?.businessName || blockTarget?.name} (${blockTarget?.email})?`
            : `Block ${blockTarget?.businessName || blockTarget?.name} (${blockTarget?.email})? They will be signed out of protected areas and cannot use protected APIs.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock User" : "Block User"}
        onConfirm={handleToggleBlock}
        loading={blocking}
        destructive={!blockTarget?.isBlocked}
      />
    </div>
  );
}
