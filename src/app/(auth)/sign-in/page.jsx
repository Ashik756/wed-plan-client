import { Suspense } from "react";
import AuthForm from "@/components/auth/AuthForm";

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <AuthForm mode="sign-in" />
    </Suspense>
  );
}
