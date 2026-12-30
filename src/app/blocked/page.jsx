"use client";

import { useRouter } from "next/navigation";
import { LuBan, LuLogOut, LuMail } from "react-icons/lu"
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import Logo from "@/components/shared/Logo";

export default function BlockedPage() {
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <Logo className="mb-8" />
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-[0_10px_40px_rgba(41,37,37,0.06)]">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#ffedeb] text-[#a73737]">
          <LuBan className="size-6" />
        </span>
        <h1 className="mt-5 font-serif text-3xl font-semibold">Account Blocked</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Your WedPlan account has been blocked by a marketplace administrator. You cannot access
          protected pages or submit booking requests and listings while your account is blocked.
        </p>
        <div className="mt-5 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
          If you believe this was a mistake, contact our support team at{" "}
          <a
            href="mailto:concierge@wedplan.com"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            <LuMail className="size-3" /> concierge@wedplan.com
          </a>
        </div>
        <Button className="mt-6 h-10 w-full" onClick={handleSignOut}>
          <LuLogOut className="size-4" /> Sign Out
        </Button>
      </div>
    </main>
  );
}
