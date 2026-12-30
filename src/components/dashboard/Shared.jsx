"use client";

import Link from "next/link";
import { LuCircleAlert, LuArrowLeft } from "react-icons/lu"
import { Button } from "@/components/ui/button";

export function PageHeader({ title, description, actions, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
        {children}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function StatCard({ label, value, hint, hintClass = "text-muted-foreground", accent = false }) {
  return (
    <div
      className={`rounded-xl border bg-card p-5 ${
        accent ? "border-[#d8b97f] ring-1 ring-[#e8d3aa]" : ""
      }`}
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-3 font-serif text-3xl font-semibold leading-none tracking-tight">{value}</p>
      {hint ? <p className={`mt-3 text-xs leading-relaxed ${hintClass}`}>{hint}</p> : null}
    </div>
  );
}

export function DashboardLoading({ label = "Loading your dashboard..." }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="h-9 w-72 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl bg-muted" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-xl border border-dashed bg-card p-10 text-center">
      {Icon ? (
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="size-5" />
        </span>
      ) : null}
      <h3 className="mt-4 font-serif text-xl font-semibold">{title}</h3>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message = "Something went wrong", onRetry }) {
  return (
    <div className="rounded-xl border border-[#f0c9c5] bg-[#fff8f7] p-6 text-center">
      <LuCircleAlert className="mx-auto size-6 text-destructive" />
      <h3 className="mt-2 font-serif text-lg font-semibold">Unable to load this page</h3>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Try Again
        </Button>
      ) : null}
    </div>
  );
}

export function BackLink({ href, children }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
    >
      <LuArrowLeft className="size-4" /> {children}
    </Link>
  );
}
