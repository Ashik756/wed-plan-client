"use client";

import { usePathname } from "next/navigation";
import Logo from "@/components/shared/Logo";

const variants = {
  "/sign-up": {
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85",
    title: "Join 1,400+ wedding professionals and couples planning unforgettable celebrations.",
    description:
      "Start free as a couple or publish up to 3 wedding services on our Free Vendor Plan.",
  },
  "/sign-in": {
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=85",
    title: "“Every detail of your celebration, thoughtfully organized in one place.”",
    description:
      "Sign in to manage booking requests, message vendors, or update your studio services.",
  },
};

export default function AuthLayout({ children }) {
  const pathname = usePathname();
  const variant = variants[pathname] || variants["/sign-in"];

  return (
    <div className="grid min-h-screen bg-card lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={variant.image}
          alt="Wedding celebration"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/70" />
        <div className="relative z-10 flex h-full flex-col justify-between p-10">
          <Logo light />
          <div className="max-w-md space-y-3 text-white">
            <h2 className="font-serif text-4xl font-semibold leading-[1.15]">{variant.title}</h2>
            <p className="text-sm leading-relaxed text-white/80">{variant.description}</p>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
