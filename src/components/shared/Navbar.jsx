"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LuLayoutDashboard, LuLogOut, LuMenu, LuSettings, LuX } from "react-icons/lu"
import { authClient } from "@/lib/auth-client";
import { getDashboardPath, getProfilePath } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "./UserAvatar";
import Logo from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
  { href: "/#how-it-works", label: "How It Works" },
];

function NavLink({ href, label, onClick, active = false }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`text-sm font-medium transition-colors ${
        active ? "text-primary" : "text-muted-foreground hover:text-primary"
      }`}
    >
      {label}
    </Link>
  );
}

function ActiveNavLink({ href, label, onClick }) {
  const pathname = usePathname();
  const active =
    href === "/"
      ? pathname === "/"
      : !href.startsWith("/#") && (pathname === href || pathname.startsWith(`${href}/`));
  return <NavLink href={href} label={label} onClick={onClick} active={active} />;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const close = () => setOpen(false);

  const handleLogout = async () => {
    close();
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const navLinks = links.map((link) => (
    <Suspense
      key={link.href}
      fallback={<NavLink href={link.href} label={link.label} onClick={close} />}
    >
      <ActiveNavLink href={link.href} label={link.label} onClick={close} />
    </Suspense>
  ));

  const authenticatedMenu = user ? (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full border bg-card px-2 py-1 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-label="Open profile menu"
      >
        <UserAvatar name={user.name} image={user.image} size="sm" />
        <span className="hidden max-w-32 truncate font-medium sm:inline">
          {user.name || "Account"}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
            <span className="text-sm font-semibold text-foreground">
              {user.businessName || user.name}
            </span>
            <span className="truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            close();
            router.push(getDashboardPath(user.role));
          }}
        >
          <LuLayoutDashboard className="size-4" /> Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            close();
            router.push(getProfilePath(user.role));
          }}
        >
          <LuSettings className="size-4" /> Profile Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleLogout}>
          <LuLogOut className="size-4" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null;

  const authButtons = user ? (
    authenticatedMenu
  ) : (
    <>
      <Link
        href="/sign-in"
        onClick={close}
        className="px-3 py-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
      >
        Sign In
      </Link>
      <Link
        href="/sign-up"
        onClick={close}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        Get Started
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">{navLinks}</div>
        <div className="hidden items-center gap-2 md:flex">
          {isPending && !user ? (
            <div className="h-8 w-24 animate-pulse rounded-lg bg-muted" />
          ) : (
            authButtons
          )}
        </div>

        <button
          type="button"
          className="p-2 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <LuX className="size-5" /> : <LuMenu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-4 border-t bg-card p-4 md:hidden">
          {navLinks}
          <div className="flex flex-wrap items-center gap-2">{authButtons}</div>
        </div>
      )}
    </header>
  );
}
