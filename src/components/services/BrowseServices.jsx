"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LuChevronLeft, LuChevronRight, LuRotateCcw, LuSearch, LuSlidersHorizontal } from "react-icons/lu"
import { publicFetch } from "@/lib/api";
import { CATEGORIES } from "@/lib/format";
import ServiceCard from "@/components/shared/ServiceCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name: A to Z" },
];

const PAGE_SIZE = 6;

export default function BrowseServices() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read every filter from the URL so category links, browser history, and
  // shareable URLs always drive the page, even while this page stays mounted.
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const location = searchParams.get("location") || "";
  const sort = searchParams.get("sort") || "featured";
  const paramsString = searchParams.toString();

  const [searchInput, setSearchInput] = useState(search);
  const lastPushedSearchRef = useRef(search);

  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [meta, setMeta] = useState({ categories: [], locations: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    publicFetch("/api/services/meta")
      .then((result) => {
        if (active) setMeta(result || { categories: [], locations: [], total: 0 });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const updateParams = useCallback(
    (updates = {}) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === "" || value === null || value === undefined) params.delete(key);
        else params.set(key, String(value));
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Keep the input in sync when navigation changes the applied search term,
  // without clobbering text the user is still typing.
  useEffect(() => {
    if (search !== lastPushedSearchRef.current) {
      lastPushedSearchRef.current = search;
      setSearchInput(search);
    }
  }, [search]);

  // Debounce the search input into the URL.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => {
      lastPushedSearchRef.current = trimmed;
      updateParams({ search: trimmed, page: "" });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  const loadServices = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams(paramsString);
      params.set("limit", String(PAGE_SIZE));
      if (!params.get("sort")) params.set("sort", "featured");
      if (!params.get("page")) params.set("page", "1");
      const result = await publicFetch(`/api/services?${params.toString()}`);
      setData({
        items: result.items || [],
        total: result.total || 0,
        page: result.page || 1,
        pages: result.pages || 1,
      });
    } catch (err) {
      setError(err.message || "Could not load services right now.");
      setData({ items: [], total: 0, page: 1, pages: 1 });
    } finally {
      setLoading(false);
    }
  }, [paramsString]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const hasFilters = Boolean(search || category || location || sort !== "featured");

  const resetFilters = () => {
    lastPushedSearchRef.current = "";
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  };

  const categoryOptions = useMemo(() => {
    const counts = new Map((meta.categories || []).map((item) => [item.name, item.count]));
    return CATEGORIES.map((name) => ({ name, count: counts.get(name) || 0 }));
  }, [meta.categories]);

  const pageNumbers = useMemo(() => {
    const pages = data.pages || 1;
    const current = data.page || 1;
    const start = Math.max(1, Math.min(current - 1, pages - 2));
    const end = Math.min(pages, start + 2);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [data.pages, data.page]);

  const goToPage = (nextPage) => {
    updateParams({ page: nextPage > 1 ? String(nextPage) : "" });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 lg:px-6 lg:py-10">
      <nav className="flex items-center gap-2 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <LuChevronRight className="size-3.5" />
        <span className="text-foreground">Browse Services</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-[42px]">
            Discover Wedding Services
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Search vetted venues, photographers, florists, and stylists with transparent
            package pricing.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground">
            Results ({loading ? "…" : data.total})
          </span>
          <span className="hidden rounded-lg border bg-card px-3 py-1.5 text-muted-foreground sm:inline">
            {meta.total || 0} Approved Services
          </span>
        </div>
      </div>

      <section className="mt-7 rounded-xl border bg-card p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <label htmlFor="service-search" className="mb-1.5 block text-xs font-medium text-foreground">
              Search services or vendors
            </label>
            <div className="relative">
              <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="service-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="e.g. Wedding photography, convention hall..."
                className="h-10 pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="service-category" className="mb-1.5 block text-xs font-medium text-foreground">
              Category
            </label>
            <select
              id="service-category"
              value={category}
              onChange={(event) => updateParams({ category: event.target.value, page: "" })}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <option value="">All Categories</option>
              {categoryOptions.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="service-location" className="mb-1.5 block text-xs font-medium text-foreground">
              Location
            </label>
            <select
              id="service-location"
              value={location}
              onChange={(event) => updateParams({ location: event.target.value, page: "" })}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <option value="">All Locations</option>
              {(meta.locations || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="service-sort" className="mb-1.5 block text-xs font-medium text-foreground">
              Sort by Price
            </label>
            <select
              id="service-sort"
              value={sort}
              onChange={(event) =>
                updateParams({
                  sort: event.target.value === "featured" ? "" : event.target.value,
                  page: "",
                })
              }
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              {SORTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{loading ? "…" : data.items.length}</span> of{" "}
          <span className="font-semibold text-foreground">{data.total}</span> approved wedding services
          {category ? (
            <>
              {" "}in <span className="font-medium text-foreground">{category}</span>
            </>
          ) : null}
        </p>
        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasFilters}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-opacity hover:underline disabled:cursor-not-allowed disabled:opacity-40"
        >
          <LuRotateCcw className="size-3.5" /> Reset Filters
        </button>
      </div>

      {loading ? (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-xl border bg-card">
              <div className="aspect-[4/3] animate-pulse bg-muted" />
              <div className="space-y-3 p-4">
                <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-7 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-5 rounded-xl border border-dashed bg-card p-10 text-center">
          <h2 className="font-serif text-xl font-semibold">Something went wrong</h2>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button className="mt-5" onClick={loadServices}>
            Try Again
          </Button>
        </div>
      ) : data.items.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed bg-card p-10 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <LuSlidersHorizontal className="size-5" />
          </span>
          <h2 className="mt-4 font-serif text-xl font-semibold">No services match your filters</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try a broader category or clear your search to see all approved wedding services.
          </p>
          <Button variant="outline" className="mt-5" onClick={resetFilters}>
            <LuRotateCcw className="size-3.5" /> Reset Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <p className="text-xs text-muted-foreground">
              Page {data.page} of {data.pages}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() => goToPage(data.page - 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <LuChevronLeft className="size-4" /> Previous
              </button>
              {pageNumbers.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => goToPage(item)}
                  aria-current={item === data.page ? "page" : undefined}
                  className={`size-9 rounded-lg border text-sm font-medium transition-colors ${
                    item === data.page
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card hover:bg-muted"
                  }`}
                >
                  {item}
                </button>
              ))}
              <button
                type="button"
                disabled={data.page >= data.pages}
                onClick={() => goToPage(data.page + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <LuChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
