import Link from "next/link";
import { LuHeart } from "react-icons/lu"

export default function Logo({ light = false, className = "" }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className}`}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <LuHeart className="size-4" />
      </span>
      <span
        className={`font-serif text-xl font-semibold ${light ? "text-white" : "text-primary"}`}
      >
        WedPlan
      </span>
    </Link>
  );
}
