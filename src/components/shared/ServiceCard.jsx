import Link from "next/link";
import { LuMapPin, LuSparkles } from "react-icons/lu"
import { formatCurrency } from "@/lib/format";
import UserAvatar from "./UserAvatar";

export default function ServiceCard({ service }) {
  const vendor = service.vendor;
  const image = service.images?.[0] || "";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-shadow duration-200 hover:shadow-[0_2px_12px_rgba(41,37,37,0.08)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={service.serviceName}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
        {vendor?.isPremium ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#f3dfb8] px-2.5 py-1 text-[11px] font-semibold text-[#412d00] shadow-sm">
            <LuSparkles className="size-3" /> Premium Vendor
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-primary">{service.category}</p>
          <p className="text-base font-semibold tabular-nums text-foreground">
            {formatCurrency(service.price)}
          </p>
        </div>
        <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug">
          {service.serviceName}
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <LuMapPin className="size-4 shrink-0" />
          <span className="line-clamp-1">{service.location}</span>
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <UserAvatar name={vendor?.name} image={vendor?.image} size="sm" />
            <span className="truncate text-xs font-medium text-muted-foreground">
              {vendor?.name || "WedPlan Vendor"}
            </span>
          </div>
          <Link
            href={`/services/${service.id}`}
            className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
