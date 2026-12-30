"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LuBan, LuBriefcase, LuCalendarDays, LuCreditCard, LuMail, LuMapPin, LuPhone, LuShieldCheck, LuSparkles, LuUserCheck, LuWallet } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatEventDate,
  isPremiumUser,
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

const ROLE_LABELS = { customer: "Customer", vendor: "Vendor", admin: "Admin" };

export default function AdminUserDetails({ userId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch(`/api/admin/users/${userId}`);
      setData(result);
    } catch (err) {
      setError(err.message || "Could not load this user");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleBlock = async () => {
    if (!data?.user) return;
    setUpdating(true);
    try {
      const result = await apiFetch(`/api/admin/users/${userId}/block`, {
        method: "PATCH",
        body: { isBlocked: !data.user.isBlocked },
      });
      setData((current) => ({ ...current, user: result.user }));
      setConfirmOpen(false);
      toast.success(result.message || "User updated");
    } catch (err) {
      toast.error(err.message || "Could not update this user");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <DashboardLoading label="Loading user details..." />;
  if (error || !data?.user) {
    return (
      <div className="space-y-4">
        <BackLink href="/dashboard/admin/users">Back to Manage Users</BackLink>
        <ErrorState message={error || "User not found"} onRetry={load} />
      </div>
    );
  }

  const user = data.user;
  const stats = data.stats;
  const services = data.services || [];
  const transactions = data.transactions || [];
  const premium = isPremiumUser(user);
  const displayName = user.businessName || user.name || "WedPlan User";

  return (
    <div className="space-y-6">
      <BackLink href="/dashboard/admin/users">Back to Manage Users</BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <UserAvatar name={displayName} image={user.image} className="size-16" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                {displayName}
              </h1>
              <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
                {ROLE_LABELS[user.role] || "Customer"}
              </span>
              <StatusBadge status={user.isBlocked ? "blocked" : "active"}>
                {user.isBlocked ? "Blocked" : "Active"}
              </StatusBadge>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {user.contactName && user.role === "vendor" ? `${user.name} · ` : ""}
              {user.email}
            </p>
          </div>
        </div>

        {user.role !== "admin" && (
          <Button
            variant={user.isBlocked ? "outline" : "destructive"}
            onClick={() => setConfirmOpen(true)}
          >
            {user.isBlocked ? (
              <>
                <LuUserCheck className="size-4" /> Unblock User
              </>
            ) : (
              <>
                <LuBan className="size-4" /> Block User
              </>
            )}
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={user.role === "vendor" ? "Services" : "Bookings"}
          value={user.role === "vendor" ? stats.servicesCount : stats.bookingsCount}
          hint={user.role === "vendor" ? "Total listings created" : "Requests submitted"}
        />
        <StatCard
          label={user.role === "vendor" ? "Booking Requests" : "Accepted Vendors"}
          value={user.role === "vendor" ? stats.bookingsCount : "—"}
          hint={user.role === "vendor" ? "Across all services" : "See booking history below"}
        />
        <StatCard
          label="Transactions"
          value={stats.transactionsCount}
          hint={user.role === "vendor" ? "Subscription payments" : "Not applicable for customers"}
        />
        <StatCard
          label={user.role === "vendor" ? "Total Volume" : "Total Spent"}
          value={formatCurrency(user.role === "vendor" ? stats.totalVolume : stats.totalSpent)}
          hint="Completed payments only"
          hintClass="text-[#2c6a4a]"
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Profile Information</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Full Name</dt>
                <dd className="mt-1 font-medium">{user.name || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="mt-1 flex items-center gap-1.5 break-all font-medium">
                  <LuMail className="size-3.5 text-primary" /> {user.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-medium">
                  <LuPhone className="size-3.5 text-primary" /> {user.phone || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-medium">
                  <LuMapPin className="size-3.5 text-primary" /> {user.location || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Joined</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-medium">
                  <LuCalendarDays className="size-3.5 text-primary" /> {formatDate(user.createdAt)}
                </dd>
              </div>
              {user.role === "vendor" && (
                <>
                  <div>
                    <dt className="text-xs text-muted-foreground">Business Name</dt>
                    <dd className="mt-1 flex items-center gap-1.5 font-medium">
                      <LuBriefcase className="size-3.5 text-primary" /> {user.businessName || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Subscription</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-2 font-medium">
                      <LuCreditCard className="size-3.5 text-primary" />
                      {premium ? "Premium Plan" : "Free Plan"}
                      {premium && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f3dfb8] px-2 py-0.5 text-[10px] font-semibold text-[#412d00]">
                          <LuSparkles className="size-3" /> Premium
                        </span>
                      )}
                    </dd>
                    {premium && user.subscriptionExpiresAt && (
                      <dd className="mt-1 text-xs text-muted-foreground">
                        Renews {formatEventDate(String(user.subscriptionExpiresAt).slice(0, 10))}
                      </dd>
                    )}
                  </div>
                </>
              )}
            </dl>

            {user.role === "customer" && (
              <div className="mt-4 grid gap-4 border-t pt-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Partner Name</p>
                  <p className="mt-1 font-medium">{user.partnerName || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Wedding Date</p>
                  <p className="mt-1 font-medium">
                    {user.weddingDate ? formatEventDate(user.weddingDate) : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Wedding Location</p>
                  <p className="mt-1 font-medium">{user.weddingLocation || "—"}</p>
                </div>
              </div>
            )}

            {user.bio && (
              <div className="mt-4 border-t pt-4">
                <p className="text-xs text-muted-foreground">Bio</p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed">{user.bio}</p>
              </div>
            )}
          </section>

          {user.role === "vendor" && (
            <>
              <section className="overflow-hidden rounded-xl border bg-card">
                <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
                  <h2 className="font-serif text-xl font-semibold">Services ({services.length})</h2>
                  <Link
                    href="/dashboard/admin/services"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Manage Services
                  </Link>
                </div>
                {services.length === 0 ? (
                  <p className="p-5 text-sm text-muted-foreground">No services created yet.</p>
                ) : (
                  <ul className="divide-y">
                    {services.map((service) => (
                      <li key={service.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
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
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{service.serviceName}</p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {service.category} · {formatCurrency(service.price)} ·{" "}
                            {service.isActive ? "Active" : "Inactive"}
                          </p>
                        </div>
                        <StatusBadge status={service.status} />
                        <Button nativeButton={false}
                          variant="outline"
                          size="sm"
                          render={<Link href={`/dashboard/admin/services/${service.id}`} />}
                        >
                          Review
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="overflow-hidden rounded-xl border bg-card">
                <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
                  <h2 className="font-serif text-xl font-semibold">Recent Transactions</h2>
                  <Link
                    href="/dashboard/admin/transactions"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View All
                  </Link>
                </div>
                {transactions.length === 0 ? (
                  <p className="p-5 text-sm text-muted-foreground">
                    No subscription transactions recorded for this vendor.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {transactions.map((tx) => (
                      <li key={tx.id} className="flex items-center justify-between gap-3 px-5 py-3">
                        <div>
                          <p className="text-sm font-medium">Premium Plan Subscription</p>
                          <p className="text-xs text-muted-foreground">{formatDate(tx.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">{formatCurrency(tx.amount)}</p>
                          <StatusBadge status={tx.status} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>

        <div className="space-y-5">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Account Access</h2>
            {user.role === "admin" ? (
              <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                <LuShieldCheck className="mt-0.5 size-4 shrink-0 text-[#2c6a4a]" />
                Administrator accounts cannot be blocked. Admin access is managed directly in the
                database.
              </p>
            ) : (
              <>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {user.isBlocked
                    ? "This account is currently blocked. It cannot access protected pages or APIs. Unblock to restore access."
                    : "Blocking prevents this account from signing in to protected areas or using protected APIs. Blocked accounts can be unblocked at any time."}
                </p>
                <Button
                  variant={user.isBlocked ? "default" : "destructive"}
                  className="mt-4 w-full"
                  onClick={() => setConfirmOpen(true)}
                >
                  {user.isBlocked ? (
                    <>
                      <LuUserCheck className="size-4" /> Unblock User
                    </>
                  ) : (
                    <>
                      <LuBan className="size-4" /> Block User
                    </>
                  )}
                </Button>
              </>
            )}
          </section>

          {user.role === "vendor" && (
            <section className="rounded-xl border border-[#d8b97f] bg-card p-5 ring-1 ring-[#e8d3aa]">
              <div className="flex items-center gap-2 text-[#8a641f]">
                <LuWallet className="size-4" />
                <h2 className="font-serif text-lg font-semibold">Payment Status</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Subscription status is activated only through verified Stripe webhooks. Admins
                cannot manually change a vendor&apos;s payment status or subscription plan.
              </p>
            </section>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={user.isBlocked ? "Unblock User" : "Block User"}
        description={
          user.isBlocked
            ? `Restore access for ${displayName} (${user.email})?`
            : `Block ${displayName} (${user.email})? They will lose access to protected pages and APIs immediately.`
        }
        confirmLabel={user.isBlocked ? "Unblock User" : "Block User"}
        onConfirm={handleToggleBlock}
        loading={updating}
        destructive={!user.isBlocked}
      />
    </div>
  );
}
