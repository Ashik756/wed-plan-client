"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import Logo from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  const linkClass = (href) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return `text-sm font-medium ${active ? "text-primary" : "text-muted-foreground hover:text-primary"}`;
  };

  const navLinks = links.map((link) => (
    <Link key={link.href} href={link.href} onClick={close} className={linkClass(link.href)}>
      {link.label}
    </Link>
  ));

  // Step 5-এ login করা user হলে এর বদলে profile dropdown দেখাবো
  const authButtons = (
    <>
      <Link href="/sign-in" onClick={close} className={buttonVariants({ variant: "ghost" })}>
        Sign In
      </Link>
      <Link href="/sign-up" onClick={close} className={buttonVariants()}>
        Sign Up
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">{navLinks}</div>
        <div className="hidden items-center gap-2 md:flex">{authButtons}</div>

        <button
          type="button"
          className="p-2 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-4 border-t p-4 md:hidden">
          {navLinks}
          <div className="flex gap-2">{authButtons}</div>
        </div>
      )}
    </header>
  );
}