"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  CheckCircle2,
  Heart,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { publicFetch } from "@/lib/api";
import { CATEGORIES, CATEGORY_IMAGES } from "@/lib/format";
import ServiceCard from "@/components/shared/ServiceCard";

const steps = [
  {
    icon: Search,
    title: "Discover Services",
    description:
      "Filter by category, city, and budget to explore curated wedding packages with upfront pricing.",
  },
  {
    icon: ShieldCheck,
    title: "Choose Your Vendor",
    description:
      "Review verified profiles, real portfolios, and compare services to find the right match.",
  },
  {
    icon: CalendarHeart,
    title: "Request Your Booking",
    description:
      "Send your event date and venue details in one click, then track vendor responses in your dashboard.",
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Verified Service Providers",
    description: "Every vendor is reviewed by our marketplace team before going live.",
  },
  {
    icon: CalendarHeart,
    title: "Easy Booking Process",
    description: "Submit inquiries with event details and track responses in real time.",
  },
  {
    icon: Sparkles,
    title: "Multiple Services in One Place",
    description: "Book venues, photography, florals, catering, and more under one roof.",
  },
  {
    icon: Star,
    title: "Trusted Vendors",
    description: "Transparent pricing and Premium Vendor badges highlight top specialists.",
  },
  {
    icon: Heart,
    title: "Convenient Wedding Planning",
    description: "Keep every booking request and milestone organized in your personal dashboard.",
  },
];

const testimonials = [
  {
    quote:
      "We found our glasshouse venue and film photographer in one weekend. Having every conversation in one dashboard kept us calm and aligned.",
    name: "Elena & Marcus",
    meta: "Napa Valley · Sep 2026",
  },
  {
    quote:
      "Clear pricing made all the difference. Instead of waiting weeks for email quotes, we compared three florists side by side and booked within 48 hours.",
    name: "Priya & Daniel",
    meta: "Austin, TX · Aug 2026",
  },
  {
    quote:
      "Every vendor we contacted was responsive and vetted. Our catering team from Saffron & Table turned the first-course dinner into our guests' favorite memory.",
    name: "Hannah & Leo",
    meta: "Hudson Valley · Oct 2026",
  },
];

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const [featured, setFeatured] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [featuredData, metaData] = await Promise.all([
          publicFetch("/api/services/featured?limit=6"),
          publicFetch("/api/services/meta"),
        ]);
        if (cancelled) return;
        setFeatured(featuredData.items || []);
        const counts = {};
        for (const item of metaData.categories || []) counts[item.name] = item.count;
        setCategoryCounts(counts);
      } catch {
        if (!cancelled) {
          setFeatured([]);
          setCategoryCounts({});
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const reveal = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
  };
  const motionProps = reduceMotion
    ? {}
    : {
        variants: reveal,
        initial: "hidden",
        whileInView: "visible",
        viewport: { once: true, margin: "-80px" },
        transition: { duration: 0.55, ease: [0.2, 0, 0, 1] },
      };

  return (
    <main>
      <section className="relative overflow-hidden border-b bg-[#faf8f5]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-[1.05fr_1fr] lg:px-6 lg:py-24">
          <motion.div
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 20 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.6, ease: [0.2, 0, 0, 1] },
                })}
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-[#e9d9d0] bg-card px-3 py-1 text-xs font-medium text-primary">
              <Heart className="size-3.5" /> Curated Wedding Marketplace
            </p>
            <h1 className="mt-5 max-w-xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[56px]">
              Plan Your Perfect Wedding, All in One Place.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              Discover vetted photographers, historic venues, florists, and culinary ateliers.
              Compare transparent pricing and send booking requests directly to trusted
              professionals.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Explore Wedding Services <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-lg border border-primary bg-card px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
              >
                Join as a Vendor
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <div>
                <p className="font-serif text-2xl font-semibold">1,400+</p>
                <p className="text-xs text-muted-foreground">Verified Vendors</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="font-serif text-2xl font-semibold">18,500+</p>
                <p className="text-xs text-muted-foreground">Weddings Planned</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="font-serif text-2xl font-semibold">6</p>
                <p className="text-xs text-muted-foreground">Curated Categories</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="relative"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, scale: 0.97 },
                  animate: { opacity: 1, scale: 1 },
                  transition: { duration: 0.65, delay: 0.1, ease: [0.2, 0, 0, 1] },
                })}
          >
            <div className="overflow-hidden rounded-2xl border bg-muted shadow-[0_18px_50px_rgba(41,37,37,0.10)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85"
                alt="Couple celebrating their wedding"
                className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b bg-[#f5f0ea] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <motion.div
            className="flex flex-wrap items-end justify-between gap-4"
            {...motionProps}
          >
            <div>
              <h2 className="font-serif text-3xl font-semibold sm:text-4xl">Browse by Category</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Explore curated specialists across every discipline of your celebration.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              View All Categories <ArrowRight className="size-4" />
            </Link>
          </motion.div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category) => (
              <motion.div key={category} {...motionProps}>
                <Link
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="group block overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-[0_2px_16px_rgba(41,37,37,0.08)]"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={CATEGORY_IMAGES[category]}
                      alt={category}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <h3 className="font-serif text-lg font-semibold leading-snug">{category}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {loading
                          ? "Loading services..."
                          : `${categoryCounts[category] || 0} ${
                              (categoryCounts[category] || 0) === 1 ? "service" : "services"
                            } available`}
                      </p>
                    </div>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <motion.div
            className="flex flex-wrap items-end justify-between gap-4"
            {...motionProps}
          >
            <div>
              <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
                Featured Wedding Services
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Handpicked packages from top-rated professionals ready for your wedding date.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              Explore All Services <ArrowRight className="size-4" />
            </Link>
          </motion.div>

          {loading ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-xl border bg-card">
                  <div className="aspect-[4/3] animate-pulse bg-muted" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((service) => (
                <motion.div key={service.id} {...motionProps}>
                  <ServiceCard service={service} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
              <h3 className="font-serif text-xl font-semibold">No featured services yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Approved vendor services will appear here as soon as they go live.
              </p>
              <Link
                href="/sign-up"
                className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
              >
                Join as a Vendor
              </Link>
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 border-y bg-[#f7f3ee] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <motion.div {...motionProps}>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">How WedPlan Works</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Three clear steps from initial inspiration to confirmed wedding bookings.
            </p>
          </motion.div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                className="rounded-xl border bg-card p-6"
                {...motionProps}
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-[#f8ece8] text-primary">
                    <step.icon className="size-5" />
                  </span>
                  <span className="font-serif text-2xl text-muted-foreground/50">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[0.85fr_1.15fr] lg:px-6">
          <motion.div {...motionProps}>
            <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              Why Couples & Vendors Choose WedPlan
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Every service provider is reviewed by our marketplace team before going live,
              giving you clarity and peace of mind.
            </p>
            <Link
              href="/services"
              className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Start Planning Today
            </Link>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <motion.div
                key={benefit.title}
                className="flex gap-3 rounded-xl border bg-card p-5"
                {...motionProps}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#f8ece8] text-primary">
                  <benefit.icon className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{benefit.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-[#f7f3ee] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <motion.div {...motionProps}>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
              Stories from Newlyweds
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              How couples brought their wedding vision together on WedPlan.
            </p>
          </motion.div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <motion.figure
                key={testimonial.name}
                className="rounded-xl border bg-card p-6"
                {...motionProps}
              >
                <div className="flex gap-1 text-[#c9a96e]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-foreground/85">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-5 border-t pt-4">
                  <p className="text-sm font-semibold">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.meta}</p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
          <div className="mt-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="size-4 text-[#2c6a4a]" />
            Trusted by couples and wedding professionals across the country
          </div>
        </div>
      </section>
    </main>
  );
}
