import Link from "next/link";
import Logo from "./Logo";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/", label: "Home" },
      { href: "/services", label: "Browse Services" },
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

const socials = [
  { href: "https://facebook.com", label: "Facebook" },
  { href: "https://instagram.com", label: "Instagram" },
  { href: "https://youtube.com", label: "YouTube" },
];

export default function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Find wedding photographers, venues, florists and more in one place.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="mb-3 text-base">{column.title}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-primary">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-3 text-base">Contact</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="mailto:hello@wedplan.com">hello@wedplan.com</a></li>
            <li><a href="tel:+8801700000000">+880 1700-000000</a></li>
          </ul>
          <div className="mt-4 flex gap-4 text-sm">
            {socials.map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noreferrer"
                className="text-muted-foreground hover:text-primary">
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <p className="border-t py-4 text-center text-sm text-muted-foreground">
        © 2027 WedPlan. All rights reserved.
      </p>
    </footer>
  );
}