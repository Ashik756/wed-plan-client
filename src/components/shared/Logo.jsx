import Link from "next/link";
import { Heart } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Heart className="size-4" />
      </span>
      <span className="font-serif text-xl font-semibold text-primary">WedPlan</span>
    </Link>
  );
}