"use client";

import { useCallback, useEffect, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuSearch, LuWallet } from "react-icons/lu"
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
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
import { Input } from "@/components/ui/input";

const STATUS_TABS = [
  { key: "", label: "All" },
  { key: "completed", label: "Completed" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
];

export default function AdminTransactions() {
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      const result = await apiFetch(`/api/admin/transactions?${params.toString()}`);
      setData(result);
      if (result.page !== page) setPage(result.page);
    } catch (err) {
      setError(err.message || "Could not load transactions");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const summary = data?.summary || {
    totalTransactions: 0,
    completedCount: 0,
    completedAmount: 0,
    pendingCount: 0,
  };
  const counts = data?.counts || { all: 0, completed: 0, pending: 0, failed: 0 };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Transactions"
        description="Track vendor Premium Plan subscriptions and verified Stripe checkout payments."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Subscription Revenue"
          value={formatCurrency(summary.completedAmount)}
          hint="Completed payments only"
          hintClass="text-[#2c6a4a]"
        />
        <StatCard
          label="Completed Payments"
          value={summary.completedCount}
          hint="Verified via Stripe webhook"
        />
        <StatCard
          label="Pending Checkouts"
          value={summary.pendingCount}
          hint="Awaiting payment confirmation"
          hintClass={summary.pendingCount ? "text-[#904d00]" : "text-muted-foreground"}
        />
        <StatCard
          label="Total Transactions"
          value={summary.totalTransactions}
          hint="All subscription records"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="relative w-full sm:w-80">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search transaction ID or vendor..."
            className="h-9 pl-9"
            aria-label="Search transactions"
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
        <DashboardLoading label="Loading transactions..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data?.items?.length ? (
        <EmptyState
          icon={LuWallet}
          title="No transactions found"
          description={
            status || search
              ? "Try another filter or clear your search."
              : "Premium Plan subscription transactions will appear here once vendors begin upgrading through Stripe Checkout."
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
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Transaction ID</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Vendor</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((tx) => (
                    <tr key={tx.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-semibold">#{tx.code}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(tx.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            name={tx.vendor?.name || "Vendor"}
                            image={tx.vendor?.image}
                            size="sm"
                          />
                          <span className="truncate">
                            {tx.vendor?.contactName || tx.vendor?.name || "WedPlan Vendor"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">Premium Subscription</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(tx.amount)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} />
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
              {data.total} transactions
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

      <div className="rounded-xl border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
        Transactions are read-only records created by Stripe Checkout and updated only by verified
        Stripe webhooks. Administrators cannot manually modify payment statuses.
      </div>
    </div>
  );
}
