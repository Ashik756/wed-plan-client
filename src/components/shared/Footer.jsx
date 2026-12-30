import Link from "next/link";
import { LuMail, LuPhone } from "react-icons/lu"
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import Logo from "./Logo";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/", label: "Home" },
      { href: "/services", label: "Browse Services" },
      { href: "/#how-it-works", label: "How It Works" },
      { href: "/sign-up", label: "Join as a Vendor" },
    ],
  },
  {
    title: "Categories",
    links: [
      "Photography & Videography",
      "Wedding Venues",
      "Decoration & Florist",
      "Catering Services",
    ].map((name) => ({
      href: `/services?category=${encodeURIComponent(name)}`,
      label: name,
    })),
  },
];

export default function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            The curated wedding planning marketplace connecting couples with verified
            photographers, venues, florists, and stylists.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="mb-3 text-base">{column.title}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-3 text-base">Contact</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a
                href="mailto:concierge@wedplan.com"
                className="inline-flex items-center gap-2 hover:text-primary"
              >
                <LuMail className="size-4" /> concierge@wedplan.com
              </a>
            </li>
            <li>
              <a
                href="tel:+8801712345678"
                className="inline-flex items-center gap-2 hover:text-primary"
              >
                <LuPhone className="size-4" /> +880 1712-345678
              </a>
            </li>
          </ul>
          <div className="mt-4 flex gap-3">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <FaFacebookF className="size-4" aria-hidden="true" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <FaInstagram className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row lg:px-6">
          <p>© 2026 WedPlan Marketplace. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-primary">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-primary">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
