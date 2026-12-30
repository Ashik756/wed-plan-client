"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LuCalendar, LuCalendarDays, LuCreditCard, LuExternalLink, LuFileText, LuLayoutDashboard, LuLogOut, LuMenu, LuPlus, LuSettings, LuStore, LuUser, LuUsers, LuWallet } from "react-icons/lu"
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import {
  formatEventDate,
  getDashboardPath,
  getProfilePath,
  isPremiumUser,
} from "@/lib/format";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import Logo from "@/components/shared/Logo";
import UserAvatar from "@/components/shared/UserAvatar";

const NAV = {
  customer: {
    portal: "Customer Portal",
    items: [
      { href: "/dashboard/customer", label: "Overview", icon: LuLayoutDashboard, exact: true },
      { href: "/dashboard/customer/bookings", label: "My Bookings", icon: LuCalendarDays },
      { href: "/dashboard/customer/profile", label: "Profile Settings", icon: LuSettings },
    ],
  },
  vendor: {
    portal: "Vendor Portal",
    items: [
      { href: "/dashboard/vendor", label: "Overview", icon: LuLayoutDashboard, exact: true },
      { href: "/dashboard/vendor/services", label: "My Services", icon: LuStore, exact: true },
      { href: "/dashboard/vendor/services/new", label: "Add New Service", icon: LuPlus },
      { href: "/dashboard/vendor/bookings", label: "Booking Requests", icon: LuCalendarDays },
      { href: "/dashboard/vendor/subscription", label: "Subscription Plans", icon: LuCreditCard },
      { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: LuSettings },
    ],
  },
  admin: {
    portal: "Admin Portal",
    items: [
      { href: "/dashboard/admin", label: "Overview", icon: LuLayoutDashboard, exact: true },
      { href: "/dashboard/admin/users", label: "Manage Users", icon: LuUsers },
      { href: "/dashboard/admin/services", label: "Manage Services", icon: LuFileText },
      { href: "/dashboard/admin/transactions", label: "Transactions", icon: LuWallet },
      { href: "/dashboard/admin/profile", label: "Profile Settings", icon: LuSettings },
    ],
  },
};

function resolveCrumb(pathname, nav) {
  if (pathname === "/dashboard/customer/bookings/new") return "Booking Requests";
  if (/^\/dashboard\/customer\/bookings\/[^/]+$/.test(pathname)) return "Booking Details";
  if (/^\/dashboard\/vendor\/services\/[^/]+\/edit$/.test(pathname)) return "Edit Service";
  if (/^\/dashboard\/vendor\/bookings\/[^/]+$/.test(pathname)) return "Booking Details";
  if (/^\/dashboard\/admin\/users\/[^/]+$/.test(pathname)) return "User Details";
  if (/^\/dashboard\/admin\/services\/[^/]+$/.test(pathname)) return "Service Review";
  const exact = nav.items.find((item) => item.href === pathname);
  if (exact) return exact.label;
  const nested = [...nav.items]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname.startsWith(`${item.href}/`));
  return nested?.label || "Overview";
}

function SidebarBody({ role, nav, profile, pathname, onNavigate }) {
  const premium = isPremiumUser(profile);
  const roleKey = profile?.role || "customer";

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-16 shrink-0 items-center border-b px-5">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.items.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#ffecef] text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t p-3">
        {role === "vendor" && (
          <div
            className={`rounded-xl p-3.5 ${
              premium ? "bg-[#fdf1df] text-[#412d00]" : "bg-muted text-muted-foreground"
            }`}
          >
            <p className="text-xs font-semibold">
              {premium ? "Premium Vendor" : "Free Vendor Plan"}
            </p>
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              {premium
                ? "Unlimited listings active"
                : "Up to 3 active listings. Upgrade for unlimited services."}
            </p>
            {!premium && (
              <Link
                href="/dashboard/vendor/subscription"
                onClick={onNavigate}
                className="mt-2 inline-flex text-xs font-semibold text-primary hover:underline"
              >
                Upgrade to Premium
              </Link>
            )}
          </div>
        )}

        {role === "customer" && profile?.weddingDate && (
          <div className="rounded-xl bg-[#ffecef] p-3.5 text-primary">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium">Wedding Day</p>
              <LuCalendar className="size-4" />
            </div>
            <p className="mt-1.5 font-serif text-lg font-semibold leading-tight">
              {formatEventDate(profile.weddingDate)}
            </p>
            {profile.weddingLocation ? (
              <p className="mt-0.5 text-xs opacity-80">{profile.weddingLocation}</p>
            ) : null}
          </div>
        )}

        <Link
          href="/services"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LuExternalLink className="size-4" />
          {roleKey === "customer" ? "Browse Services" : "Public Marketplace"}
        </Link>
      </div>
    </div>
  );
}

export default function DashboardShell({ role, children }) {
  const nav = NAV[role] || NAV.customer;
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let active = true;
    apiFetch("/api/auth/me")
      .then((data) => {
        if (active) setProfile(data.user);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const sessionUser = session?.user;
  const user = useMemo(() => {
    const merged = {
      ...(sessionUser || {}),
      ...(profile || {}),
    };
    if (!merged.role) merged.role = role;
    return merged;
  }, [sessionUser, profile, role]);

  const displayName = user.businessName || user.name || "WedPlan Account";
  const crumb = resolveCrumb(pathname, nav);

  const handleLogout = async () => {
    setMobileOpen(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r lg:block">
        <SidebarBody role={role} nav={nav} profile={user} pathname={pathname} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 max-w-[80vw] p-0" showCloseButton={false}>
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <SidebarBody
            role={role}
            nav={nav}
            profile={user}
            pathname={pathname}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card/95 px-4 backdrop-blur lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex size-9 items-center justify-center rounded-lg border text-muted-foreground lg:hidden"
              aria-label="Open navigation"
            >
              <LuMenu className="size-4" />
            </button>
            <p className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-muted-foreground sm:inline">{nav.portal}</span>
              <span className="hidden text-muted-foreground/50 sm:inline">›</span>
              <span className="truncate font-medium text-foreground">{crumb}</span>
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg border bg-card px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40">
              <UserAvatar name={displayName} image={user.image} size="sm" />
              <span className="hidden max-w-44 truncate font-medium sm:inline">{displayName}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
                  <span className="truncate text-sm font-semibold text-foreground">{displayName}</span>
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    {user.email || role}
                  </span>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push(getProfilePath(role))}>
                <LuSettings className="size-4" /> Profile Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(getDashboardPath(role))}>
                <LuUser className="size-4" /> Dashboard Overview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/services")}>
                <LuExternalLink className="size-4" /> Public Marketplace
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                <LuLogOut className="size-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
